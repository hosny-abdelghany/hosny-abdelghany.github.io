(function () {
  var B = window.BOOKLET_P2;
  if (!B) return;
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).split("").map(function (c) { return /[0-9]/.test(c) ? AR[+c] : c; }).join(""); }
  function src(page) { return "pages/p2-" + (page < 10 ? "0" + page : page) + ".webp"; }

  var params = new URLSearchParams(location.search);
  var key = params.get("u") || "intro";
  var items = [], title = "", sub = "";

  if (key === "answers") {
    title = "الإجابات";
    sub = "إجابات كل تدريبات الوحدات الست";
    items = B.answers.pages.map(function (p, i) { return { page: p, label: "إجابات — صفحة " + ar(i + 1) }; });
  } else if (key === "paragraphs") {
    title = "قسم البراجرافات";
    sub = "أهم براجرافات المنهج — الصف الثاني الإعدادي";
    items = B.paragraphs.pages.map(function (p, i) { return { page: p, label: "براجرافات — صفحة " + ar(i + 1) }; });
  } else if (key === "intro" || key === "0") {
    key = "intro";
    title = "بوكلت مراجعة — " + B.grade;
    sub = "اللغة الإنجليزية · " + B.term + " · الوحدات من ١ إلى ٦";
    items = B.intro.pages.map(function (p, i) { return { page: p, label: i === 0 ? "غلاف البوكلت" : "المحتويات" }; });
  } else {
    var unit = B.units.filter(function (u) { return String(u.n) === String(key); })[0] || B.units[0];
    key = String(unit.n);
    title = unit.ar + " — " + unit.title;
    sub = unit.g;
    items = unit.pages.map(function (p, i) { return { page: p, label: "صفحة " + ar(i + 1) }; });
  }

  var start = parseInt(params.get("p") || "1", 10);
  var idx = (!isNaN(start) && start >= 1 && start <= items.length) ? start - 1 : 0;

  var img = document.getElementById("pageImg");
  var skeleton = document.getElementById("skeleton");
  var counter = document.getElementById("counter");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var stage = document.getElementById("stage");

  document.getElementById("unitTitle").textContent = title;
  document.getElementById("unitSub").textContent = sub;

  var chips = document.getElementById("unitChips");
  var chipData = [{ k: "intro", t: "المقدمة" }]
    .concat(B.units.map(function (u) { return { k: String(u.n), t: u.ar.replace("الوحدة ", "") }; }))
    .concat([{ k: "paragraphs", t: "البراجرافات" }, { k: "answers", t: "الإجابات" }]);
  chipData.forEach(function (c) {
    var a = document.createElement("a");
    a.className = "chip-link";
    a.href = "read-p2.html?u=" + c.k;
    a.textContent = c.t;
    if (c.k === key) a.setAttribute("aria-current", "page");
    chips.appendChild(a);
  });

  function preload(i) {
    if (i >= 0 && i < items.length) { var im = new Image(); im.src = src(items[i].page); }
  }

  function render(push) {
    var it = items[idx];
    var myIdx = idx;
    counter.textContent = ar(idx + 1) + " / " + ar(items.length);
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === items.length - 1;
    document.title = title + " — صفحة " + ar(idx + 1);
    skeleton.classList.remove("hidden");
    img.classList.remove("ready");
    var next = src(it.page);
    var loader = new Image();
    loader.onload = function () {
      if (myIdx !== idx) return;
      img.src = next;
      img.alt = it.label + " — " + title;
      skeleton.classList.add("hidden");
      requestAnimationFrame(function () { img.classList.add("ready"); });
    };
    loader.onerror = function () {
      if (myIdx !== idx) return;
      img.src = next;
      img.alt = it.label + " — " + title;
      skeleton.classList.add("hidden");
      img.classList.add("ready");
    };
    loader.src = next;
    preload(idx + 1);
    preload(idx - 1);
    var url = "read-p2.html?u=" + key + "&p=" + (idx + 1);
    if (push && history.replaceState) history.replaceState(null, "", url);
    if (push) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function go(delta) {
    var n = idx + delta;
    if (n < 0 || n >= items.length) return;
    idx = n;
    render(true);
  }

  prevBtn.addEventListener("click", function () { go(-1); });
  nextBtn.addEventListener("click", function () { go(1); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") go(1);
    if (e.key === "ArrowRight") go(-1);
  });

  var x0 = null, y0 = null;
  stage.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - x0, dy = t.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) go(1); else go(-1);
    }
  }, { passive: true });

  render(false);
})();
