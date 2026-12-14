(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----- Theme toggle (remembers choice) ----- */
  var themeBtn = document.querySelector(".theme-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ----- Mobile menu ----- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav-links");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target) && !menuBtn.contains(e.target)) {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ----- Highlight current page ----- */
  var page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("#nav-links a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
  });

  /* ----- Scroll progress bar + island shadow ----- */
  var bar = document.querySelector(".progress");
  var island = document.querySelector(".island");
  function onScroll() {
    var max = root.scrollHeight - root.clientHeight;
    var p = max > 0 ? root.scrollTop / max : 0;
    if (bar) bar.style.transform = "scaleX(" + p + ")";
    if (island) island.classList.toggle("scrolled", root.scrollTop > 20);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ----- Scroll reveal ----- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
    root.classList.add("no-motion");
  }

  /* ----- Animated counters: <strong data-count="12" data-decimals="0" data-suffix="+"> ----- */
  var counters = document.querySelectorAll("[data-count]");
  function runCounter(el) {
    var target = parseFloat(el.dataset.count);
    var dec = parseInt(el.dataset.decimals || "0", 10);
    var suffix = el.dataset.suffix || "";
    var start = null;
    function tick(t) {
      if (start === null) start = t;
      var k = Math.min((t - start) / 1400, 1);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = (target * eased).toFixed(dec) + suffix;
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* ----- Ticker: duplicate items for a seamless loop ----- */
  var track = document.querySelector(".ticker-track");
  if (track) {
    Array.prototype.slice.call(track.children).forEach(function (child) {
      var clone = child.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
  }

  /* ----- Card spotlight + cursor glow ----- */
  var glow = document.querySelector(".glow");
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  if (finePointer && !reduce) {
    document.addEventListener("pointermove", function (e) {
      if (glow) {
        glow.style.setProperty("--gx", e.clientX + "px");
        glow.style.setProperty("--gy", e.clientY + "px");
        glow.classList.add("on");
      }
      var card = e.target.closest && e.target.closest(".card");
      if (card) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      }
    }, { passive: true });
  }

  /* ----- Project filter ----- */
  var filterBtns = document.querySelectorAll(".filters button");
  var cases = document.querySelectorAll(".case");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.dataset.filter;
      cases.forEach(function (c) {
        var show = f === "all" || c.dataset.category === f;
        c.hidden = !show;
        if (show) {
          c.classList.remove("pop");
          void c.offsetWidth;
          c.classList.add("pop");
        }
      });
    });
  });

  /* ----- Contact form: opens the visitor's email app ----- */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var to = form.dataset.email;
      var name = form.elements["name"].value;
      var email = form.elements["email"].value;
      var message = form.elements["message"].value;
      var subject = encodeURIComponent("Portfolio message from " + name);
      var body = encodeURIComponent(message + "\n\n— " + name + " (" + email + ")");
      var note = document.getElementById("form-note");
      if (note) note.textContent = "Opening your email app…";
      window.location.href = "mailto:" + to + "?subject=" + subject + "&body=" + body;
    });
  }

  /* ----- Footer year ----- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
