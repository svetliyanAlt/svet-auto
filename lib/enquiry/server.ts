import { createHmac } from 'node:crypto'
import { z } from 'zod'

const MAX_BYTES = 8 * 1024
const courseId = z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/)
const singleLine = /^[^\u0000-\u001f\u007f]+$/
const submission = z.strictObject({
  requestId: z.uuidv4(),
  fullName: z.string().trim().min(2).max(120).regex(singleLine)
    .refine((value) => {
      const parts = value.split(/\s+/)
      return parts.length >= 2 && parts.every((part) => /\p{L}/u.test(part))
    }),
  phone: z.string().trim().max(32).regex(/^\+?[\d ().\u00a0-]+$/)
    .refine((value) => /^\d{7,15}$/.test(value.replace(/\D/g, ''))),
  email: z.string().trim().max(254).pipe(z.email()),
  course: courseId,
  message: z.string().trim().max(1500).regex(/^[^\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]*$/).optional().default(''),
  privacy: z.literal(true),
})

const configSchema = z.object({
  endpoint: z.string().regex(/^https:\/\/script\.google\.com\/(?:a\/macros\/[a-zA-Z0-9.-]+\/|macros\/)s\/[a-zA-Z0-9_-]+\/exec$/),
  secret: z.string().regex(/^[a-f0-9]{64}$/),
  origins: z.array(z.string().transform((value) => value.replace(/\/$/, ''))
    .refine((value) => {
      if (!URL.canParse(value) || new URL(value).origin !== value) return false
      return value.startsWith('https://') || /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(value)
    })).min(1),
  courses: z.record(courseId, z.string().trim().min(1).max(120).regex(singleLine))
    .refine((value) => Object.keys(value).length > 0),
})

const upstreamResult = z.discriminatedUnion('result', [
  z.object({ result: z.literal('stored'), reference: z.string().regex(/^[A-Z0-9]{2,12}-[A-F0-9]{16}$/) }),
  z.object({ result: z.literal('conflict') }),
])

function readConfig() {
  try {
    const config = configSchema.safeParse({
      endpoint: process.env.ENQUIRY_SCRIPT_URL,
      secret: process.env.ENQUIRY_SECRET,
      origins: process.env.ENQUIRY_ALLOWED_ORIGINS?.split(',').map((value) => value.trim()),
      courses: JSON.parse(process.env.ENQUIRY_COURSES ?? '{}'),
    })
    if (config.success) return config.data
  } catch {
    // Invalid configuration is handled without logging any settings.
  }
  return null
}

function json(status: number, body: object, headers?: Record<string, string>) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
}

export function methodNotAllowed() {
  return json(405, { error: 'method' }, { Allow: 'POST' })
}

function unavailable(stage: string) {
  console.error(`enquiry_${stage}`)
  return json(503, { error: 'unavailable' })
}

async function readJson(request: Request) {
  if (!request.body) return { error: 'invalid' } as const
  const reader = request.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0
  let body = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BYTES) {
        void reader.cancel().catch(() => {})
        return { error: 'size' } as const
      }
      body += decoder.decode(value, { stream: true })
    }
    return { value: JSON.parse(body + decoder.decode()) as unknown }
  } catch {
    return { error: 'invalid' } as const
  } finally {
    reader.releaseLock()
  }
}

async function sendToScript(config: z.infer<typeof configSchema>, data: object) {
  const payload = JSON.stringify(data)
  const timestamp = Date.now()
  const signature = createHmac('sha256', config.secret).update(`${timestamp}.${payload}`).digest('hex')
  const signal = AbortSignal.timeout(20_000)
  let response = await fetch(config.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ timestamp, payload, signature }),
    redirect: 'manual',
    cache: 'no-store',
    signal,
  })

  if ([301, 302, 303].includes(response.status)) {
    // Apps Script serves ContentService output on a separate, one-time Google URL.
    const location = new URL(response.headers.get('Location') ?? '')
    if (location.origin !== 'https://script.googleusercontent.com' || location.username || location.password) {
      throw new Error('unexpected_redirect')
    }

    response = await fetch(location, { redirect: 'error', cache: 'no-store', signal })
  }

  if (!response.ok) throw new Error('upstream_status')
  return upstreamResult.safeParse(await response.json())
}

export async function handleEnquiry(request: Request, verifyBot: () => Promise<{ isBot: boolean }>) {
  if (request.method !== 'POST') return methodNotAllowed()
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return json(415, { error: 'contentType' })
  }
  if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return json(413, { error: 'size' })

  const config = readConfig()
  if (!config) return unavailable('configuration_unavailable')

  const origin = request.headers.get('Origin')
  if (!origin || !config.origins.includes(origin)) return json(403, { error: 'forbidden' })

  try {
    if ((await verifyBot()).isBot !== false) return json(403, { error: 'bot' })
  } catch {
    return unavailable('bot_check_unavailable')
  }

  const body = await readJson(request)
  if (body.error) return json(body.error === 'size' ? 413 : 400, { error: body.error })

  const parsed = submission.safeParse(body.value)
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.flatMap(({ path }) => {
      const [field] = path
      return typeof field === 'string' && Object.hasOwn(submission.shape, field) ? [field] : []
    }))]
    return json(400, { error: 'invalid', fields })
  }

  const { requestId, fullName, phone, email, course, message } = parsed.data
  if (!Object.hasOwn(config.courses, course)) return json(400, { error: 'invalid', fields: ['course'] })

  try {
    const result = await sendToScript(config, {
      requestId, fullName, phone, email, course, courseLabel: config.courses[course], message,
    })
    if (result.success) {
      if (result.data.result === 'conflict') return json(409, { error: 'conflict' })
      return json(200, { reference: result.data.reference })
    }
  } catch {
    // Connection errors and unknown outcomes have the same safe, retryable response.
  }
  return unavailable('storage_unconfirmed')
}
