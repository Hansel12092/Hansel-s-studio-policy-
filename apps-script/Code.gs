// Receives the parent questionnaire from questionnaire.html.
// Each submission becomes a row in the "Responses" tab and is emailed to NOTIFY_EMAIL.
// Setup: Extensions > Apps Script in a new Google Sheet, paste this, then Deploy > New deployment > Web app
// (Execute as: Me, Who has access: Anyone). Copy the web app URL into SCRIPT_URL in questionnaire.html.

const NOTIFY_EMAIL = 'tanghansel@gmail.com';
const SHEET_NAME = 'Responses';

// Same names, same order as the form fields.
const FIELDS = [
  'Student name', 'Age', 'Parent name', 'Parent email',
  'Previous music experience', 'Other activities', 'What they enjoy',
  'Typical weekday', 'Best practice time', 'Realistic practice', 'Instrument at home',
  'Why piano', 'One-year goal', 'Exams', 'Keeping going in slow stretches',
  'When things get hard', 'What helps them push through', 'Reaction to feedback',
  'How parent helps', 'OK to hold back',
  'Favourite music', 'Dream song', 'Music at home',
  'Devices', 'OK with recording and app', 'Screen-time rules', 'Preferred contact',
  'How they learn', 'Anything else',
  // Added later, kept at the end so existing columns stay in place.
  'Parent phone', 'Phone on WhatsApp', 'Best times to reach', 'Second parent',
  'Emergency contact', 'OK to message', 'OK with lesson updates'
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const params = readParams(e);
    const value = function (name) { return params[name] ? params[name].join(', ') : ''; };

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }
    const header = ['Submitted'].concat(FIELDS);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(header);
      sheet.setFrozenRows(1);
    } else {
      // Keeps the header row in step when fields are added.
      sheet.getRange(1, 1, 1, header.length).setValues([header]);
    }
    sheet.appendRow([new Date()].concat(FIELDS.map(value)));

    const student = value('Student name') || 'new student';
    const body = FIELDS
      .filter(function (name) { return value(name) !== ''; })
      .map(function (name) { return name + ':\n' + value(name); })
      .join('\n\n');
    MailApp.sendEmail(NOTIFY_EMAIL, 'First lesson questionnaire: ' + student, body + '\n\nAll answers: ' + ss.getUrl());

    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

// Reads the form answers from the raw POST body (URL-encoded), falling back to e.parameters.
function readParams(e) {
  const out = {};
  const body = e && e.postData && e.postData.contents;
  if (body) {
    body.split('&').forEach(function (pair) {
      if (!pair) return;
      const i = pair.indexOf('=');
      const k = decodeURIComponent((i < 0 ? pair : pair.slice(0, i)).replace(/\+/g, ' '));
      const v = i < 0 ? '' : decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' '));
      (out[k] = out[k] || []).push(v);
    });
    return out;
  }
  return (e && e.parameters) || {};
}

// Run this once from the editor to approve permissions and send yourself a test email.
function testSetup() {
  doPost({ parameters: { 'Student name': ['Test student'], 'Parent name': ['Test parent'] } });
}
