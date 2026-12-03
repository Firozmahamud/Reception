/* ==========================================================================
   Wedding invitation — behaviour
   Reads everything from window.INVITATION_CONFIG (js/config.js).
   Vanilla JS, no dependencies, no network calls.
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var C = window.INVITATION_CONFIG || {};
  function get(path, fallback) {
    var cur = C, parts = path.split(".");
    for (var i = 0; i < parts.length; i++) {
      if (cur == null || typeof cur !== "object") return fallback;
      cur = cur[parts[i]];
    }
    return cur == null || cur === "" ? fallback : cur;
  }

  /* ---------- Derived values ------------------------------------------- */
  var groomShort = get("groom.shortName", "Groom");
  var brideShort = get("bride.shortName", "Bride");
  var groomFull = get("groom.fullName", groomShort);
  var brideFull = get("bride.fullName", brideShort);
  var evTitle = get("event.title", "Wedding Reception");
  var venue = get("event.venue", "");
  var address = get("event.address", "");
  var mapUrl = get("event.mapUrl", "");
  var tzLabel = get("event.timeZoneLabel", "");
  var dateStr = get("event.date", "2026-12-18");
  var timeStr = get("event.time", "19:30");
  var offset = get("event.utcOffset", "+06:00");
  var durationHours = Number(get("event.durationHours", 4)) || 4;

  /* The exact moment of the event, independent of the viewer's time zone. */
  var target = new Date(dateStr + "T" + timeStr + ":00" + offset);
  var targetValid = !isNaN(target.getTime());

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function longDate() {
    var p = dateStr.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    var parts = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).formatToParts(d);
    var m = {}; parts.forEach(function (x) { m[x.type] = x.value; });
    return m.weekday + ", " + m.day + " " + m.month + " " + m.year;
  }
  function shortDate() {
    var p = dateStr.split("-");
    return p[2] + " · " + p[1] + " · " + p[0];
  }
  function longTime() {
    var t = timeStr.split(":").map(Number);
    var h = t[0], m = t[1] || 0, ap = h >= 12 ? "PM" : "AM";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ":" + pad(m) + " " + ap;
  }
  function cityFromAddress() {
    var parts = address.split(",").map(function (s) { return s.trim(); });
    if (parts.length >= 3) return parts[parts.length - 2].replace(/\s*\d+\s*/g, "").trim();
    return "";
  }

  var DATE_LONG = longDate();
  var TIME_LONG = longTime();
  var city = cityFromAddress();

  var bindings = {
    openingLine: get("text.openingLine", "You Are Cordially Invited"),
    heroLine: get("text.heroLine", ""),
    introTitle: get("text.introTitle", ""),
    giftQuote: get("text.giftQuote", ""),
    groomShort: groomShort, brideShort: brideShort, groomFull: groomFull, brideFull: brideFull,
    namesInline: groomShort + " & " + brideShort,
    eventTitle: evTitle,
    dateLong: DATE_LONG, dateShort: shortDate(), timeLong: TIME_LONG,
    timeZoneLabel: tzLabel, venue: venue, address: address,
    venueLine: venue + (city ? " · " + city : ""),
    countdownNote: "Counting down to " + TIME_LONG + (tzLabel ? ", " + tzLabel : ""),
    introHint: DATE_LONG,
    bismillah: get("islamic.bismillah", ""),
    salaam: get("islamic.salaam", ""),
    ayatArabic: get("islamic.ayat.arabic", ""),
    ayatText: get("islamic.ayat.translation", ""),
    ayatRef: get("islamic.ayat.reference", ""),
    duaArabic: get("islamic.dua.arabic", ""),
    duaText: get("islamic.dua.translation", "")
  };

  $$("[data-bind]").forEach(function (el) {
    var k = el.getAttribute("data-bind");
    if (bindings[k] !== undefined && bindings[k] !== "") el.textContent = bindings[k];
  });

  /* Islamic elements can be switched off completely from config.js */
  if (get("islamic.enabled", true) === false) {
    $$("[data-islamic]").forEach(function (el) { el.hidden = true; });
  } else if (!get("islamic.ayat.arabic", "") && !get("islamic.ayat.translation", "")) {
    var ay = $("#ayat"); if (ay) ay.hidden = true;
  }

  /* ---------- Page-level metadata -------------------------------------- */
  document.title = groomShort + " & " + brideShort + " · " + evTitle;
  var metaDesc = $('meta[name="description"]');
  if (metaDesc) metaDesc.content = "You are cordially invited to the " + evTitle.toLowerCase() + " of " + groomFull + " and " + brideFull + " on " + DATE_LONG + " at " + TIME_LONG + (venue ? ", " + venue : "") + ".";
  var ogT = $('meta[property="og:title"]'); if (ogT) ogT.content = document.title;
  var ogD = $('meta[property="og:description"]'); if (ogD) ogD.content = "You are cordially invited. " + DATE_LONG + " · " + TIME_LONG + (venue ? " · " + venue : "");
  var heroTime = $("#hero-date");
  if (heroTime && targetValid) heroTime.setAttribute("datetime", dateStr + "T" + timeStr + ":00" + offset);
  var introCleanLabel = $(".intro__names");
  if (introCleanLabel) introCleanLabel.setAttribute("aria-label", groomShort + " and " + brideShort);

  var mapBtn = $("#map-btn");
  if (mapBtn && mapUrl) mapBtn.href = mapUrl;

  /* Intro paragraphs */
  var paras = get("text.introParagraphs", null);
  if (paras && paras.length) {
    var copy = $("#intro-copy");
    copy.textContent = "";
    paras.forEach(function (t) { var p = document.createElement("p"); p.textContent = t; copy.appendChild(p); });
  }

  /* ---------- Images: config-driven, with graceful fallback ------------ */
  var FALLBACK = "assets/img/couple-main.svg";
  function safeImg(img, fallback) {
    img.addEventListener("error", function () {
      if (img.dataset.fellBack) return;
      img.dataset.fellBack = "1";
      img.src = fallback || FALLBACK;
    });
  }

  var couple = $("#couple-photo");
  var cp = get("photos.couple.src", null);
  if (couple) {
    safeImg(couple, "assets/img/couple-main.svg");
    if (cp) couple.src = cp;
    couple.alt = get("photos.couple.alt", groomShort + " and " + brideShort);
    couple.style.objectPosition = get("photos.couple.focus", "50% 30%");
  }

  /* ---------- Gallery --------------------------------------------------- */
  // var photos = get("photos.gallery", []);
  // var featuredHost = $("#gallery-featured");
  // var gridHost = $("#gallery-grid");

  // function makeShot(p, i, featured) {
  //   var b = document.createElement("button");
  //   b.type = "button";
  //   b.className = "shot" + (featured ? " shot--featured reveal" : " reveal");
  //   b.dataset.index = String(i);
  //   b.style.setProperty("--d", featured ? "0s" : Math.min((i % 3) * 0.08, 0.3) + "s");
  //   b.setAttribute("aria-label", "Open photo " + (i + 1) + " of " + photos.length + (p.alt ? ": " + p.alt : ""));
  //   var img = document.createElement("img");
  //   img.src = p.src; img.alt = ""; img.decoding = "async";
  //   img.loading = featured ? "eager" : "lazy";
  //   if (p.width && p.height) { img.width = p.width; img.height = p.height; }
  //   safeImg(img, "assets/img/gallery-1.svg");
  //   b.appendChild(img);
  //   if (featured && p.caption) {
  //     var cap = document.createElement("span");
  //     cap.className = "shot__cap"; cap.textContent = p.caption; b.appendChild(cap);
  //   }
  //   return b;
  // }

  // if (photos.length && featuredHost && gridHost) {
  //   featuredHost.appendChild(makeShot(photos[0], 0, true));
  //   for (var gi = 1; gi < photos.length; gi++) gridHost.appendChild(makeShot(photos[gi], gi, false));
  // } else {
  //   var gs = $("#gallery"); if (gs) gs.hidden = true;
  // }

  /* ---------- Lightbox -------------------------------------------------- */
  // var lb = $("#lightbox"), lbImg = $("#lb-img"), lbCap = $("#lb-cap"), lbCount = $("#lb-count");
  // var lbIndex = 0, lbOpener = null, touchX = null;

  // function lbShow(i) {
  //   lbIndex = (i + photos.length) % photos.length;
  //   var p = photos[lbIndex];
  //   lbImg.src = p.src; lbImg.alt = p.alt || "";
  //   lbCap.textContent = p.caption || "";
  //   lbCount.textContent = (lbIndex + 1) + " / " + photos.length;
  //   var n = new Image(); n.src = photos[(lbIndex + 1) % photos.length].src;
  // }
  // function lbOpen(i, opener) {
  //   lbOpener = opener || null;
  //   lbShow(i);
  //   lb.hidden = false;
  //   document.body.classList.add("lb-open");
  //   requestAnimationFrame(function () { lb.classList.add("is-open"); $("#lb-close").focus(); });
  //   var multi = photos.length > 1;
  //   $("#lb-prev").hidden = !multi; $("#lb-next").hidden = !multi;
  // }
  // function lbClose() {
  //   lb.classList.remove("is-open");
  //   document.body.classList.remove("lb-open");
  //   setTimeout(function () { lb.hidden = true; lbImg.removeAttribute("src"); }, reduceMotion ? 0 : 350);
  //   if (lbOpener) lbOpener.focus({ preventScroll: true });
  // }
  // if (lb) {
  //   lbImg.addEventListener("error", function () { if (!lbImg.dataset.fb) { lbImg.dataset.fb = "1"; lbImg.src = "assets/img/gallery-1.svg"; } });
  //   lbImg.addEventListener("load", function () { delete lbImg.dataset.fb; });
  //   $("#gallery").addEventListener("click", function (e) {
  //     var b = e.target.closest(".shot"); if (b) lbOpen(Number(b.dataset.index), b);
  //   });
  //   $("#lb-close").addEventListener("click", lbClose);
  //   $("#lb-prev").addEventListener("click", function () { lbShow(lbIndex - 1); });
  //   $("#lb-next").addEventListener("click", function () { lbShow(lbIndex + 1); });
  //   lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lightbox__figure")) lbClose(); });
  //   document.addEventListener("keydown", function (e) {
  //     if (lb.hidden) return;
  //     if (e.key === "Escape") lbClose();
  //     else if (e.key === "ArrowLeft") lbShow(lbIndex - 1);
  //     else if (e.key === "ArrowRight") lbShow(lbIndex + 1);
  //     else if (e.key === "Tab") {                       /* keep focus inside the dialog */
  //       var f = $$("button", lb).filter(function (b) { return !b.hidden; });
  //       var first = f[0], last = f[f.length - 1];
  //       if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  //       else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  //     }
  //   });
  //   lb.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
  //   lb.addEventListener("touchend", function (e) {
  //     if (touchX == null) return;
  //     var dx = e.changedTouches[0].clientX - touchX; touchX = null;
  //     if (Math.abs(dx) > 50) lbShow(lbIndex + (dx < 0 ? 1 : -1));
  //   }, { passive: true });
  // }

  /* ---------- Countdown ------------------------------------------------- */
  var cdEls = { d: $("#cd-days"), h: $("#cd-hours"), m: $("#cd-minutes"), s: $("#cd-seconds") };
  var cdMsg = $("#cd-message"), cdSr = $("#cd-sr"), cdSection = $("#countdown");
  var lastMinute = -1;

  function setNum(el, v) { var t = pad(v); if (el.textContent !== t) el.textContent = t; }

  function tick() {
    if (!targetValid) return false;
    var now = Date.now();
    var diff = target.getTime() - now;
    if (diff <= 0) {
      ["d", "h", "m", "s"].forEach(function (k) { setNum(cdEls[k], 0); });
      var over = now > target.getTime() + durationHours * 3600 * 1000;
      cdMsg.textContent = over ? get("text.afterEventMessage", "Thank you for celebrating with us.") : get("text.celebrationMessage", "Today we celebrate!");
      cdMsg.hidden = false;
      cdSection.classList.add("is-live");
      $("#countdown .countdown__note").hidden = true;
      cdSr.textContent = cdMsg.textContent;
      return false;
    }
    var secs = Math.floor(diff / 1000);
    var d = Math.floor(secs / 86400), h = Math.floor((secs % 86400) / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
    setNum(cdEls.d, d); setNum(cdEls.h, h); setNum(cdEls.m, m); setNum(cdEls.s, s);
    if (m !== lastMinute) {                            /* screen readers hear it once a minute, not every second */
      lastMinute = m;
      cdSr.textContent = d + " days, " + h + " hours and " + m + " minutes until the reception.";
    }
    return true;
  }
  function loop() {
    var keepGoing = tick();
    if (keepGoing !== false) { setTimeout(loop, 1000 - (Date.now() % 1000) + 5); return; }
    /* Event has started: re-check every 30 s so the message changes if the page stays open until the party is over. */
    if (targetValid && Date.now() <= target.getTime() + durationHours * 3600 * 1000) setTimeout(loop, 30000);
  }
  loop();

  /* ---------- Add to calendar (.ics, generated in the browser) --------- */
  var icsBtn = $("#ics-btn");
  if (icsBtn && targetValid) {
    icsBtn.addEventListener("click", function () {
      function stamp(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
      function esc(s) { return String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"); }
      var end = new Date(target.getTime() + durationHours * 3600 * 1000);
      var ics = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
        "UID:" + stamp(target) + "-reception@wedding-invitation",
        "DTSTAMP:" + stamp(new Date()), "DTSTART:" + stamp(target), "DTEND:" + stamp(end),
        "SUMMARY:" + esc(groomShort + " & " + brideShort + " · " + evTitle),
        "LOCATION:" + esc(venue + (address ? ", " + address : "")),
        "DESCRIPTION:" + esc("You are warmly invited." + (mapUrl ? "\\n" + mapUrl : "")),
        "END:VEVENT", "END:VCALENDAR"
      ].join("\r\n");
      var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = groomShort + "-" + brideShort + "-Reception.ics";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    });
  } else if (icsBtn) { icsBtn.hidden = true; }

  /* ---------- Gift info -------------------------------------------------- */
  var gift = get("gift", null);
  if (gift && gift.enabled && gift.items && gift.items.length) {
    $("#gift-info-title").textContent = gift.title || "";
    $("#gift-info-msg").textContent = gift.message || "";
    var list = $("#gift-list");
    gift.items.forEach(function (it) {
      var li = document.createElement("li"); li.className = "gift__item";
      var left = document.createElement("div");
      var b = document.createElement("b"); b.textContent = it.label || "";
      var sp = document.createElement("span"); sp.textContent = it.value || "";
      left.appendChild(b); left.appendChild(sp); li.appendChild(left);
      if (it.copy) {
        var cb = document.createElement("button"); cb.type = "button"; cb.className = "gift__copy"; cb.textContent = "Copy";
        cb.setAttribute("aria-label", "Copy " + (it.label || "value"));
        cb.addEventListener("click", function () { copyText(it.value || "").then(function () { cb.textContent = "Copied"; setTimeout(function () { cb.textContent = "Copy"; }, 1800); }); });
        li.appendChild(cb);
      }
      list.appendChild(li);
    });
    $("#gift-info").hidden = false;
  }

  /* ---------- Clipboard helper ------------------------------------------ */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(legacy);
    return legacy();
    function legacy() {
      return new Promise(function (res) {
        var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;opacity:0;top:0;left:0"; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e) { /* ignore */ }
        ta.remove(); res();
      });
    }
  }

  /* ---------- Guest link: ?guest=Name ----------------------------------- */
  var qs = new URLSearchParams(location.search);
  var guest = (qs.get("guest") || qs.get("to") || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60);
  var nameInput = $("#rsvp-name");
  if (guest) {
    var greet = $("#guest-greeting");
    greet.textContent = "Dear " + guest + ", you are warmly invited";
    greet.hidden = false;
    nameInput.value = guest;
  }

  /* ---------- RSVP ------------------------------------------------------- */
  // var form = $("#rsvp-form"), status = $("#rsvp-status"), fallback = $("#rsvp-fallback");
  // var guestsInput = $("#rsvp-guests"), guestsField = $("#guests-field");
  // var maxGuests = Number(get("rsvp.maxGuests", 10)) || 10;
  // guestsInput.max = String(maxGuests);

  // var dl = get("rsvp.deadlineText", "");
  // if (dl) { var dEl = $("#rsvp-deadline"); dEl.textContent = dl; dEl.hidden = false; }

  // function clampGuests(v) { v = parseInt(v, 10); if (isNaN(v)) v = 1; return Math.max(1, Math.min(maxGuests, v)); }
  // function syncStepper() {
  //   guestsInput.value = clampGuests(guestsInput.value);
  //   $("#guests-minus").disabled = Number(guestsInput.value) <= 1;
  //   $("#guests-plus").disabled = Number(guestsInput.value) >= maxGuests;
  // }
  // $("#guests-minus").addEventListener("click", function () { guestsInput.value = clampGuests(guestsInput.value) - 1; syncStepper(); });
  // $("#guests-plus").addEventListener("click", function () { guestsInput.value = clampGuests(guestsInput.value) + 1; syncStepper(); });
  // guestsInput.addEventListener("change", syncStepper);
  // syncStepper();

  // $$('input[name="attendance"]', form).forEach(function (r) {
  //   r.addEventListener("change", function () { guestsField.hidden = r.value === "no" && r.checked; });
  // });

  // function showStatus(msg, tone) { status.textContent = msg; status.dataset.tone = tone || ""; status.hidden = false; }

  // var lastMessage = "";
  // function buildMessage() {
  //   var attending = $('input[name="attendance"]:checked', form).value === "yes";
  //   var lines = [
  //     "Hello " + groomShort + " & " + brideShort + ",",
  //     "",
  //     "RSVP for your " + evTitle + " on " + DATE_LONG + " at " + TIME_LONG + ".",
  //     "",
  //     "Name: " + nameInput.value.trim(),
  //     "Attendance: " + (attending ? "Joyfully accepting" : "Regretfully unable to attend")
  //   ];
  //   if (attending) lines.push("Guests: " + clampGuests(guestsInput.value));
  //   var msg = $("#rsvp-message").value.trim();
  //   if (msg) lines.push("", "Message: " + msg);
  //   return lines.join("\n");
  // }

  // form.addEventListener("submit", function (e) {
  //   e.preventDefault();
  //   var err = $("#err-name");
  //   if (!nameInput.value.trim()) {
  //     nameInput.setAttribute("aria-invalid", "true");
  //     err.textContent = "Please tell us your name so we know who is replying.";
  //     nameInput.focus();
  //     return;
  //   }
  //   nameInput.removeAttribute("aria-invalid"); err.textContent = "";
  //   syncStepper();

  //   lastMessage = buildMessage();
  //   var number = String(get("rsvp.whatsappNumber", "")).replace(/\D/g, "");
  //   if (number.length < 8 || number.length > 15) {
  //     showStatus("Our WhatsApp RSVP isn't switched on yet. Please copy your reply below and send it to the hosts directly.", "info");
  //     fallback.hidden = false;
  //     return;
  //   }
  //   var url = "https://wa.me/" + number + "?text=" + encodeURIComponent(lastMessage);
  //   showStatus(get("rsvp.thankYouMessage", "Thank you! WhatsApp is opening."), "ok");
  //   fallback.hidden = false;
  //   var a = document.createElement("a");
  //   a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
  //   document.body.appendChild(a); a.click(); a.remove();
  // });
  // nameInput.addEventListener("input", function () {
  //   if (nameInput.value.trim()) { nameInput.removeAttribute("aria-invalid"); $("#err-name").textContent = ""; }
  // });
  // $("#copy-rsvp").addEventListener("click", function () {
  //   if (!lastMessage) lastMessage = buildMessage();
  //   var btn = this;
  //   copyText(lastMessage).then(function () { btn.textContent = "Copied ✓"; setTimeout(function () { btn.textContent = "Copy my reply"; }, 2000); });
  // });

  /* ---------- Music ------------------------------------------------------ */
  var musicBtn = $("#music-btn"), bgm = $("#bgm");
  var musicSrc = get("music.src", "");
  var wasPlaying = false, fadeTimer = null;

  function setPlayingUI(on) {
    musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    musicBtn.setAttribute("aria-label", on ? "Pause background music" : "Play background music");
  }
  function fadeTo(vol, ms) {
    clearInterval(fadeTimer);
    var steps = Math.max(1, Math.round(ms / 60)), i = 0, from = bgm.volume;
    fadeTimer = setInterval(function () {
      i++; bgm.volume = Math.max(0, Math.min(1, from + (vol - from) * (i / steps)));
      if (i >= steps) clearInterval(fadeTimer);
    }, 60);
  }
  function playMusic() {
    if (!musicSrc) return Promise.resolve();
    if (!bgm.getAttribute("src")) { bgm.src = musicSrc; bgm.load(); }
    var vol = Number(get("music.volume", 0.45)); bgm.volume = 0;
    var p = bgm.play();
    return Promise.resolve(p).then(function () { setPlayingUI(true); fadeTo(vol, 2000); }).catch(function () { setPlayingUI(false); });
  }
  function pauseMusic() { bgm.pause(); setPlayingUI(false); }

  if (musicSrc) {
    musicBtn.hidden = false;
    musicBtn.title = get("music.title", "Music");
    bgm.addEventListener("error", function () { musicBtn.hidden = true; });
    musicBtn.addEventListener("click", function () { if (bgm.paused) playMusic(); else pauseMusic(); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { wasPlaying = !bgm.paused; if (wasPlaying) bgm.pause(); }
      else if (wasPlaying) { bgm.play().catch(function () {}); wasPlaying = false; }
    });
  }

  /* ---------- Footer ------------------------------------------------------ */
  var tag = get("hashtag", "");
  if (tag) { var ft = $("#footer-tag"); ft.textContent = tag; ft.hidden = false; }

  /* ---------- Scroll reveal ---------------------------------------------- */
  var revealStarted = false;
  function startReveal() {
    if (revealStarted) return; revealStarted = true;
    var items = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) { items.forEach(function (el) { el.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Falling petals (decorative) -------------------------------- */
  function makePetals() {
    if (reduceMotion) return;
    var host = $("#petals"), n = window.innerWidth < 640 ? 9 : 16;
    var pairs = [["#E3E8D4", "#B9C3A9"], ["#EFE8D0", "#D8C69D"], ["#DCE3CD", "#A3AD96"], ["#F3EEDC", "#CFD6BE"]];
    for (var i = 0; i < n; i++) {
      var p = document.createElement("span"), c = pairs[i % pairs.length];
      p.className = "petal";
      p.style.setProperty("--x", (Math.random() * 100).toFixed(1) + "%");
      p.style.setProperty("--s", (9 + Math.random() * 12).toFixed(1) + "px");
      p.style.setProperty("--t", (11 + Math.random() * 10).toFixed(1) + "s");
      p.style.setProperty("--dl", (-Math.random() * 18).toFixed(1) + "s");
      p.style.setProperty("--dx", ((Math.random() - 0.3) * 140).toFixed(0) + "px");
      p.style.setProperty("--c1", c[0]); p.style.setProperty("--c2", c[1]);
      if (Math.random() > 0.7) p.style.setProperty("--b", "1px");
      host.appendChild(p);
    }
  }

  /* ---------- Opening the envelope ---------------------------------------- */
  var intro = $("#intro"), openBtn = $("#open-btn"), main = $("#main");
  main.inert = true;
  var opened = false;

  function finishOpening() {
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-ready");
    main.inert = false;
    window.scrollTo(0, 0);
    startReveal(); makePetals();
    intro.classList.add("is-leaving");
    setTimeout(function () { intro.hidden = true; }, reduceMotion ? 50 : 1500);
    main.focus({ preventScroll: true });
  }

  openBtn.addEventListener("click", function () {
    if (opened) return; opened = true;
    openBtn.disabled = true;
    if (get("music.startWhenInvitationOpens", true)) playMusic();   /* user gesture: allowed to start audio */
    if (reduceMotion) { finishOpening(); return; }
    intro.classList.add("is-opening");
    setTimeout(finishOpening, 3300);
  });

  /* The open button is no longer focused automatically: that made a dark focus ring
     appear around it on page load. Keyboard users can still reach it with the Tab key. */
})();