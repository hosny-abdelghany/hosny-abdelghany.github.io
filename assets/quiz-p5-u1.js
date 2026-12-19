(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).split("").map(function (c) { return /[0-9]/.test(c) ? AR[+c] : c; }).join(""); }
  var LETTERS = ["أ", "ب", "ج", "د"];
  var WA_NUMBER = "201123550672";
  var TOTAL_WORDS = { 30: "ثلاثين", 33: "ثلاثة وثلاثين" };

  var DATA = window.PREP5_EXAM || { levels: [] };
  var LEVELS = DATA.levels;

  var student = "", li = 0, idx = 0, score = 0, answered = false, log = [], scores = {}, done = {};

  var stage = document.getElementById("qStage");
  var countEl = document.getElementById("qCount");
  var scoreEl = document.getElementById("qScore");
  var barFill = document.getElementById("barFill");

  function level() { return LEVELS[li]; }
  function items() { return level().questions; }
  function points(q) { return q.t === "match" ? q.pairs.length : 1; }
  function levelPts() {
    var lv = level();
    if (!lv.pts) {
      var t = 0;
      lv.questions.forEach(function (q) { t += points(q); });
      lv.pts = t;
    }
    return lv.pts;
  }
  function isAr(s) { return /[\u0600-\u06FF]/.test(String(s || "")); }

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

  function shuffle(arr) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i -= 1) {
      j = Math.floor(Math.random() * (i + 1));
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function hideScore() { scoreEl.style.display = "none"; }
  function showScore(v) { scoreEl.style.display = ""; scoreEl.textContent = "الدرجة: " + ar(v); }

  function header(txt) {
    countEl.textContent = txt || ("سؤال " + ar(idx + 1) + " من " + ar(items().length));
    barFill.style.width = (txt ? 0 : (idx / items().length * 100)) + "%";
  }

  function qText(text) { return el("p", "q-text" + (isAr(text) ? "" : " q-en"), text); }

  function passageBox(p) {
    var box = el("div", "passage");
    box.appendChild(el("p", "passage-title", "اقرأ القطعة: " + p.title));
    box.appendChild(el("p", "passage-body", p.body));
    return box;
  }

  function advance() {
    if (idx === items().length - 1) { result(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    idx += 1;
    question();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function nextBtn() {
    var b = el("button", "btn primary quiz-next", idx === items().length - 1 ? "شوف الدرجة" : "السؤال التالي");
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
      '<p class="name-label" id="lvlLabel" style="margin-top:14px">اختار المستوى</p>' +
      '<div class="opts" id="lvlPick" role="group" aria-labelledby="lvlLabel"></div>' +
      '<button type="button" class="btn primary quiz-next" id="startBtn" disabled>ابدأ الامتحان</button>' +
      '</div>';

    var input = document.getElementById("studentName");
    var btn = document.getElementById("startBtn");
    var pick = document.getElementById("lvlPick");

    LEVELS.forEach(function (lv, i) {
      var b = el("button", "opt" + (i === li ? " picked" : ""));
      b.type = "button";
      b.setAttribute("data-i", i);
      b.appendChild(el("span", "opt-letter", LETTERS[i]));
      b.appendChild(el("span", "opt-text", lv.name + (lv.note ? " — " + lv.note : "")));
      b.addEventListener("click", function () {
        li = i;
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
    if (q.passage) stage.appendChild(passageBox(q.passage));

    if (q.t === "mcq" || q.t === "read") { renderOpts(q); return; }
    if (q.t === "tf") { renderTf(q); return; }
    if (q.t === "fill") { renderFill(q); return; }
    if (q.t === "match") { renderMatch(q); return; }
    if (q.t === "order") { renderOrder(q); return; }
    if (q.t === "write") { renderWrite(q); return; }
  }

  function renderOpts(q) {
    stage.appendChild(qText(q.q));
    var list = el("div", "opts");
    q.o.forEach(function (opt, i) {
      var b = el("button", "opt");
      b.type = "button";
      b.setAttribute("data-i", i);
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
    var q = items()[idx];
    var right = q.o.indexOf(q.a);
    Array.prototype.forEach.call(stage.querySelectorAll(".opt"), function (b) { b.disabled = true; });
    btn.classList.add("picked");
    var ok = i === right;
    if (ok) score += 1;
    log.push({ n: idx + 1, label: q.q, right: q.a, mine: q.o[i], ok: ok, pts: 1 });
    var nb = nextBtn();
    stage.appendChild(nb);
    nb.focus();
  }

  function renderTf(q) {
    stage.appendChild(qText(q.q));
    var list = el("div", "opts");
    ["صح", "غلط"].forEach(function (opt, i) {
      var b = el("button", "opt");
      b.type = "button";
      b.setAttribute("data-i", i);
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
    var q = items()[idx];
    Array.prototype.forEach.call(stage.querySelectorAll(".opt"), function (b) { b.disabled = true; });
    btn.classList.add("picked");
    var ok = isTrue === q.a;
    if (ok) score += 1;
    log.push({
      n: idx + 1, label: q.q,
      right: q.a ? "صح" : "غلط",
      mine: isTrue ? "صح" : "غلط",
      ok: ok, pts: 1
    });
    var nb = nextBtn();
    stage.appendChild(nb);
    nb.focus();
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
    input.type = "text";
    input.id = "ansInput";
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("placeholder", "اكتب الكلمة أو التعبير بالإنجليزي");
    input.style.direction = "ltr";
    input.style.textAlign = "left";
    stage.appendChild(input);

    var nb = el("button", "btn primary quiz-next", idx === items().length - 1 ? "شوف الدرجة" : "السؤال التالي");
    nb.type = "button";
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
    var q = items()[idx];
    var ok = norm(typed) === norm(q.a);
    if (!ok && q.alts) {
      q.alts.forEach(function (alt) { if (norm(typed) === norm(alt)) ok = true; });
    }
    if (ok) score += 1;
    log.push({ n: idx + 1, label: q.q, right: q.a, mine: typed, ok: ok, pts: 1 });
    var input = document.getElementById("ansInput");
    if (input) input.disabled = true;
    return true;
  }

  function renderMatch(q) {
    stage.appendChild(qText(q.q));
    var map = {}, selW = -1;
    var wrap = el("div", "match");
    var colL = el("div", "match-col");
    var colR = el("div", "match-col");
    var wordBtns = [], meanBtns = [];
    var rightOrder = shuffle(q.pairs.map(function (p, i) { return i; }));

    var nb = el("button", "btn primary quiz-next", idx === items().length - 1 ? "شوف الدرجة" : "السؤال التالي");
    nb.type = "button";
    nb.disabled = true;
    nb.addEventListener("click", function () { submitMatch(q, map); });

    function paint() {
      wordBtns.forEach(function (b, wi) {
        b.className = "match-item" + (map[wi] !== undefined ? " done" : "") + (selW === wi ? " sel" : "");
        b.querySelector(".match-num").textContent = map[wi] !== undefined ? ar(wi + 1) : "";
      });
      meanBtns.forEach(function (b) {
        var mi = +b.getAttribute("data-mi");
        var owner = -1;
        Object.keys(map).forEach(function (k) { if (map[k] === mi) owner = +k; });
        b.className = "match-item" + (owner >= 0 ? " done" : "");
        b.querySelector(".match-num").textContent = owner >= 0 ? ar(owner + 1) : "";
      });
      nb.disabled = Object.keys(map).length < q.pairs.length;
    }

    q.pairs.forEach(function (p, wi) {
      var b = el("button", "match-item");
      b.type = "button";
      b.appendChild(el("span", "match-num", ""));
      b.appendChild(el("span", "", p[0]));
      b.addEventListener("click", function () {
        if (answered) return;
        if (map[wi] !== undefined) { delete map[wi]; selW = wi; }
        else selW = (selW === wi ? -1 : wi);
        paint();
      });
      wordBtns.push(b);
      colL.appendChild(b);
    });

    rightOrder.forEach(function (mi) {
      var b = el("button", "match-item");
      b.type = "button";
      b.setAttribute("data-mi", mi);
      b.appendChild(el("span", "match-num", ""));
      b.appendChild(el("span", "", q.pairs[mi][1]));
      b.addEventListener("click", function () {
        if (answered || selW < 0) return;
        Object.keys(map).forEach(function (k) { if (map[k] === mi) delete map[k]; });
        map[selW] = mi;
        selW = -1;
        paint();
      });
      meanBtns.push(b);
      colR.appendChild(b);
    });

    wrap.appendChild(colL);
    wrap.appendChild(colR);
    stage.appendChild(wrap);
    stage.appendChild(el("p", "hint", "دوس على الكلمة الأول، وبعدين دوس على معناها. عشان تشيل ربط، دوس على الكلمة تاني."));
    stage.appendChild(nb);
    paint();
  }

  function submitMatch(q, map) {
    if (answered) return;
    if (Object.keys(map).length < q.pairs.length) return;
    answered = true;
    var rightCount = 0;
    var lines = [];
    q.pairs.forEach(function (p, wi) {
      var ok = map[wi] === wi;
      if (ok) rightCount += 1;
      if (ok) score += 1;
      lines.push((ok ? "✓ " : "✗ ") + p[0] + " = " + p[1]);
    });
    log.push({
      n: idx + 1,
      label: "مطابقة الكلمات بمعانيها",
      right: "صح " + ar(rightCount) + " من " + ar(q.pairs.length),
      custom: true,
      ok: rightCount === q.pairs.length,
      pts: q.pairs.length,
      extra: lines
    });
    advance();
  }

  function renderOrder(q) {
    stage.appendChild(el("p", "q-text", "رتّب الكلمات وعمل جملة صحيحة."));
    var pool = shuffle(q.words);
    var chosen = [];
    var src = el("div", "order-src");
    var line = el("div", "order-line");
    var chips = pool.map(function (w) { return { w: w, used: false }; });

    var nb = el("button", "btn primary quiz-next", idx === items().length - 1 ? "شوف الدرجة" : "السؤال التالي");
    nb.type = "button";
    nb.disabled = true;
    nb.addEventListener("click", function () { submitOrder(q, chosen); });

    function paint() {
      src.innerHTML = "";
      line.innerHTML = "";
      chips.forEach(function (c) {
        if (c.used) return;
        var b = el("button", "chip-word", c.w);
        b.type = "button";
        b.addEventListener("click", function () {
          if (answered) return;
          c.used = true; chosen.push(c); paint();
        });
        src.appendChild(b);
      });
      if (!chosen.length) line.appendChild(el("span", "ph", "الكلمات هتظهر هنا بالترتيب"));
      chosen.forEach(function (c, i) {
        var b = el("button", "chip-word", c.w);
        b.type = "button";
        b.addEventListener("click", function () {
          if (answered) return;
          chosen.splice(i, 1); c.used = false; paint();
        });
        line.appendChild(b);
      });
      nb.disabled = chosen.length !== chips.length;
    }

    stage.appendChild(src);
    stage.appendChild(line);
    stage.appendChild(nb);
    paint();
  }

  function submitOrder(q, chosen) {
    if (answered) return;
    answered = true;
    var mine = chosen.map(function (c) { return c.w; }).join(" ");
    var ok = norm(mine) === norm(q.a);
    if (ok) score += 1;
    log.push({ n: idx + 1, label: "ترتيب الجملة", right: q.a, mine: mine, ok: ok, pts: 1 });
    advance();
  }

  function wordCount(t) {
    var s = String(t || "").trim();
    return s ? s.split(/\s+/).length : 0;
  }

  function renderWrite(q) {
    stage.appendChild(qText(q.q));
    var area = el("textarea", "write-area");
    area.id = "writeArea";
    area.setAttribute("placeholder", "Write here in English...");
    var wc = el("p", "wc", "عدد الكلمات: ٠");
    var nb = el("button", "btn primary quiz-next", idx === items().length - 1 ? "شوف الدرجة" : "السؤال التالي");
    nb.type = "button";
    nb.disabled = true;
    nb.addEventListener("click", function () { submitWrite(q, area.value); });
    area.addEventListener("input", function () {
      var n = wordCount(area.value);
      wc.textContent = "عدد الكلمات: " + ar(n);
      nb.disabled = n < 5;
    });
    stage.appendChild(area);
    stage.appendChild(wc);
    stage.appendChild(nb);
    setTimeout(function () { area.focus(); }, 60);
  }

  function submitWrite(q, value) {
    if (answered) return;
    var typed = String(value || "").trim();
    var words = wordCount(typed);
    if (words < 5) return;
    answered = true;
    var low = norm(typed);
    var found = 0;
    (q.need || []).forEach(function (w) { if (low.indexOf(norm(w)) >= 0) found += 1; });
    var needCount = (q.minNeed || (q.need || []).length);
    var lenOk = words >= q.minWords;
    var wordsOk = found >= needCount;
    var ok = lenOk && wordsOk;
    if (ok) score += 1;

    var parts = [];
    parts.push(lenOk ? "طول الكتابة كويس (" + ar(words) + " كلمة)" : "كتابتك " + ar(words) + " كلمة والمطلوب " + ar(q.minWords) + " على الأقل");
    if (!wordsOk && (q.need || []).length) parts.push("ناقص كلمات الترتيب: " + q.need.join(" / "));
    parts.push("التصحيح الآلي مش بيحكم على المحتوى، فقارن كتابتك بالنموذج.");

    log.push({
      n: idx + 1,
      label: q.q,
      right: parts.join(" · "),
      custom: true,
      ok: ok,
      pts: 1,
      extra: q.model ? ["نموذج للإجابة: " + q.model] : []
    });
    advance();
  }

  function reportPayload() {
    var total = levelPts();
    return {
      student: student,
      grade: "خامسة ابتدائي",
      unit: "الوحدة الأولى — Food, Nature, and Culture",
      level: level().name,
      score: score,
      total: total,
      totalText: TOTAL_WORDS[total] || ar(total),
      wrong: total - score,
      page: "quiz-p5-u1.html"
    };
  }

  function waLink() {
    var total = levelPts();
    var msg = "امتحان الوحدة الأولى — Food, Nature, and Culture (الصف الخامس الابتدائي)\n" +
      "المستوى: " + level().name + "\n" +
      "الاسم: " + student + "\n" +
      "الدرجة: " + ar(score) + " من " + (TOTAL_WORDS[total] || ar(total)) + "\n" +
      "عدد الغلط: " + ar(total - score);
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg).replace(/%20/g, "+");
  }

  function reviewRow(w) {
    var row = el("div", "review-row" + (w.ok ? " ok" : ""));
    row.appendChild(el("p", "review-q", "سؤال " + ar(w.n)));
    if (w.label) row.appendChild(el("p", "review-q" + (isAr(w.label) ? "" : " q-en"), w.label));
    var a = el("p", "review-a");
    if (w.custom) {
      a.textContent = w.right;
    } else {
      a.textContent = "الصح: " + w.right + (w.ok ? "  —  إجابتك صح ✓" : (w.mine ? "  —  إجابتك: " + w.mine : ""));
    }
    row.appendChild(a);
    (w.extra || []).forEach(function (line) {
      row.appendChild(el("p", "review-why" + (isAr(line) ? "" : " q-en"), line));
    });
    return row;
  }

  function result() {
    var total = levelPts();
    scores[level().id] = score;
    done[level().id] = true;
    barFill.style.width = "100%";
    countEl.textContent = "خلصت الامتحان";
    showScore(score);

    var pct = Math.round(score / total * 100);
    var msg = pct === 100 ? "ممتاز! كل حاجة صح." :
      pct >= 85 ? "ممتاز، باقي مراجعة صغيرة." :
      pct >= 70 ? "كويس جدًا، راجع الأخطاء اللي تحت." :
      pct >= 50 ? "مقبول، راجع كلمات الوحدة وظروف التكرار تاني." :
      "محتاج تراجع الوحدة من الأول، وبعدها جرّب تاني.";

    stage.innerHTML = "";

    var card = el("div", "score-card");
    var big = el("p", "score-big");
    big.appendChild(document.createTextNode(ar(score)));
    big.appendChild(el("span", "score-of", " من " + (TOTAL_WORDS[total] || ar(total))));
    card.appendChild(big);
    card.appendChild(el("p", "score-name", "الطالب: " + student + " — مستوى " + level().name));
    card.appendChild(el("p", "score-pct", "النسبة: " + ar(pct) + "٪ · الغلط: " + ar(total - score)));
    card.appendChild(el("p", "score-msg", msg));

    var doneCount = Object.keys(done).length;
    if (doneCount > 1) {
      var sum = 0, sumTotal = 0;
      LEVELS.forEach(function (lv) {
        if (done[lv.id]) { sum += scores[lv.id] || 0; sumTotal += lv.pts || 0; }
      });
      card.appendChild(el("p", "score-all", "امتحنت المستويين — مجموعك " + ar(sum) + " من " + ar(sumTotal) + " نقطة"));
    }
    stage.appendChild(card);

    var payload = reportPayload();
    var manualUrl = (window.ExamReport && window.ExamReport.manualLink)
      ? window.ExamReport.manualLink(payload) : waLink();

    var status = el("p", "report-status", "بنبعت نتيجتك لمستر حسني...");
    status.id = "reportStatus";
    stage.appendChild(status);

    var send = el("a", "btn wa-btn", "ابعت النتيجة لمستر حسني");
    send.href = manualUrl;
    send.target = "_blank";
    send.rel = "noopener";
    send.style.display = "none";
    stage.appendChild(send);

    var note = el("p", "wa-note", "هيفتح واتساب برسالة فيها اسمك ودرجتك، وانت اللي بتدوس إرسال جوه واتساب.");
    note.style.display = "none";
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

    var again = el("button", "btn primary quiz-next", "أعد المحاولة");
    again.type = "button";
    again.addEventListener("click", function () {
      idx = 0; score = 0; log = []; answered = false;
      start();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    reveal.appendChild(again);

    var links = el("div", "quiz-links");
    var l0 = el("a", "btn ghost", "الصفحة الرئيسية");
    l0.href = "index.html";
    links.appendChild(l0);
    var other = li === 0 ? 1 : 0;
    if (LEVELS[other]) {
      var l1 = el("button", "btn ghost", "امتحن مستوى " + LEVELS[other].name);
      l1.type = "button";
      l1.addEventListener("click", function () {
        li = other;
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

    function autoFailed(msg) {
      status.className = "report-status fail";
      status.textContent = msg || "الإرسال التلقائي ما اشتغلش دلوقتي. دوس الزرار اللي تحت وابعت النتيجة بنفسك.";
      send.style.display = "";
      note.style.display = "";
    }

    if (window.ExamReport && window.ExamReport.send) {
      window.ExamReport.send(payload).then(function (r) {
        if (r && r.ok) {
          status.className = "report-status ok";
          status.textContent = "النتيجة اتبعتت لمستر حسني تلقائي ✓";
          reveal.hidden = false;
        } else if (r && r.reason === "not-configured") {
          autoFailed("الإرسال التلقائي لسه مش متفعّل عند مستر حسني. دوس الزرار وابعت النتيجة بنفسك.");
        } else {
          autoFailed();
        }
      }).catch(function () { autoFailed(); });
    } else {
      autoFailed("الإرسال التلقائي مش متاح على الصفحة دي. دوس الزرار اللي تحت وابعت النتيجة بنفسك.");
    }
  }

  start();
})();
