// Run from the Apps Script editor as the owner of the dedicated spreadsheet.
function setupEnquirySheet() {
  const settings = PropertiesService.getScriptProperties().getProperties()
  if (!SPREADSHEET_ID.test(settings.SPREADSHEET_ID || '')) throw new Error('Set SPREADSHEET_ID first.')
  const spreadsheet = SpreadsheetApp.openById(settings.SPREADSHEET_ID)
  const sheet = spreadsheet.getSheetByName(ENQUIRY_TAB) || spreadsheet.insertSheet(ENQUIRY_TAB)
  const header = sheet.getRange(1, 1, 1, ENQUIRY_HEADERS.length)
  const [existingHeader] = header.getValues()
  const lastRow = sheet.getLastRow()
  if (lastRow && !matchesHeaders_(existingHeader, ENQUIRY_HEADERS) &&
      !matchesHeaders_(existingHeader, LEGACY_ENQUIRY_HEADERS)) {
    throw new Error('Use an empty Enquiries tab or an existing SvetAuto Enquiries tab.')
  }

  spreadsheet.setSpreadsheetTimeZone(settings.TIMEZONE || 'Europe/Sofia')
  if (!lastRow) header.setFontWeight('bold').setBackground('#163655').setFontColor('#ffffff')
  sheet.setFrozenRows(1)
  sheet.setRowHeight(1, 32)
  sheet.getRange('A2:J').setNumberFormat('@').setVerticalAlignment('top')
  sheet.getRange('G2:G').setWrap(true)
  sheet.getRange('I2:I').setWrap(true)
  const widths = [245, 190, 185, 140, 230, 215, 340, 160, 320]
  widths.forEach((width, index) => {
    sheet.setColumnWidth(index + 1, width)
  })

  const status = sheet.getRange('H2:H')
  const colors = {
    [ENQUIRY_STATUSES.New]: ['#dbeafe', '#1e40af'],
    [ENQUIRY_STATUSES.Contacted]: ['#ffedd5', '#9a3412'],
    [ENQUIRY_STATUSES.Enrolled]: ['#dcfce7', '#166534'],
    [ENQUIRY_STATUSES.Lost]: ['#fee2e2', '#991b1b'],
  }
  status.setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(Object.keys(colors), true).setAllowInvalid(false).build())
  if (lastRow > 1) {
    const existingStatuses = sheet.getRange(2, 8, lastRow - 1, 1)
    for (const [english, bulgarian] of Object.entries(ENQUIRY_STATUSES)) {
      existingStatuses.createTextFinder(english).matchEntireCell(true).matchCase(true)
        .matchFormulaText(true).replaceAllWith(bulgarian)
    }
  }
  header.setValues([ENQUIRY_HEADERS])
  sheet.setConditionalFormatRules(Object.entries(colors).map(([label, [background, foreground]]) =>
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(label)
      .setBackground(background).setFontColor(foreground).setRanges([status]).build()))
  if (!sheet.getFilter()) sheet.getRange('A:J').createFilter()

  const description = 'SvetAuto request key'
  const protection = sheet.getProtections(SpreadsheetApp.ProtectionType.RANGE)
    .find((item) => item.getDescription() === description) || sheet.getRange('J:J').protect()
  const owner = Session.getEffectiveUser()
  protection.setDescription(description).setWarningOnly(false).addEditor(owner)
  protection.removeEditors(protection.getEditors().filter((user) => user.getEmail() !== owner.getEmail()))
  if (protection.canDomainEdit()) protection.setDomainEdit(false)
  sheet.hideColumns(10)
}
