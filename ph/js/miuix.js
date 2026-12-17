/*
 * miuix.js - lightweight Miuix-style UI behavior helpers.
 * Uses no emoji and no external dependencies.
 */
(function (global) {
  "use strict";

  var Miuix = {};

  // Initialize all theme toggles marked with data-theme-toggle.
  Miuix.initTheme = function (toggleSelector) {
    var toggles = document.querySelectorAll(toggleSelector || "[data-theme-toggle]");
    var root = document.documentElement;
    var saved = null;
    try { saved = localStorage.getItem("mpl-theme"); } catch (e) {}
    if (saved === "dark" || saved === "light") {
      root.setAttribute("data-theme", saved);
    } else {
      root.setAttribute("data-theme", "light");
    }
    function apply(theme) {
      root.setAttribute("data-theme", theme);
      try { localStorage.setItem("mpl-theme", theme); } catch (e) {}
      Array.prototype.forEach.call(toggles, function (t) {
        t.setAttribute("aria-pressed", String(theme === "dark"));
        var label = t.querySelector(".theme-toggle-label");
        if (label) label.textContent = theme === "dark" ? "浅色" : "深色";
      });
      if (global.dispatchEvent) {
        global.dispatchEvent(new CustomEvent("themechange", { detail: { theme: theme } }));
      }
    }
    apply(root.getAttribute("data-theme"));
    Array.prototype.forEach.call(toggles, function (t) {
      t.addEventListener("click", function () {
        apply(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
      });
    });
    return { apply: apply };
  };

  // Segmented control: buttons carry data-value; container holds value in data-value.
  Miuix.initSegmented = function (container, onChange) {
    if (!container) return null;
    var buttons = container.querySelectorAll("button[data-value]");
    function setValue(value, silent) {
      container.setAttribute("data-value", value);
      Array.prototype.forEach.call(buttons, function (b) {
        var active = b.getAttribute("data-value") === value;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      if (!silent && typeof onChange === "function") onChange(value);
    }
    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener("click", function () {
        setValue(b.getAttribute("data-value"));
      });
    });
    var initial = container.getAttribute("data-value");
    if (!initial && buttons.length) initial = buttons[0].getAttribute("data-value");
    if (initial) setValue(initial, true);
    return { setValue: setValue, getValue: function () { return container.getAttribute("data-value"); } };
  };

  // Collapsible section: header carries data-collapse-toggle, body is sibling .section-body.
  Miuix.initCollapsibles = function (scope) {
    scope = scope || document;
    var headers = scope.querySelectorAll("[data-collapse-toggle]");
    Array.prototype.forEach.call(headers, function (h) {
      h.addEventListener("click", function () {
        var section = h.closest(".mi-card");
        if (!section) return;
        var body = section.querySelector(".section-body");
        if (!body) return;
        var collapsed = section.classList.toggle("collapsed");
        h.setAttribute("aria-expanded", String(!collapsed));
      });
    });
  };

  // Toast notification appended into [data-toast-root].
  Miuix.toast = function (message, type) {
    var root = document.querySelector("[data-toast-root]") || document.body;
    var el = document.createElement("div");
    el.className = "mi-toast" + (type ? " mi-toast--" + type : "");
    el.textContent = message;
    root.appendChild(el);
    global.setTimeout(function () {
      el.classList.add("leaving");
      global.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, 2200);
  };

  global.Miuix = Miuix;
})(window);
