/* Light / dark theme. Loaded in <head> without defer, so the saved theme is set before the page
   is drawn and there's no flash. The default is the dark festival look; a visitor's choice is kept. */
(function () {
  "use strict";
  var KEY = "szig-theme";
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
  if (saved === "light") root.setAttribute("data-theme", "light");

  var LABELS = {
    hu: { toLight: "Világos téma", toDark: "Sötét téma" },
    sk: { toLight: "Svetlá téma", toDark: "Tmavá téma" },
    en: { toLight: "Light theme", toDark: "Dark theme" },
  };
  function isLight() { return root.getAttribute("data-theme") === "light"; }
  function label() {
    var l = LABELS[(root.lang || "hu").slice(0, 2)] || LABELS.hu;
    return isLight() ? l.toDark : l.toLight;
  }
  function render() {
    var buttons = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", String(isLight()));
      buttons[i].setAttribute("aria-label", label());
      buttons[i].title = label();
    }
  }
  function set(theme) {
    if (theme === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    try { localStorage.setItem(KEY, theme); } catch (e) { /* private mode */ }
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-theme-toggle]");
      if (b) set(isLight() ? "dark" : "light");
    });
    // The language switch changes <html lang>; keep the button's label in that language
    new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["lang"] });
    render();
  });
})();
