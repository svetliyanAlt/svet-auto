import assert from 'node:assert/strict'
import { createHash, createHmac, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { createContext, runInContext } from 'node:vm'
import { handleEnquiry } from '../lib/enquiry/server.ts'

const endpoint = 'https://script.google.com/macros/s/fixture-deployment/exec'
const contentUrl = 'https://script.googleusercontent.com/macros/echo?fixture=1'
const origin = 'https://school.example'
const secret = createHash('sha256').update('local fixture only').digest('hex')
const headers = [
  'Референтен номер', 'Дата и час на подаване', 'Име и фамилия', 'Телефонен номер',
  'Имейл адрес', 'Категория на курса', 'Съобщение от курсиста', 'Статус', 'Бележки на автошколата', 'Ключ на заявката',
]
const legacyHeaders = [
  'Reference', 'Submission date and time', 'Full name', 'Phone number', 'Email address',
  'Course category', 'Student message', 'Status', 'Owner notes', 'Request key',
]
const files = await Promise.all(['Code.gs', 'Email.gs', 'Setup.gs'].map((name) =>
  readFile(new URL('../backend/apps-script/' + name, import.meta.url), 'utf8')))

function fixture(t, sheetHeaders = headers) {
  t.mock.method(console, 'error', () => {})
  const settings = {
    ENQUIRY_SECRET: secret,
    SPREADSHEET_ID: 'fixture-spreadsheet-ID',
    REFERENCE_PREFIX: 'DP',
    BUSINESS_NAME: 'Тестова автошкола',
    BUSINESS_PHONE: '+359 200 0000',
    OWNER_EMAIL: 'owner@example.test',
    REPLY_TO_EMAIL: 'office@example.test',
    WEBSITE_URL: origin,
    EMAIL_MODE: 'test',
  }
  const input = {
    requestId: randomUUID(), fullName: 'Тестов Курсист', phone: '+359 888 000 000',
    email: 'student@example.test', course: 'b-manual', message: '=HYPERLINK("https://example.test")\n<script>& Кирилица',
    privacy: true,
  }
  const rows = []
  const mail = []
  const logs = []
  const upstream = { storageFails: false, failedMail: -1, redirect: contentUrl, dropResponse: false }
  let held = false
  let pendingResult
  const values = {
    batchGet(id, { ranges }) {
      assert.equal(id, settings.SPREADSHEET_ID)
      assert.ok(held)
      assert.deepEqual(Array.from(ranges), ['Enquiries!A1:J1', 'Enquiries!J2:J', 'Enquiries!A2:A'])
      return { valueRanges: [
        { values: [sheetHeaders] },
        { values: rows.map((row) => [row[9]]) },
        { values: rows.map((row) => [row[0]]) },
      ] }
    },
    append({ values: [row] }, id, range, options) {
      assert.ok(held)
      assert.equal(range, 'Enquiries!A1:J')
      assert.equal(options.valueInputOption, 'RAW')
      if (upstream.storageFails) throw new Error('test failure with secret ' + secret)
      rows.push(row)
      return { updates: { updatedRows: 1 } }
    },
  }
  const apps = createContext({
    console: { error: (code) => logs.push(code) },
    PropertiesService: { getScriptProperties: () => ({ getProperties: () => ({ ...settings }) }) },
    ContentService: {
      createTextOutput: (json) => ({ setMimeType: () => JSON.parse(json) }),
      MimeType: { JSON: 'application/json' },
    },
    Sheets: { Spreadsheets: { Values: values } },
    LockService: { getScriptLock: () => ({
      waitLock() { assert.equal(held, false); held = true },
      releaseLock() { assert.equal(held, true); held = false },
    }) },
    Utilities: {
      Charset: { UTF_8: 'UTF-8' }, DigestAlgorithm: { SHA_256: 'SHA-256' },
      computeHmacSha256Signature: (value, key) => Array.from(createHmac('sha256', key).update(value).digest()),
      computeDigest: (_, value) => Array.from(createHash('sha256').update(value).digest()),
      getUuid: randomUUID,
      formatDate: () => '2026-12-12 12:00:00 +0200',
    },
    MailApp: { sendEmail(message) {
      assert.equal(held, false)
      assert.ok(rows.length)
      mail.push(message)
      if (upstream.failedMail === mail.length) throw new Error('test failure for ' + message.to)
    } },
  })
  for (const file of files) runInContext(file, apps)
  function post(body, type = 'application/json') {
    return apps.doPost({ postData: { type, length: Buffer.byteLength(body), contents: body } })
  }

  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url === endpoint) {
      assert.equal(init.redirect, 'manual')
      pendingResult = post(init.body, init.headers['Content-Type'])
      return new Response(null, { status: 302, headers: { Location: upstream.redirect } })
    }
    assert.equal(String(url), contentUrl)
    assert.equal(init.method, undefined)
    assert.equal(init.body, undefined)
    if (upstream.dropResponse) throw new Error('lost response')
    return Response.json(pendingResult)
  })
  Object.assign(process.env, {
    ENQUIRY_SCRIPT_URL: endpoint, ENQUIRY_SECRET: secret,
    ENQUIRY_ALLOWED_ORIGINS: origin, ENQUIRY_COURSES: JSON.stringify({ 'b-manual': 'Категория B' }),
  })

  function request(body, options = {}) {
    const { method = 'POST', requestHeaders = {}, bot = false, ...rest } = options
    const request = new Request(origin + '/api/enquiry', {
      method, body: body === undefined ? undefined : typeof body === 'string' || body instanceof ReadableStream ? body : JSON.stringify(body),
      headers: { Origin: origin, 'Content-Type': 'application/json', ...requestHeaders },
      ...rest,
    })
    return handleEnquiry(request, async () => ({ isBot: bot }))
  }
  return { apps, input, logs, mail, post, request, rows, settings, upstream }
}

function signed(data, timestamp = Date.now()) {
  const payload = JSON.stringify(data)
  return JSON.stringify({
    payload, timestamp,
    signature: createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex'),
  })
}

test('mocked save uses RAW, preserves text, and sends localized escaped mail once', async (t) => {
  const { input, request, rows, mail } = fixture(t)
  input.fullName = 'Иван<&  Петров'
  const response = await request(input)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  const saved = await response.json()
  assert.deepEqual(saved, { reference: rows[0][0] })
  assert.deepEqual(Array.from(rows[0].slice(1, 9)), [
    '2026-12-12 12:00:00 +0200', input.fullName, input.phone, input.email, 'Категория B', input.message, 'Ново', '',
  ])
  assert.match(rows[0][9], new RegExp('^' + input.requestId + ':[a-f0-9]{64}$'))
  assert.deepEqual(await (await request(input)).json(), saved)
  const conflict = await request({ ...input, fullName: 'Друг Курсист' })
  assert.equal(conflict.status, 409)
  assert.deepEqual(await conflict.json(), { error: 'conflict' })
  assert.equal(rows.length, 1)
  assert.equal(mail.length, 2)
  assert.equal(mail[0].to, 'owner@example.test')
  assert.equal(mail[1].to, 'owner@example.test')
  const [owner, student] = mail
  assert.equal(owner.subject, '[TEST] Ново запитване за курс — Категория B')
  assert.match(owner.body, /^Здравейте,/)
  assert.ok(owner.body.includes(saved.reference))
  assert.match(owner.htmlBody, /<strong>Име и фамилия:<\/strong> Иван&lt;&amp;  Петров/)
  assert.match(owner.htmlBody, /&lt;script&gt;&amp; Кирилица/)
  assert.match(owner.htmlBody, /<a href="https:\/\/docs\.google\.com\/spreadsheets\/[^"]+"[^>]*>Вижте запитванията<\/a>/)
  assert.equal(student.subject, '[TEST] Получихме запитването ти')
  assert.match(student.body, /^Здравей, Иван<&,/)
  assert.match(student.body, /курс „Категория B“\. Член на екипа ни ще се свърже/)
  assert.ok(student.body.includes(saved.reference))
  assert.match(student.htmlBody, /Здравей, Иван&lt;&amp;,/)
  assert.match(student.htmlBody, /<strong>Тестова автошкола<\/strong>/)
  assert.match(student.body, /office@example\.test/)
  assert.doesNotMatch(student.body, /student@example|Петров|docs\.google\.com/)
})

test('mocked legacy Sheet keeps accepting enquiries before the template is migrated', async (t) => {
  const { input, request, rows, settings } = fixture(t, legacyHeaders)
  settings.EMAIL_MODE = 'disabled'
  assert.equal((await request(input)).status, 200)
  assert.equal(rows[0][7], 'New')
})

test('mocked error paths preserve stored results and sanitize logged failures', async (t) => {
  const { input, logs, request, rows, mail, settings, upstream } = fixture(t)
  upstream.storageFails = true
  const storageError = await request(input)
  assert.equal(storageError.status, 503)
  assert.deepEqual(await storageError.json(), { error: 'unavailable' })
  assert.equal(rows.length, 0)
  assert.equal(mail.length, 0)

  upstream.storageFails = false
  upstream.failedMail = 1
  assert.equal((await request(input)).status, 200)
  assert.equal(mail.length, 2)

  settings.LANGUAGE = 'en'
  settings.EMAIL_MODE = 'live'
  upstream.failedMail = 4
  upstream.dropResponse = true
  const second = { ...input, requestId: randomUUID() }
  assert.equal((await request(second)).status, 503)
  upstream.dropResponse = false
  assert.equal((await request(second)).status, 200)
  assert.equal(rows.length, 2)
  assert.equal(mail.length, 4)
  assert.equal(mail[3].to, input.email)
  assert.match(mail[3].subject, /^We received your enquiry/)
  assert.deepEqual(logs, ['enquiry_storage_unconfirmed', 'enquiry_owner_email_failed', 'enquiry_student_email_failed'])
  assert.deepEqual(console.error.mock.calls.map(({ arguments: args }) => args), [
    ['enquiry_storage_unconfirmed'], ['enquiry_storage_unconfirmed'],
  ])
})

test('mocked request guardrails reject invalid, oversized, unapproved and bot requests', async (t) => {
  const { input, request, rows, mail } = fixture(t)
  const method = await request(undefined, { method: 'OPTIONS' })
  assert.equal(method.status, 405)
  assert.equal(method.headers.get('Allow'), 'POST')
  assert.equal((await request(input, { requestHeaders: { 'Content-Type': 'text/plain' } })).status, 415)
  assert.equal((await request(input, { requestHeaders: { Origin: 'https://different.example' } })).status, 403)
  assert.equal((await request(input, { bot: true })).status, 403)
  assert.equal((await request('{invalid')).status, 400)
  const invalid = await request({ ...input, email: 'wrong', privacy: false })
  assert.equal(invalid.status, 400)
  assert.deepEqual(await invalid.json(), { error: 'invalid', fields: ['email', 'privacy'] })
  const course = await request({ ...input, course: 'unlisted' })
  assert.deepEqual(await course.json(), { error: 'invalid', fields: ['course'] })
  assert.equal((await request({ ...input, extra: true })).status, 400)
  assert.equal((await request(input, { requestHeaders: { 'Content-Length': '8193' } })).status, 413)
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('я'.repeat(4097)))
      controller.close()
    },
  })
  assert.equal((await request(body, { duplex: 'half' })).status, 413)
  process.env.ENQUIRY_SECRET = ''
  assert.equal((await request(input)).status, 503)
  assert.equal(rows.length, 0)
  assert.equal(mail.length, 0)
})

test('mocked Apps Script rejects unsigned, tampered, expired and future requests', (t) => {
  const { apps, input, post, rows, mail } = fixture(t)
  const data = { ...input, courseLabel: 'Категория B' }
  assert.deepEqual(apps.doGet(), { result: 'method' })
  assert.deepEqual(post('{}', 'text/plain'), { result: 'contentType' })
  assert.deepEqual(post(' '.repeat(16 * 1024 + 1)), { result: 'size' })
  assert.deepEqual(post(JSON.stringify(data)), { result: 'unauthorized' })
  assert.deepEqual(post(signed(data, Date.now() - 301_000)), { result: 'unauthorized' })
  assert.deepEqual(post(signed(data, Date.now() + 301_000)), { result: 'unauthorized' })
  assert.deepEqual(post(signed(data).replace(input.phone, '+359 888 123 000')), { result: 'unauthorized' })
  assert.deepEqual(post(signed({ ...data, requestId: null })), { result: 'invalid' })
  assert.equal(rows.length, 0)
  assert.equal(mail.length, 0)
})

test('mocked upstream redirect guard and disabled mail mode keep student data private', async (t) => {
  const { input, request, rows, mail, settings, upstream } = fixture(t)
  delete settings.EMAIL_MODE
  upstream.redirect = 'https://other.example/result'
  const response = await request(input)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { error: 'unavailable' })
  assert.equal(globalThis.fetch.mock.callCount(), 1)
  assert.equal(rows.length, 1)
  assert.equal(mail.length, 0)
  upstream.redirect = contentUrl
  assert.equal((await request(input)).status, 200)
  assert.equal(rows.length, 1)
  assert.equal(mail.length, 0)
})
