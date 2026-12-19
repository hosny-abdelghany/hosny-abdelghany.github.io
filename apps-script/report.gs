/**
 * استقبال نتائج الامتحانات من موقع مستر حسني.
 * الكود ده بيتحط في Google Apps Script ويترفع كـ Web App، وبعدها اللينك بيتحط
 * في assets/exam-report-config.js في خانة webhook.
 * اللي بيعمله: يسجّل كل نتيجة في شيت جوجل، ويبعت إيميل بالمحتوى،
 * ولو حبيت يبعت واتساب كمان عن طريق CallMeBot (المفتاح بيتخزن هنا في السكربت،
 * مش في صفحة الموقع).
 */

var SHEET_NAME = "نتائج الامتحانات";

function doPost(e) {
  var data = {};
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    data = {};
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(["التاريخ", "الصف", "الوحدة", "المستوى", "الطالب", "الدرجة", "من", "الغلط", "الصفحة"]);
  }
  var when = Utilities.formatDate(new Date(), "Africa/Cairo", "yyyy-MM-dd HH:mm");
  sh.appendRow([
    when,
    data.grade || "",
    data.unit || "",
    data.level || "",
    data.student || "",
    data.score,
    data.total,
    data.wrong,
    data.page || ""
  ]);

  var text = data.text || ("نتيجة " + (data.student || "") + " — " + (data.score || "") + " من " + (data.total || ""));

  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: "نتيجة " + (data.student || "طالب") + " — " + (data.grade || ""),
      body: text
    });
  } catch (err) {}

  try {
    var props = PropertiesService.getScriptProperties();
    var key = props.getProperty("CMB_KEY");
    var phone = props.getProperty("CMB_PHONE");
    if (key && phone) {
      UrlFetchApp.fetch(
        "https://api.callmebot.com/whatsapp.php?phone=" + encodeURIComponent(phone) +
        "&text=" + encodeURIComponent(text) + "&apikey=" + encodeURIComponent(key),
        { muteHttpExceptions: true }
      );
    }
  } catch (err) {}

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
