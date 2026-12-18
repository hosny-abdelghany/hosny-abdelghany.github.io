(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).split("").map(function (c) { return /[0-9]/.test(c) ? AR[+c] : c; }).join(""); }
  var LET = ["أ", "ب", "ج", "د"];
  var ALL = window.PREP3_EXAM || [];
  var UNITS = [1, 2, 3, 4, 5, 6].map(function (n) {
    return { n: n, items: ALL.filter(function (q) { return q.u === n; }) };
  });
  var scores = {};       // unit -> score, only after finishing it
  var unit = 1, idx = 0, log = [], answered = false, score = 0;

  var stage = document.getElementById("qStage");
  var tabs = document.getElementById("exTabs");
  var count = document.getElementById("qCount");
  var scoreEl = document.getElementById("qScore");
  var fill = document.getElementById("barFill");

  function items() { return UNITS[unit - 1].items; }
  function total() { return items().length; }

  function norm(s) {
    return String(s || "").toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[.,!?;:()\[\]"'\-–—]/g, " ")
      .replace(/\s+/g, " ").trim();
  }

  function renderTabs() {
    tabs.innerHTML = "";
    UNITS.forEach(function (u) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ex-tab";
      b.setAttribute("data-u", u.n);
      if (u.n === unit) b.setAttribute("aria-current", "true");
      b.appendChild(document.createTextNode("الوحدة " + ar(u.n)));
      if (scores[u.n] !== undefined) {
        var sp = document.createElement("span");
        sp.className = "tab-score";
        sp.setAttribute("dir", "ltr");
        sp.textContent = ar(scores[u.n]) + "/" + ar(u.items.length);
        b.appendChild(sp);
      }
      b.addEventListener("click", function () {
        if (u.n === unit && idx === 0 && !answered) return;
        unit = u.n;
        startUnit();
      });
      tabs.appendChild(b);
    });
  }

  function startUnit() {
    idx = 0; score = 0; log = []; answered = false;
    scoreEl.style.display = "none";
    renderTabs();
    question();
  }

  function header() {
    count.textContent = "سؤال " + ar(idx + 1) + " من " + ar(total());
    fill.style.width = (idx / total() * 100) + "%";
  }

  function question() {
    answered = false;
    header();
    var it = items()[idx];
    stage.innerHTML = "";

    var pill = document.createElement("p");
    pill.className = "ex-type";
    pill.textContent = it.t === "mcq" ? "اختيار من متعدد" : "صحّح الخطأ";
    stage.appendChild(pill);

    var h = document.createElement("p");
    h.className = "q-text q-en";
    h.textContent = it.q;
    stage.appendChild(h);

    if (it.t === "mcq") {
      var list = document.createElement("div");
      list.className = "opts";
      it.o.forEach(function (opt, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "opt opt-en";
        b.setAttribute("data-i", i);
        var letter = document.createElement("span");
        letter.className = "opt-letter";
        letter.textContent = LET[i];
        var text = document.createElement("span");
        text.className = "opt-text";
        text.textContent = opt;
        b.appendChild(letter); b.appendChild(text);
        b.addEventListener("click", function () { pick(i, b); });
        list.appendChild(b);
      });
      stage.appendChild(list);
    } else {
      var wrap = document.createElement("div");
      wrap.className = "ans-wrap";
      var input = document.createElement("input");
      input.type = "text";
      input.className = "ans-input";
      input.id = "ansInput";
      input.setAttribute("autocomplete", "off");
      input.setAttribute("autocapitalize", "off");
      input.setAttribute("spellcheck", "false");
      input.setAttribute("placeholder", "اكتب الجملة الصح بالإنجليزي");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn primary quiz-next";
      btn.id = "ansBtn";
      btn.textContent = "تحقق من الإجابة";
      var hint = document.createElement("p");
      hint.className = "ans-hint";
      hint.textContent = "المسافات وحالة الحروف مش بتفرق، والنقطة في آخر الجملة مش شرط.";
      btn.addEventListener("click", function () { check(input.value); });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); check(input.value); }
      });
      wrap.appendChild(input); wrap.appendChild(btn); wrap.appendChild(hint);
      stage.appendChild(wrap);
      setTimeout(function () { input.focus(); }, 60);
    }
  }

  function feedback(ok, correctText, typed) {
    var box = document.createElement("div");
    box.className = "explain" + (ok ? "" : " bad");
    var head = document.createElement("p");
    head.className = "explain-head";
    head.textContent = ok ? "صح ✓" : "الإجابة الصح:";
    box.appendChild(head);
    if (!ok) {
      var body = document.createElement("p");
      body.className = "explain-body q-en";
      body.textContent = correctText;
      box.appendChild(body);
      if (typed) {
        var mine = document.createElement("p");
        mine.className = "explain-body";
        mine.textContent = "إجابتك: " + typed;
        box.appendChild(mine);
      }
    }
    stage.appendChild(box);

    var next = document.createElement("button");
    next.type = "button";
    next.className = "btn primary quiz-next";
    next.textContent = idx === total() - 1 ? "شوف الدرجة" : "السؤال التالي";
    next.addEventListener("click", function () {
      if (idx === total() - 1) { result(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      idx += 1;
      question();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    stage.appendChild(next);
    next.focus();
  }

  function pick(i, btn) {
    if (answered) return;
    answered = true;
    var it = items()[idx];
    var right = it.o.indexOf(it.a);
    Array.prototype.forEach.call(stage.querySelectorAll(".opt"), function (b) {
      b.disabled = true;
      var bi = +b.getAttribute("data-i");
      if (bi === right) b.classList.add("correct");
      if (bi === i && i !== right) b.classList.add("wrong");
    });
    var ok = i === right;
    if (ok) score += 1;
    log.push({ n: idx + 1, type: it.t, q: it.q, right: it.a, mine: it.o[i], ok: ok });
    feedback(ok, it.a, ok ? "" : it.o[i]);
  }

  function check(value) {
    if (answered) return;
    var typed = String(value || "").trim();
    if (!typed) {
      var input = document.getElementById("ansInput");
      if (input) { input.focus(); input.classList.add("shake"); setTimeout(function () { input.classList.remove("shake"); }, 400); }
      return;
    }
    answered = true;
    var it = items()[idx];
    var ok = norm(typed) === norm(it.a);
    if (ok) score += 1;
    log.push({ n: idx + 1, type: it.t, q: it.q, right: it.a, mine: typed, ok: ok });
    var input2 = document.getElementById("ansInput");
    if (input2) { input2.disabled = true; input2.classList.add(ok ? "ans-ok" : "ans-bad"); }
    var btn = document.getElementById("ansBtn");
    if (btn) btn.remove();
    feedback(ok, it.a, ok ? "" : typed);
  }

  function result() {
    fill.style.width = "100%";
    count.textContent = "خلصت امتحان الوحدة " + ar(unit);
    scores[unit] = score;
    scoreEl.style.display = "";
    scoreEl.textContent = "الدرجة: " + ar(score) + " من " + ar(total());
    renderTabs();

    var pct = Math.round(score / total() * 100);
    var msg = pct === 100 ? "ممتاز! الوحدة كلها صح." :
      pct >= 80 ? "كويس جدًا، باقي مراجعة صغيرة." :
      pct >= 60 ? "مقبول، راجع قواعد وكلمات الوحدة تاني." :
      "محتاج تراجع الوحدة من الأول، وبعدها جرّب تاني.";

    var doneUnits = Object.keys(scores).length;
    var sumScore = 0, sumTotal = 0;
    Object.keys(scores).forEach(function (k) {
      sumScore += scores[k];
      sumTotal += UNITS[+k - 1].items.length;
    });

    stage.innerHTML = "";
    var card = document.createElement("div");
    card.className = "score-card";
    var big = document.createElement("p");
    big.className = "score-big";
    big.appendChild(document.createTextNode(ar(score)));
    var of = document.createElement("span");
    of.className = "score-of";
    of.textContent = " من " + ar(total());
    big.appendChild(of);
    var who = document.createElement("p");
    who.className = "score-name";
    who.textContent = "الوحدة " + ar(unit) + " — الصف الثالث الإعدادي";
    var pctEl = document.createElement("p");
    pctEl.className = "score-pct";
    pctEl.textContent = "النسبة: " + ar(pct) + "٪ · الغلط: " + ar(total() - score);
    var msgEl = document.createElement("p");
    msgEl.className = "score-msg";
    msgEl.textContent = msg;
    card.appendChild(big); card.appendChild(who); card.appendChild(pctEl); card.appendChild(msgEl);

    if (doneUnits > 1) {
      var all = document.createElement("p");
      all.className = "score-all";
      all.textContent = "امتحنت " + ar(doneUnits) + " من " + ar(UNITS.length) + " وحدات — مجموعك " +
        ar(sumScore) + " من " + ar(sumTotal);
      card.appendChild(all);
    }
    stage.appendChild(card);

    var wrong = log.filter(function (w) { return !w.ok; });
    var box = document.createElement("div");
    box.className = "review";
    var t = document.createElement("p");
    t.className = "review-title";
    t.textContent = wrong.length ? "الأسئلة اللي غلطت فيها والإجابة الصح:" : "مفيش ولا غلطة — كل الإجابات صح.";
    box.appendChild(t);
    wrong.forEach(function (w) {
      var row = document.createElement("div");
      row.className = "review-row";
      var rq = document.createElement("p");
      rq.className = "review-q q-en";
      rq.textContent = "سؤال " + ar(w.n) + ": " + w.q;
      var ra = document.createElement("p");
      ra.className = "review-a q-en";
      ra.textContent = "الصح: " + w.right;
      var rm = document.createElement("p");
      rm.className = "review-why q-en";
      rm.textContent = "إجابتك: " + w.mine;
      row.appendChild(rq); row.appendChild(ra); row.appendChild(rm);
      box.appendChild(row);
    });
    stage.appendChild(box);

    var again = document.createElement("button");
    again.type = "button";
    again.className = "btn primary quiz-next";
    again.textContent = "جرّب تاني";
    again.addEventListener("click", function () {
      startUnit();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    stage.appendChild(again);

    var links = document.createElement("div");
    links.className = "quiz-links";
    var l0 = document.createElement("a");
    l0.className = "btn ghost"; l0.href = "index.html"; l0.textContent = "الصفحة الرئيسية";
    links.appendChild(l0);
    if (unit < UNITS.length) {
      var l1 = document.createElement("button");
      l1.type = "button";
      l1.className = "btn ghost";
      l1.textContent = "امتحن الوحدة " + ar(unit + 1);
      l1.addEventListener("click", function () {
        unit = unit + 1; startUnit(); window.scrollTo({ top: 0, behavior: "smooth" });
      });
      links.appendChild(l1);
    }
    stage.appendChild(links);
  }

  startUnit();
})();
