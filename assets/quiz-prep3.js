(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).split("").map(function (c) { return /[0-9]/.test(c) ? AR[+c] : c; }).join(""); }
  var LETTERS = ["أ", "ب", "ج", "د"];
  var WA_NUMBER = "201123550672";
  var TOTAL_WORDS = { 16: "ستة عشر" };

  var ALL = window.PREP3_EXAM || [];
  var UNITS = [1, 2, 3, 4, 5, 6].map(function (n) {
    return { n: n, items: ALL.filter(function (q) { return q.u === n; }) };
  });

  var student = "", ui = 0, idx = 0, score = 0, answered = false, log = [], scores = {}, done = {};

  var stage = document.getElementById("qStage");
  var countEl = document.getElementById("qCount");
  var scoreEl = document.getElementById("qScore");
  var barFill = document.getElementById("barFill");

  function unit() { return UNITS[ui]; }
  function items() { return unit().items; }
  function total() { return items().length; }

  function norm(s) {
    return String(s || "").toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[.,!?;:()\[\]"'\-–—]/g, " ")
      .replace(/\s+/g, " ").trim();
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  function hideScore() { scoreEl.style.display = "none"; }
  function showScore(v) { scoreEl.style.display = ""; scoreEl.textContent = "الدرجة: " + ar(v); }

  function header(txt) {
    countEl.textContent = txt || ("سؤال " + ar(idx + 1) + " من " + ar(total()));
    barFill.style.width = (txt ? 0 : (idx / total() * 100)) + "%";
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

  function advance() {
    if (idx === total() - 1) { result(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    idx += 1;
    question();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function nextBtn() {
    var b = el("button", "btn primary quiz-next", idx === total() - 1 ? "شوف الدرجة" : "السؤال التالي");
    b.type = "button";
    b.addEventListener("click", advance);
    return b;
  }

  function start() {
    score = 0; idx = 0; log = []; answered = false;
    hideScore();
    header("قبل ما نبدأ");
    stage.innerHTML =
      '<div class="start-card">' +
      '<p class="start-title">اكتب اسمك الأول قبل ما تبدأ</p>' +
      '<p class="start-sub">الاسم بيتبعت مع نتيجتك على واتساب بس، ومش بيتسجل في أي مكان.</p>' +
      '<label class="name-label" for="studentName">الاسم</label>' +
      '<input class="name-input" id="studentName" type="text" maxlength="40" autocomplete="off" ' +
      'inputmode="text" placeholder="مثال: أحمد محمود">' +
      '<p class="name-label" id="unitLabel" style="margin-top:14px">اختار الوحدة</p>' +
      '<div class="opts units" id="unitPick" role="group" aria-labelledby="unitLabel"></div>' +
      '<button type="button" class="btn primary quiz-next" id="startBtn" disabled>ابدأ الامتحان</button>' +
      '</div>';

    var input = document.getElementById("studentName");
    var btn = document.getElementById("startBtn");
    var pick = document.getElementById("unitPick");

    UNITS.forEach(function (u, i) {
      var b = el("button", "opt" + (i === ui ? " picked" : ""));
      b.type = "button";
      b.setAttribute("data-i", i);
      b.appendChild(el("span", "opt-letter", ar(i + 1)));
      b.appendChild(el("span", "opt-text", "الوحدة " + ar(u.n)));
      b.addEventListener("click", function () {
        ui = i;
        Array.prototype.forEach.call(pick.querySelectorAll(".opt"), function (x) {
          x.classList.toggle("picked", +x.getAttribute("data-i") === i);
        });
      });
      pick.appendChild(b);
    });

    input.value = student;
    btn.disabled = student.trim().length < 2;
    input.addEventListener("input", function () {
      student = input.value.trim();
      btn.disabled = student.length < 2;
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && student.length >= 2) { e.preventDefault(); begin(); }
    });
    btn.addEventListener("click", begin);
    input.focus();
  }

  function begin() {
    student = String(student || "").trim();
    if (student.length < 2) return;
    idx = 0; score = 0; log = []; answered = false;
    question();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function question() {
    answered = false;
    header();
    var q = items()[idx];
    stage.innerHTML = "";
    stage.appendChild(el("p", "q-text q-en", q.q));

    if (q.t === "mcq") {
      var list = el("div", "opts");
      q.o.forEach(function (opt, i) {
        var b = el("button", "opt");
        b.type = "button";
        b.setAttribute("data-i", i);
        b.appendChild(el("span", "opt-letter", LETTERS[i] || ar(i + 1)));
        b.appendChild(el("span", "opt-text q-en", opt));
        b.addEventListener("click", function () { pickOpt(i, b); });
        list.appendChild(b);
      });
      stage.appendChild(list);
      return;
    }

    var input = el("input", "name-input");
    input.type = "text";
    input.id = "ansInput";
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("placeholder", "اكتب الجملة الصح بالإنجليزي");
    input.style.direction = "ltr";
    input.style.textAlign = "left";
    stage.appendChild(input);

    var hint = el("p", "hint", "اكتب الجملة كاملة بعد التصحيح. المسافات وحالة الحروف والنقطة في الآخر مش بتفرق.");
    stage.appendChild(hint);

    var nb = el("button", "btn primary quiz-next", idx === total() - 1 ? "شوف الدرجة" : "السؤال التالي");
    nb.type = "button";
    nb.disabled = true;
    nb.addEventListener("click", function () { if (submitCorrect(input.value)) advance(); });
    input.addEventListener("input", function () { nb.disabled = input.value.trim().length < 3; });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && input.value.trim().length >= 3) { e.preventDefault(); if (submitCorrect(input.value)) advance(); }
    });
    stage.appendChild(nb);
    setTimeout(function () { input.focus(); }, 60);
  }

  function pickOpt(i, btn) {
    if (answered) return;
    answered = true;
    var q = items()[idx];
    var right = q.o.indexOf(q.a);
    Array.prototype.forEach.call(stage.querySelectorAll(".opt"), function (b) { b.disabled = true; });
    btn.classList.add("picked");
    var ok = i === right;
    if (ok) score += 1;
    log.push({ n: idx + 1, label: q.q, right: q.a, mine: q.o[i], ok: ok });
    var nb = nextBtn();
    stage.appendChild(nb);
    nb.focus();
  }

  function submitCorrect(value) {
    if (answered) return false;
    var typed = String(value || "").trim();
    if (typed.length < 3) return false;
    answered = true;
    var q = items()[idx];
    var ok = norm(typed) === norm(q.a);
    if (ok) score += 1;
    log.push({ n: idx + 1, label: q.q, right: q.a, mine: typed, ok: ok });
    var input = document.getElementById("ansInput");
    if (input) input.disabled = true;
    return true;
  }

  function waLink() {
    var msg = "نتيجة امتحان إلكتروني\n" +
      "الصف: تالتة إعدادي\n" +
      "الوحدة: الوحدة " + ar(unit().n) + "\n" +
      "الطالب: " + student + "\n" +
      "الدرجة: " + ar(score) + " من " + (TOTAL_WORDS[total()] || ar(total())) + "\n" +
      "عدد الغلط: " + ar(total() - score) + "\n" +
      "التاريخ: " + stamp();
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg).replace(/%20/g, "+");
  }

  function reviewRow(w) {
    var row = el("div", "review-row" + (w.ok ? " ok" : ""));
    row.appendChild(el("p", "review-q", "سؤال " + ar(w.n)));
    row.appendChild(el("p", "review-q q-en", w.label));
    var a = el("p", "review-a");
    a.textContent = "الصح: " + w.right + (w.ok ? "  —  إجابتك صح ✓" : "  —  إجابتك: " + w.mine);
    row.appendChild(a);
    return row;
  }

  function result() {
    scores[unit().n] = score;
    done[unit().n] = true;
    barFill.style.width = "100%";
    countEl.textContent = "خلصت الامتحان";
    showScore(score);

    var pct = Math.round(score / total() * 100);
    var msg = pct === 100 ? "ممتاز! كل حاجة صح." :
      pct >= 85 ? "ممتاز، باقي مراجعة صغيرة." :
      pct >= 70 ? "كويس جدًا، راجع الأخطاء اللي تحت." :
      pct >= 50 ? "مقبول، راجع الوحدة تاني وجرّب." :
      "محتاج تراجع الوحدة من الأول، وبعدها جرّب تاني.";

    stage.innerHTML = "";

    var card = el("div", "score-card");
    var big = el("p", "score-big");
    big.appendChild(document.createTextNode(ar(score)));
    big.appendChild(el("span", "score-of", " من " + (TOTAL_WORDS[total()] || ar(total()))));
    card.appendChild(big);
    card.appendChild(el("p", "score-name", "الطالب: " + student + " — الوحدة " + ar(unit().n) + " · تالتة إعدادي"));
    card.appendChild(el("p", "score-pct", "النسبة: " + ar(pct) + "٪ · الغلط: " + ar(total() - score)));
    card.appendChild(el("p", "score-msg", msg));

    var doneUnits = Object.keys(done).length;
    if (doneUnits > 1) {
      var sum = 0, sumTotal = 0;
      UNITS.forEach(function (u) {
        if (done[u.n]) { sum += scores[u.n] || 0; sumTotal += u.items.length; }
      });
      card.appendChild(el("p", "score-all", "امتحنت " + ar(doneUnits) + " من " + ar(UNITS.length) + " وحدات — مجموعك " + ar(sum) + " من " + ar(sumTotal) + " نقطة"));
    }
    stage.appendChild(card);

    var warn = el("p", "wa-warn", "من غير ما تبعت النتيجة، مستر حسني مش هيعرف درجتك.");
    stage.appendChild(warn);

    var send = el("a", "btn wa-btn", "ابعت النتيجة لمستر حسني");
    send.href = waLink();
    send.target = "_blank";
    send.rel = "noopener";
    stage.appendChild(send);

    var note = el("p", "wa-note", "هيفتح واتساب برسالة فيها اسمك ودرجتك، وانت اللي بتدوس إرسال جوه واتساب.");
    stage.appendChild(note);

    var reveal = el("div", "after-send");
    reveal.hidden = true;
    stage.appendChild(reveal);

    var again2 = el("a", "btn ghost wa-again", "ابعت تاني");
    again2.href = waLink();
    again2.target = "_blank";
    again2.rel = "noopener";
    reveal.appendChild(again2);

    var box = el("div", "review");
    box.appendChild(el("p", "review-title", "الإجابات الصح:"));
    log.forEach(function (w) { box.appendChild(reviewRow(w)); });
    reveal.appendChild(box);

    var again = el("button", "btn primary quiz-next", "جرّب الوحدة تاني");
    again.type = "button";
    again.addEventListener("click", function () {
      idx = 0; score = 0; log = []; answered = false;
      hideScore();
      question();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    reveal.appendChild(again);

    var links = el("div", "quiz-links");
    var l0 = el("a", "btn ghost", "الصفحة الرئيسية");
    l0.href = "index.html";
    links.appendChild(l0);
    if (unit().n < UNITS.length) {
      var l1 = el("button", "btn ghost", "امتحن الوحدة " + ar(unit().n + 1));
      l1.type = "button";
      l1.addEventListener("click", function () {
        ui = unit().n;
        idx = 0; score = 0; log = []; answered = false;
        hideScore();
        question();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      links.appendChild(l1);
    }
    reveal.appendChild(links);

    function openIt() { reveal.hidden = false; }
    send.addEventListener("click", openIt);
    again2.addEventListener("click", openIt);
  }

  start();
})();
