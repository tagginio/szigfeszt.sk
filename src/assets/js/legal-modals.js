/* Legal content as design-matched modals (privacy / terms / cookies) */
(function () {
  "use strict";

  var LANGS = ["hu", "sk", "en"];
  var TITLES = {
    privacy: { hu: "Adatvédelem", sk: "Ochrana údajov", en: "Privacy" },
    terms: { hu: "ÁSZF", sk: "Obchodné podmienky", en: "Terms" },
    cookies: { hu: "Cookie-k", sk: "Cookies", en: "Cookies" }
  };

  var openModal = null;
  var lastFocus = null;

  function currentLang() {
    try {
      var stored = localStorage.getItem("szig-lang");
      if (stored && LANGS.indexOf(stored) !== -1) return stored;
    } catch (e) { /* private */ }
    var html = (document.documentElement.lang || "hu").slice(0, 2);
    return LANGS.indexOf(html) !== -1 ? html : "hu";
  }

  function syncLangIn(root, lang) {
    if (!root) return;
    root.querySelectorAll("[data-legal-lang]").forEach(function (el) {
      el.hidden = el.getAttribute("data-legal-lang") !== lang;
    });
    var barTitle = root.querySelector("[data-legal-modal-title]");
    var key = root.getAttribute("data-legal-modal");
    if (barTitle && key && TITLES[key]) {
      barTitle.textContent = TITLES[key][lang] || TITLES[key].hu;
    }
  }

  function syncAllLang() {
    var lang = currentLang();
    document.querySelectorAll(".legal-modal").forEach(function (modal) {
      syncLangIn(modal, lang);
    });
  }

  function close() {
    if (!openModal) return;
    openModal.hidden = true;
    openModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("legal-open");
    openModal = null;
    if (lastFocus && typeof lastFocus.focus === "function") {
      try { lastFocus.focus(); } catch (e) { /* ignore */ }
    }
    lastFocus = null;
  }

  function open(which) {
    var modal = document.querySelector('.legal-modal[data-legal-modal="' + which + '"]');
    if (!modal) return;
    if (openModal && openModal !== modal) close();
    lastFocus = document.activeElement;
    syncLangIn(modal, currentLang());
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("legal-open");
    openModal = modal;
    var closeBtn = modal.querySelector(".legal-modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function onTrigger(e) {
    var el = e.target.closest("[data-legal-open]");
    if (!el) return;
    e.preventDefault();
    open(el.getAttribute("data-legal-open"));
  }

  document.addEventListener("click", onTrigger);

  document.querySelectorAll(".legal-modal").forEach(function (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) close();
    });
    var btn = modal.querySelector(".legal-modal-close");
    if (btn) btn.addEventListener("click", close);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && openModal) {
      e.preventDefault();
      close();
    }
  });

  document.querySelectorAll(".lang-switch button[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTimeout(syncAllLang, 0);
    });
  });

  syncAllLang();

  window.SzigLegal = { open: open, close: close, syncLang: syncAllLang };
})();
