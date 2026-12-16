/* =========================================================
   Siva Prakash G – Portfolio interactions
   1. Setup  2. Mobile menu  3. Header & progress  4. Active nav
   5. Scroll reveal  6. Typing effect  7. Back to top
   8. Placeholder links  9. Profile photo  10. Contact form
   ========================================================= */
(function () {
  "use strict";

  // 1. SETUP – the "js" class lets CSS hide .reveal items only when JS works
  document.documentElement.classList.add("js");
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. MOBILE MENU
  var toggle = $("#navToggle");
  var menu = $("#navMenu");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.firstElementChild.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
  }
  toggle.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
  $$(".nav__link", menu).forEach(function (l) { l.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });

  // 3 & 7. HEADER STYLE, SCROLL PROGRESS, BACK-TO-TOP
  var header = $("#header");
  var progress = $("#scrollProgress");
  var backBtn = $("#backToTop");
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("scrolled", y > 20);
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    backBtn.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  backBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  // 4. ACTIVE NAV LINK (highlights the section currently in view)
  var sections = $$("main section[id]");
  var links = $$(".nav__link");
  function setActive(id) {
    links.forEach(function (l) {
      var on = l.getAttribute("href") === "#" + id;
      l.classList.toggle("active", on);
      if (on) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current");
    });
  }
  if ("IntersectionObserver" in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  // 5. SCROLL REVEAL
  var revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); revObs.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 80 + "ms"; // small stagger
      revObs.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  // 6. TYPING EFFECT – only roles supported by the resume
  var roleEl = $("#roleText");
  var roles = [
    "Software Developer Intern Candidate",
    "Python & Java Developer",
    "Full-Stack Developer",
    "AI & Computer Vision Learner"
  ];
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (roleEl && !reduce) {
    var r = 0, c = 0, deleting = false;
    (function type() {
      var word = roles[r];
      roleEl.textContent = word.substring(0, c);
      var delay = deleting ? 35 : 75;
      if (!deleting && c === word.length) { deleting = true; delay = 1800; }
      else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 400; }
      else { c += deleting ? -1 : 1; }
      setTimeout(type, delay);
    })();
  }

  // 8. PLACEHOLDER LINKS – "[Add GitHub URL]" buttons show a hint instead of jumping
  var toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 3500);
  }
  $$(".link-btn--pending").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      showToast("Add your " + a.getAttribute("data-placeholder") + " link in index.html to enable this button.");
    });
  });

  // 9. PROFILE PHOTO – auto-loads images/profile.jpg if you add it
  var holder = $("#photoPlaceholder");
  if (holder) {
    var img = new Image();
    img.alt = "Portrait of Siva Prakash G";
    img.onload = function () { holder.replaceWith(img); };
    img.src = "images/profile.jpg"; // silently ignored if the file does not exist
  }

  // 10. CONTACT FORM – validation + mailto fallback (no backend needed)
  var form = $("#contactForm");
  var statusEl = $("#formStatus");
  var rules = {
    name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters)."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address."; },
    subject: function (v) { return v.trim().length >= 3 ? "" : "Please enter a subject (at least 3 characters)."; },
    message: function (v) { return v.trim().length >= 10 ? "" : "Please write a message (at least 10 characters)."; }
  };
  function check(field) {
    var input = form.elements[field];
    var msg = rules[field](input.value);
    $("#" + field + "Error").textContent = msg;
    input.classList.toggle("invalid", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }
  Object.keys(rules).forEach(function (f) {
    form.elements[f].addEventListener("blur", function () { check(f); });
    form.elements[f].addEventListener("input", function () { if (form.elements[f].classList.contains("invalid")) check(f); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    statusEl.textContent = "";
    var firstBad = null;
    Object.keys(rules).forEach(function (f) { if (!check(f) && !firstBad) firstBad = f; });
    if (firstBad) { form.elements[firstBad].focus(); return; }

    // No backend here, so open the visitor's email app with the message pre-filled.
    // To send real emails from the page, replace this with a fetch() to Formspree/Netlify Forms.
    var body = "Name: " + form.elements.name.value + "\nEmail: " + form.elements.email.value + "\n\n" + form.elements.message.value;
    window.location.href = "mailto:siva99458@gmail.com?subject=" + encodeURIComponent(form.elements.subject.value) + "&body=" + encodeURIComponent(body);
    statusEl.textContent = "Opening your email app… if nothing happens, email me directly at siva99458@gmail.com.";
    form.reset();
  });
})();
