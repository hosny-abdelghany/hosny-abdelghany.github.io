/* exam-report.js — إرسال نتيجة الامتحان لمستر حسني تلقائي.
   الاستخدام في أي صفحة امتحان (قالب موحّد):
     1) <script src="assets/exam-report-config.js?v=1"></script>
     2) <script src="assets/exam-report.js?v=1"></script>
     3) بعد ما تحسب الدرجة:
        ExamReport.send({
          student: "أحمد",        // اسم الطالب
          grade: "خامسة ابتدائي", // الصف
          unit: "الوحدة الأولى — Food, Nature, and Culture",
          level: "متوسط",         // المستوى (لو فيه مستويات)
          score: 18,              // الدرجة
          total: 30,              // من كام
          totalText: "ثلاثين",    // اختياري: الدرجة النهائية بالحروف
          wrong: 12,              // عدد الغلط
          page: "quiz-p5-u1.html" // اسم الصفحة
        }).then(function (r) { ... });  // r.ok = اتبعتت ولا لأ
     ExamReport.manualLink({...}) بيرجّع لينك واتساب فيه نفس الرسالة. */
window.ExamReport = (function () {
  var CFG = window.EXAM_REPORT_CONFIG || {};
  var AR = "٠١٢٣٤٥٦٧٨٩";

  function ar(n) {
    return String(n).split("").map(function (c) {
      return /[0-9]/.test(c) ? AR[+c] : c;
    }).join("");
  }

  function stamp() {
    var d = new Date();
    try {
      return new Intl.DateTimeFormat("ar-EG", {
        timeZone: "Africa/Cairo",
        weekday: "long", day: "numeric", month: "long", year: "numeric",
        hour: "numeric", minute: "2-digit"
      }).format(d);
    } catch (e) {
      return d.toISOString();
    }
  }

  function buildMessage(p) {
    p = p || {};
    var lines = [];
    lines.push("نتيجة امتحان إلكتروني");
    if (p.grade || CFG.grade) lines.push("الصف: " + (p.grade || CFG.grade));
    if (p.unit) lines.push("الوحدة: " + p.unit);
    if (p.level) lines.push("المستوى: " + p.level);
    lines.push("الطالب: " + (p.student || "من غير اسم"));
    lines.push("الدرجة: " + ar(p.score) + " من " + (p.totalText || ar(p.total)));
    lines.push("عدد الغلط: " + ar(p.wrong));
    lines.push("التاريخ: " + stamp());
    if (p.page) lines.push("الصفحة: " + p.page);
    return lines.join("\n");
  }

  function manualLink(p) {
    var url = "https://wa.me/" + (CFG.phone || "") +
      "?text=" + encodeURIComponent(buildMessage(p)).replace(/%20/g, "+");
    return url;
  }

  /* بنبعت JSON بنوع محتوى بسيط (text/plain) عشان المتصفح مايعملش preflight،
     و Apps Script بيقرا نفس المحتوى عادي من e.postData.contents */
  function postJson(url, obj) {
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(obj)
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text().then(function (t) {
        var body = {};
        try { body = JSON.parse(t); } catch (e) { body = {}; }
        if (body && body.ok === false) {
          var err = new Error(body.error || "السيرفر رفض النتيجة");
          err.serverError = true;
          throw err;
        }
        return body;
      });
    });
  }

  /* إشعار فوري على الموبايل عن طريق ntfy.sh — من غير حساب ومن غير مفتاح في الصفحة */
  function viaNtfy(text) {
    if (!CFG.ntfyTopic) return Promise.resolve(false);
    return fetch("https://ntfy.sh/" + CFG.ntfyTopic, {
      method: "POST",
      headers: {
        "Title": "Exam result",
        "Priority": "default",
        "Tags": "memo"
      },
      body: text
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return true;
    });
  }

  /* سيرفر وسيط اختياري (Apps Script أو غيره) — بيستقبل كل البيانات كـ JSON */
  function viaWebhook(text, p) {
    if (!CFG.webhook) return Promise.resolve(false);
    return postJson(CFG.webhook, {
      token: CFG.reportToken || "",
      text: text,
      student: p.student || "",
      grade: p.grade || CFG.grade || "",
      unit: p.unit || "",
      level: p.level || "",
      score: p.score,
      total: p.total,
      wrong: p.wrong,
      page: p.page || ""
    }).then(function () { return true; });
  }

  function send(p) {
    var text = buildMessage(p);
    var jobs = [];
    if (CFG.webhook) jobs.push({ name: "webhook", run: viaWebhook(text, p) });
    if (CFG.ntfyTopic) jobs.push({ name: "ntfy", run: viaNtfy(text) });
    if (!jobs.length) {
      return Promise.resolve({ ok: false, reason: "not-configured", text: text, channels: [] });
    }
    return Promise.all(jobs.map(function (j) {
      return j.run.then(function () {
        return { name: j.name, ok: true };
      }).catch(function (e) {
        return { name: j.name, ok: false, error: String((e && e.message) || e) };
      });
    })).then(function (res) {
      return {
        ok: res.some(function (r) { return r.ok; }),
        text: text,
        channels: res
      };
    });
  }

  return { send: send, buildMessage: buildMessage, manualLink: manualLink, config: CFG };
})();
