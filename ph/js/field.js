/*
 * field.js - plane subdivision into magnetic-field regions.
 *
 * Each visible curve contributes one bit to a "sign code" (which side of the
 * curve a point lies on). Connected cells with the same code form a region,
 * and every region carries its own magnetic induction B. The same cell grid
 * drives both the rendering and the field sampling, so what is drawn is
 * exactly what the particles feel.
 */
(function (global) {
  "use strict";

  // A component smaller than this is thinner than the grid can resolve (a
  // sliver between two curves that nearly touch), so it is not a region.
  var MIN_CELLS = 8;
  var FIELD_FUNCTIONS = {
    b: { label: "B", variables: ["x", "y", "t"] },
    ex: { label: "Eₓ", variables: ["x", "y", "t"] },
    ey: { label: "E_y", variables: ["x", "y", "t"] }
  };

  function finiteOrZero(fn) {
    return function (x, y, t) {
      var value = fn(x, y, t);
      return isFinite(value) ? value : 0;
    };
  }

  // A trailing ellipsis repeats the listed time segments periodically, e.g.
  // 0-1:1;1-2:-1;... gives an alternating square wave.
  function compilePiecewise(source) {
    var repeat = /(?:\.{2,}|…)\s*$/.test(source);
    source = source.replace(/(?:\.{2,}|…)\s*$/, "").trim();
    var parts = source.split(";");
    var segments = [];
    var spatial = false;
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (!part) continue;
      var colon = part.indexOf(":");
      if (colon < 0) {
        return { ok: false, error: "分段函数第 " + (i + 1) + " 段应写成“开始-结束:表达式”" };
      }
      var interval = part.slice(0, colon).trim();
      var expr = part.slice(colon + 1).trim();
      var dash = /^(.+?)\s*-\s*(.+)$/.exec(interval);
      if (!dash) {
        return { ok: false, error: "时间段“" + interval + "”应写成“开始-结束”，如 0-1" };
      }
      var lo = compileBound(dash[1]);
      if (lo.error) return { ok: false, error: lo.error };
      var hi = compileBound(dash[2]);
      if (hi.error) return { ok: false, error: hi.error };
      if (!(hi.value > lo.value)) {
        return { ok: false, error: "时间段“" + interval + "”的结束必须大于开始" };
      }
      expr = expr.replace(/^\s*[A-Za-z_][A-Za-z0-9_]*\s*=\s*/, "");
      var res = Expr.compile(expr, {}, { variables: FIELD_FUNCTIONS.ex.variables });
      if (!res.ok) {
        return { ok: false, error: "分段函数第 " + (i + 1) + " 段的表达式无效：" + res.error };
      }
      segments.push({
        lo: lo.value,
        hi: hi.value,
        fn: finiteOrZero(res.fn),
        dynamic: true
      });
      if (res.uses.x || res.uses.y) spatial = true;
    }
    if (!segments.length) return { ok: false, error: "分段函数至少需要一段" };
    segments.sort(function (a, b) { return a.lo - b.lo; });
    for (var k = 1; k < segments.length; k++) {
      if (segments[k].lo < segments[k - 1].hi - 1e-9) {
        return { ok: false, error: "不同时间段不能重叠" };
      }
    }
    var start = segments[0].lo;
    var end = segments[segments.length - 1].hi;
    var period = end - start;
    var repeating = repeat && period > 1e-9;
    // Sorted jump points; the integrator splits its substeps exactly at these
    // times so a discontinuity never falls inside a constant-field step.
    var jumps = [];
    segments.forEach(function (seg) { jumps.push(seg.lo, seg.hi); });
    jumps.sort(function (a, b) { return a - b; });
    var breaks = [jumps[0]];
    for (var j = 1; j < jumps.length; j++) {
      var prevBreak = breaks[breaks.length - 1];
      if (jumps[j] > prevBreak + 1e-12 * Math.max(1, Math.abs(jumps[j]))) breaks.push(jumps[j]);
    }
    function nextBreak(t) {
      var tol = 1e-12 * Math.max(1, Math.abs(t));
      if (repeating) {
        var base = start + Math.floor((t - start) / period) * period;
        for (var n = 0; n < breaks.length; n++) {
          var bt = base + (breaks[n] - start);
          if (bt > t + tol) return bt;
        }
        return base + period;
      }
      for (var m = 0; m < breaks.length; m++) {
        if (breaks[m] > t + tol) return breaks[m];
      }
      return Infinity;
    }
    var fn = function (x, y, t) {
      var u = t;
      if (repeating) {
        u = start + ((t - start) % period + period) % period;
      }
      for (var s = 0; s < segments.length; s++) {
        if (u >= segments[s].lo && u < segments[s].hi) {
          return segments[s].fn(x, y, t);
        }
      }
      return 0;
    };
    return {
      ok: true,
      spec: {
        text: source, fn: fn, dynamic: true, piecewise: true, repeat: repeat,
        spatial: spatial,
        breaks: breaks, start: start, end: end, period: period, nextBreak: nextBreak
      }
    };
  }

  function compileBound(text) {
    var res = Expr.compile(text, {}, { variables: [] });
    if (!res.ok) return { error: "区间边界“" + text + "”无效：" + res.error };
    var value = res.fn(0, 0, 0);
    if (!isFinite(value)) return { error: "区间边界“" + text + "”不是有限数值" };
    return { value: value };
  }

  function compileFieldSpec(input) {
    var source = String(input === undefined || input === null ? "" : input).trim();
    if (!source) return { ok: true, spec: null };
    var normalized = source.replace(/：/g, ":").replace(/；/g, ";");
    normalized = normalized.replace(/^\s*[A-Za-z_][A-Za-z0-9_]*\s*=\s*/, "").trim();
    if (normalized.indexOf(":") >= 0 || normalized.indexOf(";") >= 0) {
      return compilePiecewise(normalized);
    }
    var res = Expr.compile(normalized, {}, { variables: FIELD_FUNCTIONS.ex.variables });
    if (!res.ok) return { ok: false, error: res.error };
    return {
      ok: true,
      spec: {
        text: source,
        fn: finiteOrZero(res.fn),
        dynamic: !!res.uses.t,
        spatial: !!(res.uses.x || res.uses.y),
        piecewise: false,
        repeat: false
      }
    };
  }

  function newFieldConfig() {
    return {
      bText: "", exText: "", eyText: "",
      bSpec: null, exSpec: null, eySpec: null
    };
  }

  function cloneFieldConfig(src) {
    return {
      bText: src.bText, exText: src.exText, eyText: src.eyText,
      bSpec: src.bSpec, exSpec: src.exSpec, eySpec: src.eySpec
    };
  }

  function configIsDynamic(cfg) {
    return !!cfg && ((cfg.bSpec && cfg.bSpec.dynamic) ||
      (cfg.exSpec && cfg.exSpec.dynamic) || (cfg.eySpec && cfg.eySpec.dynamic));
  }

  function RegionModel() {
    this.B = {};        // region key -> B (persists across recomputes)
    this.fieldConfigs = {}; // region key -> constant/expression setup
    this.regions = [];
    this.curves = [];
    this.nx = 0;
    this.ny = 0;
    this.x0 = 0;        // world coordinates of the grid's bottom-left corner
    this.y0 = 0;
    this.cellX = 1;
    this.cellY = 1;
    this.codes = null;  // Uint32Array, one sign code per cell
    this.labels = null; // Int32Array, region index per cell
    this.hasDynamicFields = false;
    this.hasElectricFields = false;
    this.hasExpressionFields = false;
    this.hasSpatialFields = false;
  }

  RegionModel.prototype.setB = function (key, value) {
    this.B[key] = value;
    this.regions.forEach(function (r) {
      if (r.key === key) r.B = value;
    });
  };

  RegionModel.prototype.configFor = function (key) {
    var cfg = this.fieldConfigs[key];
    if (!cfg) {
      cfg = newFieldConfig();
      this.fieldConfigs[key] = cfg;
    }
    return cfg;
  };

  // Drop every per-region field, including the copies cached on the current
  // regions; otherwise the next compute would re-inherit them as parents.
  RegionModel.prototype.resetFieldSetup = function () {
    this.B = {};
    this.fieldConfigs = {};
    this.regions.forEach(function (r) {
      r.B = 0;
      r.field = null;
    });
    this.refreshFieldFlags();
  };

  // Full reset (used when a saved simulation is restored): drops the region
  // keys and labels too, so the next compute starts from deterministic keys.
  RegionModel.prototype.reset = function () {
    this.B = {};
    this.fieldConfigs = {};
    this.regions = [];
    this.curves = [];
    this.nx = 0;
    this.ny = 0;
    this.x0 = 0;
    this.y0 = 0;
    this.cellX = 1;
    this.cellY = 1;
    this.codes = null;
    this.labels = null;
    this.hasDynamicFields = false;
    this.hasElectricFields = false;
    this.hasExpressionFields = false;
    this.hasSpatialFields = false;
  };

  RegionModel.prototype.refreshFieldFlags = function () {
    this.hasDynamicFields = false;
    this.hasElectricFields = false;
    this.hasExpressionFields = false;
    this.hasSpatialFields = false;
    this.regions.forEach(function (r) {
      if (!r.field) return;
      if (configIsDynamic(r.field)) this.hasDynamicFields = true;
      if (r.field.exSpec || r.field.eySpec) this.hasElectricFields = true;
      if (r.field.bSpec || r.field.exSpec || r.field.eySpec) this.hasExpressionFields = true;
      if ((r.field.bSpec && r.field.bSpec.spatial) ||
          (r.field.exSpec && r.field.exSpec.spatial) ||
          (r.field.eySpec && r.field.eySpec.spatial)) this.hasSpatialFields = true;
    }, this);
  };

  RegionModel.prototype.setFieldExpression = function (key, component, text) {
    var meta = FIELD_FUNCTIONS[component];
    if (!meta) return { ok: false, error: "未知的场分量" };
    var res = compileFieldSpec(text);
    if (!res.ok) return res;
    var cfg = this.configFor(key);
    cfg[component + "Spec"] = res.spec;
    cfg[component + "Text"] = res.spec ? String(text).trim() : "";
    this.regions.forEach(function (r) {
      if (r.key === key) r.field = cfg;
    });
    this.refreshFieldFlags();
    return { ok: true, spec: res.spec };
  };

  RegionModel.prototype.regionHasE = function (region) {
    return !!(region && region.field && (region.field.exSpec || region.field.eySpec));
  };

  RegionModel.prototype.compute = function (curves, viewport, margin) {
    var prev = this.labels ? {
      x0: this.x0, y0: this.y0, cellX: this.cellX, cellY: this.cellY,
      nx: this.nx, ny: this.ny, labels: this.labels, regions: this.regions,
      curves: this.curves
    } : null;
    var b = viewport.bounds(margin);
    var target = 2 / viewport.scale; // about two pixels per cell
    var nx = Math.max(8, Math.round((b.x1 - b.x0) / target));
    var ny = Math.max(8, Math.round((b.y1 - b.y0) / target));
    var cellX = (b.x1 - b.x0) / nx;
    var cellY = (b.y1 - b.y0) / ny;
    var n = curves.length;
    var i, j, k;

    this.nx = nx;
    this.ny = ny;
    this.x0 = b.x0;
    this.y0 = b.y0;
    this.cellX = cellX;
    this.cellY = cellY;
    this.curves = curves.slice();

    // Sign code of every cell, sampled at the cell centre.
    var codes = new Uint32Array(nx * ny);
    for (j = 0; j < ny; j++) {
      var y = b.y0 + (j + 0.5) * cellY;
      var row = j * nx;
      for (i = 0; i < nx; i++) {
        var x = b.x0 + (i + 0.5) * cellX;
        var code = 0;
        for (k = 0; k < n; k++) {
          if (curves[k].F(x, y) > 0) code |= 1 << k;
        }
        codes[row + i] = code;
      }
    }
    this.codes = codes;

    // Connected components (4-neighbourhood) of equal code.
    var total = nx * ny;
    var labels = new Int32Array(total);
    var queue = new Int32Array(total);
    var queue2 = new Int32Array(total);
    var dist = new Int32Array(total);
    var nextCell = new Int32Array(total); // cells of a component, chained
    var firstCell = [];
    var lastCell = [];
    var size = [];
    var comps = [];

    for (var start = 0; start < total; start++) {
      if (labels[start] !== 0) continue;
      var id = comps.length + 1;
      var compCode = codes[start];
      var head = 0;
      var tail = 0;
      labels[start] = id;
      queue[tail++] = start;

      while (head < tail) {
        var cur = queue[head++];
        var ci = cur % nx;
        var cj = (cur - ci) / nx;
        if (ci > 0 && labels[cur - 1] === 0 && codes[cur - 1] === compCode) {
          labels[cur - 1] = id;
          queue[tail++] = cur - 1;
        }
        if (ci < nx - 1 && labels[cur + 1] === 0 && codes[cur + 1] === compCode) {
          labels[cur + 1] = id;
          queue[tail++] = cur + 1;
        }
        if (cj > 0 && labels[cur - nx] === 0 && codes[cur - nx] === compCode) {
          labels[cur - nx] = id;
          queue[tail++] = cur - nx;
        }
        if (cj < ny - 1 && labels[cur + nx] === 0 && codes[cur + nx] === compCode) {
          labels[cur + nx] = id;
          queue[tail++] = cur + nx;
        }
      }

      // Distance from the region border; the deepest cell is a good label spot.
      var head2 = 0;
      var tail2 = 0;
      var q, c, c2, cj2;
      for (q = 0; q < tail; q++) {
        c = queue[q];
        var cix = c % nx;
        cj2 = (c - cix) / nx;
        var onBorder = cix === 0 || cix === nx - 1 || cj2 === 0 || cj2 === ny - 1 ||
          labels[c - 1] !== id || labels[c + 1] !== id ||
          labels[c - nx] !== id || labels[c + nx] !== id;
        if (onBorder) {
          dist[c] = 0;
          queue2[tail2++] = c;
        } else {
          dist[c] = -1;
        }
      }
      var best = queue[0];
      var bestDepth = 0;
      while (head2 < tail2) {
        c2 = queue2[head2++];
        var depth = dist[c2] + 1;
        var bi = c2 % nx;
        var bj = (c2 - bi) / nx;
        var nb;
        if (bi > 0) {
          nb = c2 - 1;
          if (labels[nb] === id && dist[nb] === -1) {
            dist[nb] = depth;
            queue2[tail2++] = nb;
            if (depth > bestDepth) { bestDepth = depth; best = nb; }
          }
        }
        if (bi < nx - 1) {
          nb = c2 + 1;
          if (labels[nb] === id && dist[nb] === -1) {
            dist[nb] = depth;
            queue2[tail2++] = nb;
            if (depth > bestDepth) { bestDepth = depth; best = nb; }
          }
        }
        if (bj > 0) {
          nb = c2 - nx;
          if (labels[nb] === id && dist[nb] === -1) {
            dist[nb] = depth;
            queue2[tail2++] = nb;
            if (depth > bestDepth) { bestDepth = depth; best = nb; }
          }
        }
        if (bj < ny - 1) {
          nb = c2 + nx;
          if (labels[nb] === id && dist[nb] === -1) {
            dist[nb] = depth;
            queue2[tail2++] = nb;
            if (depth > bestDepth) { bestDepth = depth; best = nb; }
          }
        }
      }

      var bestI = best % nx;
      var bestJ = (best - bestI) / nx;
      comps.push({
        id: id,
        code: compCode,
        lx: b.x0 + (bestI + 0.5) * cellX,
        ly: b.y0 + (bestJ + 0.5) * cellY,
        area: tail * cellX * cellY
      });
      for (q = 0; q < tail; q++) nextCell[queue[q]] = q + 1 < tail ? queue[q + 1] : -1;
      firstCell[id] = queue[0];
      lastCell[id] = queue[tail - 1];
      size[id] = tail;
    }

    // Fold away components the grid cannot resolve. A sliver between two
    // curves that nearly touch comes out as a scatter of one-cell fragments,
    // which would otherwise show up as regions of their own and flicker every
    // time the view moves. Each one joins the neighbour it shares the longest
    // border with.
    var border = [];
    var touched = [];
    var folded = true;
    while (folded) {
      folded = false;
      for (var m = 0; m < comps.length; m++) {
        var small = comps[m];
        var sid = small.id;
        if (size[sid] === 0 || size[sid] >= MIN_CELLS) continue;
        touched.length = 0;
        for (var cell = firstCell[sid]; cell !== -1; cell = nextCell[cell]) {
          var mi = cell % nx;
          var mj = (cell - mi) / nx;
          var neighbours = [];
          if (mi > 0) neighbours.push(cell - 1);
          if (mi < nx - 1) neighbours.push(cell + 1);
          if (mj > 0) neighbours.push(cell - nx);
          if (mj < ny - 1) neighbours.push(cell + nx);
          for (var d = 0; d < neighbours.length; d++) {
            var other = labels[neighbours[d]];
            if (other === sid) continue;
            if (!border[other]) touched.push(other);
            border[other] = (border[other] || 0) + 1;
          }
        }
        var hostId = 0;
        var hostBorder = 0;
        touched.forEach(function (other) {
          if (border[other] > hostBorder ||
              (border[other] === hostBorder && size[other] > size[hostId])) {
            hostBorder = border[other];
            hostId = other;
          }
          border[other] = 0;
        });
        if (!hostId) continue;
        for (cell = firstCell[sid]; cell !== -1; cell = nextCell[cell]) labels[cell] = hostId;
        nextCell[lastCell[hostId]] = firstCell[sid];
        lastCell[hostId] = lastCell[sid];
        size[hostId] += size[sid];
        size[sid] = 0;
        comps[hostId - 1].area += small.area;
        folded = true;
      }
    }
    // Ids keep counting from the flood fill, so the remap below needs the
    // number of components it started with, not the number that survived.
    var idCount = comps.length;
    comps = comps.filter(function (comp) { return size[comp.id] > 0; });
    var codeOfId = [];
    comps.forEach(function (comp) { codeOfId[comp.id] = comp.code; });

    // Region identity. Components are matched to the previous regions by cell
    // overlap, so a piece of the plane keeps its key - and the B stored under
    // it - when the view is panned or zoomed, or when a curve is added and
    // the plane is divided differently.
    var self = this;
    var used = {};
    var votes = [];
    // With the same curves the sign codes still mean the same thing, so a
    // component can only continue an old region of its own code.
    var sameCurves = !!prev && prev.curves.length === curves.length &&
      prev.curves.every(function (c, k) { return c === curves[k]; });
    if (prev) {
      for (j = 0; j < ny; j += 2) {
        var pj = Math.floor((b.y0 + (j + 0.5) * cellY - prev.y0) / prev.cellY);
        if (pj < 0 || pj >= prev.ny) continue;
        var voteRow = j * nx;
        var prevRow = pj * prev.nx;
        for (i = 0; i < nx; i += 2) {
          var pi = Math.floor((b.x0 + (i + 0.5) * cellX - prev.x0) / prev.cellX);
          if (pi < 0 || pi >= prev.nx) continue;
          var old = prev.regions[prev.labels[prevRow + pi]];
          if (!old) continue;
          var voteId = labels[voteRow + i];
          if (sameCurves && old.code !== codeOfId[voteId]) continue;
          var tally = votes[voteId] || (votes[voteId] = {});
          tally[old.key] = (tally[old.key] || 0) + 1;
        }
      }
    }

    comps.forEach(function (comp) {
      var tally = votes[comp.id];
      var bestKey = null;
      var best = 0;
      if (tally) {
        Object.keys(tally).forEach(function (key) {
          if (tally[key] > best) {
            best = tally[key];
            bestKey = key;
          }
        });
      }
      if (!bestKey && prev) {
        // Nothing overlaps the previous grid (the plane moved a long way):
        // fall back to the old region under the label point.
        var li = clampIndex((comp.lx - prev.x0) / prev.cellX, prev.nx);
        var lj = clampIndex((comp.ly - prev.y0) / prev.cellY, prev.ny);
        var near = prev.regions[prev.labels[lj * prev.nx + li]];
        if (near && (!sameCurves || near.code === comp.code)) bestKey = near.key;
      }
      comp.key = bestKey;
    });

    // Several components carved out of one old region share its key with a
    // suffix; the others get a fresh key.
    var groups = {};
    comps.forEach(function (comp) {
      if (comp.key === null) return;
      (groups[comp.key] = groups[comp.key] || []).push(comp);
    });
    Object.keys(groups).forEach(function (oldKey) {
      var members = groups[oldKey];
      if (members.length === 1) {
        used[oldKey] = true;
        return;
      }
      members.sort(function (p, q2) { return p.lx - q2.lx || p.ly - q2.ly; });
      var suffix = 0;
      members.forEach(function (comp) {
        do {
          suffix++;
          comp.key = oldKey + "/" + suffix;
        } while (used[comp.key]);
        used[comp.key] = true;
      });
    });
    var counters = {};
    comps.filter(function (comp) { return comp.key === null; })
      .sort(function (p, q2) { return p.code - q2.code || p.lx - q2.lx || p.ly - q2.ly; })
      .forEach(function (comp) {
        var n = counters[comp.code] || 0;
        do {
          n++;
          comp.key = comp.code + "#" + n;
        } while (used[comp.key]);
        counters[comp.code] = n;
        used[comp.key] = true;
      });

    comps.sort(function (p, q2) {
      return p.code - q2.code || p.key.localeCompare(q2.key, undefined, { numeric: true });
    });
    var map = new Int32Array(idCount + 1);
    var regions = comps.map(function (comp, index) {
      map[comp.id] = index;
      return {
        key: comp.key,
        code: comp.code,
        index: index,
        name: "区域 " + (index + 1),
        lx: comp.lx,
        ly: comp.ly,
        area: comp.area,
        B: self.B[comp.key] || 0
      };
    });

    // A region that was never given fields of its own (the plane was just
    // re-divided) takes the B, E and field functions of the old region it
    // was carved out of.
    regions.forEach(function (r) {
      var parent = null;
      if (prev) {
        var oi = clampIndex((r.lx - prev.x0) / prev.cellX, prev.nx);
        var oj = clampIndex((r.ly - prev.y0) / prev.cellY, prev.ny);
        parent = prev.regions[prev.labels[oj * prev.nx + oi]];
      }
      if (self.B[r.key] === undefined && parent) r.B = parent.B;
      var cfg = self.fieldConfigs[r.key];
      if (!cfg && parent && parent.field) cfg = cloneFieldConfig(parent.field);
      if (!cfg) cfg = newFieldConfig();
      self.fieldConfigs[r.key] = cfg;
      r.field = cfg;
    });

    for (i = 0; i < total; i++) labels[i] = map[labels[i]];

    this.regions = regions;
    this.labels = labels;
    this.refreshFieldFlags();
  };

  function clampIndex(v, n) {
    var i = Math.floor(v);
    return i < 0 ? 0 : i >= n ? n - 1 : i;
  }

  function pointCode(curves, x, y) {
    var code = 0;
    for (var k = 0; k < curves.length; k++) {
      if (curves[k].F(x, y) > 0) code |= 1 << k;
    }
    return code;
  }

  function cellDistance2(x, y, x0, y0, cw, ch) {
    var dx = x < x0 ? x0 - x : x > x0 + cw ? x - x0 - cw : 0;
    var dy = y < y0 ? y0 - y : y > y0 + ch ? y - y0 - ch : 0;
    return dx * dx + dy * dy;
  }

  // Region lookup for physics. The cell grid is laid out for rendering and is
  // sampled at cell centres, so near a curve its answer can depend on where
  // the grid happens to start (i.e. on the current pan/zoom). Points whose
  // exact sign code disagrees with their cell are resolved against the nearby
  // cells of the true code instead, so the field a particle feels depends only
  // on the curves and its own position.
  RegionModel.prototype.regionAt = function (x, y) {
    if (!this.labels) return null;
    var nx = this.nx;
    var ny = this.ny;
    var rawI = Math.floor((x - this.x0) / this.cellX);
    var rawJ = Math.floor((y - this.y0) / this.cellY);
    var insideGrid = rawI >= 0 && rawI < nx && rawJ >= 0 && rawJ < ny;
    var i = rawI < 0 ? 0 : rawI >= nx ? nx - 1 : rawI;
    var j = rawJ < 0 ? 0 : rawJ >= ny ? ny - 1 : rawJ;
    var idx = j * nx + i;
    var region = this.regions[this.labels[idx]] || null;
    var curves = this.curves;
    if (!region || !curves || !curves.length) return region;
    if (insideGrid && this.codes && i > 0 && i < nx - 1 && j > 0 && j < ny - 1) {
      // Cells well inside a uniform patch cannot be split by a curve.
      var cellCode = this.codes[idx];
      var uniform = true;
      for (var bj = j - 1; bj <= j + 1 && uniform; bj++) {
        var base = bj * nx;
        for (var bi = i - 1; bi <= i + 1; bi++) {
          if (this.codes[base + bi] !== cellCode) { uniform = false; break; }
        }
      }
      if (uniform) return region;
    }
    var code = pointCode(curves, x, y);
    if (region.code === code) return region;
    var best = null;
    var bestDist = Infinity;
    var i0 = Math.max(0, i - 2);
    var i1 = Math.min(nx - 1, i + 2);
    var j0 = Math.max(0, j - 2);
    var j1 = Math.min(ny - 1, j + 2);
    var ii, jj, row, candidate, dist;
    for (jj = j0; jj <= j1; jj++) {
      row = jj * nx;
      for (ii = i0; ii <= i1; ii++) {
        candidate = this.regions[this.labels[row + ii]];
        if (!candidate || candidate.code !== code) continue;
        dist = cellDistance2(x, y,
          this.x0 + ii * this.cellX, this.y0 + jj * this.cellY,
          this.cellX, this.cellY);
        if (dist < bestDist) {
          bestDist = dist;
          best = candidate;
        }
      }
    }
    if (!best && !insideGrid) {
      // Outside the computed grid only its border can hold the point's code.
      var edgeRows = ny > 1 ? [0, ny - 1] : [0];
      var edgeCols = nx > 1 ? [0, nx - 1] : [0];
      for (var er = 0; er < edgeRows.length; er++) {
        jj = edgeRows[er];
        row = jj * nx;
        for (ii = 0; ii < nx; ii++) {
          candidate = this.regions[this.labels[row + ii]];
          if (!candidate || candidate.code !== code) continue;
          dist = cellDistance2(x, y,
            this.x0 + ii * this.cellX, this.y0 + jj * this.cellY,
            this.cellX, this.cellY);
          if (dist < bestDist) { bestDist = dist; best = candidate; }
        }
      }
      for (var ec = 0; ec < edgeCols.length; ec++) {
        ii = edgeCols[ec];
        for (jj = 0; jj < ny; jj++) {
          candidate = this.regions[this.labels[jj * nx + ii]];
          if (!candidate || candidate.code !== code) continue;
          dist = cellDistance2(x, y,
            this.x0 + ii * this.cellX, this.y0 + jj * this.cellY,
            this.cellX, this.cellY);
          if (dist < bestDist) { bestDist = dist; best = candidate; }
        }
      }
    }
    return best || region;
  };

  RegionModel.prototype.sampleB = function (x, y, t) {
    var region = this.regionAt(x, y);
    if (!region) return 0;
    var spec = region.field && region.field.bSpec;
    return spec ? spec.fn(x, y, t || 0) : region.B;
  };

  RegionModel.prototype.sampleE = function (x, y, t) {
    var region = this.regionAt(x, y);
    if (!region || !region.field) return { x: 0, y: 0 };
    var cfg = region.field;
    return {
      x: cfg.exSpec ? cfg.exSpec.fn(x, y, t || 0) : 0,
      y: cfg.eySpec ? cfg.eySpec.fn(x, y, t || 0) : 0
    };
  };

  // Which side of every curve the region is on, e.g. "x^2+y^2 < 1，y < x".
  RegionModel.prototype.describe = function (region) {
    return this.curves.map(function (curve, k) {
      return curve.sides[region.code & (1 << k) ? 1 : 0];
    }).join("，");
  };

  global.RegionModel = RegionModel;
})(window);
