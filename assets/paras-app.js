(function () {
  var P = window.PARAS;
  if (!P) return;
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).split("").map(function (c) { return /[0-9]/.test(c) ? AR[+c] : c; }).join(""); }

  var params = new URLSearchParams(location.search);
  var key = params.get("g") || P.order[0];
  if (!P.grades[key]) key = P.order[0];
  var G = P.grades[key];

  function src(page) { return "pages/paras-" + key + "-" + (page < 10 ? "0" + page : page) + ".webp"; }

  var items = [];
  for (var i = 1; i <= G.total; i++) items.push(i);

  var start = parseInt(params.get("p") || "1", 10);
  var idx = (!isNaN(start) && start >= 1 && start <= items.length) ? start - 1 : 0;

  var img = document.getElementById("pageImg");
  var skeleton = document.getElementById("skeleton");
  var counter = document.getElementById("counter");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var stage = document.getElementById("stage");

  document.title = "مذكرة البراجرافات — " + G.short + " | مستر حسني عبدالغني";
  document.getElementById("unitTitle").textContent = "مذكرة البراجرافات — " + G.short;
  document.getElementById("unitSub").textContent = G.count + " براجرافات · كلمات مساعدة وسؤال امتحان لكل براجراف";

  var grades = document.getElementById("gradeChips");
  P.order.forEach(function (k) {
    var a = document.createElement("a");
    a.className = "chip-link grade-chip";
    a.href = "paras.html?g=" + k;
    a.textContent = P.grades[k].short;
    if (k === key) a.setAttribute("aria-current", "page");
    grades.appendChild(a);
  });

  var chips = document.getElementById("unitChips");
  G.paras.forEach(function (p, i) {
    var a = document.createElement("a");
    a.className = "chip-link";
    a.href = "paras.html?g=" + key + "&p=" + p.p;
    a.textContent = ar(i + 1) + " · " + p.t;
    a.title = p.en;
    if (p.p === items[idx]) a.setAttribute("aria-current", "page");
    a.addEventListener("click", function (e) {
      e.preventDefault();
      idx = p.p - 1;
      render(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    chips.appendChild(a);
  });

  function preload(i) {
    if (i >= 0 && i < items.length) { var im = new Image(); im.src = src(items[i]); }
  }

  function render(push) {
    var myIdx = idx;
    counter.textContent = ar(idx + 1) + " / " + ar(items.length);
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === items.length - 1;
    skeleton.classList.remove("hidden");
    img.classList.remove("ready");
    var next = src(items[idx]);
    var loader = new Image();
    loader.onload = function () {
      if (myIdx !== idx) return;
      img.src = next;
      img.alt = "مذكرة البراجرافات — " + G.short + " — صفحة " + ar(idx + 1);
      skeleton.classList.add("hidden");
      requestAnimationFrame(function () { img.classList.add("ready"); });
    };
    loader.onerror = function () {
      if (myIdx !== idx) return;
      img.src = next;
      img.alt = "مذكرة البراجرافات — " + G.short + " — صفحة " + ar(idx + 1);
      skeleton.classList.add("hidden");
      img.classList.add("ready");
    };
    loader.src = next;
    preload(idx + 1);
    preload(idx - 1);
    Array.prototype.forEach.call(chips.children, function (c, i) {
      if (G.paras[i] && G.paras[i].p === items[idx]) c.setAttribute("aria-current", "page");
      else c.removeAttribute("aria-current");
    });
    if (push && history.replaceState) history.replaceState(null, "", "paras.html?g=" + key + "&p=" + (idx + 1));
  }

  function go(delta) {
    var n = idx + delta;
    if (n < 0 || n >= items.length) return;
    idx = n;
    render(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
