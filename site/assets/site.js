/* Limitless Mindset site behaviour. Settings live in /settings.js. */
(function () {
  "use strict";
  var LM = window.LM || {};
  var P = LM.products || {};
  var PR = LM.prices || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function price(k, d) { return PR[k] || d; }

  /* Prices, contact details, year */
  $$("[data-price]").forEach(function (el) {
    var v = PR[el.getAttribute("data-price")];
    if (v) el.textContent = v;
  });
  var email = LM.email || "";
  $$("[data-lm]").forEach(function (el) {
    var v = LM[el.getAttribute("data-lm")];
    if (v) { el.textContent = v; el.classList.remove("todo"); }
  });
  $$("[data-copy-email]").forEach(function (el) { el.setAttribute("data-copy", email); });
  $$("a[data-mailto]").forEach(function (a) { a.href = "mailto:" + email; });
  $$("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* Log in: hidden until a store or login address is set */
  var login = LM.login || LM.store || "";
  $$("[data-login]").forEach(function (a) {
    if (login) { a.href = login; a.hidden = false; } else { a.hidden = true; }
  });

  /* Buy buttons: Payhip checkout once a product code is set */
  var needScript = false;
  $$("[data-buy]").forEach(function (a) {
    var key = P[a.getAttribute("data-buy")];
    if (!key) return;
    var k = encodeURIComponent(key);
    if (LM.overlay) {
      a.href = "https://payhip.com/b/" + k;
      a.classList.add("payhip-buy-button");
      a.setAttribute("data-product", key);
      a.setAttribute("data-theme", "none");
      needScript = true;
    } else {
      a.href = "https://payhip.com/buy?link=" + k;
    }
    a.setAttribute("data-ready", "");
  });
  if (needScript) {
    var s = document.createElement("script");
    s.src = "https://payhip.com/payhip.js";
    s.async = true;
    document.head.appendChild(s);
  }
  $$("[data-apply]").forEach(function (a) {
    if (LM.apply) { a.href = LM.apply; a.setAttribute("data-ready", ""); }
  });

  /* Mobile menu */
  var nav = $("nav.top"), menuBtn = $("#menubtn");
  function closeMenu() {
    if (!nav || !menuBtn) return;
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  if (nav && menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("#menu a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  }

  /* Rotating "kind of person" line (decorative; screen readers get a static sentence) */
  var pairs = $$("#flip .pair");
  if (pairs.length > 1 && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var i = 0;
    setInterval(function () {
      pairs[i].classList.remove("on");
      i = (i + 1) % pairs.length;
      pairs[i].classList.add("on");
    }, 3200);
  }

  /* Copy buttons */
  function copyText(text, btn) {
    function done() {
      if (!btn) return;
      var t = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(function () { btn.textContent = t; }, 1600);
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else { fallback(); }
  }
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-copy]");
    if (c) copyText(c.getAttribute("data-copy"), c);
  });

  /* Order-by-email dialog: used only while a product code or form link is missing */
  var ORDERS = {
    challenge: {
      title: "Start the free challenge",
      blurb: "Become Her: the 3-day challenge. Free.",
      how: "Email me with the subject line below and Day 1 arrives in your inbox.",
      subject: "CHALLENGE"
    },
    book: {
      title: "Get the book",
      blurb: "Limitless Mindset: the Quantum Shift Method (PDF). " + price("book", "£28") + ", one payment.",
      how: "Email me with the subject line below. You'll get a secure payment link the same day, and the PDF straight after payment.",
      subject: "ORDER: BOOK"
    },
    course: {
      title: "Join the course",
      blurb: "The Quantum Shift Course, 6 weeks. " + price("course", "£369") + ", or " + price("coursePlan", "3 monthly payments of £123") + ".",
      how: "Email me with the subject line below. You'll get a secure payment link the same day, and access straight after payment.",
      subject: "ORDER: COURSE"
    },
    apply: {
      title: "Apply for 1:1 mentorship",
      blurb: "4 private 60-minute sessions a month, " + price("mentorship", "£1,200") + " per month.",
      how: "Email me with the subject line below. Tell me where you are and who you're becoming. I reply personally.",
      subject: "APPLICATION: 1:1 MENTORSHIP"
    }
  };
  var dlg = $("#orderdlg"), lastTrigger = null, curSubject = "";
  function openOrder(kind, trigger) {
    var o = ORDERS[kind];
    if (!dlg || !o) return;
    $("#odl-title").textContent = o.title;
    $("#odl-blurb").textContent = o.blurb;
    $("#odl-how").textContent = o.how;
    $("#odl-subject").textContent = o.subject;
    $("#odl-mail").href = "mailto:" + email + "?subject=" + encodeURIComponent(o.subject);
    curSubject = o.subject;
    lastTrigger = trigger || null;
    dlg.classList.add("open");
    $("#odl-close").focus();
  }
  function closeOrder() {
    if (!dlg || !dlg.classList.contains("open")) return;
    dlg.classList.remove("open");
    if (lastTrigger) lastTrigger.focus();
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-buy]:not([data-ready]), [data-apply]:not([data-ready])");
    if (!t) return;
    e.preventDefault();
    openOrder(t.getAttribute("data-buy") || "apply", t);
  });
  if (dlg) {
    $("#odl-copysub").addEventListener("click", function () { copyText(curSubject, this); });
    $("#odl-close").addEventListener("click", closeOrder);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) closeOrder(); });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeOrder(); closeMenu(); }
  });
})();
