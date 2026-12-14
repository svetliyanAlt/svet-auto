import assert from 'node:assert/strict'
import { once } from 'node:events'
import { constants } from 'node:fs'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { approvedIndexOrigin } from '../lib/indexing.ts'

const root = fileURLToPath(new URL('../', import.meta.url))
const origin = 'https://svetauto-fixture.example'
const demoOrigin = 'https://svetauto-demo.example'
const contact = {
  postalAddress: { streetAddress: 'Fixture Street 1', addressLocality: 'Тестов град', addressCountry: 'BG' },
  phone: { label: '+359 200 0000', href: 'tel:+3592000000' },
}
const config = {
  isDemo: false,
  demoOrigin,
  productionOrigin: origin,
  name: 'Изолирана тестова автошкола',
  city: 'Тестов град',
  launch: { businessApproved: true, enquiryReady: true },
  privacy: { indexing: 'noindex', approved: true, paragraphs: ['Изолиран тест на метаданните.'] },
  contact,
}
const environment = { NODE_ENV: 'production', DEPLOYMENT_ENV: 'production', ENABLE_INDEXING: 'true', APPROVED_PRODUCTION_ORIGIN: origin }
assert.equal(approvedIndexOrigin(config, environment), origin)
assert.equal(approvedIndexOrigin(config, { ...environment, VERCEL_ENV: 'production', VERCEL_TARGET_ENV: 'production' }), origin)
const invalid = [
  ['demo', { isDemo: true }, {}],
  ['missing opt-in', {}, { ENABLE_INDEXING: undefined }],
  ['missing approval', {}, { APPROVED_PRODUCTION_ORIGIN: undefined }],
  ['different approved origin', {}, { APPROVED_PRODUCTION_ORIGIN: 'https://elsewhere.example' }],
  ['missing deployment', {}, { DEPLOYMENT_ENV: undefined }],
  ['non-production Node', {}, { NODE_ENV: 'development' }],
  ['Vercel environment missing', {}, { VERCEL: '1' }],
  ['Vercel preview', {}, { VERCEL_ENV: 'preview' }],
  ['custom Vercel target', {}, { VERCEL_ENV: 'production', VERCEL_TARGET_ENV: 'staging' }],
  ['missing client origin', { productionOrigin: null }, {}],
  ['invalid client origin', { productionOrigin: 'https://example.com/privacy' }, {}],
  ['non-HTTPS origin', { productionOrigin: 'http://example.com' }, { APPROVED_PRODUCTION_ORIGIN: 'http://example.com' }],
  ['demo host reused', { productionOrigin: demoOrigin }, { APPROVED_PRODUCTION_ORIGIN: demoOrigin }],
  ['loopback origin', { productionOrigin: 'https://127.0.0.1' }, { APPROVED_PRODUCTION_ORIGIN: 'https://127.0.0.1' }],
  ['missing demo mode', { isDemo: undefined }, {}],
  ['missing business details', { contact: {} }, {}],
  ['malformed address', { contact: { ...contact, postalAddress: { addressLocality: 1 } } }, {}],
  ['invalid phone', { contact: { ...contact, phone: { label: '123', href: 'tel:123' } } }, {}],
  ['wrong address format', { contact: { ...contact, postalAddress: { ...contact.postalAddress, addressCountry: 'BGR' } } }, {}],
  ['unapproved business', { launch: { ...config.launch, businessApproved: false } }, {}],
  ['enquiry unavailable', { launch: { ...config.launch, enquiryReady: false } }, {}],
  ['missing privacy copy', { privacy: { ...config.privacy, paragraphs: [] } }, {}],
  ['invalid privacy copy', { privacy: { ...config.privacy, paragraphs: 'invalid' } }, {}],
  ['unapproved privacy copy', { privacy: { ...config.privacy, approved: false } }, {}],
  ['invalid privacy policy', { privacy: { ...config.privacy, indexing: 'invalid' } }, {}],
]
for (const [label, overrides, env] of invalid) {
  assert.equal(approvedIndexOrigin({ ...config, ...overrides }, { ...environment, ...env }), null, label)
}
console.log(`Policy checks passed: 2 approvals and ${invalid.length} fail-closed cases.`)

const fixture = await mkdtemp(join(tmpdir(), 'svetauto-seo-fixtures-'))

function run(args, env) {
  const result = spawnSync(process.execPath, args, { cwd: fixture, env, stdio: 'inherit' })
  assert.ifError(result.error)
  assert.equal(result.status, 0, args.join(' '))
}

async function ephemeralPort() {
  const reservation = createServer().listen(0, '127.0.0.1')
  await once(reservation, 'listening')
  const { port } = reservation.address()
  await new Promise((resolve, reject) => reservation.close((error) => error ? reject(error) : resolve()))
  return port
}

try {
  for (const name of ['app', 'components', 'content', 'lib', 'public', 'scripts', 'node_modules', 'instrumentation-client.ts', 'next.config.mjs', 'package.json', 'pnpm-lock.yaml', 'postcss.config.mjs', 'tsconfig.json']) {
    await cp(join(root, name), join(fixture, name), { recursive: true, mode: constants.COPYFILE_FICLONE, verbatimSymlinks: true })
  }
  const schoolPath = join(fixture, 'content/school.ts')
  const original = await readFile(schoolPath, 'utf8')
  const variants = [
    { label: 'Client origin missing', mode: 'closed', clientOrigin: null },
    { label: 'Client origin invalid', mode: 'closed', clientOrigin: 'https://svetauto-fixture.example/path' },
    { label: 'Client preview with indexing opt-in', mode: 'closed', clientOrigin: origin, vercel: 'preview', sharing: origin },
    { label: 'Approved production, privacy excluded', mode: 'index', clientOrigin: origin, privacy: 'noindex', sharing: origin },
    { label: 'Approved production, privacy included', mode: 'index', clientOrigin: origin, privacy: 'index', sharing: origin },
  ]
  for (const { label, mode, clientOrigin, vercel, privacy = 'noindex', sharing = '' } of variants) {
    console.log(`\n${label}`)
    const copy = original.replace("const name = 'SvetAuto'", `const name = '${config.name}'`)
      .replace("const city = 'Варна'", `const city = '${config.city}'`)
      .replace('  isDemo: true,', '  isDemo: false,')
      .replace('  productionOrigin: null as string | null,', `  productionOrigin: ${JSON.stringify(clientOrigin)} as string | null,`)
      .replace('  launch: { businessApproved: false, enquiryReady: false },', '  launch: { businessApproved: true, enquiryReady: true },')
      .replace("    indexing: 'noindex' as 'index' | 'noindex',", `    indexing: '${privacy}' as 'index' | 'noindex',`)
      .replace('    approved: false,', '    approved: true,')
      .replace('    paragraphs: [] as string[],', `    paragraphs: ${JSON.stringify(config.privacy.paragraphs)} as string[],`)
      .replace('  contact: {} as Contact,', `  contact: ${JSON.stringify(contact)} as Contact,`)
    await writeFile(schoolPath, copy)
    const env = { ...process.env, ...environment, NEXT_TELEMETRY_DISABLED: '1', SVETAUTO_DEMO_ORIGIN: demoOrigin }
    delete env.VERCEL
    delete env.VERCEL_ENV
    delete env.VERCEL_TARGET_ENV
    if (vercel) env.VERCEL_ENV = vercel
    const next = join(fixture, 'node_modules/next/dist/bin/next')
    run([next, 'build'], env)
    const port = await ephemeralPort()
    const base = `http://127.0.0.1:${port}`
    const server = spawn(process.execPath, [next, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
      cwd: fixture, env, stdio: 'inherit',
    })
    const exited = once(server, 'exit')
    try {
      let ready = false
      for (let attempt = 0; attempt < 50 && !ready && server.exitCode === null; attempt++) {
        ready = await fetch(base, { signal: AbortSignal.timeout(1000) }).then((response) => response.ok, () => false)
        if (!ready) await new Promise((resolve) => setTimeout(resolve, 200))
      }
      assert.ok(ready, 'Fixture failed to start')
      run(['scripts/check-seo.mjs', base, mode, sharing, privacy], env)
      const privacyHtml = await (await fetch(`${base}/privacy`)).text()
      assert.ok(privacyHtml.includes(config.privacy.paragraphs[0]))
      assert.doesNotMatch(privacyHtml, /измислена автошкола/)
    } finally {
      if (server.exitCode === null) server.kill()
      await exited
    }
  }
} finally {
  await rm(fixture, { recursive: true, force: true })
}
