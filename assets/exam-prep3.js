/* امتحان تالتة إعدادي — محرك الامتحان على نمط النماذج الاسترشادية للوزارة.
   بيقرا البنك من window.PREP3_PAPER (assets/prep3-paper.js) والإعدادات من window.EXAM_META.
   كل "نموذج جديد" بيجمع ورقة مختلفة من البنك: لكل قسم بيختار صيغة عشوائية من الصيغ المتاحة. */
(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).split("").map(function (c) { return /[0-9]/.test(c) ? AR[+c] : c; }).join(""); }
  var LETTERS = ["أ", "ب", "ج", "د"];
  var WA = "201123550672";
  var META = window.EXAM_META || {};
  var PAPER = window.PREP3_PAPER || { sections: [] };

  var stage = document.getElementById("qStage");
  var countEl = document.getElementById("qCount");
  var scoreEl = document.getElementById("qScore");
  var barFill = document.getElementById("barFill");

  var paper = null, student = "", si = 0, qi = 0, score = 0, answered = false, log = [], writing = "", started = false;

  function norm(s) {
    return String(s || "").toLowerCase()
      .replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"')
      .replace(/[.,!?;:()\[\]"'\-–—]/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function isAr(s) { return /[\u0600-\u06FF]/.test(String(s || "")); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function shuffle(a) {
    var b = a.slice(), i, j, t;
    for (i = b.length - 1; i > 0; i -= 1) { j = Math.floor(Math.random() * (i + 1)); t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }
  function autoTotal() {
    var t = 0;
    paper.forEach(function (s) { if (s.sec.scored !== false) t += s.sec.marks; });
    return t;
  }
  function paperTotal() {
    var t = 0;
    paper.forEach(function (s) { t += s.sec.marks; });
    return t;
  }

  function newPaper() {
    paper = PAPER.sections.map(function (sec) {
      var v = sec.variants[Math.floor(Math.random() * sec.variants.length)];
      var qs = v.map(function (q) {
        var c = {};
        for (var k in q) { if (Object.prototype.hasOwnProperty.call(q, k)) c[k] = q[k]; }
        if (c.t === "mcq") { c.opts = shuffle(c.o.slice()); c.right = c.opts.indexOf(c.a); }
        return c;
      });
      return { sec: sec, qs: qs };
    });
    si = 0; qi = 0; score = 0; answered = false; log = []; writing = "";
  }

  function curSec() { return paper[si]; }
  function curQ() { return curSec().qs[qi]; }
  function totalQuestions() { return paper.reduce(function (n, s) { return n + s.qs.length; }, 0); }
  function doneQuestions() {
    var n = 0;
    for (var i = 0; i < si; i += 1) { n += paper[i].qs.length; }
    return n + qi;
  }

  function setBar() {
    var t = totalQuestions(), d = doneQuestions();
    barFill.style.width = (t ? Math.round(d / t * 100) : 0) + "%";
  }

  function qText(txt) {
    var p = el("p", "q-text" + (isAr(txt) ? "" : " q-en"), txt);
    return p;
  }

  function sectionHead() {
    var s = curSec().sec;
    var box = el("div", "sec-head");
    box.appendChild(el("p", "sec-name", s.title));
    box.appendChild(el("p", "sec-meta", "القسم " + ar(si + 1) + " من " + ar(paper.length) + " · " + ar(s.marks) + " درجات" + (s.scored === false ? " · مش محسوب في الدرجة الآلية" : "")));
    return box;
  }

  function nextBtn(label) {
    var nb = plainBtn(label);
    nb.addEventListener("click", function () { advance(); });
    return nb;
  }

  function plainBtn(label) {
    var nb = el("button", "btn primary quiz-next", label || "السؤال التالي");
    nb.type = "button";
    return nb;
  }

  function advance() {
    answered = false;
    qi += 1;
    if (qi >= curSec().qs.length) {
      qi = 0; si += 1;
      if (si >= paper.length) { result(); return; }
    }
    question();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function start() {
    started = true;
    newPaper();
    scoreEl.style.display = "none";
    var cover = document.getElementById("examCover");
    if (cover) cover.style.display = "none";
    question();
  }

  function nameScreen() {
    stage.innerHTML = "";
    countEl.textContent = "قبل ما نبدأ";
    stage.appendChild(el("p", "q-text", "اكتب اسمك الأول عشان النتيجة تتبعت لمستر حسني باسمك."));
    var input = el("input", "name-input");
    input.type = "text"; input.id = "studentName"; input.placeholder = "اسمك (مثال: أحمد)";
    input.setAttribute("autocomplete", "off");
    stage.appendChild(input);
    var nb = el("button", "btn primary quiz-next", "ابدأ الامتحان");
    nb.type = "button"; nb.disabled = true;
    input.addEventListener("input", function () { nb.disabled = input.value.trim().length < 2; });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter" && input.value.trim().length >= 2) { e.preventDefault(); go(); } });
    nb.addEventListener("click", go);
    stage.appendChild(nb);
    function go() {
      if (input.value.trim().length < 2) return;
      student = input.value.trim();
      start();
    }
    setTimeout(function () { input.focus(); }, 60);
  }

  function question() {
    stage.innerHTML = "";
    var sec = curSec(), q = curQ();
    countEl.textContent = "سؤال " + ar(doneQuestions() + 1) + " من " + ar(totalQuestions());
    if (qi === 0) { stage.appendChild(sectionHead()); }
    setBar();
    var pass = null;
    for (var pi = qi; pi >= 0; pi -= 1) { if (curSec().qs[pi].passage) { pass = curSec().qs[pi]; break; } }
    if (pass) {
      var ps = el("div", "passage");
      if (pass.passageTitle) ps.appendChild(el("p", "passage-title", pass.passageTitle));
      ps.appendChild(el("p", "passage-body", pass.passage));
      stage.appendChild(ps);
    }
    if (q.ctx) stage.appendChild(el("p", "dialogue-line q-en", q.ctx));
    if (q.t === "mcq") return renderOpts(q);
    if (q.t === "tf") return renderTf(q);
    if (q.t === "fill") return renderFill(q);
    if (q.t === "write") return renderWrite(q);
  }

  function renderOpts(q) {
    stage.appendChild(qText(q.q));
    var list = el("div", "opts");
    q.opts.forEach(function (opt, i) {
      var b = el("button", "opt");
      b.type = "button";
      b.appendChild(el("span", "opt-letter", LETTERS[i]));
      b.appendChild(el("span", "opt-text" + (isAr(opt) ? "" : " q-en"), opt));
      b.addEventListener("click", function () { pickOpt(i, b); });
      list.appendChild(b);
    });
    stage.appendChild(list);
  }

  function pickOpt(i, btn) {
    if (answered) return;
    answered = true;
    var q = curQ();
    Array.prototype.forEach.call(stage.querySelectorAll(".opt"), function (b) { b.disabled = true; });
    btn.classList.add("picked");
    var ok = i === q.right;
    if (ok) score += 1;
    log.push({ sec: si, label: q.q, right: q.a, mine: q.opts[i], ok: ok });
    var nb = nextBtn(); stage.appendChild(nb); nb.focus();
  }

  function renderTf(q) {
    stage.appendChild(qText(q.q));
    var list = el("div", "opts");
    ["صح", "غلط"].forEach(function (opt, i) {
      var b = el("button", "opt");
      b.type = "button";
      b.appendChild(el("span", "opt-letter", LETTERS[i]));
      b.appendChild(el("span", "opt-text", opt));
      b.addEventListener("click", function () { pickTf(i === 0, b); });
      list.appendChild(b);
    });
    stage.appendChild(list);
  }

  function pickTf(isTrue, btn) {
    if (answered) return;
    answered = true;
    var q = curQ();
    Array.prototype.forEach.call(stage.querySelectorAll(".opt"), function (b) { b.disabled = true; });
    btn.classList.add("picked");
    var ok = isTrue === q.a;
    if (ok) score += 1;
    log.push({ sec: si, label: q.q, right: q.a ? "صح" : "غلط", mine: isTrue ? "صح" : "غلط", ok: ok });
    var nb = nextBtn(); stage.appendChild(nb); nb.focus();
  }

  function renderFill(q) {
    if (q.box) {
      var wb = el("p", "wordbox");
      wb.appendChild(document.createTextNode("اختار من الكلمات: "));
      q.box.forEach(function (w) { wb.appendChild(el("span", "", w)); });
      stage.appendChild(wb);
    }
    stage.appendChild(qText(q.q));
    var input = el("input", "name-input");
    input.type = "text"; input.id = "ansInput";
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("placeholder", "اكتب الإجابة بالإنجليزي");
    input.style.direction = "ltr"; input.style.textAlign = "left";
    stage.appendChild(input);
    var nb = plainBtn();
    nb.disabled = true;
    nb.addEventListener("click", function () { if (submitFill(input.value)) advance(); });
    input.addEventListener("input", function () { nb.disabled = input.value.trim().length < 1; });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && input.value.trim()) { e.preventDefault(); if (submitFill(input.value)) advance(); }
    });
    stage.appendChild(nb);
    setTimeout(function () { input.focus(); }, 60);
  }

  function submitFill(value) {
    if (answered) return false;
    var typed = String(value || "").trim();
    if (!typed) return false;
    answered = true;
    var q = curQ();
    var ok = norm(typed) === norm(q.a);
    if (!ok && q.alts) { q.alts.forEach(function (alt) { if (norm(typed) === norm(alt)) ok = true; }); }
    if (ok) score += 1;
    log.push({ sec: si, label: q.q, right: q.a, mine: typed, ok: ok });
    var input = document.getElementById("ansInput");
    if (input) input.disabled = true;
    return true;
  }

  function wordCount(t) { var s = String(t || "").trim(); return s ? s.split(/\s+/).length : 0; }

  function renderWrite(q) {
    stage.appendChild(qText(q.q));
    var area = el("textarea", "write-area");
    area.id = "writeArea";
    area.setAttribute("placeholder", "Write your paragraph here in English...");
    var wc = el("p", "wc", "عدد الكلمات: ٠");
    var nb = plainBtn("خلّص الامتحان وشوف الدرجة");
    nb.disabled = true;
    nb.addEventListener("click", function () { submitWrite(q, area.value); });
    area.addEventListener("input", function () {
      var n = wordCount(area.value);
      wc.textContent = "عدد الكلمات: " + ar(n) + (q.minWords ? " — المطلوب " + ar(q.minWords) + " كلمة على الأقل" : "");
      nb.disabled = n < 10;
    });
    stage.appendChild(area); stage.appendChild(wc); stage.appendChild(nb);
    setTimeout(function () { area.focus(); }, 60);
  }

  function submitWrite(q, value) {
    if (answered) return;
    var typed = String(value || "").trim();
    if (wordCount(typed) < 10) return;
    answered = true;
    writing = typed;
    log.push({
      sec: si, label: q.q, right: q.model ? "النموذج: " + q.model : "",
      mine: typed, ok: null, writing: true
    });
    advance();
  }

  function stamp() {
    var d = new Date();
    try {
      return new Intl.DateTimeFormat("ar-EG", {
        timeZone: "Africa/Cairo", weekday: "long", day: "numeric", month: "long",
        year: "numeric", hour: "numeric", minute: "2-digit"
      }).format(d);
    } catch (e) { return d.toISOString(); }
  }

  function breakdown() {
    var out = [];
    paper.forEach(function (s) {
      if (s.sec.scored === false) return;
      var got = 0;
      log.forEach(function (w) { if (w.sec === paper.indexOf(s) && w.ok) got += 1; });
      out.push(s.sec.short + ": " + ar(got) + "/" + ar(s.sec.marks));
    });
    return out.join(" · ");
  }

  function waMessage() {
    var lines = [];
    lines.push("نتيجة امتحان إلكتروني");
    lines.push("الصف: " + (META.grade || "تالتة إعدادي") + " — " + (META.term || "الترم الأول"));
    lines.push("النموذج: " + (META.paperName || "على نمط النماذج الاسترشادية للوزارة"));
    lines.push("الطالب: " + (student || "من غير اسم"));
    lines.push("الدرجة: " + ar(score) + " من " + ar(autoTotal()));
    lines.push("عدد الغلط: " + ar(autoTotal() - score));
    if (breakdown()) lines.push("التفصيل: " + breakdown());
    if (writing) lines.push("التعبير (" + ar(wordCount(writing)) + " كلمة): " + writing.slice(0, 700));
    lines.push("التاريخ: " + stamp());
    lines.push("الصفحة: exam-prep3.html");
    return lines.join("\n");
  }

  function waLink() { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(waMessage()).replace(/%20/g, "+"); }

  function result() {
    barFill.style.width = "100%";
    countEl.textContent = "خلصت الامتحان";
    scoreEl.style.display = "";
    scoreEl.textContent = "الدرجة: " + ar(score);
    var total = autoTotal();
    var pct = Math.round(score / total * 100);
    var msg = pct === 100 ? "ممتاز! كل حاجة صح." :
      pct >= 85 ? "ممتاز، باقي مراجعة صغيرة." :
      pct >= 70 ? "كويس جدًا، راجع الأخطاء اللي تحت." :
      pct >= 50 ? "مقبول، راجع القواعد والكلمات تاني." :
      "محتاج تراجع المنهج من الأول، وبعدها جرّب نموذج جديد.";

    stage.innerHTML = "";
    var card = el("div", "score-card");
    var big = el("p", "score-big");
    big.appendChild(document.createTextNode(ar(score)));
    big.appendChild(el("span", "score-of", " من " + ar(total)));
    card.appendChild(big);
    card.appendChild(el("p", "score-name", "الطالب: " + student));
    card.appendChild(el("p", "score-pct", "النسبة: " + ar(pct) + "٪ · الغلط: " + ar(total - score)));
    card.appendChild(el("p", "score-msg", msg));
    card.appendChild(el("p", "score-all", breakdown()));
    card.appendChild(el("p", "score-all", "التعبير: " + ar(wordCount(writing)) + " كلمة — " + ar(paperTotal() - total) + " درجات بتتصحح عند مستر حسني (مش محسوبة فوق)."));
    stage.appendChild(card);

    stage.appendChild(el("p", "wa-warn", "من غير ما تبعت النتيجة، مستر حسني مش هيعرف درجتك."));
    var send = el("a", "btn wa-btn", "ابعت النتيجة لمستر حسني");
    send.href = waLink(); send.target = "_blank"; send.rel = "noopener";
    stage.appendChild(send);
    stage.appendChild(el("p", "wa-note", "هيفتح واتساب برسالة فيها اسمك ودرجتك، وانت اللي بتدوس إرسال جوه واتساب."));

    var reveal = el("div", "after-send");
    reveal.hidden = true;
    stage.appendChild(reveal);
    var again2 = el("a", "btn ghost wa-again", "ابعت تاني");
    again2.href = waLink(); again2.target = "_blank"; again2.rel = "noopener";
    reveal.appendChild(again2);

    var box = el("div", "review");
    box.appendChild(el("p", "review-title", "الإجابات الصح:"));
    log.forEach(function (w, i) {
      var row = el("div", "review-row" + (w.ok ? " ok" : ""));
      row.appendChild(el("p", "review-q", "سؤال " + ar(i + 1)));
      if (w.label) row.appendChild(el("p", "review-q" + (isAr(w.label) ? "" : " q-en"), w.label));
      var a = el("p", "review-a");
      if (w.writing) {
        a.textContent = "كتابتك: " + (w.mine || "") ;
        row.appendChild(a);
        if (w.right) row.appendChild(el("p", "review-why q-en", w.right));
      } else {
        a.textContent = "الصح: " + w.right + (w.ok ? "  —  إجابتك صح ✓" : (w.mine ? "  —  إجابتك: " + w.mine : ""));
        row.appendChild(a);
      }
      box.appendChild(row);
    });
    reveal.appendChild(box);

    var again = el("button", "btn primary quiz-next", "نموذج جديد بضغطة");
    again.type = "button";
    again.addEventListener("click", function () {
      newPaper(); si = 0; qi = 0; score = 0; answered = false; log = []; writing = "";
      scoreEl.style.display = "none";
      question();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    reveal.appendChild(again);

    var links = el("div", "quiz-links");
    var l0 = el("a", "btn ghost", "الصفحة الرئيسية");
    l0.href = "index.html";
    links.appendChild(l0);
    var l1 = el("a", "btn ghost", "امتحان الست وحدات (بنك ٩٦ سؤال)");
    l1.href = "quiz-prep3.html";
    links.appendChild(l1);
    reveal.appendChild(links);

    send.addEventListener("click", function () { reveal.hidden = false; });
    again2.addEventListener("click", function () { reveal.hidden = false; });
  }

  var newBtn = document.getElementById("newPaperBtn");
  if (newBtn) {
    newBtn.addEventListener("click", function () {
      if (!started) { nameScreen(); return; }
      newPaper(); si = 0; qi = 0; score = 0; answered = false; log = []; writing = "";
      scoreEl.style.display = "none";
      question();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  nameScreen();
})();
