const ENQUIRY_EMAIL_COPY = {
  bg: {
    ownerSubject: 'Ново запитване за курс',
    studentSubject: 'Получихме запитването ти',
    ownerGreeting: 'Здравейте,',
    ownerIntro: 'Нов кандидат-курсист изпрати запитване през сайта ви.',
    ownerFollowUp: 'Моля, свържете се с кандидат-курсиста, за да обсъдите записването.',
    studentGreeting: (firstName) => `Здравей, ${firstName},`,
    studentThanks: 'Благодарим ти за интереса към нашата автошкола.',
    studentConfirmation: (course) => `Получихме запитването ти за курс „${course}“. Член на екипа ни ще се свърже с теб, за да обсъдите следващите стъпки.`,
    signoff: 'Поздрави,',
    reference: 'Референтен номер',
    name: 'Име и фамилия',
    phone: 'Телефон',
    email: 'Имейл',
    course: 'Категория',
    message: 'Съобщение',
    sheet: 'Вижте запитванията',
    website: 'Уебсайт',
    empty: 'Няма съобщение.',
  },
  en: {
    ownerSubject: 'New driving course enquiry',
    studentSubject: 'We received your enquiry',
    ownerGreeting: 'Hello,',
    ownerIntro: 'A prospective student has submitted an enquiry through your website.',
    ownerFollowUp: 'Please contact the student to discuss enrolment.',
    studentGreeting: (firstName) => `Hello, ${firstName},`,
    studentThanks: 'Thank you for your interest in our driving school.',
    studentConfirmation: (course) => `We received your enquiry for ${course}. A member of our team will contact you to discuss the next steps.`,
    signoff: 'Kind regards,',
    reference: 'Reference',
    name: 'Full name',
    phone: 'Phone',
    email: 'Email',
    course: 'Category',
    message: 'Message',
    sheet: 'View student enquiries',
    website: 'Website',
    empty: 'No message provided.',
  },
}

function notifyEnquiry_(settings, data, reference) {
  const mode = settings.EMAIL_MODE || 'disabled'
  if (mode === 'disabled') return
  if (mode !== 'test' && mode !== 'live') {
    console.error('enquiry_email_configuration_invalid')
    return
  }

  const copy = settings.LANGUAGE === 'en' ? ENQUIRY_EMAIL_COPY.en : ENQUIRY_EMAIL_COPY.bg
  try {
    const spreadsheetUrl = 'https://docs.google.com/spreadsheets/d/' + settings.SPREADSHEET_ID + '/edit'
    const sections = [
      enquiryParagraph_(copy.ownerGreeting),
      enquiryParagraph_(copy.ownerIntro),
      enquiryDetails_([
        [copy.name, data.fullName],
        [copy.phone, data.phone],
        [copy.email, data.email],
        [copy.course, data.courseLabel],
        [copy.reference, reference],
        [copy.message, data.message || copy.empty],
      ]),
      enquiryParagraph_(copy.ownerFollowUp),
      {
        text: copy.sheet + ': ' + spreadsheetUrl,
        html: '<p style="margin:0"><a href="' + enquiryHtml_(spreadsheetUrl) +
          '" style="color:#9bc1ff;text-decoration:underline">' + enquiryHtml_(copy.sheet) + '</a></p>',
      },
    ]
    sendEnquiryEmail_(settings, settings.OWNER_EMAIL, copy.ownerSubject + ' — ' + data.courseLabel, sections)
  } catch {
    console.error('enquiry_owner_email_failed')
  }

  try {
    const [firstName] = data.fullName.trim().split(/\s+/)
    const businessName = requiredLine_(settings.BUSINESS_NAME)
    const sections = [
      enquiryParagraph_(copy.studentGreeting(firstName)),
      enquiryParagraph_(copy.studentThanks),
      enquiryParagraph_(copy.studentConfirmation(data.courseLabel)),
      enquiryDetails_([[copy.reference, reference]]),
      {
        text: copy.signoff + '\n' + businessName,
        html: '<p style="margin:0 0 16px">' + enquiryHtml_(copy.signoff) + '<br><strong>' +
          enquiryHtml_(businessName) + '</strong></p>',
      },
      enquiryDetails_([
        [copy.phone, requiredLine_(settings.BUSINESS_PHONE)],
        [copy.email, requiredLine_(settings.REPLY_TO_EMAIL)],
        [copy.website, requiredLine_(settings.WEBSITE_URL)],
      ]),
    ]
    const recipient = mode === 'test' ? settings.OWNER_EMAIL : data.email
    sendEnquiryEmail_(settings, recipient, copy.studentSubject, sections)
  } catch {
    console.error('enquiry_student_email_failed')
  }
}

function requiredLine_(value) {
  if (!value || /[\u0000-\u001f\u007f]/.test(value)) throw new Error('mail_configuration')
  return value
}

function singleEmail_(value) {
  if (!/^[^\s,@<>;]+@[^\s,@<>;]+\.[^\s,@<>;]+$/.test(value || '')) {
    throw new Error('mail_address')
  }
  return value
}

function enquiryHtml_(value) {
  const escape = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
  return value.replace(/[&<>"']/g, (character) => escape[character]).replace(/\r\n|\r|\n/g, '<br>')
}

function enquiryParagraph_(text) {
  return { text, html: '<p style="margin:0 0 16px">' + enquiryHtml_(text) + '</p>' }
}

function enquiryDetails_(fields) {
  return {
    text: fields.map(([label, value]) => label + ': ' + value).join('\n'),
    html: '<div style="margin:0 0 16px">' + fields.map(([label, value]) =>
      '<p style="margin:0 0 6px"><strong>' + enquiryHtml_(label) + ':</strong> ' + enquiryHtml_(value) + '</p>'
    ).join('') + '</div>',
  }
}

function sendEnquiryEmail_(settings, recipient, subject, sections) {
  const html = sections.map((section) => section.html).join('')
  MailApp.sendEmail({
    to: singleEmail_(recipient),
    replyTo: singleEmail_(settings.REPLY_TO_EMAIL),
    name: requiredLine_(settings.BUSINESS_NAME),
    subject: (settings.EMAIL_MODE === 'test' ? '[TEST] ' : '') + requiredLine_(subject),
    body: sections.map((section) => section.text).join('\n\n'),
    htmlBody: '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" ' +
      'style="background:#191a24"><tr><td align="center" style="padding:16px">' +
      '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px">' +
      '<tr><td lang="' + (settings.LANGUAGE === 'en' ? 'en' : 'bg') + '" bgcolor="#272936" ' +
      'style="background:#272936;border:1px solid #3c3e4c;border-radius:16px;padding:24px;' +
      'font:16px/1.55 Arial,sans-serif;color:#e3e7f5;overflow-wrap:anywhere">' +
      html + '</td></tr></table></td></tr></table>',
  })
}
