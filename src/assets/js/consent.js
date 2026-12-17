/* =========================================================
   SZIG Feszt — cookie consent (SK / GDPR)
   Adapted from TagginCookieConsent for this static site.
   GA4 loads only when site-config provides gaId (production) AND analytics consent.
   Staging config omits gaId — no gtag / GA / GTM.
   ========================================================= */
(function () {
  "use strict";

  const SITE = window.SZIG_SITE || {};
  // Only production site-config sets gaId. Never fall back to a hardcoded ID.
  const GA_ID = typeof SITE.gaId === "string" ? SITE.gaId.trim() : "";
  const ANALYTICS_AVAILABLE = GA_ID.length > 0;
  const SITE_ID = "szigfeszt-website";
  const VERSION = 1;
  const RETENTION_DAYS = 180;
  const STORAGE_KEY = "taggin_cookie_consent_v1:" + SITE_ID;

  const COPY = {
    sk: {
      title: "Nastavenia súborov cookie",
      body:
        "Používame nevyhnutné súbory cookie na fungovanie webu. Analytické nástroje (Google Analytics) spúšťame až po vašom súhlase. Súhlas môžete kedykoľvek odvolať.",
      acceptAll: "Prijať všetko",
      rejectAll: "Odmietnuť všetko",
      savePreferences: "Uložiť výber",
      customize: "Nastavenia",
      necessary: "Nevyhnutné",
      necessaryHelp:
        "Potrebné na fungovanie stránky, bezpečnosť a uloženie vašej voľby súhlasu. Nemožno vypnúť.",
      analytics: "Analytické",
      analyticsHelp:
        "Pomáhajú nám pochopiť návštevnosť (Google Analytics). Bez súhlasu sa nenačítajú.",
      policyLink: "Ochrana osobných údajov",
      cookiesLink: "Cookies",
      preferencesTitle: "Preferencie cookie",
      reopenLabel: "Nastavenia cookie",
      close: "Zavrieť"
    },
    hu: {
      title: "Cookie-beállítások",
      body:
        "A weboldal működéséhez szükséges cookie-kat használunk. Az analitikai eszközöket (Google Analytics) csak az Ön hozzájárulása után indítjuk. A hozzájárulás bármikor visszavonható.",
      acceptAll: "Összes elfogadása",
      rejectAll: "Összes elutasítása",
      savePreferences: "Kiválasztás mentése",
      customize: "Beállítások",
      necessary: "Szükséges",
      necessaryHelp:
        "Az oldal működéséhez, biztonsághoz és a hozzájárulás tárolásához. Nem kapcsolható ki.",
      analytics: "Analitikai",
      analyticsHelp:
        "A forgalom megértését szolgálják (Google Analytics). Hozzájárulás nélkül nem töltődnek be.",
      policyLink: "Adatvédelem",
      cookiesLink: "Cookie-k",
      preferencesTitle: "Cookie-preferenciák",
      reopenLabel: "Cookie-beállítások",
      close: "Bezárás"
    },
    en: {
      title: "Cookie settings",
      body:
        "We use necessary cookies to run this website. Analytics tools (Google Analytics) start only after you consent. You can withdraw consent at any time.",
      acceptAll: "Accept all",
      rejectAll: "Reject all",
      savePreferences: "Save choices",
      customize: "Settings",
      necessary: "Necessary",
      necessaryHelp:
        "Required for the site to work, security, and storing your consent choice. Always on.",
      analytics: "Analytics",
      analyticsHelp:
        "Help us understand traffic (Google Analytics). Not loaded without consent.",
      policyLink: "Privacy notice",
      cookiesLink: "Cookies",
      preferencesTitle: "Cookie preferences",
      reopenLabel: "Cookie settings",
      close: "Close"
    }
  };

  function ensureGtagStub() {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
    }
  }

  function setConsentModeDefaults(waitForUpdateMs) {
    ensureGtagStub();
    const denied = {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
      functionality_storage: "denied",
      personalization_storage: "denied",
      security_storage: "granted",
      wait_for_update: waitForUpdateMs
    };
    window.gtag("consent", "default", denied);
    window.gtag("consent", "default", Object.assign({
      region: ["SK", "HU", "AT", "CZ", "PL", "DE"]
    }, denied));
  }

  function updateConsentMode(categories) {
    ensureGtagStub();
    window.gtag("consent", "update", {
      ad_storage: categories.marketing ? "granted" : "denied",
      ad_user_data: categories.marketing ? "granted" : "denied",
      ad_personalization: categories.marketing ? "granted" : "denied",
      analytics_storage: categories.analytics ? "granted" : "denied",
      functionality_storage: categories.functional ? "granted" : "denied",
      personalization_storage: categories.marketing ? "granted" : "denied",
      security_storage: "granted"
    });
  }

  function clearAnalyticsCookies() {
    const host = location.hostname;
    const parts = host.split(".");
    const candidates = new Set([host, "." + host]);
    if (parts.length >= 2) candidates.add("." + parts.slice(-2).join("."));
    if (parts.length >= 3) candidates.add("." + parts.slice(-3).join("."));
    const names = document.cookie
      .split(";")
      .map(function (c) { return c.trim().split("=")[0]; })
      .filter(function (n) {
        return n === "_ga" || n.indexOf("_ga_") === 0 || n.indexOf("_gid") === 0;
      });
    names.forEach(function (name) {
      candidates.forEach(function (domain) {
        document.cookie = name + "=; Path=/; Max-Age=0; Domain=" + domain;
        document.cookie = name + "=; Path=/; Max-Age=0";
      });
    });
  }

  function loadGa4(gaId) {
    if (!gaId || !ANALYTICS_AVAILABLE) return;
    if (window.__szigGaLoaded || document.getElementById("szig-ga4")) return;
    window.__szigGaLoaded = true;
    ensureGtagStub();
    var s = document.createElement("script");
    s.id = "szig-ga4";
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId);
    document.head.appendChild(s);
    window.gtag("js", new Date());
    window.gtag("config", gaId, {
      anonymize_ip: true,
      cookie_domain: "none",
      cookie_flags: "SameSite=Lax;Secure"
    });
  }

  function allDenied() {
    return { necessary: true, analytics: false, marketing: false, functional: false };
  }

  function readStored() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed.version !== VERSION) return null;
      if (parsed.expiresAt && Date.parse(parsed.expiresAt) < Date.now()) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      if (!parsed.categories || !parsed.categories.necessary) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function writeStored(record) {
    var expiresAt = new Date(
      Date.now() + RETENTION_DAYS * 24 * 60 * 60 * 1000
    ).toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.assign({}, record, { expiresAt: expiresAt })));
    var maxAge = RETENTION_DAYS * 24 * 60 * 60;
    document.cookie =
      STORAGE_KEY + "=1; Path=/; Max-Age=" + maxAge + "; SameSite=Lax" +
      (location.protocol === "https:" ? "; Secure" : "");
  }

  function currentLocale() {
    try {
      var lang = localStorage.getItem("szig-lang");
      if (lang && COPY[lang]) return lang;
    } catch (e) { /* private mode */ }
    var htmlLang = (document.documentElement.lang || "hu").slice(0, 2);
    return COPY[htmlLang] ? htmlLang : "hu";
  }

  var state = {
    record: null,
    showBanner: false,
    showPrefs: false,
    draft: allDenied(),
    locale: "hu"
  };

  function applyRuntime(categories) {
    var analyticsOn = ANALYTICS_AVAILABLE && !!categories.analytics;
    updateConsentMode({
      necessary: true,
      analytics: analyticsOn,
      marketing: false,
      functional: false
    });
    if (!analyticsOn) clearAnalyticsCookies();
    if (analyticsOn) loadGa4(GA_ID);
  }

  function persist(categories) {
    var next = {
      version: VERSION,
      timestamp: new Date().toISOString(),
      categories: {
        necessary: true,
        analytics: ANALYTICS_AVAILABLE && !!categories.analytics,
        marketing: false,
        functional: false
      },
      locale: state.locale
    };
    writeStored(next);
    state.record = next;
    state.draft = Object.assign({}, next.categories);
    state.showBanner = false;
    state.showPrefs = false;
    applyRuntime(next.categories);
    render();
    window.dispatchEvent(new CustomEvent("szig:consent", { detail: next }));
  }

  function acceptAll() {
    persist({ analytics: ANALYTICS_AVAILABLE, marketing: false, functional: false });
  }

  function rejectAll() {
    persist(allDenied());
  }

  function savePrefs() {
    persist({
      analytics: !!state.draft.analytics,
      marketing: false,
      functional: false
    });
  }

  function openPreferences() {
    state.draft = state.record
      ? Object.assign({}, state.record.categories)
      : allDenied();
    state.showPrefs = true;
    state.showBanner = true;
    render();
  }

  function closePanel() {
    if (!state.record) return;
    state.showBanner = false;
    state.showPrefs = false;
    render();
  }

  function t() {
    var copy = Object.assign({}, COPY[state.locale] || COPY.hu);
    if (!ANALYTICS_AVAILABLE) {
      copy.body = {
        sk: "Používame len nevyhnutné súbory cookie na fungovanie tohto staging webu. Analytiku (Google Analytics) tu nespúšťame.",
        hu: "Ezen a staging oldalon csak a működéshez szükséges cookie-kat használjuk. Analitikát (Google Analytics) itt nem indítunk.",
        en: "This staging site uses necessary cookies only. Analytics (Google Analytics) is not loaded here."
      }[state.locale] || copy.body;
    }
    return copy;
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "className") node.className = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else if (k.slice(0, 2) === "on" && typeof attrs[k] === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        } else if (attrs[k] !== undefined && attrs[k] !== null) {
          node.setAttribute(k, attrs[k]);
        }
      });
    }
    (children || []).forEach(function (c) {
      if (c) node.appendChild(c);
    });
    return node;
  }

  function render() {
    var root = document.getElementById("szig-consent-root");
    if (!root) return;
    root.innerHTML = "";
    var copy = t();

    if (!state.showBanner && state.record) {
      root.appendChild(
        el("button", {
          type: "button",
          className: "szig-consent-reopen",
          "aria-label": copy.reopenLabel,
          text: copy.reopenLabel,
          onClick: openPreferences
        })
      );
    }

    if (!state.showBanner) return;

    var titleId = "szig-consent-title";
    var panel = el("div", {
      className: "szig-consent-panel",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": titleId
    });

    var card = el("div", { className: "szig-consent-card" });

    var head = el("div", { className: "szig-consent-head" }, [
      el("h2", { id: titleId, className: "szig-consent-title", text: state.showPrefs ? copy.preferencesTitle : copy.title }),
      state.record
        ? el("button", {
            type: "button",
            className: "szig-consent-close",
            text: copy.close,
            onClick: closePanel
          })
        : null
    ]);
    card.appendChild(head);

    var body = el("p", { className: "szig-consent-body" });
    body.appendChild(document.createTextNode(copy.body + " "));
    body.appendChild(
      el("a", {
        href: "#legal-privacy",
        className: "szig-consent-policy",
        "data-legal-open": "privacy",
        text: copy.policyLink
      })
    );
    body.appendChild(document.createTextNode(" · "));
    body.appendChild(
      el("a", {
        href: "#legal-cookies",
        className: "szig-consent-policy",
        "data-legal-open": "cookies",
        text: copy.cookiesLink
      })
    );
    card.appendChild(body);

    if (state.showPrefs) {
      var cats = el("div", { className: "szig-consent-cats" });

      cats.appendChild(categoryRow({
        id: "necessary",
        title: copy.necessary,
        help: copy.necessaryHelp,
        checked: true,
        disabled: true
      }));

      if (ANALYTICS_AVAILABLE) {
        cats.appendChild(categoryRow({
          id: "analytics",
          title: copy.analytics,
          help: copy.analyticsHelp,
          checked: !!state.draft.analytics,
          disabled: false,
          onChange: function (v) {
            state.draft.analytics = v;
          }
        }));
      }

      card.appendChild(cats);
    }

    var actions = el("div", { className: "szig-consent-actions" });

    actions.appendChild(
      el("button", {
        type: "button",
        className: "btn btn-ghost szig-consent-btn",
        text: copy.rejectAll,
        onClick: rejectAll
      })
    );

    if (!state.showPrefs) {
      actions.appendChild(
        el("button", {
          type: "button",
          className: "btn btn-ghost szig-consent-btn",
          text: copy.customize,
          onClick: function () {
            state.showPrefs = true;
            render();
          }
        })
      );
    } else {
      actions.appendChild(
        el("button", {
          type: "button",
          className: "btn btn-ghost szig-consent-btn",
          text: copy.savePreferences,
          onClick: savePrefs
        })
      );
    }

    actions.appendChild(
      el("button", {
        type: "button",
        className: "btn btn-primary szig-consent-btn",
        text: copy.acceptAll,
        onClick: acceptAll
      })
    );

    card.appendChild(actions);
    panel.appendChild(card);
    root.appendChild(panel);

    var firstBtn = panel.querySelector(".szig-consent-btn");
    if (firstBtn) firstBtn.focus();
  }

  function categoryRow(opts) {
    var row = el("div", { className: "szig-consent-row" });
    var text = el("div", { className: "szig-consent-row-text" }, [
      el("label", {
        className: "szig-consent-row-label",
        for: "szig-cat-" + opts.id,
        text: opts.title
      }),
      el("p", { className: "szig-consent-row-help", text: opts.help })
    ]);
    var toggle = el("input", {
      type: "checkbox",
      id: "szig-cat-" + opts.id,
      className: "szig-consent-switch",
      checked: opts.checked ? "checked" : null,
      disabled: opts.disabled ? "disabled" : null,
      "aria-checked": opts.checked ? "true" : "false"
    });
    if (opts.checked) toggle.checked = true;
    if (opts.disabled) toggle.disabled = true;
    if (!opts.disabled && opts.onChange) {
      toggle.addEventListener("change", function () {
        opts.onChange(toggle.checked);
      });
    }
    row.appendChild(text);
    row.appendChild(toggle);
    return row;
  }

  function syncLocale() {
    state.locale = currentLocale();
    if (state.showBanner || state.record) render();
  }

  function init() {
    // Defaults may already be set inline in <head>; set again safely.
    setConsentModeDefaults(500);
    state.locale = currentLocale();

    var existing = readStored();
    if (existing) {
      state.record = existing;
      state.draft = Object.assign({}, existing.categories);
      state.showBanner = false;
      applyRuntime(existing.categories);
    } else {
      state.showBanner = true;
      state.draft = allDenied();
    }

    var root = document.getElementById("szig-consent-root");
    if (!root) {
      root = el("div", { id: "szig-consent-root" });
      document.body.appendChild(root);
    }
    render();

    document.querySelectorAll(".lang-switch button[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTimeout(syncLocale, 0);
      });
    });

    document.querySelectorAll("[data-consent-open]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        openPreferences();
      });
    });

    window.SzigConsent = {
      open: openPreferences,
      acceptAll: acceptAll,
      rejectAll: rejectAll
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
