/*
 * vector.js - minimal 2D vector helpers.
 * Coordinate system matches the SVG canvas: x right, y down.
 */
(function (global) {
  "use strict";

  var Vector = {
    create: function (x, y) { return { x: x || 0, y: y || 0 }; },
    add: function (a, b) { return { x: a.x + b.x, y: a.y + b.y }; },
    sub: function (a, b) { return { x: a.x - b.x, y: a.y - b.y }; },
    scale: function (a, s) { return { x: a.x * s, y: a.y * s }; },
    length: function (a) { return Math.sqrt(a.x * a.x + a.y * a.y); },
    normalize: function (a) {
      var l = Vector.length(a);
      return l > 1e-9 ? { x: a.x / l, y: a.y / l } : { x: 0, y: 0 };
    },
    // Rotate clockwise on screen (y-down) for positive angle.
    rotate: function (a, angle) {
      var c = Math.cos(angle), s = Math.sin(angle);
      return { x: a.x * c - a.y * s, y: a.x * s + a.y * c };
    },
    fromPolar: function (speed, angleRad) {
      return { x: speed * Math.cos(angleRad), y: speed * Math.sin(angleRad) };
    }
  };

  global.Vector = Vector;
})(window);
