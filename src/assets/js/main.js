/* =========================================================
   SZIG Feszt 2027 – interakciók
   ========================================================= */

/* ---------- Site URLs from build-time site-config.js ---------- */
const SITE = window.SZIG_SITE || {
  siteUrl: "https://szigfeszt.sk",
  ticketUrl: "https://jegyek.szigfeszt.sk"
};

/* ---------- BEÁLLÍTÁSOK – ezeket nyugodtan módosíthatod ---------- */
const CONFIG = {
  // A fesztivál kezdete (a visszaszámláló ide számol). +02:00 = nyári idő (CEST)
  EVENT_START: "2027-08-13T00:00:00+02:00",

  // Publikus website / ticket URLs — set at Pages build (see config/ + scripts/pages-build.sh).
  SITE_URL: SITE.siteUrl,
  TICKET_URL: SITE.ticketUrl,

  // Karácsonyi early bird ár euróban (pl. 19). Ha null, az "Akciós ár" felirat látszik.
  EARLY_BIRD_PRICE: null,

  // Karácsonyi mód: early bird kártya, karácsonyi jelvény a főoldalon és havazás a videón.
  // Az akció végén állítsd false-ra.
  XMAS_MODE: true,

  // Opcionális elérhetőségek. Ha üres, az elem nem jelenik meg.
  EMAIL: "",          // pl. "info@szigfeszt.sk"
  FACEBOOK_URL: ""    // pl. "https://www.facebook.com/..."
};

/* Csak a JS-ben használt magyar szövegek (a többi az index.html-ben van) */
const HU_EXTRA = { "nav.close": "Menü bezárása", "nav.open": "Menü megnyitása", "hero.pause": "Videó megállítása", "hero.play": "Videó lejátszása" };

(function () {
  "use strict";

  const doc = document.documentElement;
  doc.classList.remove("no-js");
  doc.classList.add("js");

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Nyelvváltás (HU / SK / EN) ---------- */
  const LANGS = ["hu", "sk", "en"];
  const dict = { hu: Object.assign({}, HU_EXTRA), sk: (window.I18N || {}).sk || {}, en: (window.I18N || {}).en || {} };

  // A magyar alapszöveg kiolvasása a HTML-ből
  dict.hu["meta.title"] = document.title;
  $$("[data-i18n]").forEach(el => { dict.hu[el.dataset.i18n] = el.innerHTML; });
  $$("[data-i18n-aria]").forEach(el => { dict.hu[el.dataset.i18nAria] = dict.hu[el.dataset.i18nAria] || el.getAttribute("aria-label"); });
  $$("[data-i18n-title]").forEach(el => { dict.hu[el.dataset.i18nTitle] = el.getAttribute("title"); });

  let currentLang = "hu";
  const t = key => (dict[currentLang] && dict[currentLang][key]) ?? dict.hu[key] ?? "";

  function applyLang(lang) {
    if (!LANGS.includes(lang)) lang = "hu";
    currentLang = lang;
    doc.lang = lang;
    document.title = t("meta.title");
    $$("[data-i18n]").forEach(el => { const v = t(el.dataset.i18n); if (v) el.innerHTML = v; });
    $$("[data-i18n-aria]").forEach(el => {
      // a menügomb címkéje az állapotától függ
      if (el.classList.contains("menu-toggle") || el.classList.contains("hero-pause")) return;
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
    $$("[data-i18n-title]").forEach(el => el.setAttribute("title", t(el.dataset.i18nTitle)));
    $$(".lang-switch button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    updateMenuLabel();
    updatePauseLabel();
    renderEarlyPrice();
    try { localStorage.setItem("szig-lang", lang); } catch (e) { /* privát mód */ }
  }

  $$(".lang-switch button").forEach(b => b.addEventListener("click", () => applyLang(b.dataset.lang)));

  /* ---------- Beállítások alkalmazása ---------- */
  $$(".js-ticket-link").forEach(a => {
    a.href = CONFIG.TICKET_URL;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });

  function renderEarlyPrice() {
    const el = $(".js-early-price");
    if (!el || CONFIG.EARLY_BIRD_PRICE == null) return;
    el.innerHTML = "<strong>" + CONFIG.EARLY_BIRD_PRICE + "</strong> €";
  }

  if (!CONFIG.XMAS_MODE) {
    $$(".js-xmas").forEach(el => { el.hidden = true; });
    const grid = $(".ticket-grid");
    if (grid) grid.classList.add("ticket-grid--two");
  }

  if (CONFIG.EMAIL) {
    const card = $(".js-email");
    card.href = "mailto:" + CONFIG.EMAIL;
    $(".js-email-text", card).textContent = CONFIG.EMAIL;
    card.hidden = false;
  }
  if (CONFIG.FACEBOOK_URL) {
    const li = $(".js-facebook");
    $("a", li).href = CONFIG.FACEBOOK_URL;
    li.hidden = false;
  }

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Fejléc: áttetszőből tömör, lefelé görgetéskor felcsúszik ---------- */
  const header = $("#top-nav");
  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("is-solid", y > 40);
    if (!document.body.classList.contains("menu-open")) {
      const goingDown = y > lastY;
      header.classList.toggle("is-hidden", goingDown && y > window.innerHeight * 0.6);
    }
    lastY = y;
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Lecsúszó mobil menü ---------- */
  const toggle = $(".menu-toggle");
  const menu = $("#mobile-menu");

  function updateMenuLabel() {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-label", t(open ? "nav.close" : "nav.open"));
  }

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    if ("inert" in menu) menu.inert = !open;
    document.body.classList.toggle("menu-open", open);
    header.classList.remove("is-hidden");
    updateMenuLabel();
    if (open) { const first = $("a", menu); if (first) setTimeout(() => first.focus({ preventScroll: true }), 300); }
  }
  if ("inert" in menu) menu.inert = true;

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false))); // a jegygomb is
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });
  window.addEventListener("resize", () => { if (window.innerWidth > 1080 && menu.classList.contains("is-open")) setMenu(false); });

  /* ---------- Aktív menüpont kiemelése ---------- */
  const navLinks = $$(".nav-links a");
  const sections = navLinks.map(a => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- Háttérvideó ---------- */
  const video = $("#hero-video");
  const hero = $("#hero");
  const pauseBtn = $(".hero-pause");
  let motionPaused = false;

  function updatePauseLabel() {
    if (!pauseBtn) return;
    pauseBtn.setAttribute("aria-label", t(motionPaused ? "hero.play" : "hero.pause"));
  }
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      motionPaused = !motionPaused;
      pauseBtn.setAttribute("aria-pressed", String(motionPaused));
      if (video) {
        if (motionPaused) video.pause();
        else { const pp = video.play(); if (pp && pp.catch) pp.catch(() => {}); }
      }
      updatePauseLabel();
    });
  }
  if (video) {
    const conn = navigator.connection || {};
    if (reducedMotion || conn.saveData) {
      video.removeAttribute("autoplay"); // csak a poszterkép látszik
      if (pauseBtn) pauseBtn.hidden = true;
    } else {
      const mobile = window.matchMedia("(max-width: 820px)").matches;
      video.src = mobile ? video.dataset.srcMobile : video.dataset.srcDesktop;
      video.muted = true;
      const p = video.play();
      if (p && p.catch) p.catch(() => { /* automatikus lejátszás tiltva – a poszter marad */ });

      // ha a hero nem látszik, a videó szünetel (kíméli az akkumulátort)
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([en]) => {
          if (en.isIntersecting && !motionPaused) { const pp = video.play(); if (pp && pp.catch) pp.catch(() => {}); }
          else video.pause();
        }, { threshold: 0.05 }).observe(hero);
      }
    }
  }

  /* ---------- Visszaszámláló ---------- */
  const cd = $("#countdown");
  const target = new Date(CONFIG.EVENT_START).getTime();
  const cdEls = cd ? { days: $("[data-cd=days]", cd), hours: $("[data-cd=hours]", cd), minutes: $("[data-cd=minutes]", cd), seconds: $("[data-cd=seconds]", cd) } : null;
  const pad = n => String(n).padStart(2, "0");
  function tick() {
    let diff = Math.max(0, target - Date.now());
    if (diff === 0) { cd.hidden = true; return; }
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    cdEls.days.textContent = d;
    cdEls.hours.textContent = pad(h);
    cdEls.minutes.textContent = pad(m);
    cdEls.seconds.textContent = pad(s);
  }
  if (cd) {
    cd.removeAttribute("aria-live"); // másodpercenkénti felolvasás elkerülése
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Havazás (karácsonyi mód) ---------- */
  const canvas = $("#hero-snow");
  if (canvas && CONFIG.XMAS_MODE && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    let w, h, flakes = [], running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, w / 12));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 2.2 + 0.6,
        s: Math.random() * 0.6 + 0.3,
        d: Math.random() * Math.PI * 2,
        o: Math.random() * 0.5 + 0.35
      }));
    }
    function frame() {
      if (!running) return;
      if (motionPaused) { requestAnimationFrame(frame); return; }
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.35;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(248,236,217," + f.o + ")"; // krémszín, mint a logó
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(frame);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        const was = running; running = en.isIntersecting;
        if (running && !was) requestAnimationFrame(frame);
      }).observe(hero);
    }
  }

  /* ---------- Görgetésre megjelenő elemek ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const ro = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); ro.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      ro.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add("is-visible"));
  }

  /* ---------- Galéria – képnézegető ---------- */
  const items = $$("#gallery-grid .g-item");
  const lb = $("#lightbox");
  const lbImg = $("#lb-img");
  const lbCap = $("#lb-cap");
  let idx = 0, lastFocus = null;

  function show(i) {
    idx = (i + items.length) % items.length;
    const a = items[idx];
    const img = $("img", a);
    lbImg.src = a.getAttribute("href");
    lbImg.alt = img ? img.alt : "";
    lbCap.textContent = a.dataset.caption || "";
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $(".lb-close", lb).focus();
  }
  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  items.forEach((a, i) => a.addEventListener("click", e => { e.preventDefault(); openLb(i); }));
  $(".lb-close", lb).addEventListener("click", closeLb);
  $(".lb-prev", lb).addEventListener("click", () => show(idx - 1));
  $(".lb-next", lb).addEventListener("click", () => show(idx + 1));
  lb.addEventListener("click", e => { if (e.target === lb || e.target.tagName === "FIGURE") closeLb(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowLeft") show(idx - 1);
    else if (e.key === "ArrowRight") show(idx + 1);
    else if (e.key === "Tab") {
      // fókusz a képnézegetőben tartása
      const f = $$("button", lb);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // érintéses lapozás
  let sx = null;
  lb.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    sx = null;
  });

  /* ---------- Kezdő nyelv: ?lang=sk / mentett választás / magyar ---------- */
  let initial = "hu";
  try {
    const q = new URLSearchParams(location.search).get("lang");
    initial = LANGS.includes(q) ? q : (localStorage.getItem("szig-lang") || "hu");
  } catch (e) { /* */ }
  if (initial !== "hu") applyLang(initial); else { renderEarlyPrice(); updateMenuLabel(); updatePauseLabel(); }
})();
