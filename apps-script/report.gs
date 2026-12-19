/**
 * استقبال نتائج الامتحانات من موقع مستر حسني — النسخة ٣.
 * ملف واحد بيتلصق في Apps Script جوه الشيت، ويترفع Web app.
 * اللي بيعمله: يستقبل نتيجة، يتأكد من صحتها، يسجّلها في الشيت، يبعت إيميل
 * لصاحب الحساب (المضمون)، وبعد كده يحاول يبعت واتساب كمان (زيادة، best effort).
 *
 * مفيش أي بيانات بتتخزن أكتر من: التاريخ، الصف، الوحدة، المستوى، اسم الطالب،
 * الدرجة، من كام، عدد الغلط، اسم الصفحة.
 *
 * ملاحظة أمان: التوكن اللي تحت حماية خفيفة بس — لأنه موجود في كود صفحة الموقع
 * العام، أي حد فاتح الصفحة يقدر يشوفه. هو بيمنع الطلبات العشوائية والاسكانرز،
 * لكنه مش أمان حقيقي. الحماية الحقيقية إن السيرفر بيرفض أي بيانات مش منطقية،
 * وبيمنع التكرار والإغراق.
 *
 * مفتاح الواتساب مش هنا ومش في الموقع: بيتحفظ في Script Properties
 * (Project Settings ← Script properties) بالاسمين CMB_PHONE و CMB_KEY.
 */

var SHEET_NAME = "نتائج الامتحانات";

/* نفس القيمة لازم تكون في assets/exam-report-config.js في خانة reportToken */
var SHARED_TOKEN = "CHANGE-ME-TO-A-RANDOM-VALUE";

/* حدود الاستخدام */
var MAX_PER_HOUR = 30;      // أقصى عدد نتايج في الساعة
var DUP_WINDOW_SEC = 60;    // نفس الطالب ونفس الامتحان: نتيجة واحدة كل ٦٠ ثانية
var MAX_NAME = 40;          // أقصى طول لاسم الطالب

/* لو فتحت لينك الـ Web app في المتصفح هتشوف الرسالة دي — يعني التركيب تمام */
function doGet() {
  return reply(true, "الشيت جاهز — بيستقبل نتائج الامتحانات (نسخة ٣).");
}

function doPost(e) {
  var body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return reply(false, "الطلب مش صيغة JSON صحيحة");
  }

  if (!body || String(body.token || "") !== SHARED_TOKEN) {
    return reply(false, "التوكن غير مطابق");
  }

  var checked = validate(body);
  if (!checked.ok) return reply(false, checked.error);
  var d = checked.data;

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return reply(false, "الشيت مشغول دلوقتي، جرّب تاني بعد لحظة");
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) {
      return reply(false, "السكربت مش مربوط بالشيت. اعمله من Extensions ← Apps Script جوه الشيت نفسه.");
    }
    var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(["التاريخ", "الصف", "الوحدة", "المستوى", "الطالب", "الدرجة", "من", "الغلط", "الصفحة"]);
    }

    var rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 9).getValues() : [];
    var now = new Date();
    var inLastHour = 0;
    var duplicate = false;
    for (var i = 0; i < rows.length; i += 1) {
      var t = rows[i][0] instanceof Date ? rows[i][0] : new Date(rows[i][0]);
      if (!(t instanceof Date) || isNaN(t.getTime())) continue;
      var age = (now.getTime() - t.getTime()) / 1000;
      if (age >= 0 && age <= 3600) inLastHour += 1;
      if (age >= 0 && age <= DUP_WINDOW_SEC &&
          String(rows[i][4]).trim() === d.student &&
          String(rows[i][8]) === d.page) {
        duplicate = true;
      }
    }
    if (duplicate) return reply(false, "نفس النتيجة اتبعتت قبل كده بثواني — مش هتتسجل تاني");
    if (inLastHour >= MAX_PER_HOUR) return reply(false, "عدد النتايج في آخر ساعة تعدّى الحد المسموح");

    sh.appendRow([now, d.grade, d.unit, d.level, d.student, d.score, d.total, d.wrong, d.page]);
    sh.getRange(sh.getLastRow(), 1).setNumberFormat("yyyy-mm-dd hh:mm");

    var text = buildText(d, now);

    /* ١) الإيميل — ده القناة المضمونة. لو وقع، الرد كله فشل. */
    try {
      MailApp.sendEmail({
        to: Session.getEffectiveUser().getEmail(),
        subject: "نتيجة " + d.student + " — " + d.grade,
        body: text
      });
    } catch (mailErr) {
      return reply(false, "النتيجة اتسجلت في الشيت، لكن الإيميل مااتبعتش. راجع صلاحية الإيميل في السكربت.");
    }

    /* ٢) الواتساب — زيادة، ومش بيأثر على نجاح الرد */
    var wa = sendWhatsApp(text);

    return reply(
      true,
      wa.ok
        ? "تم تسجيل النتيجة وإرسال الإيميل والواتساب"
        : "تم تسجيل النتيجة وإرسال الإيميل. الواتساب: " + wa.note,
      { whatsapp: wa.ok, whatsappNote: wa.note }
    );
  } finally {
    lock.releaseLock();
  }
}

/* نص الرسالة — بيتبني على السيرفر من الحقول المتحققة، مش من نص جاي من المتصفح */
function buildText(d, now) {
  return "نتيجة امتحان إلكتروني\n" +
    "الصف: " + d.grade + "\n" +
    "الوحدة: " + d.unit + "\n" +
    "المستوى: " + d.level + "\n" +
    "الطالب: " + d.student + "\n" +
    "الدرجة: " + d.score + " من " + d.total + "\n" +
    "عدد الغلط: " + d.wrong + "\n" +
    "التاريخ: " + Utilities.formatDate(now, "Africa/Cairo", "yyyy-MM-dd HH:mm") + "\n" +
    "الصفحة: " + d.page;
}

/* إرسال واتساب عن طريق CallMeBot — المفتاح والرقم من Script Properties */
function sendWhatsApp(text) {
  var props = PropertiesService.getScriptProperties();
  var phone = props.getProperty("CMB_PHONE");
  var key = props.getProperty("CMB_KEY");
  if (!phone || !key) {
    return { ok: false, note: "مش متفعّل (مفيش CMB_PHONE و CMB_KEY في Script properties)" };
  }
  try {
    var url = "https://api.callmebot.com/whatsapp.php" +
      "?phone=" + encodeURIComponent(phone) +
      "&text=" + encodeURIComponent(text) +
      "&apikey=" + encodeURIComponent(key);
    var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    var code = res.getResponseCode();
    var body = String(res.getContentText() || "");
    if (code === 200 && !/error|invalid|denied|not allowed|blocked|full/i.test(body)) {
      return { ok: true, note: "" };
    }
    return { ok: false, note: "فشل (HTTP " + code + ")" };
  } catch (err) {
    return { ok: false, note: "فشل (" + (err && err.message ? err.message : "خطأ") + ")" };
  }
}

/* التحقق من البيانات الجاية من المتصفح — مفيش ثقة في أي حقل */
function validate(b) {
  var student = String(b.student || "").trim();
  if (!student) return { ok: false, error: "اسم الطالب ناقص" };
  if (student.length > MAX_NAME) return { ok: false, error: "اسم الطالب أطول من " + MAX_NAME + " حرف" };

  var score = Number(b.score);
  var total = Number(b.total);
  var wrong = Number(b.wrong);
  if (!isFinite(score) || !isFinite(total)) return { ok: false, error: "الدرجة والمجموع لازم يكونوا أرقام" };
  if (total <= 0 || total > 200) return { ok: false, error: "المجموع غير منطقي" };
  if (score < 0 || score > total) return { ok: false, error: "الدرجة خارج النطاق" };
  if (!isFinite(wrong) || wrong < 0 || wrong > total) return { ok: false, error: "عدد الغلط غير منطقي" };

  var page = String(b.page || "").trim();
  if (!page) return { ok: false, error: "اسم الصفحة ناقص" };

  return {
    ok: true,
    data: {
      student: student,
      grade: String(b.grade || "").slice(0, 40),
      unit: String(b.unit || "").slice(0, 120),
      level: String(b.level || "").slice(0, 40),
      score: Math.round(score),
      total: Math.round(total),
      wrong: Math.round(wrong),
      page: page.slice(0, 60)
    }
  };
}

function reply(ok, message, extra) {
  var out = ok ? { ok: true, message: message } : { ok: false, error: message };
  if (extra) {
    for (var k in extra) {
      if (Object.prototype.hasOwnProperty.call(extra, k)) out[k] = extra[k];
    }
  }
  return ContentService
    .createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}
