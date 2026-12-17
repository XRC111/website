/*
 * particle.js - charged particle state and numerical integrator.
 *
 * Plane coordinates: x right, y up, B perpendicular to the plane
 * (positive = out of the page). The force is
 *     F = q (E + v x B) + m g
 * so the magnetic part is a pure rotation of the velocity. The motion under
 * constant B and constant acceleration is solved in closed form: uniform B
 * gives an exact rotation (with its drift when E or g is present), B = 0
 * gives an exact parabola. Region/expression fields are advanced with a
 * 4th-order commutator-free Magnus step built from two of those exact flows
 * at Gauss nodes, dynamic fields are substepped, and piecewise fields are
 * split at their jump times. Standard SI units are assumed.
 */
(function (global) {
  "use strict";

  var nextId = 1;
  var MAX_SUBSTEPS = 4096;
  var GRAVITY = 9.80665; // m/s^2, conventional standard gravity (exact value)
  var FIELD_TIME_STEP = 0.002; // s, upper substep for smoothly varying E/B
  var FIELD_SPATIAL_STEP = 0.02; // world units of travel per substep
  // Extra trail samples are laid down whenever the velocity turns by more than
  // this angle, so fast curved motion is drawn from short smooth pieces while
  // the final physical state is untouched.
  var MAX_TRAIL_TURN = Math.PI / 12;
  var COS_TRAIL_TURN_SQ = Math.cos(MAX_TRAIL_TURN) * Math.cos(MAX_TRAIL_TURN);
  var MAX_TRAIL_SAMPLES = 512;

  // 4th-order commutator-free Magnus coefficients (two Gauss nodes):
  //   exp(h (w1 M1 + w2 M2)) exp(h (w2 M1 + w1 M2)) with w1 + w2 = 1/2.
  // Normalized to a step of h/2, the weights below sum to one.
  var SQRT3 = Math.sqrt(3);
  var GAUSS_C1 = 0.5 - SQRT3 / 6;
  var GAUSS_C2 = 0.5 + SQRT3 / 6;
  var CF4_W1 = (3 - 2 * SQRT3) / 6;
  var CF4_W2 = (3 + 2 * SQRT3) / 6;

  // Scratch records reused by every substep (integrate never re-enters).
  var FIELD_POINT = { region: null, omega: 0, ax: 0, ay: 0, expr: false };
  var FIELD_NODE2 = { region: null, omega: 0, ax: 0, ay: 0, expr: false };
  var NODE_STATE1 = { x: 0, y: 0, vx: 0, vy: 0 };
  var NODE_STATE2 = { x: 0, y: 0, vx: 0, vy: 0 };
  var TRAIL_STATE = { x: 0, y: 0, vx: 0, vy: 0 };

  function nanFilled(arr) {
    for (var i = 0; i < arr.length; i++) arr[i] = NaN;
    return arr;
  }

  // Ring buffer of trail points. Each point also carries the velocity and
  // time when available (NaN otherwise) for accurate Hermite drawing.
  function Trail(max) {
    this.max = Math.max(2, max | 0);
    this.cap = Math.min(this.max, 64);
    this.xs = new Float64Array(this.cap);
    this.ys = new Float64Array(this.cap);
    this.vxs = new Float32Array(this.cap);
    this.vys = new Float32Array(this.cap);
    this.ts = nanFilled(new Float64Array(this.cap));
    this.head = 0;
    this.len = 0;
  }

  Trail.prototype.push = function (x, y, vx, vy, t) {
    if (this.len === this.cap) {
      if (this.cap < this.max) this.grow(Math.min(this.max, this.cap * 2));
      else {
        this.head = (this.head + 1) % this.cap;
        this.len--;
      }
    }
    var i = (this.head + this.len) % this.cap;
    this.xs[i] = x;
    this.ys[i] = y;
    if (vx !== undefined && t !== undefined &&
        isFinite(vx) && isFinite(vy) && isFinite(t)) {
      this.vxs[i] = vx;
      this.vys[i] = vy;
      this.ts[i] = t;
    } else {
      this.ts[i] = NaN;
    }
    this.len++;
  };

  Trail.prototype.setLastMotion = function (vx, vy, t) {
    if (this.len === 0) return;
    var i = (this.head + this.len - 1) % this.cap;
    if (isFinite(vx) && isFinite(vy) && isFinite(t)) {
      this.vxs[i] = vx;
      this.vys[i] = vy;
      this.ts[i] = t;
    } else {
      this.ts[i] = NaN;
    }
  };

  Trail.prototype.clear = function () {
    this.head = 0;
    this.len = 0;
  };

  Trail.prototype.grow = function (cap) {
    var xs = new Float64Array(cap);
    var ys = new Float64Array(cap);
    var vxs = new Float32Array(cap);
    var vys = new Float32Array(cap);
    var ts = nanFilled(new Float64Array(cap));
    for (var k = 0; k < this.len; k++) {
      var i = (this.head + k) % this.cap;
      xs[k] = this.xs[i];
      ys[k] = this.ys[i];
      vxs[k] = this.vxs[i];
      vys[k] = this.vys[i];
      ts[k] = this.ts[i];
    }
    this.xs = xs;
    this.ys = ys;
    this.vxs = vxs;
    this.vys = vys;
    this.ts = ts;
    this.cap = cap;
    this.head = 0;
  };

  Trail.prototype.setMax = function (max) {
    max = Math.max(2, max | 0);
    this.max = max;
    if (this.cap <= max) return;
    var keep = Math.min(this.len, max);
    var xs = new Float64Array(max);
    var ys = new Float64Array(max);
    var vxs = new Float32Array(max);
    var vys = new Float32Array(max);
    var ts = nanFilled(new Float64Array(max));
    for (var k = 0; k < keep; k++) {
      var i = (this.head + this.len - keep + k) % this.cap;
      xs[k] = this.xs[i];
      ys[k] = this.ys[i];
      vxs[k] = this.vxs[i];
      vys[k] = this.vys[i];
      ts[k] = this.ts[i];
    }
    this.xs = xs;
    this.ys = ys;
    this.vxs = vxs;
    this.vys = vys;
    this.ts = ts;
    this.cap = max;
    this.head = 0;
    this.len = keep;
  };

  function Particle(config) {
    this.id = "p" + (nextId++);
    this.x = config.x;
    this.y = config.y;
    this.vx = config.vx || 0;
    this.vy = config.vy || 0;
    this.q = typeof config.q === "number" ? config.q : 1;
    this.m = config.m > 0 ? config.m : 1;
    this.color = config.color || "#ff5a5f";
    this.trail = new Trail(64);
    this.trail.push(this.x, this.y);
    this.alive = true;
    this.age = 0;
    this.currentB = 0;
    this.currentEx = 0;
    this.currentEy = 0;
    this.currentRegion = null;
  }

  Particle.prototype.speed = function () {
    return Math.sqrt(this.vx * this.vx + this.vy * this.vy);
  };

  // Exact advance of (x, y, vx, vy) over h seconds under constant
  // omega = q B / m and constant acceleration (ax, ay). The closed-form
  // coefficients are written to stay finite and cancellation-free as
  // omega -> 0, so the full double precision is kept for any B.
  function affineStep(s, h, omega, ax, ay) {
    var vx0 = s.vx;
    var vy0 = s.vy;
    if (omega === 0) {
      s.x += (vx0 + 0.5 * ax * h) * h;
      s.y += (vy0 + 0.5 * ay * h) * h;
      s.vx = vx0 + ax * h;
      s.vy = vy0 + ay * h;
      return;
    }
    // With theta = omega h and J(u, v) = (v, -u):
    //   v1 = v0 + (cos t - 1) v0 + sin t J v0 + cB J a + cA a
    //   r1 = r0 + cA v0 + cB J v0 + cD a + cE J a
    var theta = omega * h;
    var half = theta * 0.5;
    var th2;
    var sincH;
    if (Math.abs(half) < 1e-4) {
      th2 = half * half;
      sincH = 1 - th2 / 6 + th2 * th2 / 120;
    } else {
      sincH = Math.sin(half) / half;
    }
    var cosT = Math.cos(theta);
    var sinT = Math.sin(theta);
    var cA = h * Math.cos(half) * sincH;          // sin(theta) / omega
    var cB = h * half * sincH * sincH;            // (1 - cos(theta)) / omega
    var cD = 0.5 * h * h * sincH * sincH;         // cB / omega
    th2 = theta * theta;
    var cE;
    if (Math.abs(theta) < 0.1) {
      cE = h * h * theta *
        (1 / 6 - th2 / 120 + th2 * th2 / 5040 - th2 * th2 * th2 / 362880);
    } else {
      cE = h * (h - cA) / theta;                  // (h - sin(theta)/omega) / omega
    }
    s.x += cA * vx0 + cB * vy0 + cD * ax + cE * ay;
    s.y += cA * vy0 - cB * vx0 + cD * ay - cE * ax;
    s.vx = vx0 + (cosT - 1) * vx0 + sinT * vy0 + cB * ay + cA * ax;
    s.vy = vy0 + (cosT - 1) * vy0 - sinT * vx0 - cB * ax + cA * ay;
  }

  function locateRegion(model, x, y) {
    if (model.regionAt) return model.regionAt(x, y);
    var labels = model.labels;
    if (!labels) return null;
    var nx = model.nx;
    var ny = model.ny;
    var ci = Math.floor((x - model.x0) / model.cellX);
    var cj = Math.floor((y - model.y0) / model.cellY);
    if (ci < 0) ci = 0; else if (ci >= nx) ci = nx - 1;
    if (cj < 0) cj = 0; else if (cj >= ny) cj = ny - 1;
    return model.regions[labels[cj * nx + ci]] || null;
  }

  // Sample E and B at one point. out.omega = q B / m and (out.ax, out.ay)
  // are the acceleration components including gravity; out.expr reports
  // whether any field expression (not just a numeric region B) was used.
  function sampleField(model, x, y, t, qm, g, out) {
    var region = locateRegion(model, x, y);
    var cfg = region && region.field;
    var B = region ? region.B : 0;
    var Ex = 0;
    var Ey = 0;
    var expr = false;
    if (cfg) {
      if (cfg.bSpec) { B = cfg.bSpec.fn(x, y, t); expr = true; }
      if (cfg.exSpec) { Ex = cfg.exSpec.fn(x, y, t); expr = true; }
      if (cfg.eySpec) { Ey = cfg.eySpec.fn(x, y, t); expr = true; }
    }
    out.region = region;
    out.omega = qm * B;
    out.ax = qm * Ex;
    out.ay = qm * Ey - g;
    out.expr = expr;
  }

  // Advance by dt seconds. E, B and their optional expressions are sampled
  // from the region model; uniform fields are propagated analytically.
  Particle.prototype.integrate = function (dt, model, bounds, trailLength, options) {
    if (!this.alive || !(dt > 0)) return;
    options = options || {};
    var fieldTime = typeof options.time === "number" ? options.time : 0;
    var gravity = !!options.gravity;
    var g = gravity ? GRAVITY : 0;
    var startX = this.x;
    var startY = this.y;
    var startVx = this.vx;
    var startVy = this.vy;
    var trailLastVx = startVx;
    var trailLastVy = startVy;
    var trailSamples = 0;
    this.trail.setLastMotion(startVx, startVy, fieldTime);

    // The grid is read once here; region lookups go through regionAt, which
    // resolves points on curve boundaries by the exact curve signs.
    var labels = model.labels;
    var regions = model.regions;
    var qm = this.q / this.m;

    var region = labels ? locateRegion(model, this.x, this.y) : null;
    var cfg = region && region.field;
    var B = region ? region.B : 0;
    var Ex = 0;
    var Ey = 0;
    if (cfg) {
      if (cfg.bSpec) B = cfg.bSpec.fn(this.x, this.y, fieldTime);
      if (cfg.exSpec) Ex = cfg.exSpec.fn(this.x, this.y, fieldTime);
      if (cfg.eySpec) Ey = cfg.eySpec.fn(this.x, this.y, fieldTime);
    }
    this.currentB = B;
    this.currentEx = Ex;
    this.currentEy = Ey;
    this.currentRegion = region;

    // Substeps keep region-boundary sampling and expression fields accurate.
    // They depend only on the particle's motion and the field, never on the
    // viewport: panning or zooming during a run must not change the result.
    var v = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    var accel = Math.abs(qm) * Math.sqrt(Ex * Ex + Ey * Ey) + g;
    var hasCurves = !!(model.curves && model.curves.length);
    var hasSpatial = !!model.hasSpatialFields;
    if (!hasSpatial && model.hasSpatialFields === undefined) {
      for (var ri = 0; ri < regions.length; ri++) {
        var rf = regions[ri] && regions[ri].field;
        if (rf && ((rf.bSpec && rf.bSpec.spatial) ||
            (rf.exSpec && rf.exSpec.spatial) ||
            (rf.eySpec && rf.eySpec.spatial))) {
          hasSpatial = true;
          break;
        }
      }
    }
    var steps = 1;
    if (model.hasDynamicFields) {
      steps = Math.max(steps, Math.ceil(dt / FIELD_TIME_STEP));
    }
    if (hasCurves || hasSpatial) {
      var travel = v * dt + 0.5 * accel * dt * dt;
      steps = Math.max(steps, Math.ceil(travel / FIELD_SPATIAL_STEP));
    }
    if (steps > MAX_SUBSTEPS) steps = MAX_SUBSTEPS;
    var baseH = dt / steps;
    var tEnd = fieldTime + dt;
    var t = fieldTime;
    var iter = 0;
    var tNext, rem, h, tm, xm, ym, nextBreak, db, tol;
    var omM, axM, ayM, omY, axY, ayY, omX, axX, ayX;

    while (t < tEnd) {
      rem = tEnd - t;
      h = baseH < rem ? baseH : rem;
      if (model.hasDynamicFields && labels && iter < MAX_SUBSTEPS - 1) {
        // Piecewise fields report their next jump; never step across it.
        region = locateRegion(model, this.x, this.y);
        cfg = region && region.field;
        nextBreak = Infinity;
        if (cfg) {
          if (cfg.bSpec && cfg.bSpec.nextBreak) {
            db = cfg.bSpec.nextBreak(t);
            if (db < nextBreak) nextBreak = db;
          }
          if (cfg.exSpec && cfg.exSpec.nextBreak) {
            db = cfg.exSpec.nextBreak(t);
            if (db < nextBreak) nextBreak = db;
          }
          if (cfg.eySpec && cfg.eySpec.nextBreak) {
            db = cfg.eySpec.nextBreak(t);
            if (db < nextBreak) nextBreak = db;
          }
        }
        if (nextBreak !== Infinity) {
          db = nextBreak - t;
          tol = 1e-12 * Math.max(1, Math.abs(t));
          if (db > tol && db < h) h = db;
        }
      }
      tNext = t + h;
      if (tNext >= tEnd) { h = rem; tNext = tEnd; }
      if (!(h > 0)) break;

      // Fields over this substep: probe the midpoint first. Constant fields
      // take one exact step; expression fields use a 4th-order commutator-free
      // Magnus step built from two exact affine propagations at Gauss nodes.
      tm = t + h * 0.5;
      xm = this.x + this.vx * h * 0.5;
      ym = this.y + this.vy * h * 0.5;
      sampleField(model, xm, ym, tm, qm, g, FIELD_POINT);
      if (!FIELD_POINT.expr) {
        affineStep(this, h, FIELD_POINT.omega, FIELD_POINT.ax, FIELD_POINT.ay);
      } else {
        omM = FIELD_POINT.omega;
        axM = FIELD_POINT.ax;
        ayM = FIELD_POINT.ay;
        NODE_STATE1.x = this.x;
        NODE_STATE1.y = this.y;
        NODE_STATE1.vx = this.vx;
        NODE_STATE1.vy = this.vy;
        affineStep(NODE_STATE1, GAUSS_C1 * h, omM, axM, ayM);
        sampleField(model, NODE_STATE1.x, NODE_STATE1.y, t + GAUSS_C1 * h, qm, g, FIELD_POINT);
        NODE_STATE2.x = this.x;
        NODE_STATE2.y = this.y;
        NODE_STATE2.vx = this.vx;
        NODE_STATE2.vy = this.vy;
        affineStep(NODE_STATE2, GAUSS_C2 * h, omM, axM, ayM);
        sampleField(model, NODE_STATE2.x, NODE_STATE2.y, t + GAUSS_C2 * h, qm, g, FIELD_NODE2);
        omY = CF4_W2 * FIELD_POINT.omega + CF4_W1 * FIELD_NODE2.omega;
        axY = CF4_W2 * FIELD_POINT.ax + CF4_W1 * FIELD_NODE2.ax;
        ayY = CF4_W2 * FIELD_POINT.ay + CF4_W1 * FIELD_NODE2.ay;
        omX = CF4_W1 * FIELD_POINT.omega + CF4_W2 * FIELD_NODE2.omega;
        axX = CF4_W1 * FIELD_POINT.ax + CF4_W2 * FIELD_NODE2.ax;
        ayX = CF4_W1 * FIELD_POINT.ay + CF4_W2 * FIELD_NODE2.ay;
        affineStep(this, 0.5 * h, omY, axY, ayY);
        affineStep(this, 0.5 * h, omX, axX, ayX);
      }
      this.age += h;
      t = tNext;
      iter++;

      if (this.x < bounds.x0 || this.x > bounds.x1 || this.y < bounds.y0 || this.y > bounds.y1) {
        this.alive = false;
        break;
      }
      if (tNext < tEnd && trailSamples < MAX_TRAIL_SAMPLES) {
        var v0sq = trailLastVx * trailLastVx + trailLastVy * trailLastVy;
        var v1sq = this.vx * this.vx + this.vy * this.vy;
        if (v0sq > 1e-24 && v1sq > 1e-24) {
          var tdot = trailLastVx * this.vx + trailLastVy * this.vy;
          if (tdot <= 0 || tdot * tdot < COS_TRAIL_TURN_SQ * v0sq * v1sq) {
            this.trail.push(this.x, this.y, this.vx, this.vy, t);
            trailLastVx = this.vx;
            trailLastVy = this.vy;
            trailSamples++;
          }
        }
      }
    }

    if (this.alive) {
      if (labels) {
        region = locateRegion(model, this.x, this.y);
        cfg = region && region.field;
        B = region ? region.B : 0;
        Ex = 0;
        Ey = 0;
        if (cfg) {
          if (cfg.bSpec) B = cfg.bSpec.fn(this.x, this.y, tEnd);
          if (cfg.exSpec) Ex = cfg.exSpec.fn(this.x, this.y, tEnd);
          if (cfg.eySpec) Ey = cfg.eySpec.fn(this.x, this.y, tEnd);
        }
        this.currentB = B;
        this.currentEx = Ex;
        this.currentEy = Ey;
        this.currentRegion = region;
      }
      if (this.trail.max !== trailLength) this.trail.setMax(trailLength);
      if (iter === 1 && !FIELD_POINT.expr && trailSamples === 0 && dt > 0) {
        var turn = Math.abs(FIELD_POINT.omega) * dt;
        if (turn > MAX_TRAIL_TURN) {
          var slices = Math.ceil(turn / MAX_TRAIL_TURN);
          if (slices > MAX_TRAIL_SAMPLES + 1) slices = MAX_TRAIL_SAMPLES + 1;
          var sliceH = dt / slices;
          TRAIL_STATE.x = startX;
          TRAIL_STATE.y = startY;
          TRAIL_STATE.vx = startVx;
          TRAIL_STATE.vy = startVy;
          for (var sk = 1; sk < slices; sk++) {
            affineStep(TRAIL_STATE, sliceH, FIELD_POINT.omega, FIELD_POINT.ax, FIELD_POINT.ay);
            this.trail.push(TRAIL_STATE.x, TRAIL_STATE.y,
              TRAIL_STATE.vx, TRAIL_STATE.vy, fieldTime + sk * sliceH);
          }
        }
      }
      this.trail.push(this.x, this.y, this.vx, this.vy, tEnd);
    }
  };

  Particle.prototype.gyroRadius = function () {
    var b = Math.abs(this.currentB);
    if (b < 1e-9) return Infinity;
    return this.m * this.speed() / (Math.abs(this.q) * b);
  };

  Particle.GRAVITY = GRAVITY;
  Particle.FIELD_TIME_STEP = FIELD_TIME_STEP;
  Particle.FIELD_SPATIAL_STEP = FIELD_SPATIAL_STEP;
  Particle.MAX_SUBSTEPS = MAX_SUBSTEPS;

  global.Particle = Particle;
})(window);
