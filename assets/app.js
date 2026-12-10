
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = document.querySelector(".nav");
  var onScroll = function () {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 6);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var revealItems = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealItems.forEach(function (item) { io.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("in"); });
  }

  var copyBtn = document.getElementById("copyPw");
  var pw = document.getElementById("pw");
  if (copyBtn && pw) {
    copyBtn.addEventListener("click", function () {
      var text = pw.textContent.trim();
      var done = function () {
        copyBtn.textContent = "Copied";
        window.setTimeout(function () { copyBtn.textContent = "Copy"; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
      } else {
        fallback(text, done);
      }
    });
  }

  function fallback(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); done(); } catch (err) { /* the code is visible above */ }
    area.remove();
  }

  var dlBtn = document.getElementById("dlBtn");
  var progress = document.getElementById("dlProg");
  var fill = document.getElementById("dlFill");
  var pct = document.getElementById("dlPct");
  var label = dlBtn ? dlBtn.querySelector(".dl-label") : null;
  var timer = null;
  if (dlBtn && progress && fill && pct) {
    dlBtn.addEventListener("click", function (e) {
      // The href is the real download (crawlers and no-JS users need it); the bar is decoration.
      e.preventDefault();
      if (timer) return;
      dlBtn.disabled = true;
      progress.hidden = false;
      if (label) label.textContent = "Preparing build";
      var value = 0;
      timer = window.setInterval(function () {
        value = Math.min(100, value + Math.max(4, (100 - value) * 0.18) + Math.random() * 4);
        fill.style.width = value + "%";
        pct.textContent = Math.round(value) + "%";
        if (value >= 100) {
          window.clearInterval(timer);
          timer = null;
          var link = document.createElement("a");
          link.href = "files/githubsoft.zip";
          link.download = "githubsoft.zip";
          document.body.appendChild(link);
          link.click();
          link.remove();
          if (label) label.textContent = "Download started";
          window.setTimeout(function () {
            dlBtn.disabled = false;
            if (label) label.textContent = "Download build";
            progress.hidden = true;
            fill.style.width = "0%";
            pct.textContent = "0%";
          }, 1800);
        }
      }, 105);
    });
  }
})();
