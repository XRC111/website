/*
 * renderer.js - draws the coordinate plane, curves, field regions and particles.
 *
 * The plot canvas (below the SVG) holds the region fills, curve strokes and
 * field glyphs; the SVG above it holds the grid and axes; the particle canvas
 * on top holds the trails and particles.
 */
(function (global) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var REGION_HUES = [
    [59, 130, 246], [34, 197, 94], [249, 115, 22], [236, 72, 153], [168, 85, 247],
    [234, 179, 8], [20, 184, 166], [239, 68, 68], [99, 102, 241], [132, 204, 22]
  ];
  var OUT_COLOR = "#3b82f6"; // B out of the page
  var IN_COLOR = "#a855f7";  // B into the page
  var E_COLOR = "#10b981";   // electric field vectors
  var TAU = Math.PI * 2;
  var DOT_R = 5;
  var RING_R = 9;
  var HEAD = 9.6;
  var SHAFT_HALF = 0.8;
  // Trail geometry budget per frame. The budget only truncates the oldest
  // part of a trail; it never coarsens the remaining geometry. Curvature is
  // flattened adaptively to TRAIL_TOL (screen pixels) instead.
  var MAX_SEGMENTS = 200000;
  var MAX_TRAIL_PX = 1600000; // total stroke length in pixels per frame
  var TRAIL_TOL = 0.3; // max screen deviation of a flattened trail chord
  var TRAIL_TOL_SQ = TRAIL_TOL * TRAIL_TOL;
  var TRAIL_2D_PX = 90000; // Canvas2D fallback stays lighter on the CPU
  var TRAIL_CHUNK = 1200; // segments per path; one huge path rasterises slowly
  var GL_QUAD = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);

  function el(name, attrs) {
    var node = document.createElementNS(NS, name);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    }
    return node;
  }

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name);
    return v ? v.trim() : fallback;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function growFloat32(arr, needed) {
    if (arr.length >= needed) return arr;
    var cap = arr.length || 1024;
    while (cap < needed) cap *= 2;
    var next = new Float32Array(cap);
    next.set(arr);
    return next;
  }

  function parseCssColor(value, fallback) {
    if (typeof value === "string") {
      var s = value.trim();
      if (s.charAt(0) === "#") {
        if (s.length === 7) {
          return [
            parseInt(s.slice(1, 3), 16) / 255,
            parseInt(s.slice(3, 5), 16) / 255,
            parseInt(s.slice(5, 7), 16) / 255
          ];
        }
        if (s.length === 4) {
          return [
            parseInt(s.charAt(1), 16) / 15,
            parseInt(s.charAt(2), 16) / 15,
            parseInt(s.charAt(3), 16) / 15
          ];
        }
      }
      var m = /^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)/i.exec(s);
      if (m) {
        return [
          Math.min(1, parseFloat(m[1]) / 255),
          Math.min(1, parseFloat(m[2]) / 255),
          Math.min(1, parseFloat(m[3]) / 255)
        ];
      }
    }
    return fallback;
  }

  function isMultiple(v, step) {
    return Math.abs(v / step - Math.round(v / step)) < 1e-6;
  }

  function tickDecimals(step) {
    if (step >= 1) return 0;
    return Math.min(6, Math.ceil(-Math.log(step) / Math.LN10 - 1e-9));
  }

  function fmtTick(v, step) {
    var s = v.toFixed(tickDecimals(step));
    return parseFloat(s) === 0 ? (0).toFixed(tickDecimals(step)) : s;
  }

  function compactNumber(v, digits) {
    if (!isFinite(v)) return String(v);
    var s = v.toFixed(digits);
    if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, "");
    if (s === "-0") s = "0";
    return s === "0" ? String(v) : s;
  }

  function regionAlpha(B) {
    var b = Math.abs(B);
    return b < 0.05 ? 0.07 : Math.min(0.14 + 0.02 * b, 0.34);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function Renderer(svg, canvas, particleCanvas, objectCanvas) {
    this.svg = svg;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.pcanvas = particleCanvas;
    this.pctx = null;
    this.gl = null;
    this.glState = null;
    this._glLost = false;
    this._glCaps = { glyph: 0, arrow: 0, trail: 0, sel: 0 };
    this._colorCache = Object.create(null);
    this._glyphData = new Float32Array(2048);
    this._arrowData = new Float32Array(2048);
    this._trailData = new Float32Array(4096);
    this._selData = new Float32Array(8);
    this._glTrailCount = 0;
    this._glSegLeft = 0;
    this._glPxLeft = 0;
    this._glTrailW = 0;
    this._glTrailH = 0;
    this._glTrailR = 1;
    this._glTrailG = 1;
    this._glTrailB = 1;
    this._initParticleSurface();
    this.ocanvas = objectCanvas || null;
    this.octx = objectCanvas ? objectCanvas.getContext("2d") : null;
    this.fillCanvas = document.createElement("canvas");
    this.fillCtx = this.fillCanvas.getContext("2d");
    this.layers = {
      axes: svg.querySelector("#layer-axes"),
      overlay: svg.querySelector("#layer-overlay")
    };
    this.viewport = null;
    this.model = null;
    this.curves = [];
    this.construction = null;
    this.selectedObject = null;
    this.preview = null;
    this.options = {
      fieldLines: true, electric: true, trails: true, velocity: true,
      grid: true, axes: true, regionFill: true
    };
    this.fieldTime = 0;
    this.selectedParticleId = null;
    this.accent = "#ff6900";
    this.ink = "#1d1d1f";
    this.surface = "#ffffff";
    this.detail = 1;
    this.frameAvg = 0;
    this.pxW = 1000;
    this.pxH = 700;
    this.emitterLayer = el("g", { class: "emitter-layer" });
    this.layers.overlay.appendChild(this.emitterLayer);
    this.emitterNodes = {};
    this.aimNode = this.buildAim();
  }

  Renderer.prototype.refreshTheme = function () {
    this.accent = cssVar("--mi-accent", "#ff6900");
    this.ink = cssVar("--mi-text", "#1d1d1f");
    this.surface = cssVar("--mi-surface", "#ffffff");
  };

  Renderer.regionHue = function (index) {
    var c = REGION_HUES[index % REGION_HUES.length];
    return "rgb(" + c[0] + ", " + c[1] + ", " + c[2] + ")";
  };

  Renderer.prototype.buildEmitterNode = function () {
    var node = el("g", { class: "emitter-marker" });
    var dir = el("g");
    dir.appendChild(el("circle", { r: 9, fill: "none", stroke: "var(--mi-accent)", "stroke-width": 1.5, "stroke-dasharray": "3 3" }));
    dir.appendChild(el("line", { x1: 0, y1: 0, x2: 28, y2: 0, stroke: "var(--mi-accent)", "stroke-width": 2, "stroke-linecap": "round", "marker-end": "url(#arrow-velocity)" }));
    dir.appendChild(el("circle", { r: 3, fill: "var(--mi-accent)" }));
    node.appendChild(dir);
    var label = el("text", { class: "emitter-marker__label", x: 12, y: -12 });
    node.appendChild(label);
    this.emitterLayer.appendChild(node);
    return { node: node, dir: dir, label: label };
  };

  Renderer.prototype.buildAim = function () {
    var g = el("g", { class: "emitter-aim", visibility: "hidden" });
    this.aimLine = el("line", { class: "emitter-aim__line", "marker-end": "url(#arrow-velocity)" });
    this.aimDot = el("circle", { class: "emitter-aim__dot", r: 4 });
    this.aimLabel = el("text", { class: "emitter-aim__label" });
    g.appendChild(this.aimLine);
    g.appendChild(this.aimDot);
    g.appendChild(this.aimLabel);
    this.layers.overlay.appendChild(g);
    return g;
  };

  // Emitters live in world coordinates; every redraw projects them through the
  // current viewport so they stay pinned to the plane while it pans or zooms.
  Renderer.prototype.renderEmitters = function (emitters, activeId, angleDeg) {
    if (!this.viewport) return;
    var seen = {};
    var self = this;
    emitters.forEach(function (em) {
      seen[em.id] = true;
      var entry = self.emitterNodes[em.id];
      if (!entry) {
        entry = self.buildEmitterNode();
        self.emitterNodes[em.id] = entry;
      }
      var p = self.viewport.toScreen(em.x, em.y);
      entry.node.setAttribute("transform",
        "translate(" + p.x.toFixed(2) + " " + p.y.toFixed(2) + ")");
      entry.dir.setAttribute("transform", "rotate(" + (-angleDeg) + ")");
      entry.label.textContent = "E" + em.id;
      entry.node.classList.toggle("is-active", em.id === activeId);
    });
    Object.keys(this.emitterNodes).forEach(function (id) {
      if (!seen[id]) {
        var stale = self.emitterNodes[id];
        if (stale.node.parentNode) stale.node.parentNode.removeChild(stale.node);
        delete self.emitterNodes[id];
      }
    });
  };

  Renderer.prototype.setAim = function (x0, y0, x1, y1, gain) {
    if (!this.aimNode) return;
    if (x0 === null || x0 === undefined || x1 === null || x1 === undefined || !this.viewport) {
      this.aimNode.setAttribute("visibility", "hidden");
      return;
    }
    var a = this.viewport.toScreen(x0, y0);
    var b = this.viewport.toScreen(x1, y1);
    var speed = Math.hypot(x1 - x0, y1 - y0) * gain;
    this.aimLine.setAttribute("x1", a.x.toFixed(2));
    this.aimLine.setAttribute("y1", a.y.toFixed(2));
    this.aimLine.setAttribute("x2", b.x.toFixed(2));
    this.aimLine.setAttribute("y2", b.y.toFixed(2));
    this.aimDot.setAttribute("cx", a.x.toFixed(2));
    this.aimDot.setAttribute("cy", a.y.toFixed(2));
    this.aimLabel.setAttribute("x", (b.x + 10).toFixed(2));
    this.aimLabel.setAttribute("y", (b.y - 10).toFixed(2));
    this.aimLabel.textContent = "v = " + speed.toFixed(2);
    this.aimNode.setAttribute("visibility", "visible");
  };

  Renderer.prototype.setOptions = function (opts) {
    this.options = opts;
  };

  Renderer.prototype.setFieldTime = function (t) {
    this.fieldTime = t;
  };

  Renderer.prototype.setViewport = function (vp) {
    this.viewport = vp;
  };

  Renderer.prototype.setModel = function (model) {
    this.model = model;
  };

  Renderer.prototype.setCurves = function (curves) {
    this.curves = curves;
  };

  Renderer.prototype.setConstruction = function (construction) {
    this.construction = construction;
  };

  Renderer.prototype.setSelectedObject = function (obj) {
    this.selectedObject = obj;
  };

  Renderer.prototype.setPreview = function (preview) {
    this.preview = preview;
  };

  // ------------------------------------------------------------------
  // Grid and axes (SVG, crisp lines and text)
  // ------------------------------------------------------------------
  Renderer.prototype.renderAxes = function () {
    var layer = this.layers.axes;
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    var vp = this.viewport;
    if (!vp) return;

    var b = vp.bounds(0);
    var major = vp.niceStep(80);
    var minor = vp.minorStep(major);
    var ix, iy, v, sx, sy, text;

    if (this.options.grid) {
      var grid = el("g", { class: "axis-grid" });
      for (ix = Math.ceil(b.x0 / minor); ix * minor <= b.x1; ix++) {
        v = ix * minor;
        sx = (vp.cx + v * vp.scale).toFixed(2);
        grid.appendChild(el("line", { x1: sx, y1: 0, x2: sx, y2: vp.h, class: isMultiple(v, major) ? "axis-grid-major" : "axis-grid-minor" }));
      }
      for (iy = Math.ceil(b.y0 / minor); iy * minor <= b.y1; iy++) {
        v = iy * minor;
        sy = (vp.cy - v * vp.scale).toFixed(2);
        grid.appendChild(el("line", { x1: 0, y1: sy, x2: vp.w, y2: sy, class: isMultiple(v, major) ? "axis-grid-major" : "axis-grid-minor" }));
      }
      layer.appendChild(grid);
    }
    if (!this.options.axes) return;

    var axes = el("g", { class: "axis-main" });
    var xAxisVisible = vp.cy >= -40 && vp.cy <= vp.h + 40;
    var yAxisVisible = vp.cx >= -40 && vp.cx <= vp.w + 40;

    if (xAxisVisible) {
      axes.appendChild(el("line", { x1: 0, y1: vp.cy, x2: vp.w - 4, y2: vp.cy, class: "axis-line", "marker-end": "url(#arrow-axis)" }));
    }
    if (yAxisVisible) {
      axes.appendChild(el("line", { x1: vp.cx, y1: vp.h, x2: vp.cx, y2: 4, class: "axis-line", "marker-end": "url(#arrow-axis)" }));
    }

    var xLabelY = clamp(vp.cy + 15, 14, vp.h - 6);
    for (ix = Math.ceil(b.x0 / major); ix * major <= b.x1; ix++) {
      v = ix * major;
      if (ix === 0) continue;
      sx = vp.cx + v * vp.scale;
      if (sx < 16 || sx > vp.w - 16) continue;
      if (xAxisVisible) {
        axes.appendChild(el("line", { x1: sx, y1: vp.cy - 3, x2: sx, y2: vp.cy + 3, class: "axis-tick-mark" }));
      }
      text = el("text", { x: sx, y: xLabelY, class: "axis-label", "text-anchor": "middle" });
      text.textContent = fmtTick(v, major);
      axes.appendChild(text);
    }

    var yLabelX = vp.cx - 6;
    var yAnchor = "end";
    if (yLabelX < 30) {
      yLabelX = 6;
      yAnchor = "start";
    }
    for (iy = Math.ceil(b.y0 / major); iy * major <= b.y1; iy++) {
      v = iy * major;
      if (iy === 0) continue;
      sy = vp.cy - v * vp.scale;
      if (sy < 12 || sy > vp.h - 12) continue;
      if (yAxisVisible) {
        axes.appendChild(el("line", { x1: vp.cx - 3, y1: sy, x2: vp.cx + 3, y2: sy, class: "axis-tick-mark" }));
      }
      text = el("text", { x: yLabelX, y: sy + 4, class: "axis-label", "text-anchor": yAnchor });
      text.textContent = fmtTick(v, major);
      axes.appendChild(text);
    }

    if (xAxisVisible && yAxisVisible) {
      text = el("text", { x: vp.cx - 8, y: vp.cy + 15, class: "axis-label", "text-anchor": "end" });
      text.textContent = "O";
      axes.appendChild(text);
    }
    if (xAxisVisible) {
      text = el("text", { x: vp.w - 12, y: vp.cy - 8, class: "axis-name", "text-anchor": "end" });
      text.textContent = "x";
      axes.appendChild(text);
    }
    if (yAxisVisible) {
      text = el("text", { x: vp.cx + 10, y: 16, class: "axis-name" });
      text.textContent = "y";
      axes.appendChild(text);
    }
    layer.appendChild(axes);
  };

  // ------------------------------------------------------------------
  // Plot canvas: region fills, field glyphs, curves, region labels
  // ------------------------------------------------------------------
  // The plot canvas and the SVG share the stage size, so viewBox units are
  // CSS pixels. Returns true when the viewport had to change size, because
  // the region grid and the axes then need to be rebuilt.
  Renderer.prototype.layout = function () {
    var vp = this.viewport;
    if (!vp) return false;
    var wrap = this.canvas.parentNode;
    var w = wrap.clientWidth;
    var h = wrap.clientHeight;
    if (!(w > 0 && h > 0)) return false;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);

    this.canvas.style.left = "0px";
    this.canvas.style.top = "0px";
    this.canvas.style.width = w + "px";
    this.canvas.style.height = h + "px";
    this.pxW = Math.round(w * dpr);
    this.pxH = Math.round(h * dpr);
    if (this.canvas.width !== this.pxW) this.canvas.width = this.pxW;
    if (this.canvas.height !== this.pxH) this.canvas.height = this.pxH;
    this.pcanvas.style.left = "0px";
    this.pcanvas.style.top = "0px";
    this.pcanvas.style.width = w + "px";
    this.pcanvas.style.height = h + "px";
    if (this.pcanvas.width !== this.pxW) this.pcanvas.width = this.pxW;
    if (this.pcanvas.height !== this.pxH) this.pcanvas.height = this.pxH;
    if (this.ocanvas) {
      this.ocanvas.style.left = "0px";
      this.ocanvas.style.top = "0px";
      this.ocanvas.style.width = w + "px";
      this.ocanvas.style.height = h + "px";
      if (this.ocanvas.width !== this.pxW) this.ocanvas.width = this.pxW;
      if (this.ocanvas.height !== this.pxH) this.ocanvas.height = this.pxH;
    }
    this.svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    this.refreshTheme();

    if (vp.w !== w || vp.h !== h) {
      vp.resize(w, h);
      return true;
    }
    this.renderPlot();
    this.renderObjects();
    return false;
  };

  Renderer.prototype.renderPlot = function () {
    var vp = this.viewport;
    if (!vp) return;
    var ctx = this.ctx;
    ctx.setTransform(this.pxW / vp.w, 0, 0, this.pxH / vp.h, 0, 0);
    ctx.clearRect(0, 0, vp.w, vp.h);
    if (!this.model || !this.model.labels) return;
    if (this.options.regionFill) this.drawRegionFill(ctx);
    if (this.options.fieldLines || this.options.electric) this.drawFieldGlyphs(ctx);
    this.drawCurves(ctx);
    this.drawRegionLabels(ctx);
  };

  Renderer.prototype.drawRegionFill = function (ctx) {
    var model = this.model;
    var vp = this.viewport;
    var nx = model.nx;
    var ny = model.ny;
    if (this.fillCanvas.width !== nx || this.fillCanvas.height !== ny) {
      this.fillCanvas.width = nx;
      this.fillCanvas.height = ny;
    }
    var img = this.fillCtx.createImageData(nx, ny);
    var data = img.data;
    var labels = model.labels;
    var t = this.fieldTime || 0;
    var colors = model.regions.map(function (r) {
      var hue = REGION_HUES[r.index % REGION_HUES.length];
      var B = r.B;
      if (r.field && r.field.bSpec) B = r.field.bSpec.fn(r.lx, r.ly, t);
      return [hue[0], hue[1], hue[2], Math.round(regionAlpha(B) * 255)];
    });
    for (var j = 0; j < ny; j++) {
      var src = (ny - 1 - j) * nx; // image row 0 is the top of the plane
      var dst = j * nx * 4;
      for (var i = 0; i < nx; i++) {
        var c = colors[labels[src + i]];
        var o = dst + i * 4;
        data[o] = c[0];
        data[o + 1] = c[1];
        data[o + 2] = c[2];
        data[o + 3] = c[3];
      }
    }
    this.fillCtx.putImageData(img, 0, 0);
    var top = vp.toScreen(model.x0, model.y0 + ny * model.cellY);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.fillCanvas, top.x, top.y,
      nx * model.cellX * vp.scale, ny * model.cellY * vp.scale);
  };

  Renderer.prototype.drawFieldGlyphs = function (ctx) {
    var model = this.model;
    var vp = this.viewport;
    var b = vp.bounds(0);
    var step = vp.niceStep(34);
    var t = this.fieldTime || 0;
    for (var iy = Math.ceil(b.y0 / step); iy * step <= b.y1; iy++) {
      for (var ix = Math.ceil(b.x0 / step); ix * step <= b.x1; ix++) {
        var x = ix * step;
        var y = iy * step;
        var p = vp.toScreen(x, y);

        if (this.options.fieldLines) {
          var B = model.sampleB(x, y, t);
          var mag = Math.abs(B);
          if (mag >= 0.05) {
            var r = Math.min(1.6 + 0.28 * mag, 4.4);
            ctx.globalAlpha = Math.min(0.4 + 0.06 * mag, 0.95);
            if (B > 0) {
              ctx.fillStyle = OUT_COLOR;
              ctx.beginPath();
              ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.strokeStyle = IN_COLOR;
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(p.x - r, p.y - r);
              ctx.lineTo(p.x + r, p.y + r);
              ctx.moveTo(p.x + r, p.y - r);
              ctx.lineTo(p.x - r, p.y + r);
              ctx.stroke();
            }
          }
        }

        if (this.options.electric) {
          var E = model.sampleE(x, y, t);
          var emag = Math.sqrt(E.x * E.x + E.y * E.y);
          if (emag >= 0.05) {
            var ux = E.x / emag;
            var uy = -E.y / emag;
            var len = Math.min(28, 11 + 3 * Math.log1p(emag));
            var hx = p.x + ux * len * 0.5;
            var hy = p.y + uy * len * 0.5;
            var tx = p.x - ux * len * 0.5;
            var ty = p.y - uy * len * 0.5;
            var angle = Math.atan2(uy, ux);
            ctx.globalAlpha = 0.8;
            ctx.strokeStyle = E_COLOR;
            ctx.lineWidth = 1.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(hx, hy);
            ctx.moveTo(hx, hy);
            ctx.lineTo(hx - 4.5 * Math.cos(angle - 0.45), hy - 4.5 * Math.sin(angle - 0.45));
            ctx.moveTo(hx, hy);
            ctx.lineTo(hx - 4.5 * Math.cos(angle + 0.45), hy - 4.5 * Math.sin(angle + 0.45));
            ctx.stroke();
          }
        }
      }
    }
    ctx.globalAlpha = 1;
  };

  Renderer.prototype.drawCurves = function (ctx) {
    var self = this;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    this.curves.forEach(function (curve, k) {
      ctx.strokeStyle = curve.color;
      if (curve.kind === "explicit") self.drawExplicit(ctx, curve);
      else if (curve.kind === "explicitX") self.drawExplicitX(ctx, curve);
      else self.drawImplicit(ctx, curve, k);
    });
  };

  // Breaks the path at asymptotes: a sign flip with a huge jump is not a
  // steep slope.
  function jumped(value, prevValue, prevScreen, screen, extent) {
    var jump = Math.abs(screen - prevScreen);
    return jump > 2 * extent || (value * prevValue < 0 && jump > 0.25 * extent);
  }

  Renderer.prototype.drawExplicit = function (ctx, curve) {
    var vp = this.viewport;
    var f = curve.f;
    var limit = 50 * vp.h;
    var prevY = null;
    var prevSy = 0;
    ctx.beginPath();
    for (var sx = -2; sx <= vp.w + 2; sx += 1) {
      var y = f((sx - vp.cx) / vp.scale, 0);
      var sy = vp.cy - y * vp.scale;
      if (!isFinite(sy) || Math.abs(sy) > limit) {
        prevY = null;
        continue;
      }
      if (prevY !== null && jumped(y, prevY, prevSy, sy, vp.h)) prevY = null;
      if (prevY === null) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
      prevY = y;
      prevSy = sy;
    }
    ctx.stroke();
  };

  Renderer.prototype.drawExplicitX = function (ctx, curve) {
    var vp = this.viewport;
    var g = curve.g;
    var limit = 50 * vp.w;
    var prevX = null;
    var prevSx = 0;
    ctx.beginPath();
    for (var sy = -2; sy <= vp.h + 2; sy += 1) {
      var x = g(0, (vp.cy - sy) / vp.scale);
      var sx = vp.cx + x * vp.scale;
      if (!isFinite(sx) || Math.abs(sx) > limit) {
        prevX = null;
        continue;
      }
      if (prevX !== null && jumped(x, prevX, prevSx, sx, vp.w)) prevX = null;
      if (prevX === null) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
      prevX = x;
      prevSx = sx;
    }
    ctx.stroke();
  };

  // Marching squares on the region grid. Only cells whose neighbourhood
  // disagrees on this curve's sign can contain the curve, so the expensive
  // corner evaluations are limited to those few cells.
  Renderer.prototype.drawImplicit = function (ctx, curve, k) {
    var model = this.model;
    var vp = this.viewport;
    var codes = model.codes;
    var nx = model.nx;
    var ny = model.ny;
    var cw = model.cellX;
    var ch = model.cellY;
    var x0 = model.x0;
    var y0 = model.y0;
    var F = curve.F;
    var bit = 1 << k;
    var scale = vp.scale;
    var ox = vp.cx;
    var oy = vp.cy;

    ctx.beginPath();
    for (var j = 1; j < ny - 1; j++) {
      var row = j * nx;
      for (var i = 1; i < nx - 1; i++) {
        var idx = row + i;
        var c = codes[idx];
        var d = (c ^ codes[idx - 1]) | (c ^ codes[idx + 1]) |
          (c ^ codes[idx - nx]) | (c ^ codes[idx + nx]) |
          (c ^ codes[idx - nx - 1]) | (c ^ codes[idx - nx + 1]) |
          (c ^ codes[idx + nx - 1]) | (c ^ codes[idx + nx + 1]);
        if ((d & bit) === 0) continue;

        var xa = x0 + i * cw;
        var xb = xa + cw;
        var ya = y0 + j * ch;
        var yb = ya + ch;
        var va = F(xa, ya);
        var vb = F(xb, ya);
        var vc = F(xb, yb);
        var vd = F(xa, yb);
        if (!isFinite(va) || !isFinite(vb) || !isFinite(vc) || !isFinite(vd)) continue;
        var m = (va > 0 ? 8 : 0) | (vb > 0 ? 4 : 0) | (vc > 0 ? 2 : 0) | (vd > 0 ? 1 : 0);
        if (m === 0 || m === 15) continue;

        // Crossing points on the four edges: bottom, right, top, left.
        var bx = ox + (xa + va / (va - vb) * cw) * scale;
        var by = oy - ya * scale;
        var rx = ox + xb * scale;
        var ry = oy - (ya + vb / (vb - vc) * ch) * scale;
        var tx = ox + (xa + vd / (vd - vc) * cw) * scale;
        var ty = oy - yb * scale;
        var lx = ox + xa * scale;
        var ly = oy - (ya + va / (va - vd) * ch) * scale;

        switch (m) {
          case 1: case 14:
            ctx.moveTo(lx, ly); ctx.lineTo(tx, ty);
            break;
          case 2: case 13:
            ctx.moveTo(tx, ty); ctx.lineTo(rx, ry);
            break;
          case 3: case 12:
            ctx.moveTo(lx, ly); ctx.lineTo(rx, ry);
            break;
          case 4: case 11:
            ctx.moveTo(bx, by); ctx.lineTo(rx, ry);
            break;
          case 6: case 9:
            ctx.moveTo(bx, by); ctx.lineTo(tx, ty);
            break;
          case 7: case 8:
            ctx.moveTo(bx, by); ctx.lineTo(lx, ly);
            break;
          case 5:
            ctx.moveTo(bx, by); ctx.lineTo(lx, ly);
            ctx.moveTo(tx, ty); ctx.lineTo(rx, ry);
            break;
          case 10:
            ctx.moveTo(bx, by); ctx.lineTo(rx, ry);
            ctx.moveTo(lx, ly); ctx.lineTo(tx, ty);
            break;
        }
      }
    }
    ctx.stroke();
  };

  Renderer.prototype.drawRegionLabels = function (ctx) {
    var model = this.model;
    var vp = this.viewport;
    var textColor = cssVar("--mi-text", "#1d1d1f");
    var bgColor = cssVar("--mi-surface", "#ffffff");
    ctx.font = "600 12px " + cssVar("--mi-font", "sans-serif");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var t = this.fieldTime || 0;
    model.regions.forEach(function (r) {
      var p = vp.toScreen(r.lx, r.ly);
      if (p.x < 0 || p.x > vp.w || p.y < 0 || p.y > vp.h) return;
      var B = r.B;
      if (r.field && r.field.bSpec) B = r.field.bSpec.fn(r.lx, r.ly, t);
      var label = String(r.index + 1);
      if (B !== 0) label += "  B=" + compactNumber(B, 4);
      var w = ctx.measureText(label).width + 14;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = bgColor;
      roundRect(ctx, p.x - w / 2, p.y - 10, w, 20, 6);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = textColor;
      ctx.fillText(label, p.x, p.y);
    });
  };

  // ------------------------------------------------------------------
  // Construction objects (canvas between the axes and the particles)
  // ------------------------------------------------------------------
  Renderer.prototype.objectColor = function (o) {
    return o.color === "auto" ? this.ink : o.color;
  };

  // Line-like shapes clipped to the rectangle b, in world coordinates.
  Renderer.prototype.clipShape = function (s, b) {
    var dx = s.x2 - s.x1;
    var dy = s.y2 - s.y1;
    var len = Math.hypot(dx, dy);
    if (!(len > 1e-12)) return null;
    var reach = (b.x1 - b.x0) + (b.y1 - b.y0) + 10;
    var ux = dx / len;
    var uy = dy / len;
    var x1 = s.x1;
    var y1 = s.y1;
    var x2 = s.x2;
    var y2 = s.y2;
    if (s.kind === "line") {
      x1 -= ux * reach;
      y1 -= uy * reach;
      x2 += ux * reach;
      y2 += uy * reach;
    } else if (s.kind === "ray") {
      x2 += ux * reach;
      y2 += uy * reach;
    }
    return global.Construction.clipSegment(x1, y1, x2, y2, b);
  };

  // The angle swept from the first ray to the second, in (-PI, PI].
  function angleSpan(s) {
    var t1 = Math.atan2(s.ay - s.vy, s.ax - s.vx);
    var span = Math.atan2(s.cy - s.vy, s.cx - s.vx) - t1;
    while (span > Math.PI) span -= TAU;
    while (span < -Math.PI) span += TAU;
    return { t1: t1, span: span };
  }

  Renderer.prototype.traceShape = function (ctx, s, b) {
    var vp = this.viewport;
    var i, j, q, c, v, a, seg, p1, p2, part, rp, hx, hy, ux, uy, len;
    ctx.beginPath();
    if (s.kind === "circle") {
      c = vp.toScreen(s.h, s.k);
      ctx.arc(c.x, c.y, s.r * vp.scale, 0, TAU);
    } else if (s.kind === "arc" || s.kind === "sector") {
      c = vp.toScreen(s.h, s.k);
      rp = s.r * vp.scale;
      if (s.kind === "sector") ctx.moveTo(c.x, c.y);
      ctx.arc(c.x, c.y, rp, -s.a0, -s.a1, s.ccw);
      if (s.kind === "sector") ctx.closePath();
    } else if (s.kind === "polygon") {
      for (i = 0; i < s.pts.length; i++) {
        q = vp.toScreen(s.pts[i].x, s.pts[i].y);
        if (i) ctx.lineTo(q.x, q.y);
        else ctx.moveTo(q.x, q.y);
      }
      ctx.closePath();
    } else if (s.kind === "polyline") {
      for (i = 0; i < s.pts.length; i++) {
        q = vp.toScreen(s.pts[i].x, s.pts[i].y);
        if (i) ctx.lineTo(q.x, q.y);
        else ctx.moveTo(q.x, q.y);
      }
      if (s.closed) ctx.closePath();
    } else if (s.kind === "locus") {
      for (j = 0; j < s.parts.length; j++) {
        part = s.parts[j];
        for (i = 0; i < part.length; i++) {
          q = vp.toScreen(part[i].x, part[i].y);
          if (i) ctx.lineTo(q.x, q.y);
          else ctx.moveTo(q.x, q.y);
        }
      }
    } else if (s.kind === "segments") {
      for (i = 0; i < s.segs.length; i++) {
        seg = s.segs[i];
        p1 = vp.toScreen(seg[0], seg[1]);
        p2 = vp.toScreen(seg[2], seg[3]);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
    } else if (s.kind === "angle") {
      a = angleSpan(s);
      v = vp.toScreen(s.vx, s.vy);
      ctx.arc(v.x, v.y, global.Construction.ARC_PX, -a.t1, -(a.t1 + a.span), a.span >= 0);
    } else {
      seg = this.clipShape(s, b);
      if (!seg) return;
      p1 = vp.toScreen(seg[0], seg[1]);
      p2 = vp.toScreen(seg[2], seg[3]);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      if (s.kind === "vector" || s.kind === "equalVector") {
        ux = p2.x - p1.x;
        uy = p2.y - p1.y;
        len = Math.hypot(ux, uy);
        if (len > 1e-9) {
          ux /= len;
          uy /= len;
          hx = p2.x - ux * 10;
          hy = p2.y - uy * 10;
          ctx.moveTo(p2.x, p2.y);
          ctx.lineTo(hx - uy * 4.5, hy + ux * 4.5);
          ctx.moveTo(p2.x, p2.y);
          ctx.lineTo(hx + uy * 4.5, hy - ux * 4.5);
        }
      }
    }
  };

  Renderer.prototype.drawTag = function (ctx, text, x, y, color, align) {
    if (!text) return;
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 3;
    ctx.strokeStyle = this.surface;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  };

  // Accent overlay for the object under the cursor, a pick or the selection.
  Renderer.prototype.drawHighlight = function (ctx, o, b) {
    var vp = this.viewport;
    ctx.save();
    ctx.strokeStyle = this.accent;
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.45;
    if (o.shape) {
      this.traceShape(ctx, o.shape, b);
      ctx.stroke();
    } else if (!o.F && o.x !== undefined) {
      var p = vp.toScreen(o.x, o.y);
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 9, 0, TAU);
      ctx.stroke();
    } else {
      var k = this.curves.indexOf(o);
      if (o.kind === "explicit") this.drawExplicit(ctx, o);
      else if (o.kind === "explicitX") this.drawExplicitX(ctx, o);
      else if (k >= 0) this.drawImplicit(ctx, o, k);
    }
    ctx.restore();
  };

  Renderer.prototype.drawPreview = function (ctx, b) {
    var p = this.preview;
    if (!p) return;
    var vp = this.viewport;
    var i, q, a, e, c, r;
    if (p.hover) this.drawHighlight(ctx, p.hover, b);
    var picked = p.picked || [];
    for (i = 0; i < picked.length; i++) this.drawHighlight(ctx, picked[i], b);

    ctx.save();
    ctx.strokeStyle = this.accent;
    ctx.fillStyle = this.accent;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    var rubber = p.rubber || [];
    for (i = 0; i < rubber.length; i++) {
      r = rubber[i];
      ctx.beginPath();
      if (r.kind === "circle") {
        c = vp.toScreen(r.h, r.k);
        ctx.arc(c.x, c.y, r.r * vp.scale, 0, TAU);
      } else {
        a = vp.toScreen(r.x1, r.y1);
        e = vp.toScreen(r.x2, r.y2);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(e.x, e.y);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    var pts = p.points || [];
    for (i = 0; i < pts.length; i++) {
      q = vp.toScreen(pts[i].x, pts[i].y);
      ctx.beginPath();
      ctx.arc(q.x, q.y, 3.5, 0, TAU);
      ctx.fill();
    }
    if (p.snap) {
      q = vp.toScreen(p.snap.x, p.snap.y);
      ctx.beginPath();
      ctx.arc(q.x, q.y, 8, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  };

  Renderer.prototype.fillArrowHead = function (ctx, x1, y1, x2, y2, color, size) {
    var ux = x2 - x1;
    var uy = y2 - y1;
    var len = Math.hypot(ux, uy);
    if (len < 1e-9) return;
    ux /= len;
    uy /= len;
    var hx = x2 - ux * size;
    var hy = y2 - uy * size;
    var hw = size * 0.45;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(hx - uy * hw, hy + ux * hw);
    ctx.lineTo(hx + uy * hw, hy - ux * hw);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  Renderer.prototype.renderObjects = function () {
    var ctx = this.octx;
    var vp = this.viewport;
    if (!ctx || !vp) return;
    ctx.setTransform(this.pxW / vp.w, 0, 0, this.pxH / vp.h, 0, 0);
    ctx.clearRect(0, 0, vp.w, vp.h);
    if (!this.construction) return;
    var objs = this.construction.objects;
    var b = vp.bounds(0.5);
    var i, j, o, s, color, seg, a, e, v, ang, mid, reach, nx, ny, nl;
    var p1, p2, run, p3, sumx, sumy, sweep, midA;

    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.font = "600 12px " + cssVar("--mi-font", "sans-serif");

    for (i = 0; i < objs.length; i++) {
      o = objs[i];
      if (!o.visible || !o.defined || !o.shape) continue;
      color = this.objectColor(o);
      s = o.shape;
      if (o.type === "angle" || o.type === "fixedAngle") {
        v = vp.toScreen(s.vx, s.vy);
        a = vp.toScreen(s.ax, s.ay);
        e = vp.toScreen(s.cx, s.cy);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(v.x, v.y);
        ctx.lineTo(a.x, a.y);
        ctx.moveTo(v.x, v.y);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        this.traceShape(ctx, s, b);
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (o.type === "distance") {
        this.traceShape(ctx, s, b);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (o.type === "slope") {
        this.traceShape(ctx, s, b);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        if (isFinite(o.measure)) {
          p1 = vp.toScreen(o.x, o.y);
          run = (s.x2 - s.x1 >= 0 ? 1 : -1) * 42;
          p2 = vp.toScreen(o.x + run / vp.scale, o.y + o.measure * run / vp.scale);
          p3 = { x: p2.x, y: p1.y };
          ctx.save();
          ctx.globalAlpha = 0.75;
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        this.traceShape(ctx, s, b);
        if (s.kind === "polygon") {
          ctx.globalAlpha = 0.1;
          ctx.fillStyle = color;
          ctx.fill();
          ctx.globalAlpha = 1;
        } else if (s.kind === "sector") {
          ctx.globalAlpha = 0.1;
          ctx.fillStyle = color;
          ctx.fill();
          ctx.globalAlpha = 1;
        } else if (s.kind === "polyline" && s.closed) {
          ctx.globalAlpha = 0.06;
          ctx.fillStyle = color;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
        if (s.kind === "vector" || s.kind === "equalVector") {
          p1 = vp.toScreen(s.x1, s.y1);
          p2 = vp.toScreen(s.x2, s.y2);
          this.fillArrowHead(ctx, p1.x, p1.y, p2.x, p2.y, color, 10);
        } else if (o.type === "vectorPolygon") {
          for (j = 0; j < s.pts.length; j++) {
            var q1 = s.pts[j];
            var q2 = s.pts[(j + 1) % s.pts.length];
            p1 = vp.toScreen(q1.x, q1.y);
            p2 = vp.toScreen(q2.x, q2.y);
            this.fillArrowHead(ctx, p1.x, p1.y, p2.x, p2.y, color, 9);
          }
        }
      }
    }

    if (this.selectedObject) this.drawHighlight(ctx, this.selectedObject, b);

    for (i = 0; i < objs.length; i++) {
      o = objs[i];
      if (!o.visible || !o.defined || global.Construction.isPoint(o)) continue;
      color = this.objectColor(o);
      s = o.shape;
      if ((o.type === "angle" || o.type === "fixedAngle") && s) {
        ang = angleSpan(s);
        v = vp.toScreen(s.vx, s.vy);
        mid = ang.t1 + ang.span / 2;
        reach = global.Construction.ARC_PX + 16;
        this.drawTag(ctx, o.text, v.x + Math.cos(mid) * reach, v.y - Math.sin(mid) * reach, color, "center");
      } else if (o.type === "distance") {
        v = vp.toScreen(o.x, o.y);
        this.drawTag(ctx, o.text, v.x, v.y - 12, color, "center");
      } else if (o.type === "area") {
        v = vp.toScreen(o.x, o.y);
        this.drawTag(ctx, "S = " + o.text, v.x, v.y, color, "center");
      } else if (o.type === "slope") {
        v = vp.toScreen(o.x, o.y);
        this.drawTag(ctx, o.text, v.x, v.y - 14, color, "center");
      } else if (s && s.kind === "circle") {
        v = vp.toScreen(s.h + s.r * Math.SQRT1_2, s.k + s.r * Math.SQRT1_2);
        this.drawTag(ctx, o.label, v.x + 9, v.y - 9, color, "left");
      } else if (s && (s.kind === "arc" || s.kind === "sector")) {
        sweep = s.a1 - s.a0;
        if (s.ccw) {
          while (sweep < 0) sweep += TAU;
          midA = s.a0 + sweep / 2;
        } else {
          sweep = s.a0 - s.a1;
          while (sweep < 0) sweep += TAU;
          midA = s.a0 - sweep / 2;
        }
        v = vp.toScreen(s.h + s.r * Math.cos(midA), s.k + s.r * Math.sin(midA));
        this.drawTag(ctx, o.label, v.x + Math.cos(-midA) * 16, v.y + Math.sin(-midA) * 16, color, "center");
      } else if (s && (s.kind === "vector" || s.kind === "equalVector")) {
        p1 = vp.toScreen(s.x1, s.y1);
        p2 = vp.toScreen(s.x2, s.y2);
        nx = -(p2.y - p1.y);
        ny = p2.x - p1.x;
        nl = Math.hypot(nx, ny) || 1;
        this.drawTag(ctx, o.label, (p1.x + p2.x) / 2 + nx / nl * 13,
          (p1.y + p2.y) / 2 + ny / nl * 13, color, "center");
      } else if (s && (s.kind === "polyline" || s.kind === "locus" || s.kind === "segments")) {
        var anchor = this.pathAnchor(s);
        if (!anchor) continue;
        v = vp.toScreen(anchor.x, anchor.y);
        this.drawTag(ctx, o.label, v.x + 9, v.y - 9, color, "left");
      } else if (s && s.kind === "polygon") {
        sumx = 0;
        sumy = 0;
        for (j = 0; j < s.pts.length; j++) {
          sumx += s.pts[j].x;
          sumy += s.pts[j].y;
        }
        v = vp.toScreen(sumx / s.pts.length, sumy / s.pts.length);
        this.drawTag(ctx, o.label, v.x, v.y - 12, color, "center");
      } else if (s && o.type !== "polygon" && s.kind !== "angle") {
        seg = this.clipShape(s, b);
        if (!seg) continue;
        a = vp.toScreen(seg[0], seg[1]);
        e = vp.toScreen(seg[2], seg[3]);
        nx = -(e.y - a.y);
        ny = e.x - a.x;
        nl = Math.hypot(nx, ny) || 1;
        this.drawTag(ctx, o.label, (a.x + e.x) / 2 + nx / nl * 12, (a.y + e.y) / 2 + ny / nl * 12, color, "center");
      }
    }

    for (i = 0; i < objs.length; i++) {
      o = objs[i];
      if (!o.visible || !o.defined || !global.Construction.isPoint(o)) continue;
      v = vp.toScreen(o.x, o.y);
      ctx.beginPath();
      ctx.arc(v.x, v.y, 4.5, 0, TAU);
      ctx.fillStyle = this.objectColor(o);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = this.surface;
      ctx.stroke();
      if (o.type === "complex") {
        this.drawTag(ctx, o.label + " = " + o.text, v.x + 8, v.y - 9, this.ink, "left");
      } else {
        this.drawTag(ctx, o.label, v.x + 8, v.y - 9, this.ink, "left");
      }
    }

    this.drawPreview(ctx, b);
  };

  Renderer.prototype.pathAnchor = function (s) {
    if (s.kind === "polyline" && s.pts.length) {
      return s.pts[Math.floor(s.pts.length / 2)];
    }
    if (s.kind === "locus" && s.parts.length && s.parts[0].length) {
      return s.parts[0][Math.floor(s.parts[0].length / 2)];
    }
    if (s.kind === "segments" && s.segs.length) {
      var g = s.segs[0];
      return { x: (g[0] + g[2]) / 2, y: (g[1] + g[3]) / 2 };
    }
    return null;
  };

  // ------------------------------------------------------------------
  // Particles and trails (canvas above the SVG)
  // ------------------------------------------------------------------
  // WebGL2 path: dots, halos, velocity arrows and trail capsules are drawn
  // as instanced screen-space signed-distance shapes, so the CPU only fills
  // instance buffers. Trails come from exact Hermite pieces between stored
  // samples and are flattened to sub-pixel screen tolerance. The segment
  // budget only truncates the oldest history, never the local geometry.
  var GLYPH_VS = [
    "#version 300 es",
    "layout(location=0) in vec2 aQuad;",
    "layout(location=1) in vec4 aA;",
    "layout(location=2) in vec4 aB;",
    "uniform vec2 uRes;",
    "out vec2 vLocal;",
    "out vec4 vColor;",
    "out float vMode;",
    "void main() {",
    "  vec2 p = aA.xy + aQuad * 11.5;",
    "  vec2 clip = (p / uRes) * 2.0 - 1.0;",
    "  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);",
    "  vLocal = aQuad * 11.5;",
    "  vColor = aB;",
    "  vMode = aA.z;",
    "}"
  ].join("\n");

  var GLYPH_FS = [
    "#version 300 es",
    "precision highp float;",
    "uniform float uPixel;",
    "in vec2 vLocal;",
    "in vec4 vColor;",
    "in float vMode;",
    "out vec4 outColor;",
    "void main() {",
    "  float d = length(vLocal);",
    "  float aa = uPixel;",
    "  float a;",
    "  if (vMode < 0.5) {",
    "    float dotA = clamp((5.0 - d) / aa + 0.5, 0.0, 1.0);",
    "    float ringA = clamp((0.5 - abs(d - 9.0)) / aa + 0.5, 0.0, 1.0) * 0.35;",
    "    a = (dotA + ringA * (1.0 - dotA)) * vColor.a;",
    "  } else {",
    "    a = clamp((1.0 - abs(d - 9.0)) / aa + 0.5, 0.0, 1.0) * vColor.a;",
    "  }",
    "  if (a < 0.004) discard;",
    "  outColor = vec4(vColor.rgb * a, a);",
    "}"
  ].join("\n");

  var ARROW_VS = [
    "#version 300 es",
    "layout(location=0) in vec2 aQuad;",
    "layout(location=1) in vec4 aA;",
    "layout(location=2) in float aLen;",
    "uniform vec2 uRes;",
    "uniform float uPad;",
    "uniform float uHead;",
    "out vec2 vLocal;",
    "out float vLen;",
    "void main() {",
    "  vec2 dir = aA.zw;",
    "  vec2 nrm = vec2(-dir.y, dir.x);",
    "  float along = (aQuad.x * 0.5 + 0.5) * (aLen + 2.0 * uPad) - uPad;",
    "  float across = aQuad.y * (uHead * 0.5 + uPad);",
    "  vec2 p = aA.xy + dir * along + nrm * across;",
    "  vec2 clip = (p / uRes) * 2.0 - 1.0;",
    "  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);",
    "  vLocal = vec2(along, across);",
    "  vLen = aLen;",
    "}"
  ].join("\n");

  var ARROW_FS = [
    "#version 300 es",
    "precision highp float;",
    "uniform vec3 uColor;",
    "uniform float uPixel;",
    "uniform float uHead;",
    "in vec2 vLocal;",
    "in float vLen;",
    "out vec4 outColor;",
    "void main() {",
    "  float u = vLocal.x;",
    "  float v = vLocal.y;",
    "  float aa = uPixel;",
    "  float baseU = vLen - uHead;",
    "  float shaftA = clamp((0.8 - abs(v)) / aa + 0.5, 0.0, 1.0) *",
    "                 clamp((u - 7.0) / aa + 0.5, 0.0, 1.0) *",
    "                 clamp((baseU - u) / aa + 0.5, 0.0, 1.0);",
    "  float halfW = (vLen - u) * 0.5;",
    "  float headA = clamp((halfW - abs(v)) / aa + 0.5, 0.0, 1.0) *",
    "                clamp((u - baseU) / aa + 0.5, 0.0, 1.0);",
    "  float a = max(shaftA, headA) * 0.85;",
    "  if (a < 0.004) discard;",
    "  outColor = vec4(uColor * a, a);",
    "}"
  ].join("\n");

  var TRAIL_VS = [
    "#version 300 es",
    "layout(location=0) in vec2 aQuad;",
    "layout(location=1) in vec4 aA;",
    "layout(location=2) in vec4 aB;",
    "uniform vec2 uRes;",
    "uniform float uPad;",
    "out vec2 vLocal;",
    "out float vLen;",
    "out vec4 vColor;",
    "void main() {",
    "  vec2 p0 = aA.xy;",
    "  vec2 p1 = aA.zw;",
    "  vec2 d = p1 - p0;",
    "  float len = length(d);",
    "  vec2 dir = len > 0.0001 ? d / len : vec2(1.0, 0.0);",
    "  vec2 nrm = vec2(-dir.y, dir.x);",
    "  float along = (aQuad.x * 0.5 + 0.5) * (len + 2.0 * uPad) - uPad;",
    "  float across = aQuad.y * uPad;",
    "  vec2 p = p0 + dir * along + nrm * across;",
    "  vec2 clip = (p / uRes) * 2.0 - 1.0;",
    "  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);",
    "  vLocal = vec2(along, across);",
    "  vLen = len;",
    "  vColor = aB;",
    "}"
  ].join("\n");

  var TRAIL_FS = [
    "#version 300 es",
    "precision highp float;",
    "uniform float uHalf;",
    "uniform float uPixel;",
    "in vec2 vLocal;",
    "in float vLen;",
    "in vec4 vColor;",
    "out vec4 outColor;",
    "void main() {",
    "  float along = clamp(vLocal.x, 0.0, vLen);",
    "  float d = length(vec2(vLocal.x - along, vLocal.y));",
    "  float a = clamp((uHalf - d) / uPixel + 0.5, 0.0, 1.0) * vColor.a;",
    "  if (a < 0.004) discard;",
    "  outColor = vec4(vColor.rgb * a, a);",
    "}"
  ].join("\n");

  Renderer.prototype._initParticleSurface = function () {
    var canvas = this.pcanvas;
    var self = this;
    var gl = null;
    try {
      gl = canvas.getContext("webgl2", {
        antialias: false,
        alpha: true,
        premultipliedAlpha: true,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: "high-performance"
      });
    } catch (err) {
      gl = null;
    }
    if (gl) {
      this.gl = gl;
      canvas.addEventListener("webglcontextlost", function (e) {
        e.preventDefault();
        self._glLost = true;
      }, false);
      canvas.addEventListener("webglcontextrestored", function () {
        self._glLost = false;
        try {
          self._initParticleGL();
        } catch (err2) {
          self._glFailed = true;
        }
      }, false);
      try {
        this._initParticleGL();
        return;
      } catch (err3) {
        this.gl = null;
        this.glState = null;
        var fresh = canvas.cloneNode(false);
        if (canvas.parentNode) canvas.parentNode.replaceChild(fresh, canvas);
        this.pcanvas = fresh;
        canvas = fresh;
      }
    }
    this.gl = null;
    this.glState = null;
    this.pctx = canvas.getContext("2d");
  };

  Renderer.prototype._initParticleGL = function () {
    var gl = this.gl;
    if (!gl) return;
    function compile(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        var log = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error("shader: " + log);
      }
      return sh;
    }
    function link(vsSrc, fsSrc) {
      var vs = compile(gl.VERTEX_SHADER, vsSrc);
      var fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      var prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        var log = gl.getProgramInfoLog(prog);
        gl.deleteProgram(prog);
        throw new Error("program: " + log);
      }
      return prog;
    }
    var progGlyph = link(GLYPH_VS, GLYPH_FS);
    var progArrow = link(ARROW_VS, ARROW_FS);
    var progTrail = link(TRAIL_VS, TRAIL_FS);

    var quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, GL_QUAD, gl.STATIC_DRAW);
    var glyphBuf = gl.createBuffer();
    var arrowBuf = gl.createBuffer();
    var trailBuf = gl.createBuffer();
    var selBuf = gl.createBuffer();
    [glyphBuf, arrowBuf, trailBuf, selBuf].forEach(function (buf) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, 32, gl.DYNAMIC_DRAW);
    });
    function makeVao(buf, strideFloats, secondSize) {
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      var stride = strideFloats * 4;
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, stride, 0);
      gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, secondSize, gl.FLOAT, false, stride, 16);
      gl.vertexAttribDivisor(2, 1);
      gl.bindVertexArray(null);
      return vao;
    }
    this.glState = {
      progGlyph: progGlyph,
      progArrow: progArrow,
      progTrail: progTrail,
      quadBuf: quadBuf,
      glyphBuf: glyphBuf,
      arrowBuf: arrowBuf,
      trailBuf: trailBuf,
      selBuf: selBuf,
      glyphVao: makeVao(glyphBuf, 8, 4),
      arrowVao: makeVao(arrowBuf, 5, 1),
      trailVao: makeVao(trailBuf, 8, 4),
      selVao: makeVao(selBuf, 8, 4),
      uGlyphRes: gl.getUniformLocation(progGlyph, "uRes"),
      uGlyphPixel: gl.getUniformLocation(progGlyph, "uPixel"),
      uArrowRes: gl.getUniformLocation(progArrow, "uRes"),
      uArrowPad: gl.getUniformLocation(progArrow, "uPad"),
      uArrowHead: gl.getUniformLocation(progArrow, "uHead"),
      uArrowPixel: gl.getUniformLocation(progArrow, "uPixel"),
      uArrowColor: gl.getUniformLocation(progArrow, "uColor"),
      uTrailRes: gl.getUniformLocation(progTrail, "uRes"),
      uTrailPad: gl.getUniformLocation(progTrail, "uPad"),
      uTrailHalf: gl.getUniformLocation(progTrail, "uHalf"),
      uTrailPixel: gl.getUniformLocation(progTrail, "uPixel")
    };
    this._glCaps = { glyph: 32, arrow: 32, trail: 32, sel: 32 };
    this._glFailed = false;
  };

  Renderer.prototype._glUpload = function (key, buf, data, floats) {
    var gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    var bytes = floats * 4;
    if (bytes > this._glCaps[key]) {
      var cap = Math.max(bytes, this._glCaps[key] * 2, 1024);
      gl.bufferData(gl.ARRAY_BUFFER, cap, gl.DYNAMIC_DRAW);
      this._glCaps[key] = cap;
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, floats));
  };

  Renderer.prototype._glPushTrailSegment = function (x0, y0, x1, y1, len) {
    this._glSegLeft--;
    this._glPxLeft -= len;
    var w = this._glTrailW;
    var h = this._glTrailH;
    if ((x0 < -3 && x1 < -3) || (x0 > w + 3 && x1 > w + 3) ||
        (y0 < -3 && y1 < -3) || (y0 > h + 3 && y1 > h + 3)) {
      return;
    }
    var idx = this._glTrailCount * 8;
    var data = this._trailData;
    if (idx + 8 > data.length) {
      data = growFloat32(data, idx + 8);
      this._trailData = data;
    }
    data[idx] = x0;
    data[idx + 1] = y0;
    data[idx + 2] = x1;
    data[idx + 3] = y1;
    data[idx + 4] = this._glTrailR;
    data[idx + 5] = this._glTrailG;
    data[idx + 6] = this._glTrailB;
    data[idx + 7] = 0.75;
    this._glTrailCount = this._glTrailCount + 1;
  };

  Renderer.prototype._glEmitCubic = function (x0, y0, c1x, c1y, c2x, c2y, x1, y1, depth) {
    if (this._glSegLeft <= 0 || this._glPxLeft <= 0) return;
    var dx = x1 - x0;
    var dy = y1 - y0;
    var cl2 = dx * dx + dy * dy;
    var d1, d2, t, qx, qy;
    if (cl2 < 1e-8) {
      qx = c1x - x0;
      qy = c1y - y0;
      d1 = qx * qx + qy * qy;
      qx = c2x - x0;
      qy = c2y - y0;
      d2 = qx * qx + qy * qy;
    } else {
      var inv = 1 / cl2;
      t = ((c1x - x0) * dx + (c1y - y0) * dy) * inv;
      if (t < 0) t = 0; else if (t > 1) t = 1;
      qx = x0 + dx * t - c1x;
      qy = y0 + dy * t - c1y;
      d1 = qx * qx + qy * qy;
      t = ((c2x - x0) * dx + (c2y - y0) * dy) * inv;
      if (t < 0) t = 0; else if (t > 1) t = 1;
      qx = x0 + dx * t - c2x;
      qy = y0 + dy * t - c2y;
      d2 = qx * qx + qy * qy;
    }
    if (depth >= 6 || (d1 <= TRAIL_TOL_SQ && d2 <= TRAIL_TOL_SQ)) {
      var len = Math.sqrt(cl2);
      if (len < 0.15) return;
      if (len > this._glPxLeft) {
        this._glPxLeft = 0;
        return;
      }
      this._glPushTrailSegment(x0, y0, x1, y1, len);
      return;
    }
    var ax = (x0 + c1x) * 0.5;
    var ay = (y0 + c1y) * 0.5;
    var bx = (c1x + c2x) * 0.5;
    var by = (c1y + c2y) * 0.5;
    var cx2 = (c2x + x1) * 0.5;
    var cy2 = (c2y + y1) * 0.5;
    var abx = (ax + bx) * 0.5;
    var aby = (ay + by) * 0.5;
    var bcx = (bx + cx2) * 0.5;
    var bcy = (by + cy2) * 0.5;
    var mx = (abx + bcx) * 0.5;
    var my = (aby + bcy) * 0.5;
    this._glEmitCubic(x0, y0, ax, ay, abx, aby, mx, my, depth + 1);
    this._glEmitCubic(mx, my, bcx, bcy, cx2, cy2, x1, y1, depth + 1);
  };

  Renderer.prototype._glAppendTrail = function (p, r, g, b, cx, cy, scale, w, h) {
    var t = p.trail;
    var xs = t.xs;
    var ys = t.ys;
    var vxs = t.vxs;
    var vys = t.vys;
    var ts = t.ts;
    var hasMotion = !!(vxs && vys && ts);
    var cap = t.cap;
    var head = t.head;
    var last = t.len - 1;
    var ib = head + last;
    if (ib >= cap) ib -= cap;
    var bx = cx + xs[ib] * scale;
    var by = cy - ys[ib] * scale;
    var bvx = hasMotion ? vxs[ib] : 0;
    var bvy = hasMotion ? vys[ib] : 0;
    var bt = hasMotion ? ts[ib] : NaN;
    this._glTrailR = r;
    this._glTrailG = g;
    this._glTrailB = b;
    this._glTrailW = w;
    this._glTrailH = h;
    var segLeft = this._glSegLeft;
    var pxLeft = this._glPxLeft;
    var count = this._glTrailCount;
    var data = this._trailData;
    for (var k = last - 1; k >= 0; k--) {
      if (segLeft <= 0 || pxLeft <= 0) break;
      var ia = head + k;
      if (ia >= cap) ia -= cap;
      var ax = cx + xs[ia] * scale;
      var ay = cy - ys[ia] * scale;
      var avx = hasMotion ? vxs[ia] : 0;
      var avy = hasMotion ? vys[ia] : 0;
      var at = hasMotion ? ts[ia] : NaN;
      var dt = bt - at;
      // ts is only written together with finite velocities, so dt > 0 and
      // finite is enough to trust the Hermite metadata.
      if (dt > 0 && dt < Infinity) {
        var third = scale * dt / 3;
        var c1x = ax + avx * third;
        var c1y = ay - avy * third;
        var c2x = bx - bvx * third;
        var c2y = by + bvy * third;
        var dx = bx - ax;
        var dy = by - ay;
        var cl2 = dx * dx + dy * dy;
        var flat = false;
        if (cl2 >= 1e-8) {
          // Control points project inside the chord and stay within the
          // screen tolerance -> the cubic needs no subdivision.
          var hx = c1x - ax;
          var hy = c1y - ay;
          var dot1 = hx * dx + hy * dy;
          var cr1 = hx * dy - hy * dx;
          hx = c2x - ax;
          hy = c2y - ay;
          var dot2 = hx * dx + hy * dy;
          var cr2 = hx * dy - hy * dx;
          var tolCl2 = TRAIL_TOL_SQ * cl2;
          flat = dot1 >= 0 && dot1 <= cl2 && dot2 >= 0 && dot2 <= cl2 &&
            cr1 * cr1 <= tolCl2 && cr2 * cr2 <= tolCl2;
        }
        if (flat) {
          var len = Math.sqrt(cl2);
          if (len >= 0.15) {
            if (len > pxLeft) {
              pxLeft = 0;
              break;
            }
            segLeft--;
            pxLeft -= len;
            if (!((ax < -3 && bx < -3) || (ax > w + 3 && bx > w + 3) ||
                (ay < -3 && by < -3) || (ay > h + 3 && by > h + 3))) {
              var idx = count * 8;
              data[idx] = ax;
              data[idx + 1] = ay;
              data[idx + 2] = bx;
              data[idx + 3] = by;
              data[idx + 4] = r;
              data[idx + 5] = g;
              data[idx + 6] = b;
              data[idx + 7] = 0.75;
              count++;
            }
          }
        } else {
          this._glSegLeft = segLeft;
          this._glPxLeft = pxLeft;
          this._glTrailCount = count;
          this._trailData = data;
          this._glEmitCubic(ax, ay, c1x, c1y, c2x, c2y, bx, by, 0);
          segLeft = this._glSegLeft;
          pxLeft = this._glPxLeft;
          count = this._glTrailCount;
          data = this._trailData;
        }
      } else {
        var ldx = bx - ax;
        var ldy = by - ay;
        var llen = Math.sqrt(ldx * ldx + ldy * ldy);
        if (llen >= 0.15) {
          if (llen > pxLeft) {
            pxLeft = 0;
            break;
          }
          segLeft--;
          pxLeft -= llen;
          if (!((ax < -3 && bx < -3) || (ax > w + 3 && bx > w + 3) ||
              (ay < -3 && by < -3) || (ay > h + 3 && by > h + 3))) {
            var lidx = count * 8;
            data[lidx] = ax;
            data[lidx + 1] = ay;
            data[lidx + 2] = bx;
            data[lidx + 3] = by;
            data[lidx + 4] = r;
            data[lidx + 5] = g;
            data[lidx + 6] = b;
            data[lidx + 7] = 0.75;
            count++;
          }
        }
      }
      bx = ax;
      by = ay;
      bvx = avx;
      bvy = avy;
      bt = at;
    }
    this._glSegLeft = segLeft;
    this._glPxLeft = pxLeft;
    this._glTrailCount = count;
    this._trailData = data;
  };

  Renderer.prototype.renderParticlesGL = function (particles) {
    var gl = this.gl;
    var gs = this.glState;
    var vp = this.viewport;
    if (!gl || !gs || !vp || this._glLost || this._glFailed) return;
    var pcanvas = this.pcanvas;
    var pw = pcanvas.width;
    var ph = pcanvas.height;
    if (!(pw > 0 && ph > 0)) return;
    gl.viewport(0, 0, pw, ph);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.SCISSOR_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    var n = particles.length;
    if (!n) return;

    var scale = vp.scale;
    var cx = vp.cx;
    var cy = vp.cy;
    var vw = vp.w;
    var vh = vp.h;
    var trailsOn = !!this.options.trails;
    var arrowsOn = !!this.options.velocity;
    var detail = this.detail;
    var segBudget = trailsOn ? Math.floor(MAX_SEGMENTS * detail / n) : 0;
    var pxBudget = trailsOn ? MAX_TRAIL_PX * detail / n : 0;
    var trailOn = segBudget >= 1 && pxBudget >= 4;

    var glyphData = this._glyphData;
    var needGlyph = n * 8 + 8;
    if (glyphData.length < needGlyph) {
      glyphData = new Float32Array(needGlyph + (needGlyph >> 2) + 64);
      this._glyphData = glyphData;
    }
    var arrowData = this._arrowData;
    if (arrowsOn) {
      var needArrow = n * 5 + 5;
      if (arrowData.length < needArrow) {
        arrowData = new Float32Array(needArrow + (needArrow >> 2) + 64);
        this._arrowData = arrowData;
      }
    }
    if (trailOn) {
      var expected = n * segBudget * 8;
      if (this._trailData.length < expected) {
        this._trailData = new Float32Array(expected + (expected >> 2) + 64);
      }
    }
    this._glTrailCount = 0;
    var glyphCount = 0;
    var arrowCount = 0;
    var cache = this._colorCache;
    var defaultColor = [1, 0.3529, 0.3725];
    var selected = null;
    var i, p, sx, sy, rgb, go, ao, vsq, speed, alen, margin, colStr;
    for (i = 0; i < n; i++) {
      p = particles[i];
      sx = cx + p.x * scale;
      sy = cy - p.y * scale;
      if (p.id === this.selectedParticleId) selected = p;
      colStr = p.color;
      rgb = cache[colStr];
      if (!rgb) {
        rgb = parseCssColor(colStr, defaultColor);
        cache[colStr] = rgb;
      }
      if (trailOn && p.trail.len > 1) {
        this._glSegLeft = segBudget;
        this._glPxLeft = pxBudget;
        this._glAppendTrail(p, rgb[0], rgb[1], rgb[2], cx, cy, scale, vw, vh);
      }
      if (sx > -13 && sx < vw + 13 && sy > -13 && sy < vh + 13) {
        go = glyphCount * 8;
        glyphData[go] = sx;
        glyphData[go + 1] = sy;
        glyphData[go + 2] = 0;
        glyphData[go + 3] = 0;
        glyphData[go + 4] = rgb[0];
        glyphData[go + 5] = rgb[1];
        glyphData[go + 6] = rgb[2];
        glyphData[go + 7] = 1;
        glyphCount++;
      }
      if (arrowsOn) {
        vsq = p.vx * p.vx + p.vy * p.vy;
        if (vsq > 1e-12) {
          speed = Math.sqrt(vsq);
          alen = 14 + speed * 4;
          if (alen > 46) alen = 46;
          margin = alen + 4;
          if (sx > -margin && sx < vw + margin && sy > -margin && sy < vh + margin) {
            ao = arrowCount * 5;
            arrowData[ao] = sx;
            arrowData[ao + 1] = sy;
            arrowData[ao + 2] = p.vx / speed;
            arrowData[ao + 3] = -p.vy / speed;
            arrowData[ao + 4] = alen;
            arrowCount++;
          }
        }
      }
    }

    var accent = cache[this.accent];
    if (!accent) {
      accent = parseCssColor(this.accent, [1, 0.41, 0]);
      cache[this.accent] = accent;
    }
    var selData = this._selData;
    var hasSel = false;
    if (selected) {
      var ssx = cx + selected.x * scale;
      var ssy = cy - selected.y * scale;
      if (ssx > -13 && ssx < vw + 13 && ssy > -13 && ssy < vh + 13) {
        var ink = cache[this.ink];
        if (!ink) {
          ink = parseCssColor(this.ink, [0.11, 0.12, 0.14]);
          cache[this.ink] = ink;
        }
        selData[0] = ssx;
        selData[1] = ssy;
        selData[2] = 1;
        selData[3] = 0;
        selData[4] = ink[0];
        selData[5] = ink[1];
        selData[6] = ink[2];
        selData[7] = 1;
        hasSel = true;
      }
    }
    var uPixel = (vw / pw + vh / ph) * 0.5;
    if (!(uPixel > 0)) uPixel = 1;

    if (this._glTrailCount > 0) {
      this._glUpload("trail", gs.trailBuf, this._trailData, this._glTrailCount * 8);
      gl.disable(gl.BLEND);
      gl.useProgram(gs.progTrail);
      gl.uniform2f(gs.uTrailRes, vw, vh);
      gl.uniform1f(gs.uTrailPad, 1 + uPixel);
      gl.uniform1f(gs.uTrailHalf, 1);
      gl.uniform1f(gs.uTrailPixel, uPixel);
      gl.bindVertexArray(gs.trailVao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this._glTrailCount);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (glyphCount > 0) {
      this._glUpload("glyph", gs.glyphBuf, glyphData, glyphCount * 8);
      gl.useProgram(gs.progGlyph);
      gl.uniform2f(gs.uGlyphRes, vw, vh);
      gl.uniform1f(gs.uGlyphPixel, uPixel);
      gl.bindVertexArray(gs.glyphVao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, glyphCount);
    }
    if (arrowCount > 0) {
      this._glUpload("arrow", gs.arrowBuf, arrowData, arrowCount * 5);
      gl.useProgram(gs.progArrow);
      gl.uniform2f(gs.uArrowRes, vw, vh);
      gl.uniform1f(gs.uArrowPixel, uPixel);
      gl.uniform1f(gs.uArrowPad, 2 + uPixel);
      gl.uniform1f(gs.uArrowHead, HEAD);
      gl.uniform3f(gs.uArrowColor, accent[0], accent[1], accent[2]);
      gl.bindVertexArray(gs.arrowVao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, arrowCount);
    }
    if (hasSel) {
      this._glUpload("sel", gs.selBuf, selData, 8);
      gl.useProgram(gs.progGlyph);
      gl.uniform2f(gs.uGlyphRes, vw, vh);
      gl.uniform1f(gs.uGlyphPixel, uPixel);
      gl.bindVertexArray(gs.selVao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
    }
    gl.bindVertexArray(null);
  };

  // Trail resolution follows the measured frame time: it drops while frames
  // are being missed and recovers slowly once there is headroom. Only the
  // history length shrinks; the remaining trajectory stays geometrically exact.
  Renderer.prototype.adapt = function (frameMs) {
    this.frameAvg = this.frameAvg ? this.frameAvg * 0.94 + frameMs * 0.06 : frameMs;
    var d = this.detail;
    if (this.frameAvg > 32) d *= 0.96;
    else if (this.frameAvg < 25) d *= 1.01;
    this.detail = clamp(d, 0.4, 2);
  };

  Renderer.prototype.renderParticles = function (particles) {
    if (this.gl) {
      this.renderParticlesGL(particles);
      return;
    }
    this.renderParticles2D(particles);
  };

  // Canvas2D fallback used when WebGL2 is unavailable. Paths are batched per
  // colour; trail history is truncated to the segment budget instead of being
  // decimated by a stride, so every drawn sample is kept.
  Renderer.prototype.renderParticles2D = function (particles) {
    var vp = this.viewport;
    var ctx = this.pctx;
    if (!vp || !ctx) return;
    ctx.setTransform(this.pxW / vp.w, 0, 0, this.pxH / vp.h, 0, 0);
    ctx.clearRect(0, 0, vp.w, vp.h);

    var n = particles.length;
    if (!n) return;

    var scale = vp.scale;
    var cx = vp.cx;
    var cy = vp.cy;
    var w = vp.w;
    var h = vp.h;
    var trails = this.options.trails;
    var arrows = this.options.velocity;
    var segBudget = Math.max(2, Math.floor(MAX_SEGMENTS * this.detail / n));
    var pxBudget = TRAIL_2D_PX * this.detail / n;
    var groups = {};
    var arrowPath = null;
    var selected = null;
    var i, k, g, p, t, sx, sy, stepPx, count, start, maxPoints, idx, x, y, lastX, lastY, dx, dy, started, path;

    // Pass 1: trail, glyph and arrow geometry.
    for (i = 0; i < n; i++) {
      p = particles[i];
      g = groups[p.color];
      if (!g) {
        g = groups[p.color] = { trails: [new Path2D()], segs: 0, dot: new Path2D(), ring: new Path2D() };
      }
      sx = cx + p.x * scale;
      sy = cy - p.y * scale;
      if (p.id === this.selectedParticleId) selected = p;

      t = p.trail;
      if (trails && t.len > 1) {
        // Speed is conserved, so the last step stands for the whole trail.
        idx = (t.head + t.len - 2) % t.cap;
        dx = p.x - t.xs[idx];
        dy = p.y - t.ys[idx];
        stepPx = Math.sqrt(dx * dx + dy * dy) * scale;
        count = Math.floor(pxBudget / (stepPx > 0.01 ? stepPx : 0.01));
        if (count < 2) count = 2;
        if (count > t.len) count = t.len;
        maxPoints = Math.max(2, Math.floor(segBudget) + 1);
        if (count > maxPoints) count = maxPoints;
        start = t.len - count;
        if (g.segs >= TRAIL_CHUNK) {
          g.trails.push(new Path2D());
          g.segs = 0;
        }
        path = g.trails[g.trails.length - 1];
        lastX = 0;
        lastY = 0;
        started = false;
        for (k = 0; k < count; k++) {
          idx = (t.head + start + k) % t.cap;
          x = cx + t.xs[idx] * scale;
          y = cy - t.ys[idx] * scale;
          if (!started) {
            path.moveTo(x, y);
            started = true;
          } else {
            dx = x - lastX;
            dy = y - lastY;
            if (dx * dx + dy * dy < 0.09) continue; // closer than 0.3 px
            path.lineTo(x, y);
            g.segs++;
          }
          lastX = x;
          lastY = y;
        }
        if (!started) {
          path.moveTo(sx, sy);
        }
      }

      if (sx < -30 || sx > w + 30 || sy < -30 || sy > h + 30) continue;

      g.dot.moveTo(sx + DOT_R, sy);
      g.dot.arc(sx, sy, DOT_R, 0, TAU);
      g.ring.moveTo(sx + RING_R, sy);
      g.ring.arc(sx, sy, RING_R, 0, TAU);

      if (!arrows) continue;
      var speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (speed > 1e-6) {
        if (!arrowPath) arrowPath = new Path2D();
        var len = Math.min(46, 14 + speed * 4);
        var ux = p.vx / speed;
        var uy = -p.vy / speed; // screen y points down
        var tipX = sx + ux * len;
        var tipY = sy + uy * len;
        var baseX = tipX - ux * HEAD;
        var baseY = tipY - uy * HEAD;
        // Shaft and head are filled shapes: a fill is far cheaper to
        // rasterise than thousands of separate strokes.
        var px = -uy * SHAFT_HALF;
        var py = ux * SHAFT_HALF;
        arrowPath.moveTo(sx + ux * 7 + px, sy + uy * 7 + py);
        arrowPath.lineTo(baseX + px, baseY + py);
        arrowPath.lineTo(baseX - px, baseY - py);
        arrowPath.lineTo(sx + ux * 7 - px, sy + uy * 7 - py);
        arrowPath.moveTo(tipX, tipY);
        arrowPath.lineTo(baseX - uy * HEAD / 2, baseY + ux * HEAD / 2);
        arrowPath.lineTo(baseX + uy * HEAD / 2, baseY - ux * HEAD / 2);
      }
    }

    // Pass 2: trails, halos and dots.
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (var color in groups) {
      g = groups[color];
      if (trails) {
        ctx.globalAlpha = 0.75;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        for (k = 0; k < g.trails.length; k++) ctx.stroke(g.trails[k]);
      }
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      ctx.stroke(g.ring);
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.fill(g.dot);
    }

    if (arrowPath) {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = this.accent;
      ctx.fill(arrowPath);
      ctx.globalAlpha = 1;
    }
    if (selected) {
      sx = cx + selected.x * scale;
      sy = cy - selected.y * scale;
      ctx.strokeStyle = this.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, RING_R, 0, TAU);
      ctx.stroke();
    }
  };

  global.Renderer = Renderer;
})(window);
