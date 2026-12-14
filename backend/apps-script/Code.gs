const ENQUIRY_TAB = 'Enquiries'
const ENQUIRY_HEADERS = [
  'Референтен номер', 'Дата и час на подаване', 'Име и фамилия', 'Телефонен номер',
  'Имейл адрес', 'Категория на курса', 'Съобщение от курсиста', 'Статус', 'Бележки на автошколата', 'Ключ на заявката',
]
const LEGACY_ENQUIRY_HEADERS = [
  'Reference', 'Submission date and time', 'Full name', 'Phone number',
  'Email address', 'Course category', 'Student message', 'Status', 'Owner notes', 'Request key',
]
const ENQUIRY_STATUSES = {
  New: 'Ново',
  Contacted: 'Установен контакт',
  Enrolled: 'Записан',
  Lost: 'Отпаднал',
}
const UUID_V4 = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
const SPREADSHEET_ID = /^[a-zA-Z0-9_-]{20,}$/
const MAX_SIGNED_BYTES = 16 * 1024
const AUTH_WINDOW_MS = 5 * 60 * 1000

function doGet() {
  return jsonOutput_('method')
}

function doPost(event) {
  const post = event && event.postData
  if (!post || post.type.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return jsonOutput_('contentType')
  }
  if (post.length > MAX_SIGNED_BYTES || post.contents.length > MAX_SIGNED_BYTES) {
    return jsonOutput_('size')
  }

  let envelope
  try {
    envelope = JSON.parse(post.contents)
  } catch {
    return jsonOutput_('unauthorized')
  }

  try {
    const settings = PropertiesService.getScriptProperties().getProperties()
    if (!isAuthenticated_(envelope, settings.ENQUIRY_SECRET)) return jsonOutput_('unauthorized')

    const data = JSON.parse(envelope.payload)
    if (!isSignedEnquiry_(data)) return jsonOutput_('invalid')

    const saved = storeEnquiry_(settings, data)
    if (saved.conflict) return jsonOutput_('conflict')
    if (saved.isNew) notifyEnquiry_(settings, data, saved.reference)
    return jsonOutput_('stored', saved.reference)
  } catch {
    console.error('enquiry_storage_unconfirmed')
    return jsonOutput_('unavailable')
  }
}

function jsonOutput_(result, reference) {
  const body = reference ? { result, reference } : { result }
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON)
}

function hex_(bytes) {
  return bytes.map((byte) => (byte & 0xff).toString(16).padStart(2, '0')).join('')
}

function isAuthenticated_(envelope, secret) {
  if (!/^[a-f0-9]{64}$/.test(secret || '') ||
      !envelope || !Number.isSafeInteger(envelope.timestamp) ||
      Math.abs(Date.now() - envelope.timestamp) > AUTH_WINDOW_MS ||
      typeof envelope.payload !== 'string' || typeof envelope.signature !== 'string' ||
      !/^[a-f0-9]{64}$/.test(envelope.signature)) return false

  const expected = hex_(Utilities.computeHmacSha256Signature(
    envelope.timestamp + '.' + envelope.payload, secret, Utilities.Charset.UTF_8,
  ))
  let difference = 0
  for (let index = 0; index < expected.length; index++) {
    difference |= expected.charCodeAt(index) ^ envelope.signature.charCodeAt(index)
  }
  return difference === 0
}

function isSignedEnquiry_(data) {
  // The issuer performs field validation. Check the signed structure before using it.
  return Boolean(data && typeof data.requestId === 'string' && UUID_V4.test(data.requestId) &&
    ['fullName', 'phone', 'email', 'course', 'courseLabel', 'message'].every((key) => typeof data[key] === 'string'))
}

function matchesHeaders_(actual, expected) {
  return expected.every((name, index) => name === actual[index])
}

function storeEnquiry_(settings, data) {
  const spreadsheetId = settings.SPREADSHEET_ID || ''
  const prefix = settings.REFERENCE_PREFIX || ''
  const timezone = settings.TIMEZONE || 'Europe/Sofia'
  if (!SPREADSHEET_ID.test(spreadsheetId) || !/^[A-Z0-9]{2,12}$/.test(prefix)) {
    throw new Error('storage_configuration')
  }

  const requestId = data.requestId.toLowerCase()
  const digest = hex_(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    JSON.stringify([data.fullName, data.phone, data.email, data.course, data.message]),
    Utilities.Charset.UTF_8,
  ))
  const requestKey = requestId + ':' + digest
  const lock = LockService.getScriptLock()
  lock.waitLock(5000)

  try {
    const values = Sheets.Spreadsheets.Values
    const response = values.batchGet(spreadsheetId, {
      ranges: [ENQUIRY_TAB + '!A1:J1', ENQUIRY_TAB + '!J2:J', ENQUIRY_TAB + '!A2:A'],
    })
    const [headerRange, keyRange, referenceRange] = response.valueRanges
    const header = (headerRange.values || [])[0] || []
    const usesLegacyHeaders = matchesHeaders_(header, LEGACY_ENQUIRY_HEADERS)
    if (!usesLegacyHeaders && !matchesHeaders_(header, ENQUIRY_HEADERS)) {
      throw new Error('storage_template')
    }

    const keys = keyRange.values || []
    const existing = keys.findIndex(([key]) => typeof key === 'string' && key.startsWith(requestId + ':'))
    if (existing !== -1) {
      if (keys[existing][0] !== requestKey) return { conflict: true }

      const reference = referenceRange.values?.[existing]?.[0]
      if (!/^[A-Z0-9]{2,12}-[A-F0-9]{16}$/.test(reference || '')) throw new Error('storage_reference')
      return { reference, isNew: false }
    }

    const reference = prefix + '-' + Utilities.getUuid().replace(/-/g, '').slice(-16).toUpperCase()
    const date = Utilities.formatDate(new Date(), timezone, 'yyyy-MM-dd HH:mm:ss Z')
    const status = usesLegacyHeaders ? 'New' : ENQUIRY_STATUSES.New
    const result = values.append({
      values: [[reference, date, data.fullName, data.phone, data.email, data.courseLabel, data.message, status, '', requestKey]],
    }, spreadsheetId, ENQUIRY_TAB + '!A1:J', {
      valueInputOption: 'RAW',
      insertDataOption: 'OVERWRITE',
    })
    if (result.updates?.updatedRows !== 1) throw new Error('storage_result')
    return { reference, isNew: true }
  } finally {
    try {
      lock.releaseLock()
    } catch {
      console.error('enquiry_lock_release_failed')
    }
  }
}
