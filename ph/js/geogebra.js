/*
 * geogebra.js - the vendored GeoGebra Graphing Calculator in a floating panel.
 *
 * The applet is loaded from vendor/geogebra the first time the panel is
 * opened and then stays in the page. This module owns its life cycle, the
 * panel chrome and the translation between applet objects and the lab's curve
 * syntax; the lab decides what to do with the objects it reads.
 */
(function (global) {
  "use strict";

  var DEPLOY = "vendor/geogebra/deployggb.js";
  var CODEBASE = "vendor/geogebra/5.4.936.0/web3d/";
  var CURVE_TYPES = {
    function: true, line: true, circle: true, conic: true, ellipse: true,
    hyperbola: true, parabola: true, implicitcurve: true, implicitpoly: true
  };
  var SYNC_DELAY = 220;
  var MIN_W = 420;
  var MIN_H = 320;
  var READY_TEXT = "已就绪 · 在下方输入函数或方程，曲线会同步到实验室";

  var panel = null;
  var head = null;
  var body = null;
  var host = null;
  var statusEl = null;
  var resizeEl = null;
  var handlers = {};
  var applet = null;
  var loading = false;
  var readyTries = 0;
  var autoSync = true;
  var syncTimer = 0;
  var fitQueued = false;
  var dismissed = {};
  var drag = null;
  var resize = null;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function loadScript(src, onload, onerror) {
    var script = document.createElement("script");
    script.src = src;
    script.onload = onload;
    script.onerror = onerror;
    document.head.appendChild(script);
  }

  // ------------------------------------------------------------------
  // Applet life cycle
  // ------------------------------------------------------------------
  function fail(message) {
    loading = false;
    setStatus("GeoGebra 加载失败：" + message);
  }

  function ensureApplet() {
    if (applet || loading) return;
    loading = true;
    setStatus("正在加载 GeoGebra…");
    loadScript(DEPLOY, function () {
      if (!global.GGBApplet) {
        fail("deployggb.js 没有提供 GGBApplet");
        return;
      }
      var loader = new global.GGBApplet({
        appName: "graphing",
        width: Math.max(MIN_W, body.clientWidth),
        height: Math.max(MIN_H, body.clientHeight),
        showToolBar: true,
        showAlgebraInput: true,
        showMenuBar: false,
        enableRightClick: true,
        showKeyboardOnFocus: false,
        language: "zh_CN",
        appletOnLoad: onAppletReady
      });
      loader.setHTML5Codebase(CODEBASE, true);
      loader.inject(host.id);
    }, function () {
      fail("找不到 " + DEPLOY);
    });
  }

  function onAppletReady() {
    applet = global.ggbApplet;
    if (!applet) {
      if (++readyTries > 20) {
        fail("applet 没有初始化");
        return;
      }
      global.setTimeout(onAppletReady, 50);
      return;
    }
    loading = false;
    // A failed command must not cover the panel with a modal error dialog.
    try { applet.setErrorDialogsActive(false); } catch (e) {}
    applet.registerAddListener(onAppletEvent);
    applet.registerUpdateListener(onAppletEvent);
    applet.registerRemoveListener(onAppletEvent);
    // Hiding an object or changing its colour only reaches the client listener.
    applet.registerClientListener(function (event) {
      var type = event && event[0];
      if (type === "updateStyle" || type === "renameAction") onAppletEvent();
    });
    fitApplet();
    if (handlers.getBounds) {
      var b = handlers.getBounds();
      try { applet.setCoordSystem(b.x0, b.x1, b.y0, b.y1); } catch (e) {}
    }
    setStatus(READY_TEXT);
    if (handlers.onReady) handlers.onReady();
    if (handlers.onChange) handlers.onChange(false);
  }

  function onAppletEvent() {
    if (!autoSync || !handlers.onChange) return;
    if (syncTimer) global.clearTimeout(syncTimer);
    syncTimer = global.setTimeout(function () {
      syncTimer = 0;
      handlers.onChange(false);
    }, SYNC_DELAY);
  }

  function fitApplet() {
    fitQueued = false;
    if (!applet || !body) return;
    var w = body.clientWidth;
    var h = body.clientHeight;
    if (w < 40 || h < 40) return; // the panel is hidden
    // The deploy script pins the host and scales the applet down to the size
    // it was injected with. Lay the applet out at the real size instead.
    host.style.width = w + "px";
    host.style.height = h + "px";
    var scaler = host.querySelector(".applet_scaler");
    if (scaler) {
      scaler.style.width = w + "px";
      scaler.style.height = h + "px";
      scaler.style.transform = "none";
    }
    try { applet.setSize(w, h); } catch (e) {}
  }

  function scheduleFit() {
    if (fitQueued) return;
    fitQueued = true;
    global.requestAnimationFrame(fitApplet);
  }

  // ------------------------------------------------------------------
  // Applet objects <-> lab curve syntax
  // ------------------------------------------------------------------
  function plainName(text) {
    return String(text).replace(/[__{}₀-₉]/g, "");
  }

  // "f(x) = x²" -> "y = x²", "c: x² + y² = 1" -> "x² + y² = 1".
  function toLabExpression(label, value) {
    var text = String(value == null ? "" : value).trim();
    var fn = /^([^\s(=]+)\s*\(\s*([^)]*?)\s*\)\s*=\s*([\s\S]+)$/.exec(text);
    if (fn && plainName(fn[1]) === plainName(label)) {
      var params = fn[2].split(",");
      if (params.length !== 1) return null; // several variables: not a plane curve
      var param = params[0].trim();
      if (!param) return null;
      var rhs = fn[3];
      if (param === "y") return "x = " + rhs;
      if (param !== "x") {
        rhs = rhs.replace(new RegExp("\\b" + param.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "g"), "x");
      }
      return "y = " + rhs;
    }
    var colon = text.search(/[:：]/);
    if (colon >= 0 && text.indexOf("=") > colon) text = text.slice(colon + 1).trim();
    return text.indexOf("=") >= 0 ? text : null;
  }

  function hexColor(value) {
    var text = String(value || "").toLowerCase();
    return /^#[0-9a-f]{6}$/.test(text) ? text : null;
  }

  // ------------------------------------------------------------------
  // Panel chrome
  // ------------------------------------------------------------------
  function releasePanelCapture(el, pointerId) {
    try {
      if (el && el.releasePointerCapture && pointerId != null &&
          (!el.hasPointerCapture || el.hasPointerCapture(pointerId))) {
        el.releasePointerCapture(pointerId);
      }
    } catch (e) {}
  }

  function startDrag(e) {
    if (drag || resize) return;
    if (e.button !== 0 || e.isPrimary === false) return;
    if (e.target.closest && e.target.closest("button, label, input")) return;
    var rect = panel.getBoundingClientRect();
    drag = { pointerId: e.pointerId, x: e.clientX - rect.left, y: e.clientY - rect.top };
    try {
      if (head.setPointerCapture) head.setPointerCapture(e.pointerId);
    } catch (e) {}
    e.preventDefault();
  }

  function moveDrag(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    if (e.type !== "pointerup" && e.pointerType !== "touch" && (e.buttons & 1) === 0) {
      endDrag(e);
      return;
    }
    panel.style.left = clamp(e.clientX - drag.x, 0, Math.max(0, global.innerWidth - panel.offsetWidth)) + "px";
    panel.style.top = clamp(e.clientY - drag.y, 0, Math.max(0, global.innerHeight - panel.offsetHeight)) + "px";
  }

  function endDrag(e) {
    if (!drag) return;
    if (e && e.pointerId !== undefined && e.pointerId !== drag.pointerId) return;
    if (e && e.type === "pointerup") moveDrag(e);
    var pointerId = drag.pointerId;
    drag = null;
    releasePanelCapture(head, pointerId);
  }

  function startResize(e) {
    if (drag || resize) return;
    if (e.button !== 0 || e.isPrimary === false) return;
    resize = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, w: panel.offsetWidth, h: panel.offsetHeight };
    try {
      if (resizeEl.setPointerCapture) resizeEl.setPointerCapture(e.pointerId);
    } catch (err) {}
    e.preventDefault();
  }

  function moveResize(e) {
    if (!resize || e.pointerId !== resize.pointerId) return;
    if (e.type !== "pointerup" && e.pointerType !== "touch" && (e.buttons & 1) === 0) {
      endResize(e);
      return;
    }
    var w = clamp(resize.w + (e.clientX - resize.x), MIN_W, global.innerWidth - panel.offsetLeft);
    var h = clamp(resize.h + (e.clientY - resize.y), MIN_H, global.innerHeight - panel.offsetTop);
    panel.style.width = w + "px";
    panel.style.height = h + "px";
    scheduleFit();
  }

  function endResize(e) {
    if (!resize) return;
    if (e && e.pointerId !== undefined && e.pointerId !== resize.pointerId) return;
    if (e && e.type === "pointerup") moveResize(e);
    var pointerId = resize.pointerId;
    resize = null;
    releasePanelCapture(resizeEl, pointerId);
  }

  function cancelPanelDrags() {
    endDrag(null);
    endResize(null);
  }

  function keepInView() {
    if (!panel || panel.hidden) return;
    var w = Math.min(panel.offsetWidth, global.innerWidth - 16);
    var h = Math.min(panel.offsetHeight, global.innerHeight - 16);
    panel.style.width = w + "px";
    panel.style.height = h + "px";
    panel.style.left = clamp(panel.offsetLeft, 0, Math.max(0, global.innerWidth - w)) + "px";
    panel.style.top = clamp(panel.offsetTop, 0, Math.max(0, global.innerHeight - h)) + "px";
    scheduleFit();
  }

  function open() {
    panel.hidden = false;
    ensureApplet();
    scheduleFit();
    if (handlers.onToggle) handlers.onToggle(true);
  }

  function close() {
    panel.hidden = true;
    if (handlers.onToggle) handlers.onToggle(false);
  }

  // ------------------------------------------------------------------
  // Public API
  // ------------------------------------------------------------------
  var GeoGebra = {};

  GeoGebra.init = function (options) {
    handlers = options || {};
    panel = document.getElementById("ggb-panel");
    head = document.getElementById("ggb-panel-head");
    host = document.getElementById("ggb-host");
    body = panel.querySelector(".ggb-panel__body");
    statusEl = document.getElementById("ggb-status");
    resizeEl = document.getElementById("ggb-resize");
    if (!panel) return;

    var w = Math.min(780, global.innerWidth - 32);
    var h = Math.min(580, global.innerHeight - 110);
    panel.style.width = w + "px";
    panel.style.height = h + "px";
    panel.style.left = Math.max(8, global.innerWidth - w - 24) + "px";
    panel.style.top = Math.max(68, global.innerHeight - h - 24) + "px";

    head.addEventListener("pointerdown", startDrag);
    head.addEventListener("pointermove", moveDrag);
    head.addEventListener("pointerup", endDrag);
    head.addEventListener("pointercancel", endDrag);
    head.addEventListener("lostpointercapture", endDrag);
    resizeEl.addEventListener("pointerdown", startResize);
    resizeEl.addEventListener("pointermove", moveResize);
    resizeEl.addEventListener("pointerup", endResize);
    resizeEl.addEventListener("pointercancel", endResize);
    resizeEl.addEventListener("lostpointercapture", endResize);
    global.addEventListener("blur", cancelPanelDrags);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) cancelPanelDrags();
    });
    global.addEventListener("resize", keepInView);

    document.getElementById("ggb-close").addEventListener("click", close);
    document.getElementById("ggb-import").addEventListener("click", function () {
      if (handlers.onImport) handlers.onImport();
    });
    document.getElementById("ggb-export").addEventListener("click", function () {
      if (handlers.onExport) handlers.onExport();
    });
    var auto = document.getElementById("ggb-auto");
    autoSync = auto.checked;
    auto.addEventListener("change", function () {
      autoSync = auto.checked;
      if (autoSync && handlers.onChange) handlers.onChange(false);
    });
  };

  GeoGebra.open = open;
  GeoGebra.close = close;
  GeoGebra.toggle = function () {
    if (panel.hidden) open(); else close();
    return !panel.hidden;
  };
  GeoGebra.isOpen = function () { return !!panel && !panel.hidden; };
  GeoGebra.isReady = function () { return !!applet; };
  GeoGebra.setStatus = setStatus;
  GeoGebra.isAutoSync = function () { return autoSync; };

  // Every visible, defined curve-like object as { label, raw, color }.
  GeoGebra.read = function () {
    if (!applet) return { objects: [], unsupported: 0 };
    var names = applet.getAllObjectNames() || [];
    var objects = [];
    var unsupported = 0;
    for (var i = 0; i < names.length; i++) {
      var label = names[i];
      if (!CURVE_TYPES[applet.getObjectType(label)]) continue;
      if (!applet.isDefined(label) || !applet.getVisible(label)) continue;
      var raw = toLabExpression(label, applet.getValueString(label));
      if (!raw) {
        unsupported++;
        continue;
      }
      objects.push({ label: label, raw: raw, color: hexColor(applet.getColor(label)) });
    }
    return { objects: objects, unsupported: unsupported };
  };

  GeoGebra.labels = function () {
    var map = {};
    if (!applet) return map;
    (applet.getAllObjectNames() || []).forEach(function (name) { map[name] = true; });
    return map;
  };

  // items: [{ label, command, color }]; returns the labels that were created.
  GeoGebra.send = function (items) {
    if (!applet) return { created: [], failed: items.length, error: "GeoGebra 尚未加载完成" };
    var created = [];
    var failed = 0;
    items.forEach(function (item) {
      var ok = false;
      try { ok = applet.evalCommand(item.command); } catch (e) { ok = false; }
      if (!ok) {
        failed++;
        return;
      }
      created.push(item.label);
      var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(item.color || "");
      if (m) {
        try {
          applet.setColor(item.label, parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16));
        } catch (e) {}
      }
    });
    return { created: created, failed: failed };
  };

  // A curve deleted in the lab must not come back with the next automatic sync.
  GeoGebra.forget = function (label) {
    if (label) dismissed[label] = true;
  };
  GeoGebra.isDismissed = function (label) { return !!dismissed[label]; };
  GeoGebra.clearDismissed = function () { dismissed = {}; };

  global.GeoGebra = GeoGebra;
})(window);
