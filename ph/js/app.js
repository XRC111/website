/*
 * app.js - main application: UI state, event wiring and animation loop.
 */
(function (global) {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  var GRID_MARGIN = 2;     // world units of region grid beyond the visible plane
  var GRID_MARGIN_PX = 100; // ...but never more than this many pixels
  var RETIRE_MARGIN = 1.2; // particles this far outside the plane are retired
  var MAX_PLANE_OBJECTS = 16; // construction shapes that may divide the plane
  var MAX_EMITTERS = 12;
  var FIELD_RENDER_INTERVAL = 100; // ms between dynamic field repaints
  var MAX_STEP = 0.05;             // s, largest simulation slice per tick
  var MAX_CATCHUP = 2;             // s, wall time replayed after a stall
  var FALLBACK_INTERVAL = 50;      // ms, backup timer when rAF stalls or hides
  var RAF_STALE_MS = 120;          // ms without rAF before the backup ticks

  var DEFAULTS = {
    speed: 2, angle: 0, charge: 1, mass: 1, color: "#ff5a5f",
    emitterX: -5, emitterY: 0.5, dragGain: 1
  };

  var state = {
    running: true,
    timeScale: 1,
    trailLength: 220,
    autoResetEnabled: false,
    autoResetSeconds: 10,
    speed: DEFAULTS.speed,
    angle: DEFAULTS.angle,
    charge: DEFAULTS.charge,
    mass: DEFAULTS.mass,
    gravity: false,
    color: DEFAULTS.color,
    emitterMode: "single",
    emitCount: 1,
    fanSpread: 60,
    beamWidth: 0.8,
    speedJitter: 0,
    emitInterval: 500, // ms between continuous emissions
    continuousEmit: false, // explicit continuous emission switch
    dragGain: DEFAULTS.dragGain,
    emitters: [{ id: 1, x: DEFAULTS.emitterX, y: DEFAULTS.emitterY }],
    activeEmitterId: 1,
    selectedParticleId: null,
    options: {
      fieldLines: true, electric: true, trails: true, velocity: true,
      grid: true, axes: true, regionFill: true
    }
  };

  var viewport = new Viewport(1000, 700);
  var geometry = new GeometryStore();
  var construction = new Construction();
  var model = new RegionModel();
  var renderer = new Renderer($("stage"), $("plot-canvas"), $("particle-canvas"), $("object-canvas"));
  var wrap = $("stage-canvas-wrap");

  var particles = [];
  var nextEmitterId = 2;
  var sliders = {};
  var sliderRanges = {}; // region key -> { min, max, step }
  var lastTick = 0;
  var lastRafAt = 0;
  var lastEmit = 0;
  var fpsFrames = 0;
  var fpsTime = 0;
  var drag = null;
  var selectedObject = null;
  var lastPlaneSig = null;
  var simBounds = null;
  var suppressClickUntil = 0;
  var rebuildQueued = false;
  // Simulated time is a compensated (Neumaier) sum of simTime and simTimeComp
  // so tiny per-frame increments are not rounded away on long runs.
  var simTime = 0;
  var simTimeComp = 0;
  var lastFieldRender = 0;
  var fieldPanelsOpen = {};
  var syncZoom = function () {};

  function nowMs() {
    return global.performance && global.performance.now ? global.performance.now() : Date.now();
  }
  function simTimeValue() { return simTime + simTimeComp; }
  function addSimTime(delta) {
    var sum = simTime + delta;
    if (Math.abs(simTime) >= Math.abs(delta)) {
      simTimeComp += (simTime - sum) + delta;
    } else {
      simTimeComp += (delta - sum) + simTime;
    }
    simTime = sum;
  }
  function resetSimTime() {
    simTime = 0;
    simTimeComp = 0;
  }

  // ------------------------------------------------------------------
  // Miuix UI init
  // ------------------------------------------------------------------
  Miuix.initTheme("[data-theme-toggle]");
  Miuix.initCollapsibles(document);

  // Tabbed side panels. Tabs are UI-only; hidden panes keep every control in
  // the document so existing bindings and dynamic lists stay untouched.
  function initPanelTabs() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-panel-tabs]"), function (root) {
      var tabs = Array.prototype.slice.call(root.querySelectorAll(".panel-tab[data-tab]"));
      if (!tabs.length) return;
      function paneOf(tab) {
        return document.getElementById(tab.getAttribute("aria-controls"));
      }
      function activate(tab, focus) {
        tabs.forEach(function (item) {
          var active = item === tab;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", String(active));
          item.setAttribute("tabindex", active ? "0" : "-1");
          var pane = paneOf(item);
          if (pane) {
            pane.classList.toggle("is-active", active);
            pane.hidden = !active;
          }
        });
        if (focus) tab.focus();
      }
      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () { activate(tab, false); });
        tab.addEventListener("keydown", function (e) {
          var index = tabs.indexOf(tab);
          var next = null;
          if (e.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
          else if (e.key === "ArrowLeft") next = tabs[(tabs.length + index - 1) % tabs.length];
          else if (e.key === "Home") next = tabs[0];
          else if (e.key === "End") next = tabs[tabs.length - 1];
          if (!next) return;
          e.preventDefault();
          activate(next, true);
        });
      });
      var initial = tabs.filter(function (tab) {
        return tab.classList.contains("is-active");
      })[0] || tabs[0];
      activate(initial, false);
    });
  }
  initPanelTabs();

  global.addEventListener("themechange", function () {
    renderer.refreshTheme();
    renderer.renderPlot();
    renderer.renderObjects();
  });

  var layoutEl = document.querySelector(".layout");
  var rightPanelToggle = $("btn-toggle-right");
  var rightPanel = $("right-panel");
  var rightPanelScrim = $("right-panel-scrim");
  var rightPanelClose = $("btn-close-right-drawer");
  var drawerMedia = global.matchMedia ? global.matchMedia("(max-width: 1200px)") : null;

  function setRightCollapsed(collapsed) {
    layoutEl.classList.toggle("layout--right-collapsed", collapsed);
    rightPanelToggle.setAttribute("aria-expanded", String(!collapsed));
    rightPanelToggle.title = collapsed ? "展开右侧信息栏" : "折叠右侧信息栏";
  }
  function setRightDrawer(open, focusTab) {
    layoutEl.classList.toggle("layout--right-drawer-open", open);
    rightPanelToggle.setAttribute("aria-expanded", String(open));
    rightPanelToggle.title = open ? "关闭信息栏" : "展开信息栏";
    rightPanelScrim.hidden = !open;
    document.body.classList.toggle("has-right-drawer", open);
    if (open && focusTab) {
      global.setTimeout(function () {
        if (!layoutEl.classList.contains("layout--right-drawer-open")) return;
        if (rightPanel.contains(document.activeElement)) return;
        var activeTab = rightPanel.querySelector(".panel-tab.is-active");
        if (activeTab) activeTab.focus();
      }, 250);
    }
  }
  function closeRightDrawer(restoreFocus) {
    if (!layoutEl.classList.contains("layout--right-drawer-open")) return;
    setRightDrawer(false);
    if (restoreFocus) rightPanelToggle.focus();
  }
  function syncRightMode() {
    setRightDrawer(false);
    if (drawerMedia && drawerMedia.matches) {
      layoutEl.classList.remove("layout--right-collapsed");
      rightPanelToggle.setAttribute("aria-expanded", "false");
      rightPanelToggle.title = "展开信息栏";
    } else {
      setRightCollapsed(rightCollapsed);
    }
  }
  rightPanelToggle.addEventListener("click", function () {
    if (drawerMedia && drawerMedia.matches) {
      var open = !layoutEl.classList.contains("layout--right-drawer-open");
      setRightDrawer(open, open);
      return;
    }
    var collapsed = !layoutEl.classList.contains("layout--right-collapsed");
    setRightCollapsed(collapsed);
    rightCollapsed = collapsed;
    try { localStorage.setItem("mpl-right-collapsed", collapsed ? "1" : "0"); } catch (err) {}
    global.setTimeout(function () {
      if (renderer.layout()) rebuild();
    }, 0);
  });
  rightPanelScrim.addEventListener("click", function () {
    closeRightDrawer(true);
  });
  rightPanelClose.addEventListener("click", function () {
    closeRightDrawer(true);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !layoutEl.classList.contains("layout--right-drawer-open")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    closeRightDrawer(true);
  });
  var rightCollapsed = false;
  try { rightCollapsed = localStorage.getItem("mpl-right-collapsed") === "1"; } catch (err) {}
  syncRightMode();
  if (drawerMedia) {
    var onDrawerMediaChange = function () {
      syncRightMode();
      global.setTimeout(function () {
        if (renderer.layout()) rebuild();
      }, 0);
    };
    if (drawerMedia.addEventListener) drawerMedia.addEventListener("change", onDrawerMediaChange);
    else if (drawerMedia.addListener) drawerMedia.addListener(onDrawerMediaChange);
  }

  var emitterModeControl = Miuix.initSegmented($("emitter-mode"), function (value) {
    state.emitterMode = value;
    updateEmitterVisibility();
  });

  function updateEmitterVisibility() {
    var m = state.emitterMode;
    $("field-fan").style.display = m === "fan" ? "" : "none";
    $("field-beam").style.display = m === "beam" ? "" : "none";
    $("field-random-speed").style.display = (m === "random" || m === "beam") ? "" : "none";
  }
  updateEmitterVisibility();

  // ------------------------------------------------------------------
  // Slider binding helper
  // ------------------------------------------------------------------
  function bindSlider(id, key, options) {
    options = options || {};
    var label = document.querySelector('label[for="' + id + '"]');
    var slider = Slider.attach($(id), {
      label: label ? label.textContent.trim() : id,
      quantize: options.quantize,
      onInput: function (v) {
        state[key] = v;
        if (options.after) options.after(v);
      }
    });
    state[key] = slider.value;
    return slider;
  }

  function wholeNumber(v) {
    return Math.max(1, Math.round(v));
  }

  // Angle dial needle and emitter direction: math angles are counter-clockwise.
  function updateAngleDial() {
    $("angle-dial-needle").setAttribute("transform", "rotate(" + (-state.angle) + " 40 40)");
    renderEmitters();
  }

  sliders.timeScale = bindSlider("speed-scale", "timeScale");
  sliders.trailLength = bindSlider("trail-length", "trailLength", { quantize: wholeNumber });
  sliders.charge = bindSlider("charge", "charge");
  sliders.mass = bindSlider("mass", "mass");
  sliders.speed = bindSlider("speed", "speed");
  sliders.angle = bindSlider("angle", "angle", { after: updateAngleDial });
  sliders.emitCount = bindSlider("emit-count", "emitCount", { quantize: wholeNumber });
  sliders.fanSpread = bindSlider("fan-spread", "fanSpread");
  sliders.beamWidth = bindSlider("beam-width", "beamWidth");
  sliders.speedJitter = bindSlider("speed-jitter", "speedJitter");
  sliders.emitInterval = bindSlider("emit-interval", "emitInterval");
  sliders.dragGain = bindSlider("drag-gain", "dragGain");

  $("particle-color").addEventListener("input", function () {
    state.color = this.value;
    $("particle-color-val").textContent = this.value;
  });

  var gravityToggle = $("opt-gravity");
  state.gravity = gravityToggle.checked;
  gravityToggle.addEventListener("change", function () {
    state.gravity = this.checked;
  });

  var continuousToggle = $("opt-continuous-emit");
  state.continuousEmit = continuousToggle.checked;
  continuousToggle.addEventListener("change", function () {
    state.continuousEmit = this.checked;
    lastEmit = 0;
  });

  // ------------------------------------------------------------------
  // Zoom
  // ------------------------------------------------------------------
  (function () {
    var slider = Slider.attach($("zoom"), {
      label: "缩放",
      limits: { min: 5, max: 400 },
      onInput: function (v) {
        viewport.scale = v;
        scheduleRebuild();
      },
      onRange: function (min, max) {
        viewport.minScale = min;
        viewport.maxScale = max;
      }
    });
    viewport.minScale = slider.min();
    viewport.maxScale = slider.max();
    syncZoom = function () {
      var v = slider.setValue(viewport.scale);
      if (v !== viewport.scale) {
        viewport.scale = v;
        scheduleRebuild();
      }
    };
    syncZoom();
  })();

  $("btn-view-reset").addEventListener("click", function () {
    viewport.reset();
    syncZoom();
    scheduleRebuild();
  });

  // ------------------------------------------------------------------
  // Option checkboxes
  // ------------------------------------------------------------------
  [
    ["opt-field-lines", "fieldLines"],
    ["opt-electric", "electric"],
    ["opt-trails", "trails"],
    ["opt-velocity", "velocity"],
    ["opt-grid", "grid"],
    ["opt-axes", "axes"],
    ["opt-region-fill", "regionFill"]
  ].forEach(function (pair) {
    var el = $(pair[0]);
    state.options[pair[1]] = el.checked;
    el.addEventListener("change", function () {
      state.options[pair[1]] = el.checked;
      renderer.setOptions(state.options);
      if (pair[1] === "grid" || pair[1] === "axes") renderer.renderAxes();
      if (pair[1] === "fieldLines" || pair[1] === "electric" ||
          pair[1] === "regionFill") renderer.renderPlot();
    });
  });
  renderer.setOptions(state.options);

  // ------------------------------------------------------------------
  // Construction tools
  // ------------------------------------------------------------------
  var ICONS = {
    particle: '<circle cx="6" cy="14" r="2.2" fill="currentColor"/><path d="M8.5 11.5L16 4M11.5 4H16v4.5"/>',
    move: '<path d="M10 3v14M3 10h14M10 3l-2.2 2.2M10 3l2.2 2.2M10 17l-2.2-2.2M10 17l2.2-2.2M3 10l2.2-2.2M3 10l2.2 2.2M17 10l-2.2-2.2M17 10l-2.2 2.2"/>',
    point: '<circle cx="10" cy="10" r="2.6" fill="currentColor"/>',
    slider: '<path d="M3 10h14"/><circle cx="12" cy="10" r="2.6" fill="currentColor"/><path d="M3 6v8M17 6v8"/>',
    intersection: '<path d="M4 16L16 4M4 4l12 12"/><circle cx="10" cy="10" r="2.2" fill="currentColor"/>',
    extremum: '<path d="M3 16c3-9 6-9 7 0s3 5 7-4"/><circle cx="10" cy="7" r="2" fill="currentColor"/>',
    root: '<path d="M3 14h14M4 4c4 9 8 9 12 2"/><circle cx="8.2" cy="14" r="1.8" fill="currentColor"/>',
    fitLine: '<path d="M3 16L17 5" stroke-dasharray="3 2"/><circle cx="5" cy="14" r="1.4" fill="currentColor"/><circle cx="9" cy="12" r="1.4" fill="currentColor"/><circle cx="13" cy="8" r="1.4" fill="currentColor"/><circle cx="16" cy="7" r="1.4" fill="currentColor"/>',
    angle: '<path d="M4 15h12M4 15L13 5"/><path d="M9 15a5 5 0 0 0-1.5-3.6"/>',
    distance: '<path d="M4 6v8M16 6v8M4 10h12M6.5 7.5L4 10l2.5 2.5M13.5 7.5L16 10l-2.5 2.5"/>',
    area: '<path d="M4 16l6-11 6 11z" fill="currentColor" fill-opacity="0.22"/>',
    fixedAngle: '<path d="M4 16h13M4 16L12 7"/><path d="M8 16a5 5 0 0 0-1.2-3.2"/><path d="M13 5l1.3 2.6L17 8l-2.7 1.3L13 12l-1.3-2.7L9 8l2.7-1.4z" fill="currentColor" fill-opacity="0.5"/>',
    slope: '<path d="M3 16L17 6M3 16h14M14 11v5"/><path d="M11.5 13.5h2.5v2.5"/>',
    pointOn: '<path d="M3 14c4-6 10-6 14 0"/><circle cx="10" cy="11.6" r="2.3" fill="currentColor"/>',
    attach: '<path d="M7.5 12.5l2-2M8.5 6.8l1.8-1.8a3 3 0 0 1 4.2 4.2l-1.8 1.8M11.5 13.2l-1.8 1.8a3 3 0 0 1-4.2-4.2l1.8-1.8"/>',
    complex: '<path d="M3 10h14M10 3v14"/><circle cx="13" cy="7" r="2" fill="currentColor"/>',
    list: '<path d="M8 5h9M8 10h9M8 15h9"/><circle cx="4.5" cy="5" r="1.3" fill="currentColor"/><circle cx="4.5" cy="10" r="1.3" fill="currentColor"/><circle cx="4.5" cy="15" r="1.3" fill="currentColor"/>',
    midpoint: '<path d="M4 10h12M4 7v6M16 7v6"/><circle cx="10" cy="10" r="2" fill="currentColor"/>',
    perpendicular: '<path d="M4 16h12M10 16V4"/><path d="M10 13h3v3"/>',
    perpBisector: '<path d="M3 13h14M3 10v6M17 10v6"/><path d="M10 3v14" stroke-dasharray="2.5 2"/>',
    parallel: '<path d="M3 14L13 4M7 16L17 6"/>',
    bisector: '<path d="M4 16h12M4 16L14 5"/><path d="M4 16L12 8.5" stroke-dasharray="2.5 2"/>',
    tangent: '<circle cx="9" cy="12" r="5"/><path d="M3 7h14"/>',
    locus: '<path d="M3 15c2-8 6-10 9-8 2 1.5 3 4 4 6" stroke-dasharray="3 2"/><path d="M14 9l2.5 3-3.5 1"/>',
    segment: '<path d="M5 14L15 6"/><circle cx="5" cy="14" r="1.9" fill="currentColor"/><circle cx="15" cy="6" r="1.9" fill="currentColor"/>',
    line: '<path d="M2.5 16.5l15-13"/>',
    ray: '<path d="M4 15L14 6"/><circle cx="4" cy="15" r="1.9" fill="currentColor"/><path d="M10 5h5v5"/>',
    vector: '<path d="M4 16L15 5M10 5h5v5"/>',
    fixedSegment: '<path d="M4 15L16 5M2.5 13.5l2 2M14.5 3.5l2 2"/>',
    equalVector: '<path d="M4 13l6-6M7 7h3v3M10 18l6-6M13 12h3v3"/>',
    polar: '<circle cx="10" cy="10" r="5"/><path d="M3 17L17 3"/><circle cx="10" cy="10" r="1.2" fill="currentColor"/>',
    polyline: '<path d="M3 15l4-7 4 4 6-8"/><circle cx="3" cy="15" r="1.5" fill="currentColor"/><circle cx="7" cy="8" r="1.5" fill="currentColor"/><circle cx="11" cy="12" r="1.5" fill="currentColor"/>',
    polygon: '<path d="M10 4l6 11H4z"/>',
    regularPolygon: '<path d="M10 3l6 4.5-2.3 7H6.3L4 7.5z"/><circle cx="10" cy="10" r="1.3" fill="currentColor"/>',
    vectorPolygon: '<path d="M4 15L8 5l8 3-3 8z"/><path d="M12 5l4 3-4 3"/>',
    rigidPolygon: '<path d="M6 4l8 2 3 8-9 2-4-6z"/><rect x="8" y="9" width="5" height="4" rx="1"/>',
    circle: '<circle cx="10" cy="10" r="6"/><circle cx="10" cy="10" r="1.5" fill="currentColor"/>',
    circleRadius: '<circle cx="10" cy="10" r="6"/><path d="M10 10l4.2-4.2"/><circle cx="10" cy="10" r="1.2" fill="currentColor"/>',
    semicircle: '<path d="M3 14a7 7 0 0 1 14 0z"/><path d="M2 14h16"/>',
    circleCenterRadius: '<circle cx="10" cy="10" r="6"/><path d="M10 10h6"/><circle cx="10" cy="10" r="1.2" fill="currentColor"/>',
    circle3: '<circle cx="10" cy="10" r="6"/><circle cx="10" cy="4" r="1.3" fill="currentColor"/><circle cx="5" cy="13" r="1.3" fill="currentColor"/><circle cx="15" cy="13" r="1.3" fill="currentColor"/>',
    arc: '<circle cx="10" cy="10" r="6" stroke-dasharray="2 3"/><path d="M10 4a6 6 0 0 1 6 6"/>',
    circArc: '<path d="M4 14a7 7 0 0 1 13-5"/><circle cx="4" cy="14" r="1.3" fill="currentColor"/><circle cx="11" cy="4.8" r="1.3" fill="currentColor"/><circle cx="16" cy="10" r="1.3" fill="currentColor"/>',
    sector: '<path d="M10 10l6-4a7 7 0 0 1 0 8z" fill="currentColor" fill-opacity="0.14"/><circle cx="10" cy="10" r="1.2" fill="currentColor"/>',
    circSector: '<path d="M4 15l5-9a7 7 0 0 1 7 6z" fill="currentColor" fill-opacity="0.14"/>',
    ellipse: '<ellipse cx="10" cy="10" rx="7" ry="4.5"/>',
    conic5: '<path d="M4 16C8 6 12 4 16 14"/><circle cx="5.5" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="7.5" r="1.2" fill="currentColor"/><circle cx="13" cy="7.5" r="1.2" fill="currentColor"/>',
    parabola: '<path d="M4 16C6 5 14 5 16 16"/><path d="M3 17h14" stroke-dasharray="2 2"/>',
    hyperbola: '<path d="M4 4c5 3 5 9 0 12M16 4c-5 3-5 9 0 12"/>',
    reflectLine: '<path d="M10 2v16" stroke-dasharray="2.5 2"/><path d="M6 7l-2 3 2 3M14 7l2 3-2 3"/>',
    reflectPoint: '<circle cx="10" cy="10" r="1.6" fill="currentColor"/><circle cx="3.5" cy="6" r="1.6" fill="currentColor"/><circle cx="16.5" cy="14" r="1.6" fill="currentColor"/><path d="M5 7l3 2M15 13l-3-2"/>',
    translate: '<path d="M3 14h7M7 11l3 3-3 3"/><path d="M10 4h7v7h-7z" stroke-dasharray="2 2"/>',
    rotate: '<path d="M16 10a6 6 0 1 1-4-5.7"/><path d="M16 4v4h-4"/>',
    dilate: '<rect x="7" y="7" width="6" height="6"/><rect x="2" y="2" width="16" height="16" stroke-dasharray="2 2"/>',
    invert: '<circle cx="10" cy="10" r="6"/><path d="M10 10l6-6"/><circle cx="13" cy="7" r="1.2" fill="currentColor"/>',
    delete: '<path d="M5 5l10 10M15 5L5 15"/>'
  };

  // Pick kinds: point / freePoint / target / line / circle / vector / curve /
  // object / source / pointOrTarget / distance / points (closes) / chain.
  var TOOL_DEFS = {
    particle: { name: "粒子", hint: "点击发射 · 按住左键拖拽后松开按距离发射 · 右键移动选中发射器 · 滚轮缩放 · Alt+拖动平移" },
    move: { name: "移动", hint: "拖动点可移动 · 点击对象可选中，Delete 删除 · 拖动空白处平移平面" },
    point: { name: "描点", hint: "点击放置自由点；点击曲线可在曲线上取点", steps: ["point"] },
    slider: { name: "滑动条", hint: "创建一个可在函数表达式中使用的数值变量" },
    intersection: { name: "交点", hint: "依次点击两个对象，生成它们的全部交点", steps: ["target", "target"] },
    extremum: { name: "极值点", hint: "点击函数曲线，在最近的极值处放置点", steps: ["curve"] },
    root: { name: "零点值", hint: "点击函数曲线，在最近的零点处放置点", steps: ["curve"] },
    fitLine: { name: "最佳拟合直线", hint: "依次点击两个以上的点，按 Enter 生成拟合直线", steps: ["chain"], min: 2 },
    angle: { name: "角度", hint: "依次点击三个点，第二个为顶点", steps: ["point", "point", "point"] },
    distance: { name: "距离/长度", hint: "依次点击两个点；或点击一条线段测量长度", steps: ["distance", "distance"] },
    area: { name: "面积", hint: "点击多边形、圆、扇形或闭合折线", steps: ["object"] },
    fixedAngle: { name: "定角", hint: "先点击角的顶点，再点击一条边上的点，然后输入角度", steps: ["point", "point"] },
    slope: { name: "斜率", hint: "点击一条直线或线段，显示斜率", steps: ["line"] },
    pointOn: { name: "对象上的点", hint: "点击直线、圆或曲线，在其上放置可滑动的点", steps: ["target"] },
    attach: { name: "附着/脱离点", hint: "点击曲线上的点使其脱离；先点自由点再点对象使其附着", steps: ["point"] },
    complex: { name: "复数点", hint: "点击画布放置一个复数点 z = a + bi", steps: ["freePoint"] },
    list: { name: "列表", hint: "依次点击若干点，按 Enter 生成点列表", steps: ["chain"], min: 1 },
    midpoint: { name: "中点/中心", hint: "点击两点生成中点；点击线段或圆生成中点或圆心", steps: ["pointOrTarget"] },
    perpendicular: { name: "垂线", hint: "先点击一条直线，再点击一个点", steps: ["line", "point"] },
    perpBisector: { name: "中垂线", hint: "点击两点，或点击一条线段", steps: ["pointOrTarget"] },
    parallel: { name: "平行线", hint: "先点击一条直线，再点击一个点", steps: ["line", "point"] },
    bisector: { name: "角平分线", hint: "依次点击三个点，第二个为顶点", steps: ["point", "point", "point"] },
    tangent: { name: "切线", hint: "先点击圆，再点击圆上或圆外的一点", steps: ["circle", "point"] },
    locus: { name: "轨迹", hint: "依次点击依赖点和它沿其移动的曲线上的点", steps: ["point", "point"] },
    segment: { name: "线段", hint: "依次点击两个端点", steps: ["point", "point"] },
    line: { name: "直线", hint: "依次点击两个点", steps: ["point", "point"] },
    ray: { name: "射线", hint: "先点击端点，再点击射线上一点", steps: ["point", "point"] },
    vector: { name: "向量", hint: "依次点击起点和终点生成向量", steps: ["point", "point"] },
    fixedSegment: { name: "定长线段", hint: "点击起点，然后输入长度；拖动端点时长度保持不变", steps: ["point"] },
    equalVector: { name: "相等向量", hint: "先点击一个向量或线段，再点击新向量的起点", steps: ["vector", "point"] },
    polar: { name: "极线", hint: "先点击一个圆，再点击一点生成极线", steps: ["circle", "point"] },
    polyline: { name: "折线", hint: "依次点击顶点，按 Enter 完成折线", steps: ["chain"], min: 2 },
    polygon: { name: "多边形", hint: "依次点击顶点；点击已有点或按 Enter 闭合", steps: ["points"], min: 3 },
    regularPolygon: { name: "正多边形", hint: "依次点击两个相邻顶点，然后输入边数", steps: ["point", "point"] },
    vectorPolygon: { name: "向量多边形", hint: "依次点击顶点；按 Enter 或点击已有点闭合", steps: ["points"], min: 3 },
    rigidPolygon: { name: "刚体多边形", hint: "点击一个多边形，复制为可整体拖动的刚体", steps: ["object"] },
    circle: { name: "圆（圆心与一点）", hint: "先点击圆心，再点击圆上一点", steps: ["point", "point"] },
    circleRadius: { name: "圆（半径与圆心）", hint: "输入半径，再点击圆心", steps: ["point"] },
    semicircle: { name: "半圆", hint: "点击直径的两个端点", steps: ["point", "point"] },
    circleCenterRadius: { name: "圆（圆心与半径）", hint: "先点击圆心，再输入半径", steps: ["point"] },
    circle3: { name: "圆（过三点）", hint: "依次点击圆上的三个点", steps: ["point", "point", "point"] },
    arc: { name: "圆弧", hint: "先点击圆心，再点击弧的起点和终点", steps: ["point", "point", "point"] },
    circArc: { name: "外接圆弧", hint: "依次点击圆弧上的三个点", steps: ["point", "point", "point"] },
    sector: { name: "圆扇形", hint: "先点击圆心，再点击两条半径的端点", steps: ["point", "point", "point"] },
    circSector: { name: "外接扇形", hint: "依次点击扇形弧上的三个点", steps: ["point", "point", "point"] },
    ellipse: { name: "椭圆", hint: "点击两个焦点，再点击椭圆上一点", steps: ["point", "point", "point"] },
    conic5: { name: "圆锥曲线", hint: "依次点击五个点确定一条圆锥曲线", steps: ["chain"], count: 5, min: 5 },
    parabola: { name: "抛物线", hint: "先点击焦点，再点击准线", steps: ["point", "line"] },
    hyperbola: { name: "双曲线", hint: "点击两个焦点，再点击双曲线上一点", steps: ["point", "point", "point"] },
    reflectLine: { name: "轴对称", hint: "先点击要变换的对象，再点击对称轴", steps: ["source", "line"] },
    reflectPoint: { name: "中心对称", hint: "先点击要变换的对象，再点击对称中心", steps: ["source", "point"] },
    translate: { name: "平移", hint: "先点击要变换的对象，再点击平移向量", steps: ["source", "vector"] },
    rotate: { name: "旋转", hint: "先点击对象和旋转中心，然后输入角度", steps: ["source", "point"] },
    dilate: { name: "位似", hint: "先点击对象和位似中心，然后输入比例", steps: ["source", "point"] },
    invert: { name: "反演", hint: "先点击要变换的对象，再点击反演圆", steps: ["source", "circle"] },
    delete: { name: "删除", hint: "点击要删除的对象", steps: ["object"] }
  };
  Object.keys(TOOL_DEFS).forEach(function (key) { TOOL_DEFS[key].id = key; });

  var TOOL_GROUPS = [
    { id: "basic", name: "基本工具", items: ["point", "slider", "intersection", "extremum", "root", "fitLine"] },
    { id: "measure", name: "度量", items: ["angle", "distance", "area", "fixedAngle", "slope"] },
    { id: "points", name: "点", items: ["point", "intersection", "pointOn", "attach", "extremum", "root", "complex", "list"] },
    { id: "construct", name: "作图", items: ["midpoint", "perpendicular", "perpBisector", "parallel", "bisector", "tangent", "locus"] },
    { id: "lines", name: "直线", items: ["segment", "line", "ray", "vector", "fixedSegment", "equalVector", "polar", "polyline"] },
    { id: "polygons", name: "多边形", items: ["polygon", "regularPolygon", "vectorPolygon", "rigidPolygon"] },
    { id: "circles", name: "圆", items: ["circle", "circleRadius", "semicircle", "circleCenterRadius", "circle3", "arc", "circArc", "sector", "circSector"] },
    { id: "conics", name: "圆锥曲线", items: ["ellipse", "conic5", "parabola", "hyperbola"] },
    { id: "transforms", name: "变换", items: ["reflectLine", "reflectPoint", "translate", "rotate", "dilate", "invert"] }
  ];

  var tool = { name: "particle", steps: [], picks: [], world: null };
  var toolMenu = null;
  var activeGroupId = null;
  var mathSliders = [];

  function toolDef(id) {
    return TOOL_DEFS[id] || TOOL_DEFS.particle;
  }

  function groupById(id) {
    for (var i = 0; i < TOOL_GROUPS.length; i++) {
      if (TOOL_GROUPS[i].id === id) return TOOL_GROUPS[i];
    }
    return null;
  }

  function toolIconSvg(id, size) {
    var inner = ICONS[id] || ICONS.point;
    var px = size || 20;
    return '<svg viewBox="0 0 20 20" width="' + px + '" height="' + px + '" fill="none" ' +
      'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true">' + inner + "</svg>";
  }

  function syncPalette() {
    Array.prototype.forEach.call(document.querySelectorAll("#tool-palette .tool-btn[data-tool]"), function (btn) {
      var active = btn.getAttribute("data-tool") === tool.name;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    Array.prototype.forEach.call(document.querySelectorAll("#tool-palette .tool-btn[data-group]"), function (btn) {
      var group = groupById(btn.getAttribute("data-group"));
      if (!group) return;
      var active = activeGroupId === group.id;
      var lastId = group.lastTool || group.items[0];
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
      btn.innerHTML = toolIconSvg(lastId, 20) + '<span class="tool-caret" aria-hidden="true"></span>';
      btn.title = group.name + " · " + toolDef(lastId).name;
      btn.setAttribute("aria-label", group.name + "，当前工具 " + toolDef(lastId).name);
    });
  }

  function onDocumentPointerDown(e) {
    if (!toolMenu) return;
    if (toolMenu.el.contains(e.target)) return;
    if (e.target.closest && e.target.closest(".tool-btn--group")) return;
    closeToolMenu();
  }

  function onDocumentScroll(e) {
    if (!toolMenu) return;
    if (toolMenu.el.contains(e.target)) return;
    closeToolMenu();
  }

  function closeToolMenu() {
    if (!toolMenu) return;
    if (toolMenu.el.parentNode) toolMenu.el.parentNode.removeChild(toolMenu.el);
    toolMenu = null;
    document.removeEventListener("pointerdown", onDocumentPointerDown, true);
    global.removeEventListener("resize", closeToolMenu);
    document.removeEventListener("scroll", onDocumentScroll, true);
  }

  function toggleToolMenu(group, anchor) {
    if (toolMenu && toolMenu.group === group) {
      closeToolMenu();
      return;
    }
    closeToolMenu();
    var el = document.createElement("div");
    el.className = "tool-menu";
    el.setAttribute("role", "menu");
    var head = document.createElement("div");
    head.className = "tool-menu__head";
    head.textContent = group.name;
    el.appendChild(head);
    group.items.forEach(function (id) {
      var def = toolDef(id);
      var item = document.createElement("button");
      item.type = "button";
      item.className = "tool-menu__item" +
        (tool.name === id && activeGroupId === group.id ? " is-active" : "");
      item.setAttribute("role", "menuitem");
      item.innerHTML = toolIconSvg(id, 18) + "<span>" + def.name + "</span>";
      item.addEventListener("click", function () {
        setTool(id, group.id);
      });
      el.appendChild(item);
    });
    document.body.appendChild(el);
    var rect = anchor.getBoundingClientRect();
    var width = el.offsetWidth;
    var height = el.offsetHeight;
    var left = Math.max(8, Math.min(rect.left, global.innerWidth - width - 8));
    var top = rect.bottom + 6;
    if (top + height > global.innerHeight - 8) top = Math.max(8, rect.top - height - 6);
    el.style.left = left + "px";
    el.style.top = top + "px";
    toolMenu = { el: el, group: group };
    document.addEventListener("pointerdown", onDocumentPointerDown, true);
    global.addEventListener("resize", closeToolMenu);
    document.addEventListener("scroll", onDocumentScroll, true);
  }

  (function buildPalette() {
    var host = $("tool-palette");
    function addDirect(id) {
      var def = toolDef(id);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tool-btn";
      btn.setAttribute("data-tool", def.id);
      btn.title = def.name;
      btn.setAttribute("aria-label", def.name);
      btn.innerHTML = toolIconSvg(def.id, 20);
      btn.addEventListener("click", function () {
        setTool(def.id);
        btn.blur();
      });
      host.appendChild(btn);
    }
    function addSeparator() {
      var sep = document.createElement("span");
      sep.className = "tool-sep";
      host.appendChild(sep);
    }
    addDirect("particle");
    addDirect("move");
    addSeparator();
    TOOL_GROUPS.forEach(function (group) {
      group.lastTool = group.items[0];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tool-btn tool-btn--group";
      btn.setAttribute("data-group", group.id);
      btn.addEventListener("click", function () {
        toggleToolMenu(group, btn);
        btn.blur();
      });
      host.appendChild(btn);
    });
    addSeparator();
    addDirect("delete");
  })();

  function setTool(id, groupId) {
    var def = toolDef(id);
    closeToolMenu();
    tool.name = def.id;
    tool.steps = def.steps ? def.steps.slice() : [];
    tool.picks = [];
    tool.world = null;
    tool.radius = null;
    tool.attachPoint = null;
    activeGroupId = groupId || null;
    if (groupId) {
      var group = groupById(groupId);
      if (group) group.lastTool = def.id;
    }
    syncPalette();
    $("tool-name").textContent = def.name;
    $("stage-hint").textContent = def.hint;
    wrap.style.cursor = tool.name === "move" ? "default" : "crosshair";
    renderer.setPreview(null);
    renderer.renderObjects();
    if (def.id === "slider") {
      openSliderModal();
      return;
    }
    if (def.id === "circleRadius") {
      tool.radius = 2;
      askNumber("圆（半径与圆心）", "半径", 2, function (radius) {
        tool.radius = radius;
        $("stage-hint").textContent = "半径 " + Slider.format(radius) + "，点击圆心完成作圆";
      }, { positive: true });
    }
  }

  // ------------------------------------------------------------------
  // Miuix modal dialogs
  // ------------------------------------------------------------------
  function parseMathNumber(text) {
    return Slider.parse(text);
  }

  function openModal(config) {
    var existing = document.querySelector(".mi-modal-overlay");
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    var overlay = document.createElement("div");
    overlay.className = "mi-modal-overlay";
    var dialog = document.createElement("div");
    dialog.className = "mi-modal";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", config.title);

    var title = document.createElement("h3");
    title.textContent = config.title;
    dialog.appendChild(title);
    if (config.subtitle) {
      var sub = document.createElement("p");
      sub.className = "mi-modal__sub";
      sub.textContent = config.subtitle;
      dialog.appendChild(sub);
    }

    var body = document.createElement("div");
    body.className = "mi-modal__body";
    var inputs = {};
    var first = null;
    config.fields.forEach(function (field) {
      var wrapEl = document.createElement("div");
      wrapEl.className = "mi-modal__field";
      var label = document.createElement("label");
      var inputId = "mi-modal-" + field.key;
      label.setAttribute("for", inputId);
      label.textContent = field.label;
      var input = document.createElement("input");
      input.type = "text";
      input.className = "mi-input";
      input.id = inputId;
      input.value = field.value !== undefined ? String(field.value) : "";
      input.autocomplete = "off";
      input.spellcheck = false;
      if (field.placeholder) input.placeholder = field.placeholder;
      wrapEl.appendChild(label);
      wrapEl.appendChild(input);
      body.appendChild(wrapEl);
      inputs[field.key] = input;
      if (!first) first = input;
    });
    dialog.appendChild(body);

    var error = document.createElement("div");
    error.className = "mi-modal__error";
    error.hidden = true;
    dialog.appendChild(error);

    var actions = document.createElement("div");
    actions.className = "mi-modal__actions";
    var cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "mi-button";
    cancel.textContent = "取消";
    var ok = document.createElement("button");
    ok.type = "button";
    ok.className = "mi-button mi-button--primary";
    ok.textContent = "确定";
    actions.appendChild(cancel);
    actions.appendChild(ok);
    dialog.appendChild(actions);

    function dismiss() {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (config.onCancel) config.onCancel();
    }
    function submit() {
      var values = {};
      for (var i = 0; i < config.fields.length; i++) {
        var field = config.fields[i];
        var raw = inputs[field.key].value.trim();
        var parsed = field.validate ? field.validate(raw, values) : { ok: true, value: raw };
        if (!parsed.ok) {
          error.textContent = parsed.error;
          error.hidden = false;
          inputs[field.key].focus();
          return;
        }
        values[field.key] = parsed.value;
      }
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      config.onOk(values);
    }
    cancel.addEventListener("click", dismiss);
    ok.addEventListener("click", submit);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) dismiss();
    });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        dismiss();
      } else if (e.key === "Enter" && e.target !== ok && e.target !== cancel) {
        e.preventDefault();
        submit();
      }
    });
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    if (first) {
      first.focus();
      first.select();
    }
  }

  function numberField(key, label, value, options) {
    options = options || {};
    return {
      key: key,
      label: label,
      value: value,
      validate: function (raw) {
        var res = parseMathNumber(raw);
        if (!res.ok) return res;
        if (options.positive && !(res.value > 0)) return { ok: false, error: "需要大于 0 的数值" };
        if (options.nonzero && Math.abs(res.value) < 1e-12) return { ok: false, error: "不能为 0" };
        if (options.min !== undefined && res.value < options.min) {
          return { ok: false, error: "不能小于 " + options.min };
        }
        if (options.max !== undefined && res.value > options.max) {
          return { ok: false, error: "不能大于 " + options.max };
        }
        if (options.integer && Math.round(res.value) !== res.value) {
          return { ok: false, error: "需要整数" };
        }
        return res;
      }
    };
  }

  function askNumber(title, label, value, onOk, options) {
    openModal({
      title: title,
      fields: [numberField("value", label, value, options)],
      onOk: function (values) { onOk(values.value); }
    });
  }

  function nextSliderName() {
    var used = {};
    mathSliders.forEach(function (s) { used[s.name] = true; });
    var letters = "abcdfghijklmnopqstuvwz";
    for (var i = 0; i < letters.length; i++) {
      if (!used[letters.charAt(i)]) return letters.charAt(i);
    }
    var n = mathSliders.length + 1;
    while (used["s" + n]) n++;
    return "s" + n;
  }

  function openSliderModal() {
    openModal({
      title: "新建滑动条",
      subtitle: "变量名可以在函数表达式中直接使用，例如 y = a sin(x) + b。",
      fields: [
        {
          key: "name",
          label: "名称",
          value: nextSliderName(),
          validate: function (raw) {
            var name = raw.trim();
            if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) {
              return { ok: false, error: "名称需以字母开头，只含字母、数字或下划线" };
            }
            var reserved = ["x", "y", "pi", "e", "sin", "cos", "tan", "cot", "sec", "csc",
              "asin", "acos", "atan", "sinh", "cosh", "tanh", "sqrt", "abs", "ln", "log",
              "exp", "floor", "ceil", "round", "sign", "min", "max", "mod"];
            if (reserved.indexOf(name.toLowerCase()) >= 0) {
              return { ok: false, error: "“" + name + "”是保留名称" };
            }
            for (var i = 0; i < mathSliders.length; i++) {
              if (mathSliders[i].name === name) return { ok: false, error: "名称已被占用" };
            }
            return { ok: true, value: name };
          }
        },
        numberField("min", "最小值", -5),
        {
          key: "max",
          label: "最大值",
          value: 5,
          validate: function (raw, values) {
            var res = parseMathNumber(raw);
            if (!res.ok) return res;
            if (!(res.value > values.min)) return { ok: false, error: "最大值需要大于最小值" };
            return res;
          }
        },
        numberField("step", "步长", 0.1, { positive: true }),
        {
          key: "value",
          label: "初始值",
          value: 1,
          validate: function (raw, values) {
            var res = parseMathNumber(raw);
            if (!res.ok) return res;
            if (res.value < values.min || res.value > values.max) {
              return { ok: false, error: "初始值需要在最小值和最大值之间" };
            }
            return res;
          }
        }
      ],
      onOk: function (values) {
        mathSliders.push({
          name: values.name, min: values.min, max: values.max,
          step: values.step, value: values.value
        });
        geometry.setVariable(values.name, values.value);
        renderMathSliders();
        rebuild();
        Miuix.toast("滑动条 " + values.name + " 已创建");
        if (tool.name === "slider") setTool("move");
      },
      onCancel: function () {
        if (tool.name === "slider") setTool("move");
      }
    });
  }

  function renderMathSliders() {
    var list = $("slider-list");
    if (!list) return;
    list.innerHTML = "";
    if (!mathSliders.length) {
      list.appendChild(emptyHint("尚未创建滑动条"));
      return;
    }
    mathSliders.forEach(function (entry) {
      var item = document.createElement("div");
      item.className = "mi-slider-item";
      var head = document.createElement("div");
      head.className = "mi-slider-item__head";
      var name = document.createElement("span");
      name.className = "mi-slider-item__name";
      name.textContent = entry.name;
      var range = document.createElement("span");
      range.className = "mi-slider-item__range";
      var rangeText = function () {
        return "[" + Slider.format(entry.min) + ", " + Slider.format(entry.max) + "] · 步长 " +
          Slider.format(entry.step);
      };
      range.textContent = rangeText();
      var del = document.createElement("button");
      del.type = "button";
      del.className = "mi-icon-btn";
      del.title = "删除滑动条";
      del.setAttribute("aria-label", "删除滑动条 " + entry.name);
      del.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" ' +
        'stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      del.addEventListener("click", function () {
        mathSliders = mathSliders.filter(function (x) { return x !== entry; });
        geometry.removeVariable(entry.name);
        renderMathSliders();
        rebuild();
        Miuix.toast("已删除滑动条 " + entry.name);
      });
      head.appendChild(name);
      head.appendChild(range);
      head.appendChild(del);
      item.appendChild(head);

      var input = document.createElement("input");
      input.type = "range";
      input.className = "mi-slider";
      input.min = String(entry.min);
      input.max = String(entry.max);
      input.step = String(entry.step);
      input.value = String(entry.value);
      item.appendChild(input);
      var attached = Slider.attach(input, {
        label: "滑动条 " + entry.name,
        onInput: function (v) {
          entry.value = v;
          geometry.setVariable(entry.name, v);
          scheduleRebuild();
        },
        onRange: function (min, max, step) {
          entry.min = min;
          entry.max = max;
          entry.step = step;
          var v = parseFloat(input.value);
          if (isFinite(v)) {
            entry.value = v;
            geometry.setVariable(entry.name, v);
          }
          range.textContent = rangeText();
          scheduleRebuild();
        }
      });
      attached.setValue(entry.value, false);
      list.appendChild(item);
    });
  }

  function clearMathSliders() {
    mathSliders.slice().forEach(function (entry) {
      geometry.removeVariable(entry.name);
    });
    mathSliders = [];
    renderMathSliders();
  }

  function planeRoom() {
    return MAX_PLANE_OBJECTS - construction.planeCurves().length;
  }

  function needPlane(n) {
    if (planeRoom() >= n) return true;
    Miuix.toast("最多 " + MAX_PLANE_OBJECTS + " 个几何图形可以参与划分平面，请先删除一个", "error");
    return false;
  }

  function sameSpot(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 1e-9;
  }

  // A point pick: reuse an existing point, put a point on a curve, or place a
  // free point.
  function pickPoint(w) {
    var plan = construction.planPoint(w.x, w.y, viewport.scale, geometry.active());
    if (plan.existing) return plan.existing;
    if (plan.target) return construction.addPointOn(plan.target, plan.x, plan.y);
    return construction.addPoint(plan.x, plan.y);
  }

  function curveAccessor(curve) {
    var b = viewport.bounds(2);
    if (curve.kind === "explicit") {
      return {
        lo: b.x0,
        hi: b.x1,
        value: function (t) {
          var v = curve.f(t, 0);
          return typeof v === "number" && isFinite(v) ? v : NaN;
        },
        near: function (w) { return w.x; }
      };
    }
    return {
      lo: b.y0,
      hi: b.y1,
      value: function (t) {
        var v = curve.g(0, t);
        return typeof v === "number" && isFinite(v) ? v : NaN;
      },
      near: function (w) { return w.y; }
    };
  }

  function refineRoot(acc, a, b, va, vb) {
    for (var i = 0; i < 60; i++) {
      var m = (a + b) / 2;
      var vm = acc.value(m);
      if (!isFinite(vm)) return null;
      if (vm === 0) return m;
      if ((va < 0) === (vm < 0)) { a = m; va = vm; } else { b = m; vb = vm; }
    }
    var t = (a + b) / 2;
    var v = acc.value(t);
    if (!isFinite(v)) return null;
    var scale = 1 + Math.abs(va) + Math.abs(vb);
    if (Math.abs(v) > 1e-3 * scale) return null;
    return t;
  }

  // Nearest sign change of the explicit curve, scanning the visible domain.
  function findNearestRoot(curve, w) {
    var acc = curveAccessor(curve);
    var near = acc.near(w);
    var n = 600;
    var prevT = null;
    var prevV = null;
    var best = null;
    var bestD = Infinity;
    for (var i = 0; i <= n; i++) {
      var t = acc.lo + (acc.hi - acc.lo) * i / n;
      var v = acc.value(t);
      if (!isFinite(v)) {
        prevT = null;
        prevV = null;
        continue;
      }
      var candidate = null;
      if (v === 0) candidate = t;
      else if (prevV !== null && (prevV < 0) !== (v < 0)) {
        candidate = refineRoot(acc, prevT, t, prevV, v);
      }
      if (candidate !== null && isFinite(candidate)) {
        var d = Math.abs(candidate - near);
        if (d < bestD) { bestD = d; best = candidate; }
      }
      prevT = t;
      prevV = v;
    }
    return best;
  }

  function refineExtremum(acc, a, b, isMin) {
    var va = acc.value(a);
    var vb = acc.value(b);
    if (!isFinite(va) || !isFinite(vb)) return null;
    for (var i = 0; i < 70; i++) {
      var m1 = a + (b - a) / 3;
      var m2 = b - (b - a) / 3;
      var v1 = acc.value(m1);
      var v2 = acc.value(m2);
      if (!isFinite(v1) || !isFinite(v2)) return null;
      if (isMin ? v1 <= v2 : v1 >= v2) b = m2;
      else a = m1;
    }
    var t = (a + b) / 2;
    var v = acc.value(t);
    if (!isFinite(v)) return null;
    var edge = 1 + Math.min(Math.abs(va), Math.abs(vb));
    if (Math.abs(v) > 10 * edge) return null;
    return t;
  }

  function findNearestExtremum(curve, w) {
    var acc = curveAccessor(curve);
    var near = acc.near(w);
    var n = 800;
    var pts = [];
    var i;
    for (i = 0; i <= n; i++) {
      var t = acc.lo + (acc.hi - acc.lo) * i / n;
      pts.push({ t: t, v: acc.value(t) });
    }
    var best = null;
    var bestD = Infinity;
    for (i = 1; i < n; i++) {
      var p0 = pts[i - 1];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      if (!isFinite(p0.v) || !isFinite(p1.v) || !isFinite(p2.v)) continue;
      var isMin = p1.v <= p0.v && p1.v <= p2.v && (p1.v < p0.v || p1.v < p2.v);
      var isMax = p1.v >= p0.v && p1.v >= p2.v && (p1.v > p0.v || p1.v > p2.v);
      if (!isMin && !isMax) continue;
      var param = refineExtremum(acc, p0.t, p2.t, isMin);
      if (param === null) continue;
      var d = Math.abs(param - near);
      if (d < bestD) { bestD = d; best = param; }
    }
    return best;
  }

  function sourceKind(o) {
    if (!o) return null;
    if (Construction.isPoint(o)) return "point";
    var s = o.shape;
    if (s && (s.kind === "line" || s.kind === "segment" || s.kind === "ray" ||
        s.kind === "vector" || s.kind === "equalVector")) return "line";
    if (s && s.kind === "polygon") return "polygon";
    if (Construction.circleOf(o)) return "circle";
    return null;
  }

  function canBeSource(o, op) {
    var kind = sourceKind(o);
    if (!kind) return false;
    if (op === "invert" && kind === "line") {
      var s = o.shape;
      return s.kind === "line" || s.kind === "segment" || s.kind === "ray";
    }
    return true;
  }

  function makeTransform(op, source, refs, opts) {
    var kind = sourceKind(source);
    if (!kind) return null;
    var fn;
    if (op === "invert" && kind === "line") fn = construction.addTransformCircle;
    else if (kind === "point") fn = construction.addTransformPoint;
    else if (kind === "line") fn = construction.addTransformLine;
    else if (kind === "polygon") fn = construction.addTransformPolygon;
    else fn = construction.addTransformCircle;
    return fn.call(construction, op, source, refs, opts || {});
  }

  function transformNeedsPlane(kind, source, op) {
    if (kind === "point") return false;
    if (kind === "polygon") return true;
    if (kind === "circle") return true;
    if (kind === "line") {
      if (op === "invert") return true;
      return source.shape.kind === "line";
    }
    return false;
  }

  function attachClick(w) {
    var plan;
    var pt;
    if (!tool.attachPoint) {
      plan = construction.planPoint(w.x, w.y, viewport.scale, geometry.active());
      pt = plan.existing;
      if (pt && pt.locked) {
        Miuix.toast("定点坐标固定，不能拖动或附着到曲线上", "error");
        return;
      }
      if (pt && pt.type === "pointOn") {
        pt.type = "point";
        pt.parents = [];
        construction.update();
        rebuild();
        Miuix.toast("点已脱离曲线，可以自由拖动");
        return;
      }
      if (pt && pt.type !== "point") {
        Miuix.toast("只有自由点或曲线上的点可以切换附着状态", "error");
        return;
      }
      if (!pt) {
        pt = plan.target
          ? construction.addPointOn(plan.target, plan.x, plan.y)
          : construction.addPoint(plan.x, plan.y);
      }
      if (pt.type === "pointOn") {
        Miuix.toast("这个点已经附着在曲线上；点击它可脱离");
        rebuild();
        return;
      }
      tool.attachPoint = pt;
      $("stage-hint").textContent = "再点击一条直线、圆或曲线，把这个点附着上去";
      rebuild();
      return;
    }
    var target = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
    if (!target) {
      Miuix.toast("请点击一条直线、圆或曲线", "error");
      return;
    }
    pt = tool.attachPoint;
    pt.type = "pointOn";
    pt.parents = [target];
    construction.update();
    tool.attachPoint = null;
    tool.picks = [];
    tool.steps = (toolDef("attach").steps || []).slice();
    $("stage-hint").textContent = toolDef("attach").hint;
    rebuild();
    Miuix.toast("点已附着到曲线上");
  }

  function toolClick(w) {
    var def = toolDef(tool.name);
    if (!def.steps) return;
    tool.world = { x: w.x, y: w.y };
    if (tool.name === "attach") {
      attachClick(w);
      return;
    }
    var step = tool.steps[Math.min(tool.picks.length, tool.steps.length - 1)];
    var pick;
    var plan;
    var target;
    var s;

    if (step === "points" || step === "chain") {
      plan = construction.planPoint(w.x, w.y, viewport.scale, geometry.active());
      if (plan.existing) {
        if (step === "points" && tool.picks.length >= 3 && plan.existing === tool.picks[0]) {
          finishTool();
          return;
        }
        if (tool.picks.indexOf(plan.existing) >= 0) {
          if (step === "chain" && tool.picks.length >= (def.min || 1)) {
            finishTool();
            return;
          }
          Miuix.toast("同一个点不能重复使用", "error");
          return;
        }
      }
      pick = plan.existing || (plan.target
        ? construction.addPointOn(plan.target, plan.x, plan.y)
        : construction.addPoint(plan.x, plan.y));
      tool.picks.push(pick);
      rebuild();
      if (step === "chain" && def.count && tool.picks.length >= def.count) finishTool();
      return;
    }

    if (step === "freePoint") {
      pick = construction.addComplex(w.x, w.y);
      tool.picks.push(pick);
      finishTool();
      return;
    }

    if (step === "object") {
      pick = construction.hitObject(w.x, w.y, viewport.scale);
      if (!pick) {
        Miuix.toast("请点击一个对象", "error");
        return;
      }
    } else if (step === "target") {
      pick = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      if (!pick) {
        Miuix.toast("请点击一条直线、线段、射线、圆或曲线", "error");
        return;
      }
    } else if (step === "line") {
      pick = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      if (!pick || !Construction.directionOf(pick)) {
        Miuix.toast("请点击一条直线或线段", "error");
        return;
      }
    } else if (step === "circle") {
      pick = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      if (!pick || !Construction.circleOf(pick)) {
        Miuix.toast("请点击一个圆", "error");
        return;
      }
    } else if (step === "vector") {
      pick = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      s = pick && pick.shape;
      if (!pick || !s || (s.kind !== "vector" && s.kind !== "segment" && s.kind !== "equalVector")) {
        Miuix.toast("请点击一个向量或线段", "error");
        return;
      }
    } else if (step === "curve") {
      pick = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      if (!pick || (pick.kind !== "explicit" && pick.kind !== "explicitX")) {
        Miuix.toast("请点击一条显函数曲线（y = f(x) 或 x = g(y)）", "error");
        return;
      }
      var param = tool.name === "root" ? findNearestRoot(pick, w) : findNearestExtremum(pick, w);
      if (param === null) {
        Miuix.toast(tool.name === "root" ? "附近没有找到零点" : "附近没有找到极值点", "error");
        return;
      }
      tool.picks.push(pick);
      tool.world.param = param;
      finishTool();
      return;
    } else if (step === "source") {
      pick = construction.hitObject(w.x, w.y, viewport.scale);
      if (!pick || !canBeSource(pick, tool.name)) {
        Miuix.toast("请点击点、直线、圆或多边形", "error");
        return;
      }
    } else if (step === "distance") {
      if (tool.picks.length === 0) {
        target = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
        if (target && target.shape && target.shape.kind === "segment") {
          tool.picks.push(target);
          finishTool();
          return;
        }
      }
      pick = pickPoint(w);
    } else if (step === "pointOrTarget") {
      pick = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      if (pick) {
        tool.picks.push(pick);
        finishTool();
        return;
      }
      tool.steps = ["point", "point"];
      pick = pickPoint(w);
    } else {
      pick = pickPoint(w);
    }

    tool.picks.push(pick);
    if (tool.picks.length >= tool.steps.length) finishTool();
    else rebuild();
  }

  function resetToolState() {
    tool.picks = [];
    tool.steps = (toolDef(tool.name).steps || []).slice();
    tool.world = null;
    tool.attachPoint = null;
  }

  function completeTransform(source, refs, opts, op) {
    var kind = sourceKind(source);
    if (!kind) {
      Miuix.toast("该对象不支持此变换", "error");
      return;
    }
    if (transformNeedsPlane(kind, source, op) && !needPlane(1)) return;
    var t = makeTransform(op, source, refs, opts);
    if (!t || !t.defined) {
      if (t) construction.remove(t);
      Miuix.toast("当前条件下无法完成变换", "error");
      rebuild();
      return;
    }
    rebuild();
  }

  function finishTool() {
    var def = toolDef(tool.name);
    var picks = tool.picks;
    var name = tool.name;
    var made = [];
    var err = null;
    var ref, lines, s, world;

    if (def.min && picks.length < def.min) {
      Miuix.toast("至少需要 " + def.min + " 个点或顶点", "error");
      return;
    }

    if (name === "fixedSegment") {
      ref = picks[0];
      resetToolState();
      renderer.setPreview(null);
      renderer.renderObjects();
      askNumber("定长线段", "长度", 2, function (len) {
        var fp = construction.addFixedPoint(ref, len, 0);
        if (!fp.defined) {
          construction.remove(fp);
          Miuix.toast("无法创建定长线段", "error");
        } else {
          Miuix.toast("已创建定长线段；用移动工具拖动端点可旋转");
        }
        rebuild();
      }, { positive: true });
      return;
    }

    if (name === "circleCenterRadius") {
      ref = picks[0];
      resetToolState();
      renderer.setPreview(null);
      renderer.renderObjects();
      askNumber("圆（圆心与半径）", "半径", 2, function (radius) {
        if (needPlane(1)) {
          var c = construction.addCircleRadius(ref, radius);
          if (!c.defined) {
            construction.remove(c);
            Miuix.toast("无法作圆", "error");
          }
        }
        rebuild();
      }, { positive: true });
      return;
    }

    if (name === "regularPolygon") {
      if (!needPlane(1)) return;
      resetToolState();
      renderer.setPreview(null);
      renderer.renderObjects();
      askNumber("正多边形", "边数", 6, function (n) {
        var poly = construction.addRegularPolygon(picks[0], picks[1], n);
        if (!poly.defined) {
          construction.remove(poly);
          Miuix.toast("无法作出正多边形", "error");
        }
        rebuild();
      }, { integer: true, min: 3, max: 60 });
      return;
    }

    if (name === "fixedAngle") {
      resetToolState();
      renderer.setPreview(null);
      renderer.renderObjects();
      askNumber("定角", "角度（度，逆时针为正）", 60, function (deg) {
        var ang = construction.addFixedAngle(picks[0], picks[1], deg);
        if (!ang.defined) {
          construction.remove(ang);
          Miuix.toast("无法作出定角", "error");
        }
        rebuild();
      });
      return;
    }

    if (name === "rotate" || name === "dilate") {
      var center = picks[1];
      var target = picks[0];
      resetToolState();
      renderer.setPreview(null);
      renderer.renderObjects();
      if (name === "rotate") {
        askNumber("旋转", "角度（度，逆时针为正）", 90, function (deg) {
          completeTransform(target, [center], { angleDeg: deg }, "rotate");
        });
      } else {
        askNumber("位似", "位似比 k", 2, function (k) {
          completeTransform(target, [center], { k: k }, "dilate");
        }, { nonzero: true });
      }
      return;
    }

    if (name === "delete") {
      construction.remove(picks[0]);
      resetToolState();
      rebuild();
      return;
    }

    world = tool.world || { x: 0, y: 0 };

    switch (name) {
      case "intersection":
        if (picks[0] === picks[1]) err = "请选择两个不同的对象";
        else {
          made = construction.addIntersection(picks[0], picks[1]);
          if (!made.length) err = "这两个对象在当前视野内没有交点";
        }
        break;
      case "midpoint":
        if (picks.length === 1) {
          ref = picks[0];
          if (Construction.circleOf(ref) || (ref.shape && ref.shape.kind === "segment")) {
            made = [construction.addMidpointOf(ref)];
          } else {
            err = "请点击一条线段或一个圆";
          }
        } else {
          made = [construction.addMidpoint(picks[0], picks[1])];
        }
        break;
      case "line":
      case "segment":
      case "ray":
        if (sameSpot(picks[0], picks[1])) err = "两个点不能重合";
        else if (name !== "line" || needPlane(1)) {
          made = [name === "line" ? construction.addLine(picks[0], picks[1])
            : name === "segment" ? construction.addSegment(picks[0], picks[1])
            : construction.addRay(picks[0], picks[1])];
        }
        break;
      case "vector":
        if (sameSpot(picks[0], picks[1])) err = "两个点不能重合";
        else made = [construction.addVector(picks[0], picks[1])];
        break;
      case "perpendicular":
      case "parallel":
        if (!Construction.directionOf(picks[0])) err = "请先点击一条直线";
        else if (needPlane(1)) {
          made = [name === "perpendicular"
            ? construction.addPerpendicular(picks[0], picks[1])
            : construction.addParallel(picks[0], picks[1])];
        }
        break;
      case "tangent":
        if (!Construction.circleOf(picks[0])) {
          err = "请先点击一个圆";
        } else {
          lines = Construction.tangents(picks[0], picks[1].x, picks[1].y);
          if (!lines.length) err = "无法作切线：点需要在圆上或圆外";
          else if (needPlane(lines.length)) made = construction.addTangent(picks[0], picks[1]);
        }
        break;
      case "bisector":
        if (sameSpot(picks[0], picks[1]) || sameSpot(picks[1], picks[2])) err = "三个点不能重合";
        else if (needPlane(1)) made = [construction.addBisector(picks[0], picks[1], picks[2])];
        break;
      case "perpBisector":
        if (picks.length === 1) {
          if (!picks[0].shape || picks[0].shape.kind !== "segment") err = "请点击一条线段，或两个点";
          else if (needPlane(1)) made = [construction.addPerpendicularBisectorOf(picks[0])];
        } else if (sameSpot(picks[0], picks[1])) {
          err = "两个点不能重合";
        } else if (needPlane(1)) {
          made = [construction.addPerpendicularBisector(picks[0], picks[1])];
        }
        break;
      case "circle":
        if (sameSpot(picks[0], picks[1])) err = "圆心与圆上的点不能重合";
        else if (needPlane(1)) made = [construction.addCircle(picks[0], picks[1])];
        break;
      case "circleRadius":
        if (needPlane(1)) made = [construction.addCircleRadius(picks[0], tool.radius || 2)];
        break;
      case "semicircle":
        if (sameSpot(picks[0], picks[1])) err = "直径的两个端点不能重合";
        else if (needPlane(1)) made = [construction.addSemicircle(picks[0], picks[1])];
        break;
      case "circle3":
        if (needPlane(1)) made = [construction.addCircle3(picks[0], picks[1], picks[2])];
        break;
      case "arc":
        made = [construction.addArc(picks[0], picks[1], picks[2])];
        break;
      case "circArc":
        made = [construction.addCircArc(picks[0], picks[1], picks[2])];
        break;
      case "sector":
        if (needPlane(1)) made = [construction.addSector(picks[0], picks[1], picks[2])];
        break;
      case "circSector":
        if (needPlane(1)) made = [construction.addCircSector(picks[0], picks[1], picks[2])];
        break;
      case "ellipse":
        if (needPlane(1)) made = [construction.addEllipse(picks[0], picks[1], picks[2])];
        break;
      case "parabola":
        if (needPlane(1)) made = [construction.addParabola(picks[0], picks[1])];
        break;
      case "hyperbola":
        if (needPlane(1)) made = [construction.addHyperbola(picks[0], picks[1], picks[2])];
        break;
      case "conic5":
        if (needPlane(1)) made = [construction.addConic5(picks)];
        break;
      case "polygon":
        if (needPlane(1)) made = [construction.addPolygon(picks)];
        break;
      case "vectorPolygon":
        if (needPlane(1)) made = [construction.addVectorPolygon(picks)];
        break;
      case "rigidPolygon":
        s = picks[0].shape;
        if (!s || s.kind !== "polygon") err = "请点击一个多边形";
        else if (needPlane(1)) {
          made = [construction.addRigidPolygon(picks[0])];
          if (!made[0]) {
            made = [];
            err = "无法复制这个多边形";
          }
        }
        break;
      case "angle":
        if (sameSpot(picks[0], picks[1]) || sameSpot(picks[1], picks[2])) err = "三个点不能重合";
        else made = [construction.addAngle(picks[0], picks[1], picks[2])];
        break;
      case "distance":
        if (picks.length === 1) {
          ref = picks[0];
          if (ref.shape && ref.shape.kind === "segment" && ref.parents.length === 2 &&
              Construction.isPoint(ref.parents[0]) && Construction.isPoint(ref.parents[1])) {
            made = [construction.addDistance(ref.parents[0], ref.parents[1])];
          } else {
            err = "请点击两个点，或一条由点确定的线段";
          }
        } else {
          made = [construction.addDistance(picks[0], picks[1])];
        }
        break;
      case "area":
        s = picks[0].shape;
        if ((s && (s.kind === "polygon" || s.kind === "sector" || s.kind === "polyline")) ||
            Construction.circleOf(picks[0])) {
          made = [construction.addArea(picks[0])];
        } else {
          err = "请点击多边形、圆、扇形或闭合折线";
        }
        break;
      case "slope":
        made = [construction.addSlope(picks[0])];
        break;
      case "equalVector":
        made = [construction.addEqualVector(picks[1], picks[0])];
        break;
      case "polar":
        if (needPlane(1)) made = [construction.addPolar(picks[0], picks[1])];
        break;
      case "fitLine":
        if (needPlane(1)) made = [construction.addFitLine(picks)];
        break;
      case "polyline":
        made = [construction.addPolyline(picks)];
        break;
      case "list":
        made = [construction.addList(picks)];
        break;
      case "locus":
        if (picks[1].type !== "pointOn") err = "第二个点需要是曲线上的点";
        else made = [construction.addLocus(picks[0], picks[1])];
        break;
      case "pointOn":
        made = [construction.addPointOn(picks[0], world.x, world.y)];
        break;
      case "complex":
        made = [picks[0]];
        break;
      case "root":
        if (!isFinite(world.param)) err = "没有找到零点位置";
        else made = [construction.addRoot(picks[0], world.param)];
        break;
      case "extremum":
        if (!isFinite(world.param)) err = "没有找到极值位置";
        else made = [construction.addExtremum(picks[0], world.param)];
        break;
      case "reflectLine":
      case "reflectPoint":
      case "translate":
      case "invert":
        var kind = sourceKind(picks[0]);
        if (!kind) err = "该对象不支持此变换";
        else if (transformNeedsPlane(kind, picks[0], name) && !needPlane(1)) {
          break;
        } else {
          var t = makeTransform(name, picks[0], [picks[1]], {});
          if (!t) err = "当前条件下无法完成变换";
          else made = [t];
        }
        break;
    }

    made = made.filter(function (o) { return !!o; });
    var failed = made.filter(function (o) { return !o.defined; });
    if (failed.length) {
      failed.forEach(function (o) { construction.remove(o); });
      err = err || "当前条件下无法作出该对象";
    }

    resetToolState();
    rebuild();
    if (err) Miuix.toast(err, "error");
  }

  // Rubber band, snap ring and hover highlight for the tool in use.
  function updatePreview(w) {
    var def = toolDef(tool.name);
    if (!def.steps || !w) {
      if (renderer.preview) {
        renderer.setPreview(null);
        renderer.renderObjects();
      }
      return;
    }
    var step = tool.steps[Math.min(tool.picks.length, tool.steps.length - 1)];
    var p = { rubber: [], points: [], picked: [], hover: null, snap: null };
    var i, k, a, last, plan, ho, s;
    var transformTool = tool.name === "reflectLine" || tool.name === "reflectPoint" ||
      tool.name === "translate" || tool.name === "rotate" ||
      tool.name === "dilate" || tool.name === "invert";
    for (i = 0; i < tool.picks.length; i++) {
      k = tool.picks[i];
      if (Construction.isPoint(k)) p.points.push({ x: k.x, y: k.y });
      else p.picked.push(k);
    }
    last = tool.picks[tool.picks.length - 1];
    var chainTool = tool.name === "polygon" || tool.name === "vectorPolygon" ||
      tool.name === "polyline" || tool.name === "fitLine";
    if (last && Construction.isPoint(last)) {
      if (chainTool) {
        for (i = 0; i < tool.picks.length - 1; i++) {
          a = tool.picks[i];
          if (!Construction.isPoint(a)) continue;
          p.rubber.push({ kind: "segment", x1: a.x, y1: a.y, x2: tool.picks[i + 1].x, y2: tool.picks[i + 1].y });
        }
        p.rubber.push({ kind: "segment", x1: last.x, y1: last.y, x2: w.x, y2: w.y });
      } else if (tool.name === "circle" && tool.picks.length === 1) {
        p.rubber.push({ kind: "circle", h: last.x, k: last.y, r: Math.hypot(w.x - last.x, w.y - last.y) });
      } else if (!transformTool) {
        p.rubber.push({ kind: "segment", x1: last.x, y1: last.y, x2: w.x, y2: w.y });
      }
    }

    if (tool.name === "attach" && tool.attachPoint) {
      p.hover = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
    } else if (step === "object") {
      p.hover = construction.hitObject(w.x, w.y, viewport.scale);
    } else if (step === "source") {
      ho = construction.hitObject(w.x, w.y, viewport.scale);
      if (ho && canBeSource(ho, tool.name)) p.hover = ho;
    } else if (step === "target") {
      p.hover = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
    } else if (step === "line") {
      ho = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      if (ho && Construction.directionOf(ho)) p.hover = ho;
    } else if (step === "circle") {
      ho = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      if (ho && Construction.circleOf(ho)) p.hover = ho;
    } else if (step === "vector") {
      ho = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      s = ho && ho.shape;
      if (ho && s && (s.kind === "vector" || s.kind === "segment" || s.kind === "equalVector")) p.hover = ho;
    } else if (step === "curve") {
      ho = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      if (ho && (ho.kind === "explicit" || ho.kind === "explicitX")) p.hover = ho;
    } else if (step === "freePoint") {
      p.hover = null;
    } else if (step === "distance" && !tool.picks.length) {
      ho = construction.hitTarget(w.x, w.y, viewport.scale, geometry.active());
      if (ho && ho.shape && ho.shape.kind === "segment") p.hover = ho;
      else {
        plan = construction.planPoint(w.x, w.y, viewport.scale, geometry.active());
        if (plan.existing || plan.target) {
          p.hover = plan.existing || plan.target;
          p.snap = { x: plan.x, y: plan.y };
        }
      }
    } else {
      plan = construction.planPoint(w.x, w.y, viewport.scale, geometry.active());
      if (plan.existing || plan.target) {
        p.hover = plan.existing || plan.target;
        p.snap = { x: plan.x, y: plan.y };
      }
    }
    renderer.setPreview(p);
    renderer.renderObjects();
  }

  // ------------------------------------------------------------------
  // Geometry, regions and their lists
  // ------------------------------------------------------------------
  // What the region grid depends on: the shapes of the plane-dividing objects
  // and which typed curves are active.
  function planeSignature() {
    function f(v) {
      return typeof v === "number" && isFinite(v) ? String(v) : "nan";
    }
    var sig = construction.planeCurves().map(function (c) {
      var o = c.owner;
      if (o.type === "conic5" && typeof o.F === "function") {
        return c.id + ":" + f(o.F(0.37, 0.61)) + "," + f(o.F(-1.3, 2.1)) + "," + f(o.F(2.7, -0.9));
      }
      if (o.implicit) {
        var imp = o.implicit;
        if (imp.kind === "ellipse") {
          return c.id + ":e:" + f(imp.f1x) + "," + f(imp.f1y) + "," +
            f(imp.f2x) + "," + f(imp.f2y) + "," + f(imp.sum);
        }
        if (imp.kind === "parabola") {
          return c.id + ":p:" + f(imp.fx) + "," + f(imp.fy) + "," +
            f(imp.px) + "," + f(imp.py) + "," + f(imp.nx) + "," + f(imp.ny);
        }
        return c.id + ":h:" + f(imp.f1x) + "," + f(imp.f1y) + "," +
          f(imp.f2x) + "," + f(imp.f2y) + "," + f(imp.diff);
      }
      var s = o.shape;
      if (!s) return c.id + ":none";
      if (s.kind === "circle") return c.id + ":" + f(s.h) + "," + f(s.k) + "," + f(s.r);
      if (s.kind === "line" || s.kind === "segment" || s.kind === "ray") {
        return c.id + ":" + f(s.x1) + "," + f(s.y1) + "," + f(s.x2) + "," + f(s.y2);
      }
      if (s.kind === "polygon") {
        return c.id + ":poly:" + s.pts.map(function (p) {
          return f(p.x) + "," + f(p.y);
        }).join(";");
      }
      if (s.kind === "arc" || s.kind === "sector") {
        return c.id + ":" + s.kind + ":" + f(s.h) + "," + f(s.k) + "," + f(s.r) +
          "," + f(s.a0) + "," + f(s.a1) + "," + (s.ccw ? 1 : 0);
      }
      return c.id + ":" + (s.kind || "shape");
    }).join("|");
    return sig + "#" + geometry.curves.map(function (c) { return c.id + (c.visible ? "+" : "-"); }).join(",");
  }

  function rebuild() {
    if (selectedObject && construction.objects.indexOf(selectedObject) < 0) {
      selectedObject = null;
      renderer.setSelectedObject(null);
    }
    var margin = Math.min(GRID_MARGIN, GRID_MARGIN_PX / viewport.scale);
    construction.setView(viewport.bounds(margin), 3 / viewport.scale);
    construction.update();
    lastPlaneSig = planeSignature();
    model.compute(geometry.active().concat(construction.planeCurves()), viewport, margin);
    renderer.setModel(model);
    renderer.setCurves(geometry.active());
    renderer.setFieldTime(simTimeValue());
    renderer.renderAxes();
    renderer.renderPlot();
    renderer.renderObjects();
    renderEmitters();
    renderCurveList();
    renderObjectList();
    renderRegionList();
    $("stat-regions").textContent = model.regions.length;
  }

  // After the construction changed without moving the view: the region grid
  // only has to be rebuilt when a plane-dividing curve moved.
  function refreshConstruction() {
    construction.update();
    if (planeSignature() === lastPlaneSig) {
      renderer.renderObjects();
      return;
    }
    rebuild();
  }

  function scheduleRebuild() {
    if (rebuildQueued) return;
    rebuildQueued = true;
    global.requestAnimationFrame(function () {
      rebuildQueued = false;
      rebuild();
    });
  }

  function emptyHint(text) {
    var empty = document.createElement("div");
    empty.className = "mi-empty";
    empty.textContent = text;
    return empty;
  }

  function renderCurveList() {
    var list = $("curve-list");
    list.innerHTML = "";
    if (!geometry.curves.length) {
      list.appendChild(emptyHint("尚未添加曲线，整个平面视为一个区域"));
      return;
    }
    geometry.curves.forEach(function (curve) {
      var item = document.createElement("div");
      item.className = "mi-curve-item" + (curve.visible ? "" : " is-hidden");

      var color = document.createElement("input");
      color.type = "color";
      color.value = curve.color;
      color.setAttribute("aria-label", "曲线颜色");
      color.addEventListener("input", function () {
        curve.color = color.value;
        renderer.renderPlot();
      });

      var info = document.createElement("div");
      info.className = "mi-curve-item__info";
      var name = document.createElement("div");
      name.className = "mi-curve-item__name";
      name.textContent = curve.raw;
      name.title = curve.raw;
      var desc = document.createElement("div");
      desc.className = "mi-curve-item__desc";
      desc.textContent = curve.kind === "explicit" ? "显函数 y = f(x)"
        : curve.kind === "explicitX" ? "显函数 x = g(y)"
        : "隐式曲线 F(x, y) = 0";
      info.appendChild(name);
      info.appendChild(desc);

      var actions = document.createElement("div");
      actions.className = "mi-curve-item__actions";
      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.textContent = curve.visible ? "隐藏" : "显示";
      toggle.addEventListener("click", function () {
        curve.visible = !curve.visible;
        rebuild();
      });
      var del = document.createElement("button");
      del.type = "button";
      del.className = "danger";
      del.textContent = "删除";
      del.addEventListener("click", function () {
        dropCurve(curve);
        rebuild();
      });
      actions.appendChild(toggle);
      actions.appendChild(del);

      item.appendChild(color);
      item.appendChild(info);
      item.appendChild(actions);
      list.appendChild(item);
    });
  }

  function renderObjectList() {
    var list = $("object-list");
    list.innerHTML = "";
    if (!construction.objects.length) {
      list.appendChild(emptyHint("尚未创建对象；用画布上方的工具栏作图"));
      return;
    }
    construction.objects.forEach(function (obj) {
      var item = document.createElement("div");
      item.className = "mi-curve-item" + (obj.visible ? "" : " is-hidden") +
        (obj === selectedObject ? " is-selected" : "");

      var color = document.createElement("input");
      color.type = "color";
      color.value = obj.color === "auto" ? renderer.ink : obj.color;
      color.setAttribute("aria-label", "对象颜色");
      color.addEventListener("input", function () {
        obj.color = color.value;
        renderer.renderObjects();
      });

      var info = document.createElement("div");
      info.className = "mi-curve-item__info";
      info.addEventListener("click", function () { selectObject(obj); });
      var name = document.createElement("div");
      name.className = "mi-curve-item__name";
      name.textContent = obj.label + " · " + Construction.typeName(obj);
      var desc = document.createElement("div");
      desc.className = "mi-curve-item__desc";
      desc.textContent = obj.defined ? construction.describe(obj) : "未定义";
      desc.title = desc.textContent;
      info.appendChild(name);
      info.appendChild(desc);

      var actions = document.createElement("div");
      actions.className = "mi-curve-item__actions";
      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.textContent = obj.visible ? "隐藏" : "显示";
      toggle.addEventListener("click", function () {
        obj.visible = !obj.visible;
        rebuild();
      });
      var del = document.createElement("button");
      del.type = "button";
      del.className = "danger";
      del.textContent = "删除";
      del.addEventListener("click", function () { deleteObject(obj); });
      actions.appendChild(toggle);
      actions.appendChild(del);

      item.appendChild(color);
      item.appendChild(info);
      item.appendChild(actions);
      list.appendChild(item);
    });
  }

  function selectObject(obj) {
    selectedObject = obj || null;
    renderer.setSelectedObject(selectedObject);
    renderer.renderObjects();
    renderObjectList();
  }

  function deleteObject(obj) {
    if (!obj) return;
    construction.remove(obj);
    rebuild();
  }

  function directionText(B) {
    if (B === 0) return "无磁场";
    return B > 0 ? "⊙ 垂直纸面向外" : "⊗ 垂直纸面向内";
  }

  var FIELD_LABELS = { b: "B", ex: "Eₓ", ey: "E_y" };

  function syncRegionFieldUI(region, bSlider, dir, badge) {
    var hasBFunction = !!(region.field && region.field.bSpec);
    bSlider.setEnabled(!hasBFunction);
    dir.textContent = hasBFunction
      ? "B 由函数控制（t, x, y）"
      : directionText(region.B);
    badge.hidden = !model.regionHasE(region);
  }

  function commitRegionField(region, component, input, bSlider, dir, badge) {
    var res = model.setFieldExpression(region.key, component, input.value);
    if (!res.ok) {
      input.classList.add("is-invalid");
      Miuix.toast(FIELD_LABELS[component] + " 函数无效：" + res.error, "error");
      return;
    }
    input.classList.remove("is-invalid");
    syncRegionFieldUI(region, bSlider, dir, badge);
    renderer.setFieldTime(simTimeValue());
    renderer.renderPlot();
  }

  function fieldInput(labelText, placeholder, value, onCommit) {
    var label = document.createElement("label");
    label.className = "mi-region-expr";
    var title = document.createElement("span");
    title.textContent = labelText;
    var input = document.createElement("input");
    input.className = "mi-input mi-region-expr__input";
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.placeholder = placeholder;
    input.value = value || "";
    input.addEventListener("change", function () { onCommit(input); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        input.blur();
      }
    });
    label.appendChild(title);
    label.appendChild(input);
    return label;
  }

  function renderRegionList() {
    var list = $("region-list");
    list.innerHTML = "";
    $("region-count").textContent = model.regions.length + " 个区域";
    model.regions.forEach(function (region) {
      var item = document.createElement("div");
      item.className = "mi-region-item";

      var head = document.createElement("div");
      head.className = "mi-region-item__head";
      var swatch = document.createElement("span");
      swatch.className = "mi-swatch";
      swatch.style.background = Renderer.regionHue(region.index);
      var name = document.createElement("span");
      name.className = "mi-region-item__name";
      name.textContent = region.name;
      var desc = document.createElement("span");
      desc.className = "mi-region-item__desc";
      desc.textContent = model.curves.length ? model.describe(region) : "全平面";
      desc.title = desc.textContent;
      var badge = document.createElement("span");
      badge.className = "mi-region-item__badge";
      badge.textContent = "E";
      badge.title = "该区域已叠加电场";
      badge.hidden = !model.regionHasE(region);
      head.appendChild(swatch);
      head.appendChild(name);
      head.appendChild(desc);
      head.appendChild(badge);

      var dir = document.createElement("div");
      dir.className = "mi-region-item__dir";

      var range = sliderRanges[region.key] || { min: -10, max: 10, step: 0.1 };
      var slider = document.createElement("input");
      slider.type = "range";
      slider.className = "mi-slider";
      slider.min = String(range.min);
      slider.max = String(range.max);
      slider.step = String(range.step);
      slider.value = String(region.B);
      item.appendChild(head);
      item.appendChild(slider);
      item.appendChild(dir);

      var bSlider = Slider.attach(slider, {
        label: region.name + " 磁感应强度",
        onInput: function (v) {
          model.setB(region.key, v);
          dir.textContent = directionText(v);
          renderer.renderPlot();
        },
        onRange: function (min, max, step) {
          sliderRanges[region.key] = { min: min, max: max, step: step };
        }
      });
      // The range input snaps what it is given to its step grid; put the exact
      // B back so a typed value such as pi/4 is not lost on a rebuild.
      bSlider.setValue(region.B, false);

      var details = document.createElement("details");
      details.className = "mi-region-advanced";
      details.open = !!fieldPanelsOpen[region.key];
      details.addEventListener("toggle", function () {
        fieldPanelsOpen[region.key] = details.open;
      });
      var summary = document.createElement("summary");
      summary.textContent = "电场与动态场函数";
      details.appendChild(summary);

      var body = document.createElement("div");
      body.className = "mi-region-field-body";
      var cfg = region.field || (region.field = model.configFor(region.key));
      var commit = function (component) {
        return function (input) {
          commitRegionField(region, component, input, bSlider, dir, badge);
        };
      };
      body.appendChild(fieldInput("B(t, x, y)（留空用上方滑块）",
        "如 0-1:2;1-2:-2;...", cfg.bText, commit("b")));
      body.appendChild(fieldInput("Eₓ(t, x, y)（N/C）",
        "如 0-1:1;1-2:-1;... 或 sin(t)", cfg.exText, commit("ex")));
      body.appendChild(fieldInput("E_y(t, x, y)（N/C）",
        "如 0.5 或 -2t", cfg.eyText, commit("ey")));
      var hint = document.createElement("p");
      hint.className = "mi-hint mi-region-field-hint";
      hint.textContent = "t 为模拟时间，x、y 为坐标；分段写法 0-1:1;1-2:-1;... 末尾省略号表示周期重复，未覆盖时间为 0。B 函数启用后上方滑块停用。";
      body.appendChild(hint);
      details.appendChild(body);
      item.appendChild(details);

      syncRegionFieldUI(region, bSlider, dir, badge);
      list.appendChild(item);
    });
  }

  function addCurve(text, color) {
    var res = geometry.add(text, color);
    if (res.error) {
      Miuix.toast(res.error, "error");
      return null;
    }
    rebuild();
    return res.curve;
  }

  function parseFixedCoord(text, axis) {
    var raw = String(text || "").trim();
    if (!raw) return { error: axis + " 坐标不能为空" };
    var res = Expr.compile(raw, geometry.variables, { variables: ["x", "y", "t"] });
    if (!res.ok) return { error: axis + " 坐标无效：" + res.error };
    if (res.uses.x || res.uses.y || res.uses.t) {
      return { error: axis + " 坐标必须是常数，不能含 x、y 或 t" };
    }
    var value = res.fn(0, 0, 0);
    if (typeof value !== "number" || !isFinite(value)) {
      return { error: axis + " 坐标必须是有限数值" };
    }
    return { value: value };
  }

  function coordText(value) {
    return String(value);
  }

  function addFixedPoint() {
    var xInput = $("fixed-point-x");
    var yInput = $("fixed-point-y");
    xInput.classList.remove("is-invalid");
    yInput.classList.remove("is-invalid");
    var xr = parseFixedCoord(xInput.value, "X");
    if (xr.error) {
      xInput.classList.add("is-invalid");
      xInput.focus();
      Miuix.toast(xr.error, "error");
      return null;
    }
    var yr = parseFixedCoord(yInput.value, "Y");
    if (yr.error) {
      yInput.classList.add("is-invalid");
      yInput.focus();
      Miuix.toast(yr.error, "error");
      return null;
    }
    var point = construction.addLockedPoint(xr.value, yr.value);
    rebuild();
    xInput.value = "";
    yInput.value = "";
    xInput.focus();
    Miuix.toast("已添加定点 " + point.label +
      " (" + coordText(xr.value) + ", " + coordText(yr.value) + ")");
    return point;
  }

  // A curve deleted in the lab is only unlinked from GeoGebra; the object
  // itself stays in the applet.
  function dropCurve(curve) {
    if (curve.ggbLabel) GeoGebra.forget(curve.ggbLabel);
    construction.forget(curve);
    geometry.remove(curve.id);
  }

  function clearCurves() {
    geometry.curves.forEach(function (curve) {
      if (curve.ggbLabel) GeoGebra.forget(curve.ggbLabel);
      construction.forget(curve);
    });
    geometry.clear();
  }

  // x^2+y^2=1 and y=x split the plane into four regions with their own B.
  function loadPreset() {
    clearCurves();
    construction.clear();
    resetToolState();
    selectedObject = null;
    renderer.setSelectedObject(null);
    model.resetFieldSetup();
    sliderRanges = {};
    fieldPanelsOpen = {};
    geometry.add("x^2+y^2=1", "#3b82f6");
    geometry.add("y=x", "#ef4444");
    rebuild();
    [
      [0, 0.5, 2],      // inside the circle, above the line
      [0.5, 0, -2],     // inside the circle, below the line
      [2, 3, 0.5],      // outside, above
      [3, 2, -0.5]      // outside, below
    ].forEach(function (probe) {
      var region = model.regionAt(probe[0], probe[1]);
      if (region) model.setB(region.key, probe[2]);
    });
    renderer.renderPlot();
    renderRegionList();
  }

  $("btn-add-curve").addEventListener("click", function () {
    if (addCurve($("curve-input").value)) $("curve-input").value = "";
  });
  $("curve-input").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      $("btn-add-curve").click();
    }
  });
  $("btn-add-fixed-point").addEventListener("click", addFixedPoint);
  ["fixed-point-x", "fixed-point-y"].forEach(function (id) {
    var input = $(id);
    input.addEventListener("input", function () {
      input.classList.remove("is-invalid");
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        $("btn-add-fixed-point").click();
      }
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-curve]"), function (chip) {
    chip.addEventListener("click", function () {
      addCurve(chip.getAttribute("data-curve"));
    });
  });
  $("btn-preset").addEventListener("click", function () {
    loadPreset();
    Miuix.toast("已载入示例：圆与直线四分平面（几何对象已清空）");
  });
  $("btn-clear-curves").addEventListener("click", function () {
    clearCurves();
    model.resetFieldSetup();
    sliderRanges = {};
    fieldPanelsOpen = {};
    rebuild();
  });
  $("btn-clear-objects").addEventListener("click", function () {
    construction.clear();
    resetToolState();
    renderer.setPreview(null);
    rebuild();
  });
  $("btn-add-slider").addEventListener("click", openSliderModal);

  // ------------------------------------------------------------------
  // GeoGebra panel
  // ------------------------------------------------------------------
  function curveCommand(curve, label) {
    if (curve.kind === "explicit") return label + "(x) = " + curve.rhs;
    if (curve.kind === "explicitX") return label + ": x = " + curve.rhs;
    return label + ": " + (curve.lhs ? curve.lhs + " = " + curve.rhs : curve.rhs + " = 0");
  }

  // Bring the applet's objects into the lab, matching curves by GeoGebra label.
  function syncFromGeoGebra(manual) {
    if (!GeoGebra.isReady()) return;
    if (manual) GeoGebra.clearDismissed();
    var res = GeoGebra.read();
    var linked = {};
    geometry.curves.forEach(function (curve) {
      if (curve.ggbLabel) linked[curve.ggbLabel] = curve;
    });
    var seen = {};
    var changed = false;
    var problems = [];
    var full = false;

    res.objects.forEach(function (obj) {
      if (!manual && GeoGebra.isDismissed(obj.label)) return;
      var curve = linked[obj.label];
      if (curve) {
        seen[obj.label] = true;
        if (curve.raw === obj.raw && curve.color === obj.color) return;
        var replaced = geometry.replace(curve.id, obj.raw);
        if (replaced.error) {
          problems.push(obj.label + "：" + replaced.error);
          return;
        }
        if (obj.color) curve.color = obj.color;
        changed = true;
        return;
      }
      var added = geometry.add(obj.raw, obj.color);
      if (added.error) {
        if (added.error.indexOf("最多") >= 0) full = true;
        else problems.push(obj.label + "：" + added.error);
        return;
      }
      added.curve.ggbLabel = obj.label;
      seen[obj.label] = true;
      changed = true;
    });

    geometry.curves.slice().forEach(function (curve) {
      if (curve.ggbLabel && !seen[curve.ggbLabel]) {
        construction.forget(curve);
        geometry.remove(curve.id);
        changed = true;
      }
    });

    if (changed) rebuild();

    var notes = [];
    if (full) notes.push("实验室最多支持 " + GeometryStore.MAX_CURVES + " 条曲线，其余对象未导入");
    if (res.unsupported) notes.push(res.unsupported + " 个对象无法转换为实验室表达式");
    if (problems.length) notes.push(problems.join("；"));
    if (changed || notes.length) {
      GeoGebra.setStatus("已同步 · 实验室现有 " + geometry.curves.length + " 条曲线" +
        (notes.length ? " · " + notes.join(" · ") : ""));
    }
    if (!manual) return;
    if (problems.length || full) Miuix.toast(notes[notes.length - 1], "error");
    else Miuix.toast("已从 GeoGebra 同步 " + res.objects.length + " 个对象");
  }

  // Lab curves that do not come from GeoGebra are created there and linked.
  function exportToGeoGebra() {
    if (!GeoGebra.isReady()) {
      Miuix.toast("GeoGebra 尚未加载完成", "error");
      return;
    }
    var taken = GeoGebra.labels();
    var items = [];
    geometry.curves.forEach(function (curve) {
      if (curve.ggbLabel) return;
      var n = 1;
      while (taken["lab" + n]) n++;
      var label = "lab" + n;
      taken[label] = true;
      items.push({ id: curve.id, label: label, command: curveCommand(curve, label), color: curve.color });
    });
    if (!items.length) {
      Miuix.toast("实验室中的曲线都已在 GeoGebra 里");
      return;
    }
    var res = GeoGebra.send(items);
    items.forEach(function (item) {
      if (res.created.indexOf(item.label) < 0) return;
      var curve = geometry.find(item.id);
      if (curve) curve.ggbLabel = item.label;
    });
    if (res.failed) Miuix.toast("有 " + res.failed + " 条曲线无法发送到 GeoGebra", "error");
    else Miuix.toast("已发送 " + res.created.length + " 条曲线到 GeoGebra");
  }

  var ggbButton = $("btn-geogebra");

  GeoGebra.init({
    onChange: syncFromGeoGebra,
    onImport: function () { syncFromGeoGebra(true); },
    onExport: exportToGeoGebra,
    getBounds: function () { return viewport.bounds(0); },
    onToggle: function (open) { ggbButton.setAttribute("aria-pressed", String(open)); },
    onReady: bindSpaceToGgbFrames
  });

  ggbButton.addEventListener("click", function () {
    GeoGebra.toggle();
  });

  // ------------------------------------------------------------------
  // Emission
  // ------------------------------------------------------------------
  function updateCount() {
    $("stat-particles").textContent = particles.length;
  }

  function updateTimeDisplay() {
    var el = $("stat-time");
    if (el) el.textContent = simTimeValue().toFixed(3) + " s";
  }

  // Readout number with up to `digits` decimals and no trailing zeros
  // (also avoids printing "-0").
  function formatReal(value, digits) {
    if (!isFinite(value)) return String(value);
    var s = value.toFixed(digits);
    if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, "");
    return s === "-0" ? "0" : s;
  }

  function activeEmitter() {
    for (var i = 0; i < state.emitters.length; i++) {
      if (state.emitters[i].id === state.activeEmitterId) return state.emitters[i];
    }
    return state.emitters[0] || null;
  }

  function renderEmitters() {
    renderer.renderEmitters(state.emitters, state.activeEmitterId, state.angle);
  }

  function selectEmitter(id) {
    state.activeEmitterId = id;
    renderEmitterList();
  }

  function renderEmitterList() {
    var list = $("emitter-list");
    var active = activeEmitter();
    list.innerHTML = "";
    $("emitter-count").textContent = state.emitters.length + " 个";
    state.emitters.forEach(function (em) {
      var item = document.createElement("div");
      item.className = "mi-emitter-item" + (active && em.id === active.id ? " is-active" : "");

      var pick = document.createElement("button");
      pick.type = "button";
      pick.className = "mi-emitter-item__pick";
      pick.addEventListener("click", function () { selectEmitter(em.id); });
      var dot = document.createElement("span");
      dot.className = "mi-emitter-dot";
      var name = document.createElement("span");
      name.className = "mi-emitter-item__name";
      name.textContent = "发射器 " + em.id;
      var pos = document.createElement("span");
      pos.className = "mi-emitter-item__pos";
      pos.textContent = "(" + em.x.toFixed(1) + ", " + em.y.toFixed(1) + ")";
      pick.appendChild(dot);
      pick.appendChild(name);
      pick.appendChild(pos);

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "mi-icon-btn";
      remove.textContent = "×";
      remove.title = state.emitters.length > 1 ? "删除发射器" : "至少保留一个发射器";
      remove.disabled = state.emitters.length <= 1;
      remove.setAttribute("aria-label", "删除发射器 " + em.id);
      remove.addEventListener("click", function () { removeEmitter(em.id); });

      item.appendChild(pick);
      item.appendChild(remove);
      list.appendChild(item);
    });
    if (active) {
      $("emitter-x").value = String(active.x);
      $("emitter-y").value = String(active.y);
    }
    renderEmitters();
  }

  function readEmitterCoords() {
    var x = parseFloat($("emitter-x").value);
    var y = parseFloat($("emitter-y").value);
    if (!isFinite(x) || !isFinite(y)) {
      Miuix.toast("请输入有效的 X、Y 坐标", "error");
      return null;
    }
    return { x: x, y: y };
  }

  function applyEmitterCoords() {
    var coords = readEmitterCoords();
    var em = activeEmitter();
    if (!coords || !em) return;
    em.x = coords.x;
    em.y = coords.y;
    renderEmitterList();
    Miuix.toast("发射器 " + em.id + " 已移动到 (" + coords.x.toFixed(2) + ", " + coords.y.toFixed(2) + ")");
  }

  function addEmitterFromCoords() {
    if (state.emitters.length >= MAX_EMITTERS) {
      Miuix.toast("最多支持 " + MAX_EMITTERS + " 个发射器", "error");
      return;
    }
    var coords = readEmitterCoords();
    if (!coords) return;
    var em = { id: nextEmitterId++, x: coords.x, y: coords.y };
    state.emitters.push(em);
    state.activeEmitterId = em.id;
    renderEmitterList();
    Miuix.toast("已新增发射器 " + em.id);
  }

  function removeEmitter(id) {
    if (state.emitters.length <= 1) {
      Miuix.toast("至少保留一个发射器", "error");
      return;
    }
    state.emitters = state.emitters.filter(function (em) { return em.id !== id; });
    if (state.activeEmitterId === id) state.activeEmitterId = state.emitters[0].id;
    renderEmitterList();
  }

  function spawnParticles(cfgs) {
    for (var i = 0; i < cfgs.length; i++) {
      particles.push(new Particle(cfgs[i]));
    }
    updateCount();
  }

  function emit() {
    var cfgs = [];
    state.emitters.forEach(function (em) {
      var emitter = new Emitter({
        x: em.x,
        y: em.y,
        speed: state.speed,
        angle: state.angle,
        q: state.charge,
        m: state.mass,
        color: state.color,
        count: state.emitterMode === "single" ? 1 : state.emitCount,
        mode: state.emitterMode,
        fanSpread: state.fanSpread,
        beamWidth: state.beamWidth,
        speedJitter: state.speedJitter / 100
      });
      cfgs = cfgs.concat(emitter.generate());
    });
    spawnParticles(cfgs);
  }

  function launchDraggedParticle(x0, y0, x1, y1) {
    var dx = x1 - x0;
    var dy = y1 - y0;
    var distance = Math.hypot(dx, dy);
    if (!(distance > 1e-9)) return;
    var speed = distance * state.dragGain;
    spawnParticles([{
      x: x0, y: y0,
      vx: dx / distance * speed,
      vy: dy / distance * speed,
      q: state.charge,
      m: state.mass,
      color: state.color
    }]);
  }

  function clearParticles() {
    particles = [];
    simBounds = null;
    state.selectedParticleId = null;
    renderer.selectedParticleId = null;
    renderer.renderParticles(particles);
    updateCount();
    updateParticleInfo();
  }

  function selectParticle(id) {
    state.selectedParticleId = id;
    renderer.selectedParticleId = id;
    updateParticleInfo();
  }

  $("btn-emit").addEventListener("click", emit);
  // The clear action lives in the transport deck; the old emitter button is
  // gone, so bind only when it is present.
  if ($("btn-clear-particles")) {
    $("btn-clear-particles").addEventListener("click", clearParticles);
  }
  $("btn-emitter-apply").addEventListener("click", applyEmitterCoords);
  $("btn-emitter-add").addEventListener("click", addEmitterFromCoords);
  ["emitter-x", "emitter-y"].forEach(function (id) {
    $(id).addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        applyEmitterCoords();
      }
    });
  });
  $("btn-clear").addEventListener("click", function () {
    clearParticles();
    Miuix.toast("已清屏");
  });
  $("btn-remove-particle").addEventListener("click", function () {
    if (!state.selectedParticleId) return;
    particles = particles.filter(function (p) { return p.id !== state.selectedParticleId; });
    selectParticle(null);
    renderer.renderParticles(particles);
    updateCount();
  });

  // ------------------------------------------------------------------
  // Playback controls
  // ------------------------------------------------------------------
  function resetSimulationTimer() {
    resetSimTime();
    renderer.setFieldTime(0);
    if (model.hasDynamicFields) {
      renderer.renderPlot();
      lastFieldRender = nowMs();
    } else {
      lastFieldRender = 0;
    }
    updateTimeDisplay();
  }

  function updateAutoResetStatus() {
    $("auto-reset-status").textContent = state.autoResetEnabled
      ? "自动归零：每 " + state.autoResetSeconds + " 秒"
      : "自动归零：关闭";
  }

  function syncAutoResetInterval() {
    var input = $("auto-reset-time");
    var raw = input.value.trim();
    var value = Number(raw);
    if (!raw || !isFinite(value) || value <= 0) {
      input.classList.add("is-invalid");
      Miuix.toast("自动归零时间需为正数", "error");
      return false;
    }
    value = Math.min(3600, Math.max(0.5, value));
    state.autoResetSeconds = value;
    input.value = String(value);
    input.classList.remove("is-invalid");
    updateAutoResetStatus();
    return true;
  }

  $("btn-reset-time").addEventListener("click", function () {
    resetSimulationTimer();
    Miuix.toast("计时器已归零");
  });

  $("opt-auto-reset").addEventListener("change", function () {
    if (this.checked && !syncAutoResetInterval()) {
      this.checked = false;
      state.autoResetEnabled = false;
    } else {
      state.autoResetEnabled = this.checked;
    }
    updateAutoResetStatus();
  });

  $("auto-reset-time").addEventListener("input", function () {
    this.classList.remove("is-invalid");
  });
  $("auto-reset-time").addEventListener("change", function () {
    if (!syncAutoResetInterval() && state.autoResetEnabled) {
      $("opt-auto-reset").checked = false;
      state.autoResetEnabled = false;
      updateAutoResetStatus();
    }
  });
  $("auto-reset-time").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      this.blur();
    }
  });
  updateAutoResetStatus();

  function setRunning(running) {
    running = !!running;
    if (running && !state.running) lastEmit = 0;
    state.running = running;
    $("btn-play").textContent = running ? "暂停" : "继续";
    $("btn-play").classList.toggle("is-paused", !running);
    var status = $("stage-status");
    status.textContent = running ? "运行中" : "已暂停";
    status.classList.toggle("is-paused", !running);
  }
  $("btn-play").addEventListener("click", function () { setRunning(!state.running); });

  $("btn-step").addEventListener("click", function () {
    setRunning(false);
    step(1 / 60);
    renderer.setFieldTime(simTimeValue());
    if (model.hasDynamicFields) renderer.renderPlot();
    renderer.renderParticles(particles);
    updateParticleInfo();
    updateTimeDisplay();
  });

  $("btn-reset").addEventListener("click", function () {
    clearParticles();
    clearMathSliders();
    resetSimTime();
    lastFieldRender = 0;
    viewport.reset();
    syncZoom();
    nextEmitterId = 2;
    state.emitters = [{ id: 1, x: DEFAULTS.emitterX, y: DEFAULTS.emitterY }];
    state.activeEmitterId = 1;
    loadPreset();
    setTool("particle");
    updateAngleDial();
    renderEmitterList();
    setRunning(true);
    updateTimeDisplay();
    lastEmit = 0;
    emit();
    Miuix.toast("已重置为示例场景");
  });

  // ------------------------------------------------------------------
  // Save / load / export / import
  // ------------------------------------------------------------------
  var SAVE_KEY = "mpl-simulation-v1";
  var SAVE_META_KEY = "mpl-simulation-v1-meta";
  var MAX_IMPORT_BYTES = 64 * 1024 * 1024;
  var SNAPSHOT_EXTRA_KEYS = [
    "locked", "len", "angle", "n", "index", "param", "variant", "radius",
    "angleDeg", "k", "op", "pts"
  ];

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function formatSaveTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "时间未知";
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " +
      pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }

  function formatSaveBytes(n) {
    if (!(n > 0)) return "";
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
    return (n / 1024 / 1024).toFixed(1) + " MB";
  }

  function setSaveInfo(meta, bytes, exists) {
    var el = $("save-info");
    if (!el) return;
    if (!exists) {
      el.textContent = "浏览器存档：无";
      return;
    }
    if (!meta || !meta.savedAt) {
      el.textContent = "浏览器存档：已有（时间未知）";
      return;
    }
    var parts = ["保存于 " + formatSaveTime(meta.savedAt)];
    if (typeof meta.particles === "number") parts.push(meta.particles + " 个粒子");
    if (typeof bytes === "number" && bytes > 0) parts.push(formatSaveBytes(bytes));
    el.textContent = "浏览器存档：" + parts.join(" · ");
  }

  function refreshSaveInfo() {
    var exists = false;
    var meta = null;
    var bytes = 0;
    try {
      exists = global.localStorage.getItem(SAVE_KEY) !== null;
      var raw = global.localStorage.getItem(SAVE_META_KEY);
      if (raw) {
        try { meta = JSON.parse(raw); } catch (e) { meta = null; }
      }
      if (meta && typeof meta.bytes === "number") bytes = meta.bytes;
    } catch (e) {
      exists = false;
    }
    setSaveInfo(meta, bytes, exists);
  }

  function buildSnapshot() {
    return global.LabSnapshot.build({
      state: state,
      viewport: viewport,
      simTime: simTime,
      simTimeComp: simTimeComp,
      particles: particles,
      selectedObjectId: selectedObject ? selectedObject.id : null,
      geometry: geometry,
      mathSliders: mathSliders,
      construction: construction,
      model: model,
      sliderRanges: sliderRanges,
      fieldPanelsOpen: fieldPanelsOpen,
      nextEmitterId: nextEmitterId
    });
  }

  function copySnapshotExtra(value) {
    if (!Array.isArray(value)) return value;
    return value.map(function (item) {
      if (!item || typeof item !== "object") return item;
      var out = {};
      Object.keys(item).forEach(function (k) { out[k] = item[k]; });
      return out;
    });
  }

  // Region keys follow topology edits rather than a fresh rebuild, so match
  // each saved region back by its sign code and label point instead of key.
  function restoreRegions(savedRegions) {
    savedRegions.forEach(function (rec) {
      var target = null;
      var at = model.regionAt(rec.lx, rec.ly);
      if (at && at.code === rec.code) target = at;
      if (!target) {
        var best = Infinity;
        model.regions.forEach(function (r) {
          if (r.code !== rec.code) return;
          var dx = r.lx - rec.lx;
          var dy = r.ly - rec.ly;
          var score = Math.sqrt(dx * dx + dy * dy) +
            0.02 * Math.abs(Math.sqrt(Math.max(0, r.area || 0)) - Math.sqrt(Math.max(0, rec.area || 0)));
          if (score < best) { best = score; target = r; }
        });
      }
      if (!target) {
        var bestD = Infinity;
        model.regions.forEach(function (r) {
          var ddx = r.lx - rec.lx;
          var ddy = r.ly - rec.ly;
          var d2 = ddx * ddx + ddy * ddy;
          if (d2 < bestD) { bestD = d2; target = r; }
        });
      }
      if (!target) return;
      model.setB(target.key, rec.B);
      var fields = rec.fields || {};
      ["b", "ex", "ey"].forEach(function (comp) {
        var text = fields[comp + "Text"] || "";
        if (!text.trim()) return;
        var res = model.setFieldExpression(target.key, comp, text);
        if (!res.ok) throw new Error("区域场函数无效：" + res.error);
      });
      if (rec.range) {
        sliderRanges[target.key] = { min: rec.range.min, max: rec.range.max, step: rec.range.step };
      }
      if (rec.panelOpen) fieldPanelsOpen[target.key] = true;
    });
  }

  function applySnapshotData(snap) {
    var st = snap.settings;
    closeToolMenu();
    resetToolState();
    updatePreview(null);
    renderer.setPreview(null);
    renderer.setAim(null);
    drag = null;
    suppressClickUntil = 0;
    selectedObject = null;
    renderer.setSelectedObject(null);

    clearMathSliders();
    Object.keys(geometry.variables).forEach(function (k) { delete geometry.variables[k]; });
    clearCurves();
    construction.clear();
    model.reset();
    sliderRanges = {};
    fieldPanelsOpen = {};
    lastPlaneSig = null;
    lastEmit = 0;
    lastFieldRender = 0;
    lastTick = nowMs();

    var effectiveVars = {};
    var srcVars = snap.geometry.variables || {};
    Object.keys(srcVars).forEach(function (k) { effectiveVars[k] = srcVars[k]; });
    mathSliders = snap.mathSliders.map(function (entry) {
      return { name: entry.name, min: entry.min, max: entry.max, step: entry.step, value: entry.value };
    });
    mathSliders.forEach(function (entry) { effectiveVars[entry.name] = entry.value; });
    Object.keys(effectiveVars).forEach(function (k) { geometry.variables[k] = effectiveVars[k]; });
    renderMathSliders();

    var curveMap = {};
    snap.geometry.curves.forEach(function (c) {
      var res = geometry.add(c.raw, c.color);
      if (res.error) throw new Error("曲线无法恢复：" + res.error);
      res.curve.visible = c.visible;
      res.curve.ggbLabel = null;
      curveMap[c.id] = res.curve;
    });

    var objMap = {};
    var objs = snap.construction.objects;
    var maxObjNum = 0;
    objs.forEach(function (rec) {
      var o = {
        id: rec.id, type: rec.type, label: rec.label, color: rec.color, visible: rec.visible,
        defined: false, parents: [], x: rec.x, y: rec.y,
        shape: null, text: "", curve: null
      };
      SNAPSHOT_EXTRA_KEYS.forEach(function (key) {
        if (rec[key] !== undefined) o[key] = copySnapshotExtra(rec[key]);
      });
      construction.objects.push(o);
      objMap[rec.id] = o;
      var m = /^o(\d+)$/.exec(rec.id);
      if (m) maxObjNum = Math.max(maxObjNum, parseInt(m[1], 10));
    });
    objs.forEach(function (rec, i) {
      var o = construction.objects[i];
      o.parents = rec.parents.map(function (pid) {
        if (objMap[pid]) return objMap[pid];
        if (curveMap[pid]) return curveMap[pid];
        throw new Error("几何对象引用了不存在的父对象");
      });
    });
    construction.nextId = Math.max(snap.construction.nextId, maxObjNum + 1);
    construction.counters = {};
    Object.keys(snap.construction.counters).forEach(function (k) {
      construction.counters[k] = snap.construction.counters[k];
    });

    state.autoResetEnabled = st.autoResetEnabled;
    state.autoResetSeconds = st.autoResetSeconds;
    state.gravity = st.gravity;
    state.continuousEmit = typeof st.continuousEmit === "boolean"
      ? st.continuousEmit : st.emitInterval > 0;
    state.color = st.color;
    [
      ["timeScale", "timeScale"],
      ["trailLength", "trailLength"],
      ["charge", "charge"],
      ["mass", "mass"],
      ["speed", "speed"],
      ["angle", "angle"],
      ["emitCount", "emitCount"],
      ["fanSpread", "fanSpread"],
      ["beamWidth", "beamWidth"],
      ["speedJitter", "speedJitter"],
      ["emitInterval", "emitInterval"],
      ["dragGain", "dragGain"]
    ].forEach(function (pair) {
      state[pair[1]] = sliders[pair[0]].setValue(st[pair[1]], false);
    });
    emitterModeControl.setValue(st.emitterMode, true);
    state.emitterMode = st.emitterMode;
    updateEmitterVisibility();
    gravityToggle.checked = st.gravity;
    continuousToggle.checked = state.continuousEmit;
    $("particle-color").value = st.color;
    $("particle-color-val").textContent = st.color;
    $("opt-auto-reset").checked = st.autoResetEnabled;
    $("auto-reset-time").value = String(st.autoResetSeconds);
    $("auto-reset-time").classList.remove("is-invalid");
    updateAutoResetStatus();

    state.emitters = st.emitters.map(function (em) { return { id: em.id, x: em.x, y: em.y }; });
    state.activeEmitterId = st.activeEmitterId;
    var maxEmitterId = 0;
    state.emitters.forEach(function (em) { maxEmitterId = Math.max(maxEmitterId, em.id); });
    nextEmitterId = Math.max(st.nextEmitterId || 1, maxEmitterId + 1);

    [
      ["opt-field-lines", "fieldLines"],
      ["opt-electric", "electric"],
      ["opt-trails", "trails"],
      ["opt-velocity", "velocity"],
      ["opt-grid", "grid"],
      ["opt-axes", "axes"],
      ["opt-region-fill", "regionFill"]
    ].forEach(function (pair) {
      state.options[pair[1]] = !!st.options[pair[1]];
      $(pair[0]).checked = state.options[pair[1]];
    });
    renderer.setOptions(state.options);

    viewport.scale = Math.max(viewport.minScale, Math.min(viewport.maxScale, snap.viewport.scale));
    viewport.cx = viewport.w / 2 - snap.viewport.centerX * viewport.scale;
    viewport.cy = viewport.h / 2 + snap.viewport.centerY * viewport.scale;
    syncZoom();

    simTime = snap.time.value;
    simTimeComp = snap.time.comp;

    rebuild();
    restoreRegions(snap.regions);
    simBounds = null;
    renderer.setFieldTime(simTimeValue());
    renderer.renderPlot();
    renderRegionList();

    particles = [];
    var now = simTimeValue();
    snap.particles.forEach(function (rec) {
      var p = new Particle({
        x: rec.x, y: rec.y, vx: rec.vx, vy: rec.vy,
        q: rec.q, m: rec.m, color: rec.color
      });
      p.alive = rec.alive;
      p.age = rec.age;
      p.trail.clear();
      p.trail.setMax(state.trailLength);
      if (rec.trail.length) {
        rec.trail.forEach(function (pt) { p.trail.push(pt[0], pt[1]); });
      } else {
        p.trail.push(p.x, p.y);
      }
      p.currentRegion = model.regionAt(p.x, p.y);
      p.currentB = model.sampleB(p.x, p.y, now);
      var e = model.sampleE(p.x, p.y, now);
      p.currentEx = e.x;
      p.currentEy = e.y;
      particles.push(p);
    });
    var selIndex = snap.selectedParticleIndex;
    state.selectedParticleId = (selIndex !== null && selIndex !== undefined && particles[selIndex])
      ? particles[selIndex].id : null;
    renderer.selectedParticleId = state.selectedParticleId;
    renderer.renderParticles(particles);
    updateCount();
    updateParticleInfo();

    var selected = null;
    if (snap.selectedObjectId) {
      for (var oi = 0; oi < construction.objects.length; oi++) {
        if (construction.objects[oi].id === snap.selectedObjectId) {
          selected = construction.objects[oi];
          break;
        }
      }
    }
    selectObject(selected);

    renderEmitterList();
    updateAngleDial();
    updateTimeDisplay();
    setRunning(st.running);
    updatePreview(null);
  }

  function loadSnapshot(snap) {
    var check = global.LabSnapshot.validate(snap);
    if (!check.ok) return { ok: false, error: check.error };
    var backup = null;
    try { backup = buildSnapshot(); } catch (e) { backup = null; }
    try {
      applySnapshotData(snap);
    } catch (err) {
      if (backup) {
        try { applySnapshotData(backup); } catch (ignore) {}
      }
      return { ok: false, error: err && err.message ? err.message : "存档内容无法应用" };
    }
    return { ok: true };
  }

  function saveToBrowser() {
    try {
      var snap = buildSnapshot();
      var json = JSON.stringify(snap);
      global.localStorage.setItem(SAVE_KEY, json);
      var meta = { savedAt: snap.savedAt, particles: snap.particles.length, bytes: json.length };
      try { global.localStorage.setItem(SAVE_META_KEY, JSON.stringify(meta)); } catch (e) {}
      setSaveInfo(meta, json.length, true);
      Miuix.toast("已保存当前模拟到浏览器");
      return true;
    } catch (err) {
      var quota = err && (err.name === "QuotaExceededError" ||
        err.name === "NS_ERROR_DOM_QUOTA_REACHED" || err.code === 22 || err.code === 1014);
      Miuix.toast(quota
        ? "浏览器存储空间不足，请改用“导出文件”保存"
        : "保存失败：" + (err && err.message ? err.message : "浏览器存储不可用"), "error");
      return false;
    }
  }

  function loadFromBrowser() {
    var raw = null;
    try {
      raw = global.localStorage.getItem(SAVE_KEY);
    } catch (e) {
      Miuix.toast("无法访问浏览器存储", "error");
      return false;
    }
    if (!raw) {
      Miuix.toast("浏览器中还没有存档，请先点击“保存”", "error");
      return false;
    }
    var parsed = global.LabSnapshot.parse(raw);
    if (!parsed.ok) {
      Miuix.toast("读取失败：" + parsed.error, "error");
      return false;
    }
    var res = loadSnapshot(parsed.snapshot);
    if (!res.ok) {
      Miuix.toast("读取失败：" + res.error, "error");
      return false;
    }
    try {
      global.localStorage.setItem(SAVE_META_KEY, JSON.stringify({
        savedAt: parsed.snapshot.savedAt || "",
        particles: parsed.snapshot.particles.length,
        bytes: raw.length
      }));
    } catch (e) {}
    refreshSaveInfo();
    Miuix.toast("已读取浏览器存档");
    return true;
  }

  function exportToFile() {
    try {
      var snap = buildSnapshot();
      var json = JSON.stringify(snap);
      var blob = new Blob([json], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var d = new Date();
      var name = "mpl-simulation-" + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) +
        "-" + pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds()) + ".json";
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      global.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      Miuix.toast("已导出模拟存档文件");
      return true;
    } catch (err) {
      Miuix.toast("导出失败：" + (err && err.message ? err.message : "浏览器不支持下载文件"), "error");
      return false;
    }
  }

  function importFromFile(file) {
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      Miuix.toast("导入失败：存档文件过大（上限 64 MB）", "error");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var parsed = global.LabSnapshot.parse(String(reader.result || ""));
      if (!parsed.ok) {
        Miuix.toast("导入失败：" + parsed.error, "error");
        return;
      }
      var res = loadSnapshot(parsed.snapshot);
      if (!res.ok) {
        Miuix.toast("导入失败：" + res.error, "error");
        return;
      }
      Miuix.toast("已导入模拟存档（" + parsed.snapshot.particles.length + " 个粒子）");
    };
    reader.onerror = function () { Miuix.toast("导入失败：无法读取存档文件", "error"); };
    reader.readAsText(file);
  }

  $("btn-save-local").addEventListener("click", saveToBrowser);
  $("btn-load-local").addEventListener("click", loadFromBrowser);
  $("btn-export-save").addEventListener("click", exportToFile);
  $("btn-import-save").addEventListener("click", function () { $("import-file").click(); });
  $("import-file").addEventListener("change", function () {
    var file = this.files && this.files[0];
    this.value = "";
    if (file) importFromFile(file);
  });
  refreshSaveInfo();

  // ------------------------------------------------------------------
  // Canvas interaction
  // ------------------------------------------------------------------
  function stagePoint(e) {
    var svg = $("stage");
    var pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    var ctm = svg.getScreenCTM();
    if (!ctm) return null;
    var p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  }

  function insideStage(p) {
    return !!p && p.x >= 0 && p.x <= viewport.w && p.y >= 0 && p.y <= viewport.h;
  }

  function pointInPolygon(pts, x, y) {
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i].x;
      var yi = pts[i].y;
      var xj = pts[j].x;
      var yj = pts[j].y;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  }

  function rigidPolygonAt(x, y) {
    var best = null;
    for (var i = 0; i < construction.objects.length; i++) {
      var o = construction.objects[i];
      if (o.type !== "rigidPolygon" || !o.visible || !o.defined) continue;
      var s = o.shape;
      if (s && s.kind === "polygon" && pointInPolygon(s.pts, x, y)) best = o;
    }
    return best;
  }

  // Nearest particle within 14 px of a stage point, for click selection.
  function particleAt(sx, sy) {
    var best = null;
    var bestD = 14 * 14;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var dx = viewport.cx + p.x * viewport.scale - sx;
      var dy = viewport.cy - p.y * viewport.scale - sy;
      var d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  wrap.addEventListener("contextmenu", function (e) {
    var sp = stagePoint(e);
    if (!insideStage(sp)) return;
    e.preventDefault();
    var w = viewport.toWorld(sp.x, sp.y);
    var em = activeEmitter();
    if (!em) return;
    em.x = w.x;
    em.y = w.y;
    renderEmitterList();
    Miuix.toast("发射器 " + em.id + " 已移动到 (" + w.x.toFixed(2) + ", " + w.y.toFixed(2) + ")");
  });

  wrap.addEventListener("click", function (e) {
    if (suppressClickUntil) {
      var skipClick = nowMs() <= suppressClickUntil;
      suppressClickUntil = 0;
      if (skipClick) return;
    }
    var sp = stagePoint(e);
    if (!insideStage(sp)) return;
    var w = viewport.toWorld(sp.x, sp.y);

    if (tool.name === "move") {
      selectObject(construction.hitObject(w.x, w.y, viewport.scale) ||
        construction.hitPoint(w.x, w.y, viewport.scale) ||
        rigidPolygonAt(w.x, w.y));
      return;
    }
    if (tool.name !== "particle") {
      toolClick(w);
      return;
    }

    var hit = particleAt(sp.x, sp.y);
    if (hit) {
      selectParticle(hit.id);
      return;
    }

    var rad = state.angle * Math.PI / 180;
    particles.push(new Particle({
      x: w.x,
      y: w.y,
      vx: Math.cos(rad) * state.speed,
      vy: Math.sin(rad) * state.speed,
      q: state.charge,
      m: state.mass,
      color: state.color
    }));
    updateCount();
  });

  // Alt-drag or middle-button drag pans the plane; with the move tool, a
  // drag on a free point moves it and a drag on empty space pans. Every drag
  // remembers its pointer so extra fingers, lost captures and button releases
  // that happen outside the stage can never leave a drag stuck.
  function beginDrag(e, info) {
    info.pointerId = e.pointerId;
    info.mask = info.mask || 1;
    suppressClickUntil = 0;
    drag = info;
    try {
      if (wrap.setPointerCapture) wrap.setPointerCapture(e.pointerId);
    } catch (err) {}
  }

  wrap.addEventListener("pointerdown", function (e) {
    if (e.isPrimary === false) return;
    if (drag) {
      if (drag.pointerId !== e.pointerId) return;
      if (e.button !== 0 && e.button !== 1) return;
      endDrag(null);
    }
    var ctm = $("stage").getScreenCTM();
    var k = ctm ? ctm.a : 1;
    var panButton = e.button === 1;
    if (panButton || (e.button === 0 && e.altKey)) {
      e.preventDefault();
      beginDrag(e, { kind: "pan", x: e.clientX, y: e.clientY, k: k, moved: false, mask: panButton ? 4 : 1 });
    } else if (e.button === 0 && tool.name === "move") {
      var sp = stagePoint(e);
      if (!insideStage(sp)) return;
      var w = viewport.toWorld(sp.x, sp.y);
      var pt = construction.hitPoint(w.x, w.y, viewport.scale);
      var rigid = null;
      var info;
      if (pt && pt.type === "point" && pt.locked) {
        info = { kind: "none", moved: false };
      } else if (pt && (pt.type === "point" || pt.type === "pointOn" || pt.type === "complex")) {
        info = { kind: "point", obj: pt, x: e.clientX, y: e.clientY, moved: false };
      } else if (pt && pt.type === "fixedPoint") {
        info = { kind: "fixed", obj: pt, x: e.clientX, y: e.clientY, moved: false };
      } else if (pt) {
        info = { kind: "none", moved: false };
      } else if ((rigid = rigidPolygonAt(w.x, w.y))) {
        info = {
          kind: "rigid", obj: rigid, x: e.clientX, y: e.clientY,
          startX: w.x, startY: w.y, moved: false,
          pts: rigid.pts.map(function (q) { return { x: q.x, y: q.y }; })
        };
      } else {
        info = { kind: "pan", x: e.clientX, y: e.clientY, k: k, moved: false };
      }
      e.preventDefault();
      beginDrag(e, info);
    } else if (e.button === 0 && tool.name === "particle") {
      var ap = stagePoint(e);
      if (!insideStage(ap)) return;
      var aw = viewport.toWorld(ap.x, ap.y);
      e.preventDefault();
      beginDrag(e, {
        kind: "aim", x: e.clientX, y: e.clientY,
        startX: aw.x, startY: aw.y, curX: aw.x, curY: aw.y, moved: false
      });
    }
  });

  // Apply one pointer position to the active drag. Called for every move and
  // once more for the release position, so a fast drag launches or pans to
  // the exact point where the button came up.
  function updateDrag(e) {
    if (drag.kind === "point") {
      var p = stagePoint(e);
      if (!p) return;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 2) drag.moved = true;
      var pw = viewport.toWorld(p.x, p.y);
      drag.obj.x = pw.x;
      drag.obj.y = pw.y;
      refreshConstruction();
    } else if (drag.kind === "fixed") {
      var fp = stagePoint(e);
      if (!fp) return;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 2) drag.moved = true;
      var fw = viewport.toWorld(fp.x, fp.y);
      var base = drag.obj.parents[0];
      if (base && base.defined) {
        drag.obj.angle = Math.atan2(fw.y - base.y, fw.x - base.x);
        refreshConstruction();
      }
    } else if (drag.kind === "rigid") {
      var rp = stagePoint(e);
      if (!rp) return;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 2) drag.moved = true;
      var rw = viewport.toWorld(rp.x, rp.y);
      var rdx = rw.x - drag.startX;
      var rdy = rw.y - drag.startY;
      drag.obj.pts = drag.pts.map(function (q) {
        return { x: q.x + rdx, y: q.y + rdy };
      });
      refreshConstruction();
    } else if (drag.kind === "aim") {
      var aim = stagePoint(e);
      if (!aim) return;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 2) drag.moved = true;
      var aimWorld = viewport.toWorld(aim.x, aim.y);
      drag.curX = aimWorld.x;
      drag.curY = aimWorld.y;
      if (drag.moved) {
        renderer.setAim(drag.startX, drag.startY, drag.curX, drag.curY, state.dragGain);
        var dragDistance = Math.hypot(drag.curX - drag.startX, drag.curY - drag.startY);
        $("stage-hint").textContent = "松开左键发射 · 速率 " +
          (dragDistance * state.dragGain).toFixed(2);
      }
    } else if (drag.kind === "pan") {
      var dx = (e.clientX - drag.x) / drag.k;
      var dy = (e.clientY - drag.y) / drag.k;
      if (Math.abs(dx) + Math.abs(dy) > 1) drag.moved = true;
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (dx || dy) {
        viewport.cx += dx;
        viewport.cy += dy;
        scheduleRebuild();
      }
    }
  }

  wrap.addEventListener("pointermove", function (e) {
    if (drag) {
      if (drag.pointerId !== undefined && e.pointerId !== drag.pointerId) return;
      if (e.pointerType !== "touch" && typeof e.buttons === "number" &&
          (e.buttons & drag.mask) === 0) {
        endDrag(null);
        return;
      }
      if (e.cancelable) e.preventDefault();
      updateDrag(e);
      return;
    }
    var sp = stagePoint(e);
    if (!insideStage(sp)) {
      $("stat-cursor").textContent = "—";
      updatePreview(null);
      return;
    }
    var w = viewport.toWorld(sp.x, sp.y);
    $("stat-cursor").textContent = "(" + w.x.toFixed(2) + ", " + w.y.toFixed(2) + ")";
    updatePreview(w);
  });

  // ends the drag without launching; keeps the last position for pan/point drags
  function endDrag(e) {
    if (!drag) return;
    if (e && drag.pointerId !== undefined && e.pointerId !== undefined &&
        e.pointerId !== drag.pointerId) return;
    var finished = drag;
    var isUp = !!e && e.type === "pointerup";
    if (isUp) updateDrag(e);
    if (finished.moved) {
      suppressClickUntil = nowMs() + 80;
      if (finished.kind === "point" || finished.kind === "fixed" || finished.kind === "rigid") {
        renderObjectList();
      }
    }
    if (finished.kind === "aim") {
      renderer.setAim(null);
      if (finished.moved && isUp) {
        launchDraggedParticle(finished.startX, finished.startY, finished.curX, finished.curY);
      }
      if (tool.name === "particle") $("stage-hint").textContent = toolDef(tool.name).hint;
    }
    drag = null;
  }
  wrap.addEventListener("pointerup", endDrag);
  wrap.addEventListener("pointercancel", endDrag);
  wrap.addEventListener("lostpointercapture", endDrag);
  global.addEventListener("blur", function () {
    if (drag) endDrag(null);
  });
  wrap.addEventListener("pointerleave", function () {
    if (drag) return;
    $("stat-cursor").textContent = "—";
    updatePreview(null);
  });

  wrap.addEventListener("wheel", function (e) {
    e.preventDefault();
    var sp = stagePoint(e);
    if (!sp) return;
    viewport.zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, sp.x, sp.y);
    syncZoom();
    scheduleRebuild();
  }, { passive: false });

  // ------------------------------------------------------------------
  // Info panel
  // ------------------------------------------------------------------
  function updateParticleInfo() {
    var gravityInfo = $("info-gravity");
    if (gravityInfo) {
      gravityInfo.textContent = state.gravity
        ? "计入（g = " + Particle.GRAVITY + " m/s²，向下）"
        : "不计";
    }
    var p = null;
    for (var i = 0; i < particles.length; i++) {
      if (particles[i].id === state.selectedParticleId) p = particles[i];
    }
    if (!p) {
      $("info-status").textContent = "未选中";
      $("info-pos").textContent = "—";
      $("info-vel").textContent = "—";
      $("info-speed").textContent = "—";
      $("info-region").textContent = "—";
      $("info-b").textContent = "—";
      $("info-e").textContent = "—";
      $("info-radius").textContent = "—";
      return;
    }
    $("info-status").textContent = p.alive ? "运动中" : "已离开";
    $("info-pos").textContent = "(" + formatReal(p.x, 4) + ", " + formatReal(p.y, 4) + ")";
    $("info-vel").textContent = "(" + formatReal(p.vx, 4) + ", " + formatReal(p.vy, 4) + ")";
    $("info-speed").textContent = formatReal(p.speed(), 4) + " 单位/s";
    $("info-region").textContent = p.currentRegion ? p.currentRegion.name : "—";
    $("info-b").textContent = p.currentB === 0
      ? "0"
      : formatReal(p.currentB, 4) + (p.currentB > 0 ? "（向外）" : "（向内）");
    $("info-e").textContent = "(" + formatReal(p.currentEx, 4) + ", " +
      formatReal(p.currentEy, 4) + ") N/C";
    var r = p.gyroRadius();
    $("info-radius").textContent = isFinite(r) ? formatReal(r, 4) + " 单位" : "∞（直线运动）";
  }

  // ------------------------------------------------------------------
  // Animation loop
  // ------------------------------------------------------------------
  function step(dt) {
    var scaled = dt * state.timeScale;
    // The retirement box only grows while a run is alive: panning or zooming
    // must never decide that a particle has left the simulated world.
    var view = viewport.bounds(RETIRE_MARGIN);
    if (!simBounds) {
      simBounds = { x0: view.x0, y0: view.y0, x1: view.x1, y1: view.y1 };
    } else {
      if (view.x0 < simBounds.x0) simBounds.x0 = view.x0;
      if (view.y0 < simBounds.y0) simBounds.y0 = view.y0;
      if (view.x1 > simBounds.x1) simBounds.x1 = view.x1;
      if (view.y1 > simBounds.y1) simBounds.y1 = view.y1;
    }
    var bounds = simBounds;
    var n = particles.length;
    var keep = 0;
    var options = { time: simTimeValue(), gravity: state.gravity };
    for (var i = 0; i < n; i++) {
      var p = particles[i];
      p.integrate(scaled, model, bounds, state.trailLength, options);
      if (p.alive) particles[keep++] = p;
    }
    if (keep !== n) {
      particles.length = keep;
      updateCount();
    }
    addSimTime(scaled);
    if (state.autoResetEnabled && simTimeValue() >= state.autoResetSeconds) {
      resetSimTime();
      lastFieldRender = 0;
    }
  }

  var MAX_STEP = 0.05;             // s, largest simulation slice per tick
  var MAX_CATCHUP = 2;             // s, wall time replayed after a stall
  var MAX_HIDDEN_CATCHUP = 5;      // s, wall time replayed per hidden-tab tick
  var FALLBACK_INTERVAL = 50;      // ms, backup timer when rAF stalls or hides
  var RAF_STALE_MS = 120;          // ms without rAF before the backup ticks
  var hiddenRenderPending = false;

  function tick(now, source) {
    if (!lastTick) {
      lastTick = now;
      fpsTime = now;
    }
    var elapsed = now - lastTick;
    if (elapsed < 0) elapsed = 0;
    var catchup = document.hidden ? MAX_HIDDEN_CATCHUP : MAX_CATCHUP;
    if (elapsed > catchup * 1000) elapsed = catchup * 1000;
    lastTick = now;
    if (source === "raf" && elapsed > 0 && elapsed < 250) renderer.adapt(elapsed);

    if (state.running && elapsed > 0) {
      var remaining = elapsed / 1000;
      var steps = 0;
      while (remaining > 0 && steps < 4096) {
        var dt = remaining > MAX_STEP ? MAX_STEP : remaining;
        step(dt);
        remaining -= dt;
        steps++;
      }
      if (state.continuousEmit && state.emitInterval > 0) {
        if (!lastEmit) lastEmit = now;
        if (now - lastEmit >= state.emitInterval) {
          emit();
          lastEmit = now;
        }
      } else {
        lastEmit = 0;
      }
    }

    var hidden = !!document.hidden;
    if (hidden) {
      hiddenRenderPending = true;
      return;
    }
    hiddenRenderPending = false;

    renderer.setFieldTime(simTimeValue());
    if (state.running && model.hasDynamicFields &&
        now - lastFieldRender >= FIELD_RENDER_INTERVAL) {
      renderer.renderPlot();
      lastFieldRender = now;
    }

    renderer.renderParticles(particles);
    updateParticleInfo();
    updateTimeDisplay();

    if (source === "raf") {
      fpsFrames++;
      if (now - fpsTime >= 500) {
        $("stat-fps").textContent = Math.round(fpsFrames * 1000 / (now - fpsTime));
        fpsFrames = 0;
        fpsTime = now;
      }
    }
  }

  function frame() {
    var now = nowMs();
    lastRafAt = now;
    global.requestAnimationFrame(frame);
    tick(now, "raf");
  }

  function fallbackTick() {
    var now = nowMs();
    if (now - lastRafAt < RAF_STALE_MS) return;
    tick(now, "fallback");
  }

  // ------------------------------------------------------------------
  // Keyboard shortcuts
  // ------------------------------------------------------------------
  function isSpaceKey(e) {
    return e.code === "Space" || e.key === " " || e.key === "Spacebar";
  }

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || !!target.isContentEditable;
  }

  function onGlobalSpaceDown(e) {
    if (!isSpaceKey(e)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) setRunning(!state.running);
  }

  function onGlobalSpaceUp(e) {
    if (!isSpaceKey(e)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    e.stopPropagation();
  }

  function bindSpaceToDocument(doc) {
    if (!doc) return;
    try {
      if (!doc.__mplSpaceBound) {
        doc.__mplSpaceBound = true;
        doc.addEventListener("keydown", onGlobalSpaceDown, true);
        doc.addEventListener("keyup", onGlobalSpaceUp, true);
      }
    } catch (err) { return; }
    var frames;
    try { frames = doc.querySelectorAll("iframe"); } catch (err2) { return; }
    for (var i = 0; i < frames.length; i++) {
      try {
        bindSpaceToDocument(frames[i].contentDocument);
      } catch (err3) { /* cross-origin frame */ }
    }
  }

  function bindSpaceToGgbFrames() {
    bindSpaceToDocument(document);
  }

  // The main document is bound through the helper so iframe frames added
  // later (GeoGebra injects its own) can bind without duplicating listeners.
  bindSpaceToDocument(document);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      lastRafAt = 0;
      if (drag) endDrag(null);
    } else {
      var now = nowMs();
      fpsFrames = 0;
      fpsTime = now;
      if (hiddenRenderPending) {
        renderer.setFieldTime(simTimeValue());
        if (model.hasDynamicFields) {
          renderer.renderPlot();
          lastFieldRender = now;
        }
        renderer.renderParticles(particles);
        updateParticleInfo();
        updateTimeDisplay();
      }
      hiddenRenderPending = false;
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.defaultPrevented) return;
    if (isEditableTarget(e.target)) return;
    if (document.querySelector(".mi-modal-overlay")) return;
    if (e.target && e.target.closest && e.target.closest("#ggb-panel")) return;
    if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
      e.preventDefault();
      sliders.angle.setValue(sliders.angle.value + (e.code === "ArrowLeft" ? -1 : 1), true);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      if (selectedObject) {
        e.preventDefault();
        deleteObject(selectedObject);
      }
    } else if (e.key === "Escape") {
      if (toolMenu) {
        closeToolMenu();
      } else if (tool.picks.length || tool.attachPoint) {
        resetToolState();
        $("stage-hint").textContent = toolDef(tool.name).hint;
        updatePreview(null);
        renderer.setPreview(null);
        renderer.renderObjects();
      } else if (tool.name !== "particle") {
        setTool("particle");
      }
    } else if (e.key === "Enter") {
      var def = toolDef(tool.name);
      if (def.steps && (def.steps[0] === "points" || def.steps[0] === "chain") &&
          tool.picks.length) {
        e.preventDefault();
        finishTool();
      }
    }
  });

  // ------------------------------------------------------------------
  // Init
  // ------------------------------------------------------------------
  renderer.setViewport(viewport);
  renderer.setConstruction(construction);
  renderer.layout();
  loadPreset();
  updateAngleDial();
  renderEmitterList();
  renderMathSliders();
  updateTimeDisplay();
  setRunning(true);
  emit();
  setTool("particle");

  function handleResize() {
    if (!renderer.layout()) return;
    rebuild();
    updateAngleDial();
  }

  if (global.ResizeObserver) {
    new ResizeObserver(handleResize).observe(wrap);
  } else {
    global.addEventListener("resize", handleResize);
  }

  global.setInterval(fallbackTick, FALLBACK_INTERVAL);
  global.requestAnimationFrame(frame);

  // Expose for debugging.
  global.Lab = {
    state: state,
    viewport: viewport,
    geometry: geometry,
    construction: construction,
    model: model,
    renderer: renderer,
    sliders: sliders,
    tool: tool,
    setTool: setTool,
    toolClick: toolClick,
    finishTool: finishTool,
    selectObject: selectObject,
    emit: emit,
    rebuild: rebuild,
    loadPreset: loadPreset,
    addCurve: addCurve,
    dropCurve: dropCurve,
    mathSliders: function () { return mathSliders; },
    findNearestRoot: findNearestRoot,
    findNearestExtremum: findNearestExtremum,
    particles: function () { return particles; },
    simTime: function () { return simTimeValue(); },
    buildSnapshot: buildSnapshot,
    loadSnapshot: loadSnapshot
  };
})(window);
