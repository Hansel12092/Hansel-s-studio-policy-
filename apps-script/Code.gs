// Receives the parent questionnaire from questionnaire.html.
// Each submission becomes a row in the "Responses" tab and is emailed to NOTIFY_EMAIL.
// Setup and update steps: see README.md.

const NOTIFY_EMAIL = 'tanghansel@gmail.com';
const SHEET_NAME = 'Responses';

// Same names as the form fields, in the order the columns appear in the Sheet.
// Once real answers are in the Sheet, add new fields at the END only,
// so existing answers stay under the right column.
const FIELDS = [
  // 1. About your child
  'Student name', 'Age', 'Previous music experience', 'Other activities', 'What they enjoy',
  // 2. Contact details
  'Parent name', 'Parent phone', 'Parent email', 'Lesson type', 'Second parent',
  'OK to message', 'OK with lesson updates',
  // 3. Daily routine and practice
  'Typical weekday', 'Best practice time', 'Realistic practice', 'Instrument at home',
  // 4. Goals and commitment
  'Why piano', 'One-year goal', 'Exams', 'Keeping going in slow stretches',
  // 5. Handling challenges
  'When things get hard', 'What helps them push through', 'Reaction to feedback',
  'How parent helps', 'OK to hold back',
  // 6. Music they love
  'Favourite music', 'Dream song', 'Music at home',
  // 7. Technology
  'Devices', 'OK with recording and app', 'Screen-time rules',
  // 8. Anything else
  'How they learn', 'Anything else'
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const params = readParams(e);
    const value = function (name) { return params[name] ? params[name].join(', ') : ''; };

    const sheet = getSheet();
    sheet.appendRow([new Date()].concat(FIELDS.map(value)));

    const student = value('Student name') || 'new student';
    const lessonType = value('Lesson type');
    const body = FIELDS
      .filter(function (name) { return value(name) !== ''; })
      .map(function (name) { return name + ':\n' + value(name); })
      .join('\n\n');
    const message = {
      to: NOTIFY_EMAIL,
      subject: 'New student questionnaire: ' + student + (lessonType ? ' (' + lessonType + ')' : ''),
      body: body + '\n\nAll answers: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
    };
    // Hitting Reply in Gmail goes straight to the parent.
    const parentEmail = value('Parent email');
    if (parentEmail.indexOf('@') > 0) {
      message.replyTo = parentEmail;
    }
    MailApp.sendEmail(message);

    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

// Returns the Responses tab, creating it and keeping its header row in step with FIELDS.
function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  const header = ['Submitted'].concat(FIELDS);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(header);
  } else {
    sheet.getRange(1, 1, 1, sheet.getMaxColumns()).clearContent();
    sheet.getRange(1, 1, 1, header.length).setValues([header]);
  }
  sheet.setFrozenRows(1);
  return sheet;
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

// Run from the editor to update the header row and send yourself a test email.
function testSetup() {
  doPost({ parameters: {
    'Student name': ['Test student'], 'Parent name': ['Test parent'],
    'Parent phone': ['604-555-0100'], 'Lesson type': ['In-home']
  } });
}
