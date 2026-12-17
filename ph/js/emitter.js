/*
 * emitter.js - creates particle groups for single / beam / fan / random modes.
 */
(function (global) {
  "use strict";

  function rad(deg) { return deg * Math.PI / 180; }

  function Emitter(options) {
    this.x = options.x;
    this.y = options.y;
    this.speed = options.speed;
    this.angle = options.angle;        // degrees, screen convention
    this.q = options.q;
    this.m = options.m;
    this.color = options.color;
    this.count = options.count;
    this.mode = options.mode || "single";
    this.fanSpread = options.fanSpread || 60;
    this.beamWidth = options.beamWidth || 40;
    this.speedJitter = options.speedJitter || 0; // 0..1
  }

  // Returns an array of config objects ready for new Particle(...).
  Emitter.prototype.generate = function () {
    var out = [];
    var base = rad(this.angle);
    var count = Math.max(1, Math.floor(this.count));

    for (var i = 0; i < count; i++) {
      var angle = base;
      var px = this.x;
      var py = this.y;
      var speed = this.speed;

      if (this.mode === "fan") {
        var t = count === 1 ? 0.5 : i / (count - 1);
        angle = base + rad((t - 0.5) * this.fanSpread);
      } else if (this.mode === "beam") {
        var offset = count === 1 ? 0 : (i / (count - 1) - 0.5) * this.beamWidth;
        // Offset perpendicular to the velocity direction.
        px += -Math.sin(base) * offset;
        py += Math.cos(base) * offset;
      } else if (this.mode === "random") {
        angle = base + rad((Math.random() - 0.5) * 360);
      }

      if (this.speedJitter > 0 && this.mode !== "single") {
        speed *= 1 + (Math.random() * 2 - 1) * this.speedJitter;
      }

      out.push({
        x: px, y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        q: this.q, m: this.m, color: this.color
      });
    }
    return out;
  };

  global.Emitter = Emitter;
})(window);
