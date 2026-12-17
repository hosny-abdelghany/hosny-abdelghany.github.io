(function () {
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).split("").map(function (c) { return /[0-9]/.test(c) ? AR[+c] : c; }).join(""); }
  var LETTERS = ["أ", "ب", "ج", "د"];
  var WA_NUMBER = "201123550672";

  var Q = [
    { q: "ما معنى كلمة device؟", opts: ["رسالة", "جهاز", "طابعة"], a: 1,
      why: "device = جهاز، زي التابلت والموبايل واللابتوب." },
    { q: "ما معنى كلمة curious؟", opts: ["متوتر", "مرح", "فضولي"], a: 2,
      why: "curious = فضولي، يعني عايز يعرف ويعرف كل حاجة." },
    { q: "ما معنى screen time؟", opts: ["وقت الشاشة", "وقت النوم", "وقت الاستراحة"], a: 0,
      why: "screen time = الوقت اللي بتقضيه قدام الشاشة." },
    { q: "ما معنى responsibility؟", opts: ["أداة", "مسئولية", "عادة"], a: 1,
      why: "responsibility = مسئولية." },
    { q: "إزاي نقول «يتعاون» بالإنجليزي؟", opts: ["download", "collaborate", "encourage"], a: 1,
      why: "collaborate = يتعاون. أما download = يحمّل، و encourage = يشجع." },
    { q: "إزاي نقول «بحكمة» بالإنجليزي؟", opts: ["nervously", "cheerfully", "wisely"], a: 2,
      why: "wisely = بحكمة، زي use technology wisely." },
    { q: "إزاي نقول «ناخد استراحات من الشاشة» بالإنجليزي؟", opts: ["turn on night mode", "take breaks from the screen", "work as a team"], a: 1,
      why: "take breaks from the screen = ناخد استراحات من الشاشة." },
    { q: "You can read stories on an ......... instead of a paper book.", opts: ["email", "app", "ebook"], a: 2,
      why: "ebook = كتاب إلكتروني، بنقرا عليه قصص بدل الكتاب الورقي." },
    { q: "I always ......... my messages in the morning.", opts: ["check", "checks", "checking"], a: 0,
      why: "مع I بنستخدم الفعل الأساسي من غير s: I always check." },
    { q: "Sara ......... her homework on the computer every day.", opts: ["do", "does", "doing"], a: 1,
      why: "Sara = she، فالفعل بياخد s: does." },
    { q: "My parents ......... use social media.", opts: ["doesn't", "don't", "isn't"], a: 1,
      why: "parents = they، فالنفي بـ don't + الفعل الأساسي." },
    { q: "......... they play online games after school?", opts: ["Does", "Is", "Do"], a: 2,
      why: "they = جمع، فالسؤال بيبدأ بـ Do." },
    { q: "He is ......... late for school.", opts: ["never", "never is", "not never"], a: 0,
      why: "ظرف التكرار بييجي بعد فعل be: He is never late." },
    { q: "Tarek usually ......... his tablet at breakfast.", opts: ["use", "using", "uses"], a: 2,
      why: "Tarek = he، فالفعل بياخد s: uses." },
    { q: "I ......... do my homework first.", opts: ["do always", "always", "am always"], a: 1,
      why: "ظرف التكرار بييجي قبل الفعل الأساسي: I always do." }
  ];

  var idx = 0, score = 0, answered = false, log = [], student = "";
  var stage = document.getElementById("qStage");
  var count = document.getElementById("qCount");
  var scoreEl = document.getElementById("qScore");
  var fill = document.getElementById("barFill");

  function hideScore() { scoreEl.style.display = "none"; }
  function showScore(v) {
    scoreEl.style.display = "";
    scoreEl.textContent = "الدرجة: " + ar(v);
  }

  function header(txt) {
    count.textContent = txt || ("سؤال " + ar(idx + 1) + " من " + ar(Q.length));
    fill.style.width = (txt ? 0 : (idx / Q.length * 100)) + "%";
  }

  function waLink() {
    var msg = "امتحان الوحدة الأولى — عالم رقمي (الصف الأول الإعدادي)\n" +
      "الاسم: " + student + "\n" +
      "الدرجة: " + ar(score) + " من " + ar(Q.length) + "\n" +
      "عدد الغلط: " + ar(Q.length - score);
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg).replace(/%20/g, "+");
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
      '<button type="button" class="btn primary quiz-next" id="startBtn" disabled>ابدأ الامتحان</button>' +
      '</div>';
    var input = document.getElementById("studentName");
    var btn = document.getElementById("startBtn");
    input.addEventListener("input", function () {
      student = input.value.trim();
      btn.disabled = student.length < 2;
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && student.length >= 2) { begin(); }
    });
    btn.addEventListener("click", begin);
    input.focus();
  }

  function begin() {
    student = (document.getElementById("studentName") || {}).value || student;
    student = student.trim();
    if (student.length < 2) return;
    idx = 0; score = 0; log = [];
    question();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function question() {
    answered = false;
    header();
    var item = Q[idx];
    stage.innerHTML = "";
    var h = document.createElement("p");
    h.className = "q-text";
    h.textContent = item.q;
    stage.appendChild(h);

    var list = document.createElement("div");
    list.className = "opts";
    item.opts.forEach(function (opt, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "opt";
      b.setAttribute("data-i", i);
      var letter = document.createElement("span");
      letter.className = "opt-letter";
      letter.textContent = LETTERS[i];
      var text = document.createElement("span");
      text.className = "opt-text";
      text.textContent = opt;
      b.appendChild(letter);
      b.appendChild(text);
      b.addEventListener("click", function () { pick(i, b); });
      list.appendChild(b);
    });
    stage.appendChild(list);
  }

  function pick(i, btn) {
    if (answered) return;
    answered = true;
    var item = Q[idx];
    Array.prototype.forEach.call(stage.querySelectorAll(".opt"), function (b) {
      b.disabled = true;
      if (+b.getAttribute("data-i") === i) b.classList.add("picked");
    });
    var ok = i === item.a;
    if (ok) { score += 1; }
    log.push({ n: idx + 1, q: item.q, right: item.opts[item.a], mine: item.opts[i], why: item.why, ok: ok });

    var next = document.createElement("button");
    next.type = "button";
    next.className = "btn primary quiz-next";
    next.textContent = idx === Q.length - 1 ? "شوف الدرجة" : "السؤال التالي";
    next.addEventListener("click", function () {
      if (idx === Q.length - 1) { result(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      idx += 1;
      question();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    stage.appendChild(next);
    next.focus();
  }

  function waBtn(label, cls) {
    var a = document.createElement("a");
    a.className = "btn " + cls;
    a.href = waLink();
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = label;
    return a;
  }

  function result() {
    fill.style.width = "100%";
    count.textContent = "خلصت الامتحان";
    showScore(score);
    var pct = Math.round(score / Q.length * 100);
    var msg = pct === 100 ? "ممتاز! الوحدة الأولى تمام." :
      pct >= 80 ? "كويس جدًا، باقي مراجعة صغيرة." :
      pct >= 60 ? "مقبول، راجع القواعد والكلمات تاني." :
      "محتاج تراجع الوحدة الأولى من الأول، وبعدها جرّب تاني.";
    stage.innerHTML = "";

    var card = document.createElement("div");
    card.className = "score-card";
    var big = document.createElement("p");
    big.className = "score-big";
    var num = document.createElement("span");
    num.textContent = ar(score);
    var of = document.createElement("span");
    of.className = "score-of";
    of.textContent = " / " + ar(Q.length);
    big.appendChild(num); big.appendChild(of);
    var who = document.createElement("p");
    who.className = "score-name";
    who.textContent = "الطالب: " + student;
    var pctEl = document.createElement("p");
    pctEl.className = "score-pct";
    pctEl.textContent = "النسبة: " + ar(pct) + "٪ · الغلط: " + ar(Q.length - score);
    var msgEl = document.createElement("p");
    msgEl.className = "score-msg";
    msgEl.textContent = msg;
    card.appendChild(big); card.appendChild(who); card.appendChild(pctEl); card.appendChild(msgEl);
    stage.appendChild(card);

    var warn = document.createElement("p");
    warn.className = "wa-warn";
    warn.textContent = "من غير ما تبعت النتيجة، مستر حسني مش هيعرف درجتك.";
    stage.appendChild(warn);

    var send = waBtn("ابعت النتيجة لمستر حسني", "wa-btn");
    send.id = "waSend";
    stage.appendChild(send);

    var note = document.createElement("p");
    note.className = "wa-note";
    note.textContent = "هيفتح واتساب برسالة فيها اسمك ودرجتك، وانت اللي بتدوس إرسال جوه واتساب.";
    stage.appendChild(note);

    var reveal = document.createElement("div");
    reveal.className = "after-send";
    reveal.hidden = true;
    stage.appendChild(reveal);

    var again2 = waBtn("ابعت تاني", "btn ghost wa-again");
    reveal.appendChild(again2);

    var box = document.createElement("div");
    box.className = "review";
    var t = document.createElement("p");
    t.className = "review-title";
    t.textContent = "الإجابات الصح والشرح:";
    box.appendChild(t);
    log.forEach(function (w) {
      var row = document.createElement("div");
      row.className = "review-row" + (w.ok ? " ok" : "");
      var rq = document.createElement("p");
      rq.className = "review-q";
      rq.textContent = "سؤال " + ar(w.n) + ": " + w.q;
      var ra = document.createElement("p");
      ra.className = "review-a";
      ra.textContent = "الصح: " + w.right + (w.ok ? "  —  إجابتك صح ✓" : "  —  إجابتك: " + w.mine);
      var rw = document.createElement("p");
      rw.className = "review-why";
      rw.textContent = w.why;
      row.appendChild(rq); row.appendChild(ra); row.appendChild(rw);
      box.appendChild(row);
    });
    reveal.appendChild(box);

    var again = document.createElement("button");
    again.type = "button";
    again.className = "btn primary quiz-next";
    again.textContent = "أعد المحاولة";
    again.addEventListener("click", function () {
      idx = 0; score = 0; log = []; answered = false;
      start();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    reveal.appendChild(again);

    var links = document.createElement("div");
    links.className = "quiz-links";
    var l1 = document.createElement("a");
    l1.className = "btn ghost"; l1.href = "read.html?u=1"; l1.textContent = "راجع الوحدة الأولى";
    var l2 = document.createElement("a");
    l2.className = "btn ghost"; l2.href = "read.html?u=answers"; l2.textContent = "صفحة الإجابات";
    links.appendChild(l1); links.appendChild(l2);
    reveal.appendChild(links);

    function openIt() {
      reveal.hidden = false;
    }
    send.addEventListener("click", openIt);
    again2.addEventListener("click", openIt);
  }

  start();
})();
