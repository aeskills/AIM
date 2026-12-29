/**
 * Google Apps Script for DAV X Adobe Express for Education Portal
 *
 * Setup Instructions:
 * 1. Open your Google Sheet for DAV Student Responses.
 * 2. Click Extensions > Apps Script.
 * 3. Delete any default code and paste this entire script.
 * 4. Row 1 headers will be created automatically if the sheet is empty, or you can pre-fill Row 1:
 *    A: Timestamp
 *    B: Name of the Student
 *    C: Name of the School
 *    D: Grade / Class
 *    E: Section
 *    F: Consent Agreed
 *    G: Activity 1 Link (Generate Image)
 *    H: Activity 2 Link (Comic Strip)
 *    I: Activity 3 Link (Animate Character)
 *    J: Certificate Downloaded
 *    K: Submission ID
 * 5. Click Save.
 * 6. Click Deploy > New deployment > Select type: "Web app".
 * 7. Set "Execute as": "Me" and "Who has access": "Anyone". Click Deploy.
 * 8. Copy the Web app URL (ending in /exec) and paste it into DAV_CONFIG.googleScriptUrl inside DAV/dav.js.
 */

// Optional: Leave blank if created via Google Sheet > Extensions > Apps Script.
// If created as a standalone script at script.google.com, paste your Google Sheet ID below.
var SHEET_ID = "";

var HEADERS = [
  "Timestamp",
  "Name of the Student",
  "Name of the School",
  "Grade / Class",
  "Section",
  "Consent Agreed",
  "Activity 1 Link (Generate Image)",
  "Activity 2 Link (Comic Strip)",
  "Activity 3 Link (Animate Character)",
  "Certificate Downloaded",
  "Submission ID"
];

function getTargetSheet() {
  var ss = SHEET_ID
    ? SpreadsheetApp.openById(SHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error("No active Google Sheet found. Either open Apps Script from your Google Sheet (Extensions > Apps Script) or paste your Sheet ID into SHEET_ID.");
  }
  return ss.getActiveSheet();
}

/**
 * Optional one-click setup function: safe to click "Run" on inside Apps Script editor
 * to authorize permissions and initialize Row 1 headers.
 */
function setupSheet() {
  var sheet = getTargetSheet();
  ensureHeaders(sheet);
}

function ensureHeaders(sheet) {
  sheet = sheet || getTargetSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
}

function doGet(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var sheet = getTargetSheet();
    ensureHeaders(sheet);

    var params = (e && e.parameter) ? e.parameter : {};
    var action = params.action || "";

    if (action === "submitDavWork") {
      var submissionId = (params.submissionId || Utilities.getUuid()).toString().trim();
      var downloaded = (params.certificateDownloaded || "No").toString().trim();

      var newRow = [
        new Date(),
        (params.name || "").toString().trim(),
        (params.school || "").toString().trim(),
        (params.grade || "").toString().trim(),
        (params.section || "").toString().trim(),
        (params.consent || "Yes").toString().trim(),
        (params.link1 || "").toString().trim(),
        (params.link2 || "").toString().trim(),
        (params.link3 || "").toString().trim(),
        downloaded === "Yes" ? "Yes" : "No",
        submissionId
      ];

      sheet.appendRow(newRow);
      return makeJSONResponse({ success: true, submissionId: submissionId }, e);
    }

    if (action === "markDownloaded") {
      var targetId = (params.submissionId || "").toString().trim();
      if (!targetId) {
        return makeJSONResponse({ success: false, error: "Missing submissionId" }, e);
      }

      var data = sheet.getDataRange().getValues();
      var updated = false;
      for (var i = data.length - 1; i >= 1; i--) {
        if ((data[i][10] || "").toString().trim() === targetId) {
          // Column J (10th column, 1-indexed) = Certificate Downloaded
          sheet.getRange(i + 1, 10).setValue("Yes");
          updated = true;
          break;
        }
      }

      return makeJSONResponse({ success: true, updated: updated, submissionId: targetId }, e);
    }

    return makeJSONResponse({ success: false, error: "Invalid action" }, e);
  } catch (err) {
    return makeJSONResponse({ success: false, error: err.toString() }, e);
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    var sheet = getTargetSheet();
    ensureHeaders(sheet);

    var payload = (e && e.parameter) ? Object.assign({}, e.parameter) : {};
    if (e && e.postData && e.postData.contents) {
      try {
        var jsonBody = JSON.parse(e.postData.contents);
        Object.keys(jsonBody).forEach(function (k) {
          if (payload[k] === undefined) payload[k] = jsonBody[k];
        });
      } catch (parseErr) {}
    }

    var action = payload.action || "submitDavWork";

    if (action === "markDownloaded") {
      var targetId = (payload.submissionId || "").toString().trim();
      var data = sheet.getDataRange().getValues();
      var updated = false;
      for (var i = data.length - 1; i >= 1; i--) {
        if ((data[i][10] || "").toString().trim() === targetId) {
          sheet.getRange(i + 1, 10).setValue("Yes");
          updated = true;
          break;
        }
      }
      return makeJSONResponse({ success: true, updated: updated, submissionId: targetId }, e);
    }

    var submissionId = (payload.submissionId || Utilities.getUuid()).toString().trim();
    var newRow = [
      new Date(),
      (payload.name || "").toString().trim(),
      (payload.school || "").toString().trim(),
      (payload.grade || "").toString().trim(),
      (payload.section || "").toString().trim(),
      (payload.consent || "Yes").toString().trim(),
      (payload.link1 || "").toString().trim(),
      (payload.link2 || "").toString().trim(),
      (payload.link3 || "").toString().trim(),
      (payload.certificateDownloaded === "Yes") ? "Yes" : "No",
      submissionId
    ];

    sheet.appendRow(newRow);
    return makeJSONResponse({ success: true, submissionId: submissionId }, e);
  } catch (err) {
    return makeJSONResponse({ success: false, error: err.toString() }, e);
  } finally {
    lock.releaseLock();
  }
}

function makeJSONResponse(obj, e) {
  var prefix = e && e.parameter && e.parameter.prefix;
  var jsonString = JSON.stringify(obj);

  if (prefix) {
    return ContentService.createTextOutput(prefix + "(" + jsonString + ")")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(jsonString)
    .setMimeType(ContentService.MimeType.JSON);
}
