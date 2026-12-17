/*
 * viewport.js - mapping between plane coordinates (x right, y up, origin at
 * the centre of the stage) and SVG viewBox pixels (x right, y down).
 */
(function (global) {
  "use strict";

  function Viewport(w, h) {
    this.w = w;
    this.h = h;
    this.scale = 50;   // pixels per unit
    this.minScale = 5;
    this.maxScale = 400;
    this.cx = w / 2;   // screen position of the origin
    this.cy = h / 2;
  }

  Viewport.prototype.toScreen = function (x, y) {
    return { x: this.cx + x * this.scale, y: this.cy - y * this.scale };
  };

  Viewport.prototype.toWorld = function (sx, sy) {
    return { x: (sx - this.cx) / this.scale, y: (this.cy - sy) / this.scale };
  };

  // Visible plane, optionally grown by a margin in world units.
  Viewport.prototype.bounds = function (margin) {
    var m = margin || 0;
    return {
      x0: -this.cx / this.scale - m,
      x1: (this.w - this.cx) / this.scale + m,
      y0: (this.cy - this.h) / this.scale - m,
      y1: this.cy / this.scale + m
    };
  };

  // Zoom by factor while keeping the plane point under (sx, sy) fixed.
  Viewport.prototype.zoomAt = function (factor, sx, sy) {
    var anchor = this.toWorld(sx, sy);
    this.scale = Math.max(this.minScale, Math.min(this.maxScale, this.scale * factor));
    this.cx = sx - anchor.x * this.scale;
    this.cy = sy + anchor.y * this.scale;
  };

  Viewport.prototype.reset = function () {
    this.scale = 50;
    this.cx = this.w / 2;
    this.cy = this.h / 2;
  };

  // New stage size; the origin stays in the middle of the stage.
  Viewport.prototype.resize = function (w, h) {
    this.cx += (w - this.w) / 2;
    this.cy += (h - this.h) / 2;
    this.w = w;
    this.h = h;
  };

  // Largest "nice" step (1, 2 or 5 times a power of ten) that spans at
  // least targetPx pixels.
  Viewport.prototype.niceStep = function (targetPx) {
    var raw = targetPx / this.scale;
    var exp = Math.floor(Math.log(raw) / Math.LN10);
    var base = Math.pow(10, exp);
    var norm = raw / base;
    var mult = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
    return mult * base;
  };

  Viewport.prototype.minorStep = function (major) {
    var exp = Math.floor(Math.log(major) / Math.LN10 + 1e-9);
    var mant = Math.round(major / Math.pow(10, exp));
    return mant === 2 ? major / 2 : major / 5;
  };

  global.Viewport = Viewport;
})(window);
