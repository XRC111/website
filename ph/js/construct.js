/*
 * construct.js - interactive geometry: points, lines, circles, polygons and
 * the constructions that depend on them.
 *
 * Objects are kept in creation order, so one pass in that order recomputes
 * everything after a point has moved. Points, segments, rays, polygons,
 * angles and measurements are drawn on top of the plane; lines, circles,
 * closed polygons, sectors, semicircles and conics also expose a curve-like
 * view, which the region model uses to divide the plane exactly as it does
 * for a typed curve.
 *
 * A "target" is anything a tool can click: a construction object with a shape
 * or a typed curve from the geometry store.
 */
(function (global) {
  "use strict";

  var TAU = Math.PI * 2;
  var POINT_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var LINE_LETTERS = "abcdefghijklmnopqrstuvwxyz";
  var GREEK = "αβγδεζηθικλμνξοπρστυφχψω";
  var SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";
  var COLORS = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#a855f7", "#14b8a6", "#ec4899", "#6366f1"];
  var ARC_PX = 26; // screen radius of an angle arc
  var HIT_POINT_PX = 10;
  var HIT_TARGET_PX = 7;

  var POINT_TYPES = {
    point: 1, pointOn: 1, midpoint: 1, intersection: 1,
    root: 1, extremum: 1, fixedPoint: 1, regVertex: 1, tPoint: 1, complex: 1
  };
  var LINE_TYPES = {
    line: 1, segment: 1, ray: 1, perpendicular: 1,
    parallel: 1, tangent: 1, bisector: 1, perpBisector: 1,
    vector: 1, equalVector: 1, arc: 1, polar: 1, fitLine: 1, tLine: 1
  };
  // Shapes a curve tool can click and a point can slide along.
  var CURVE_TYPES = {
    line: 1, segment: 1, ray: 1, perpendicular: 1, parallel: 1,
    tangent: 1, bisector: 1, perpBisector: 1, vector: 1, equalVector: 1,
    arc: 1, polar: 1, fitLine: 1, tLine: 1, circle: 1, circleRadius: 1,
    circle3: 1, tCircle: 1, semicircle: 1, sector: 1, circArc: 1,
    circSector: 1, polyline: 1, ellipse: 1, parabola: 1,
    hyperbola: 1, conic5: 1
  };
  var PLANE_TYPES = {
    line: 1, perpendicular: 1, parallel: 1, tangent: 1,
    bisector: 1, perpBisector: 1, circle: 1, circleRadius: 1,
    circle3: 1, tCircle: 1, polar: 1, fitLine: 1,
    polygon: 1, vectorPolygon: 1, regularPolygon: 1, rigidPolygon: 1, tPolygon: 1,
    ellipse: 1, parabola: 1, hyperbola: 1,
    semicircle: 1, sector: 1, circSector: 1
  };
  var TRANSFORM_NAMES = {
    reflectLine: "轴对称", reflectPoint: "中心对称", translate: "平移",
    rotate: "旋转", dilate: "位似", invert: "反演"
  };
  var TYPE_NAMES = {
    point: "点", pointOn: "曲线上的点", midpoint: "中点", intersection: "交点",
    line: "直线", segment: "线段", ray: "射线", circle: "圆", polygon: "多边形",
    angle: "角度", perpendicular: "垂线", parallel: "平行线", tangent: "切线",
    bisector: "角平分线", perpBisector: "中垂线", distance: "距离", area: "面积",
    vector: "向量", equalVector: "相等向量", polyline: "折线", arc: "圆弧",
    sector: "扇形", semicircle: "半圆", circleRadius: "定半径圆", circle3: "外接圆",
    ellipse: "椭圆", parabola: "抛物线", hyperbola: "双曲线", conic5: "圆锥曲线",
    polar: "极线", fitLine: "拟合直线", slope: "斜率", fixedAngle: "定角",
    regularPolygon: "正多边形", vectorPolygon: "向量多边形", rigidPolygon: "刚体多边形",
    locus: "轨迹", root: "零点", extremum: "极值点", complex: "复数点",
    list: "列表", tPoint: "变换点", tLine: "变换线", tPolygon: "变换多边形",
    tCircle: "变换圆", fixedPoint: "定长端点", circArc: "过三点圆弧",
    circSector: "过三点扇形"
  };

  // ------------------------------------------------------------------
  // Small helpers
  // ------------------------------------------------------------------
  function subscript(n) {
    return String(n).split("").map(function (ch) { return SUBSCRIPTS[+ch]; }).join("");
  }

  function seqLabel(letters, n) {
    var base = letters[n % letters.length];
    var round = Math.floor(n / letters.length);
    return round ? base + subscript(round) : base;
  }

  function fmt(v, digits) {
    if (!isFinite(v)) return "—";
    var s = v.toFixed(digits);
    if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, "");
    return s === "-0" ? "0" : s;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function shapeOf(t) {
    return t && t.shape ? t.shape : null;
  }

  function refName(t) {
    if (!t) return "?";
    if (t.label) return t.label;
    var raw = t.raw || "曲线";
    return raw.length > 14 ? raw.slice(0, 13) + "…" : raw;
  }

  // Parametric range of the line through (x1, y1) with direction (dx, dy)
  // that lies inside the rectangle b; null when the line misses it.
  function clipRange(x1, y1, dx, dy, b) {
    var lo = [b.x0 - x1, b.y0 - y1];
    var hi = [b.x1 - x1, b.y1 - y1];
    var d = [dx, dy];
    var t0 = -Infinity;
    var t1 = Infinity;
    for (var i = 0; i < 2; i++) {
      if (Math.abs(d[i]) < 1e-12) {
        if (lo[i] > 0 || hi[i] < 0) return null;
        continue;
      }
      var ta = lo[i] / d[i];
      var tb = hi[i] / d[i];
      if (ta > tb) { var s = ta; ta = tb; tb = s; }
      if (ta > t0) t0 = ta;
      if (tb < t1) t1 = tb;
    }
    return t0 <= t1 ? [t0, t1] : null;
  }

  function clipSegment(x1, y1, x2, y2, b) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var r = clipRange(x1, y1, dx, dy, b);
    if (!r) return null;
    var t0 = Math.max(0, r[0]);
    var t1 = Math.min(1, r[1]);
    if (t0 > t1) return null;
    return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy];
  }

  function normAngle(a) {
    while (a < 0) a += TAU;
    while (a >= TAU) a -= TAU;
    return a;
  }

  function inArc(s, ang) {
    var sweep = s.ccw ? normAngle(s.a1 - s.a0) : normAngle(s.a0 - s.a1);
    var rel = s.ccw ? normAngle(ang - s.a0) : normAngle(s.a0 - ang);
    return rel <= sweep + 1e-9;
  }

  function pointToSeg(px, py, x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len2 = dx * dx + dy * dy;
    var u = len2 < 1e-18 ? 0 : clamp(((px - x1) * dx + (py - y1) * dy) / len2, 0, 1);
    var qx = x1 + u * dx;
    var qy = y1 + u * dy;
    return { x: qx, y: qy, d: Math.hypot(px - qx, py - qy) };
  }

  // Nearest point and distance on an open or closed polyline.
  function pathProject(pts, closed, x, y) {
    var best = null;
    var n = pts.length;
    if (n === 0) return null;
    if (n === 1) return { x: pts[0].x, y: pts[0].y, d: Math.hypot(x - pts[0].x, y - pts[0].y) };
    var count = closed ? n : n - 1;
    for (var i = 0; i < count; i++) {
      var a = pts[i];
      var b = pts[(i + 1) % n];
      var q = pointToSeg(x, y, a.x, a.y, b.x, b.y);
      if (!best || q.d < best.d) best = q;
    }
    return best;
  }

  // Nearest point on every part of a locus or a set of marching-squares quads.
  function shapeProject(shape, x, y) {
    var best = null;
    var i, q;
    if (shape.kind === "polyline") return pathProject(shape.pts, !!shape.closed, x, y);
    if (shape.kind === "locus") {
      for (i = 0; i < shape.parts.length; i++) {
        q = pathProject(shape.parts[i], false, x, y);
        if (q && (!best || q.d < best.d)) best = q;
      }
      return best;
    }
    if (shape.kind === "segments") {
      for (i = 0; i < shape.segs.length; i++) {
        var s = shape.segs[i];
        q = pointToSeg(x, y, s[0], s[1], s[2], s[3]);
        if (!best || q.d < best.d) best = q;
      }
      return best;
    }
    return null;
  }

  function shapeDistance(shape, x, y) {
    var q = shapeProject(shape, x, y);
    return q ? q.d : Infinity;
  }

  function arcProject(s, x, y) {
    var ang = Math.atan2(y - s.k, x - s.h);
    if (inArc(s, ang)) {
      return { x: s.h + s.r * Math.cos(ang), y: s.k + s.r * Math.sin(ang) };
    }
    var a0 = { x: s.h + s.r * Math.cos(s.a0), y: s.k + s.r * Math.sin(s.a0) };
    var a1 = { x: s.h + s.r * Math.cos(s.a1), y: s.k + s.r * Math.sin(s.a1) };
    var d0 = Math.hypot(x - a0.x, y - a0.y);
    var d1 = Math.hypot(x - a1.x, y - a1.y);
    return d0 <= d1 ? a0 : a1;
  }

  function arcDistance(s, x, y) {
    var ang = Math.atan2(y - s.k, x - s.h);
    if (inArc(s, ang)) return Math.abs(Math.hypot(x - s.h, y - s.k) - s.r);
    var a0 = { x: s.h + s.r * Math.cos(s.a0), y: s.k + s.r * Math.sin(s.a0) };
    var a1 = { x: s.h + s.r * Math.cos(s.a1), y: s.k + s.r * Math.sin(s.a1) };
    return Math.min(Math.hypot(x - a0.x, y - a0.y), Math.hypot(x - a1.x, y - a1.y));
  }

  function arcSegments(s, step) {
    var sweep = s.ccw ? normAngle(s.a1 - s.a0) : -normAngle(s.a0 - s.a1);
    var n = clamp(Math.ceil(Math.abs(sweep) * s.r / step), 12, 1440);
    var out = [];
    var px = s.h + s.r * Math.cos(s.a0);
    var py = s.k + s.r * Math.sin(s.a0);
    for (var i = 1; i <= n; i++) {
      var a = s.a0 + sweep * i / n;
      var x = s.h + s.r * Math.cos(a);
      var y = s.k + s.r * Math.sin(a);
      out.push([px, py, x, y]);
      px = x;
      py = y;
    }
    return out;
  }

  // A point and a direction of the supporting line of a line-like target.
  function supportOf(t) {
    var s = shapeOf(t);
    if (s) {
      if (s.kind === "circle" || s.kind === "arc" || s.kind === "sector" ||
          s.kind === "polygon" || s.kind === "polyline" ||
          s.kind === "locus" || s.kind === "segments" || s.kind === "angle") return null;
      return { x: s.x1, y: s.y1, dx: s.x2 - s.x1, dy: s.y2 - s.y1 };
    }
    if (!t.F) return null;
    var d = lineDirection(t);
    if (!d) return null;
    var q = projectOn(t, 0, 0);
    return q ? { x: q.x, y: q.y, dx: d.x, dy: d.y } : null;
  }

  function circumcenter(a, b, c) {
    var d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
    if (Math.abs(d) < 1e-12) return null;
    var aa = a.x * a.x + a.y * a.y;
    var bb = b.x * b.x + b.y * b.y;
    var cc = c.x * c.x + c.y * c.y;
    return {
      x: (aa * (b.y - c.y) + bb * (c.y - a.y) + cc * (a.y - b.y)) / d,
      y: (aa * (c.x - b.x) + bb * (a.x - c.x) + cc * (b.x - a.x)) / d
    };
  }

  // Rotation of (x, y) about (cx, cy) by ang radians (counter-clockwise).
  function rotatePoint(x, y, cx, cy, ang) {
    var c = Math.cos(ang);
    var s = Math.sin(ang);
    var dx = x - cx;
    var dy = y - cy;
    return { x: cx + dx * c - dy * s, y: cy + dx * s + dy * c };
  }

  // All six geometric transforms, from source coordinates to image coordinates.
  function applyTransform(op, o, refs, x, y) {
    var c, s, dx, dy, dd, f, sup, len, ux, uy, vx, vy, proj;
    switch (op) {
      case "reflectLine":
        sup = supportOf(refs[0]);
        if (!sup) return null;
        len = Math.hypot(sup.dx, sup.dy);
        if (len < 1e-12) return null;
        ux = sup.dx / len;
        uy = sup.dy / len;
        vx = x - sup.x;
        vy = y - sup.y;
        proj = vx * ux + vy * uy;
        return { x: sup.x + 2 * proj * ux - vx, y: sup.y + 2 * proj * uy - vy };
      case "reflectPoint":
        c = refs[0];
        if (!c || !c.defined) return null;
        return { x: 2 * c.x - x, y: 2 * c.y - y };
      case "translate":
        s = shapeOf(refs[0]);
        if (!s || (s.kind !== "vector" && s.kind !== "segment" && s.kind !== "equalVector")) return null;
        return { x: x + s.x2 - s.x1, y: y + s.y2 - s.y1 };
      case "rotate":
        c = refs[0];
        if (!c || !c.defined) return null;
        return rotatePoint(x, y, c.x, c.y, (o.angleDeg || 0) * Math.PI / 180);
      case "dilate":
        c = refs[0];
        if (!c || !c.defined || !isFinite(o.k)) return null;
        return { x: c.x + o.k * (x - c.x), y: c.y + o.k * (y - c.y) };
      case "invert":
        s = circleOf(refs[0]);
        if (!s) return null;
        dx = x - s.h;
        dy = y - s.k;
        dd = dx * dx + dy * dy;
        if (dd < 1e-12) return null;
        f = s.r * s.r / dd;
        return { x: s.h + f * dx, y: s.k + f * dy };
    }
    return null;
  }

  // Fits the conic A x^2 + B xy + C y^2 + D x + E y + F = 0 through five points.
  function conicFunction(points) {
    var scale = 1;
    var i, j, k;
    for (i = 0; i < points.length; i++) {
      scale = Math.max(scale, Math.abs(points[i].x), Math.abs(points[i].y));
    }
    var rows = [];
    for (i = 0; i < points.length; i++) {
      var u = points[i].x / scale;
      var v = points[i].y / scale;
      rows.push([u * u, u * v, v * v, u, v, 1]);
    }
    var pivotCols = [];
    var row = 0;
    for (var col = 0; col < 6 && row < 5; col++) {
      var piv = -1;
      var best = 1e-12;
      for (i = row; i < 5; i++) {
        if (Math.abs(rows[i][col]) > best) { best = Math.abs(rows[i][col]); piv = i; }
      }
      if (piv < 0) continue;
      var tmp = rows[row];
      rows[row] = rows[piv];
      rows[piv] = tmp;
      var inv = 1 / rows[row][col];
      for (j = 0; j < 6; j++) rows[row][j] *= inv;
      for (i = 0; i < 5; i++) {
        if (i === row) continue;
        var f = rows[i][col];
        if (Math.abs(f) < 1e-15) continue;
        for (j = 0; j < 6; j++) rows[i][j] -= f * rows[row][j];
      }
      pivotCols.push(col);
      row++;
    }
    if (row < 5) return null;
    var free = -1;
    for (col = 0; col < 6; col++) {
      if (pivotCols.indexOf(col) < 0) { free = col; break; }
    }
    if (free < 0) return null;
    var coef = [0, 0, 0, 0, 0, 0];
    coef[free] = 1;
    for (i = pivotCols.length - 1; i >= 0; i--) {
      var pc = pivotCols[i];
      var sum = 0;
      for (j = pc + 1; j < 6; j++) sum += rows[i][j] * coef[j];
      coef[pc] = -sum;
    }
    var norm = Math.hypot(coef[0], coef[1], coef[2], coef[3], coef[4], coef[5]);
    if (!(norm > 1e-12)) return null;
    for (i = 0; i < 6; i++) coef[i] /= norm;
    return function (x, y) {
      var uu = x / scale;
      var vv = y / scale;
      return coef[0] * uu * uu + coef[1] * uu * vv + coef[2] * vv * vv +
        coef[3] * uu + coef[4] * vv + coef[5];
    };
  }

  // Sample positions of a point that slides on its supporting object.
  function moverSamples(mover, self) {
    var out = [];
    var b = self.bounds;
    var i, n, a, sweep, t, x, y;
    if (mover.type !== "pointOn" || !mover.parents[0]) return out;
    var target = mover.parents[0];
    var s = shapeOf(target);
    if (s) {
      if (s.kind === "circle") {
        n = 96;
        for (i = 0; i <= n; i++) {
          a = TAU * i / n;
          out.push({ x: s.h + s.r * Math.cos(a), y: s.k + s.r * Math.sin(a) });
        }
      } else if (s.kind === "arc") {
        n = 72;
        sweep = s.ccw ? normAngle(s.a1 - s.a0) : -normAngle(s.a0 - s.a1);
        for (i = 0; i <= n; i++) {
          a = s.a0 + sweep * i / n;
          out.push({ x: s.h + s.r * Math.cos(a), y: s.k + s.r * Math.sin(a) });
        }
      } else if (s.kind === "polygon" || s.kind === "polyline") {
        var pts = s.kind === "polygon" ? s.pts.concat([s.pts[0]]) : s.pts;
        var lens = [];
        var total = 0;
        for (i = 0; i < pts.length - 1; i++) {
          var l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
          lens.push(l);
          total += l;
        }
        if (total < 1e-9) return out;
        n = 80;
        for (i = 0; i <= n; i++) {
          var want = total * i / n;
          var acc = 0;
          for (var k = 0; k < lens.length; k++) {
            if (acc + lens[k] >= want || k === lens.length - 1) {
              var u = lens[k] < 1e-12 ? 0 : (want - acc) / lens[k];
              out.push({
                x: pts[k].x + (pts[k + 1].x - pts[k].x) * u,
                y: pts[k].y + (pts[k + 1].y - pts[k].y) * u
              });
              break;
            }
            acc += lens[k];
          }
        }
      } else if (s.kind === "segment" || s.kind === "vector" || s.kind === "equalVector") {
        n = 60;
        for (i = 0; i <= n; i++) {
          t = i / n;
          out.push({ x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t });
        }
      } else if (s.kind === "line" || s.kind === "ray") {
        var r = clipRange(s.x1, s.y1, s.x2 - s.x1, s.y2 - s.y1, b);
        if (!r) return out;
        var t0 = s.kind === "ray" ? Math.max(0, r[0]) : r[0];
        n = 60;
        for (i = 0; i <= n; i++) {
          t = t0 + (r[1] - t0) * i / n;
          out.push({ x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t });
        }
      }
      return out;
    }
    if (target.kind === "explicit" && target.f) {
      n = 80;
      for (i = 0; i <= n; i++) {
        x = b.x0 + (b.x1 - b.x0) * i / n;
        y = target.f(x, 0);
        if (isFinite(y)) out.push({ x: x, y: y });
      }
    } else if (target.kind === "explicitX" && target.g) {
      n = 80;
      for (i = 0; i <= n; i++) {
        y = b.y0 + (b.y1 - b.y0) * i / n;
        x = target.g(0, y);
        if (isFinite(x)) out.push({ x: x, y: y });
      }
    } else if (target.F) {
      var segs = implicitSegments(target.F, b, Math.max(0.12, (b.x1 - b.x0) / 70));
      n = Math.min(segs.length, 90);
      for (i = 0; i < n; i++) {
        var seg = segs[Math.floor(i * segs.length / n)];
        out.push({ x: seg[0], y: seg[1] }, { x: seg[2], y: seg[3] });
      }
    }
    return out;
  }

  // ------------------------------------------------------------------
  // Reading a target: implicit function, direction, projection, distance
  // ------------------------------------------------------------------
  function FOf(t) {
    if (t.F) return t.F;
    var s = shapeOf(t);
    if (!s) return null;
    if (s.kind === "circle" || s.kind === "arc") {
      return function (x, y) {
        var u = x - s.h;
        var v = y - s.k;
        return u * u + v * v - s.r * s.r;
      };
    }
    if (s.kind === "line" || s.kind === "segment" || s.kind === "ray" ||
        s.kind === "vector" || s.kind === "equalVector") {
      return function (x, y) {
        return (s.x2 - s.x1) * (y - s.y1) - (s.y2 - s.y1) * (x - s.x1);
      };
    }
    return null;
  }

  // Unit direction of a line-like target. A typed curve counts as a line when
  // its F is affine in x and y.
  function lineDirection(t) {
    var s = shapeOf(t);
    if (s) {
      if (s.kind !== "line" && s.kind !== "segment" && s.kind !== "ray" &&
          s.kind !== "vector" && s.kind !== "equalVector") return null;
      var dx = s.x2 - s.x1;
      var dy = s.y2 - s.y1;
      var len = Math.hypot(dx, dy);
      return len > 1e-12 ? { x: dx / len, y: dy / len } : null;
    }
    if (!t.F) return null;
    var f0 = t.F(0, 0);
    var a = t.F(1, 0) - f0;
    var b = t.F(0, 1) - f0;
    if (!isFinite(f0) || !isFinite(a) || !isFinite(b)) return null;
    var scale = 1 + Math.abs(f0) + Math.abs(a) + Math.abs(b);
    var probes = [[2, 3], [-1.5, 2.5], [0.7, -4.2], [5.5, 1.25]];
    for (var i = 0; i < probes.length; i++) {
      var px = probes[i][0];
      var py = probes[i][1];
      var v = t.F(px, py);
      if (!isFinite(v) || Math.abs(v - (f0 + a * px + b * py)) > 1e-7 * scale) return null;
    }
    var norm = Math.hypot(a, b);
    return norm > 1e-12 ? { x: -b / norm, y: a / norm } : null;
  }

  // Circle shape of a target. A typed curve counts as a circle when its F is
  // A(x^2 + y^2) + Dx + Ey + G.
  function circleOf(t) {
    var s = shapeOf(t);
    if (s) return s.kind === "circle" ? s : null;
    if (!t.F || t.kind === "explicit" || t.kind === "explicitX") return null;
    var F = t.F;
    // F = A(x^2 + y^2) + Dx + Ey + G, with A read off the x axis.
    var f0 = F(0, 0);
    var f1 = F(1, 0);
    var f2 = F(0, 1);
    var f4 = F(2, 0);
    if (!isFinite(f0) || !isFinite(f1) || !isFinite(f2) || !isFinite(f4)) return null;
    var A = (f4 - 2 * f1 + f0) / 2;
    if (Math.abs(A) < 1e-12) return null;
    var D = f1 - f0 - A;
    var E = f2 - f0 - A;
    var G = f0;
    var probes = [[2, 3], [-1.5, 2.5], [0.7, -4.2], [-3, -1.7], [4, 0.5]];
    for (var i = 0; i < probes.length; i++) {
      var px = probes[i][0];
      var py = probes[i][1];
      var v = F(px, py);
      var rr = px * px + py * py;
      var model = A * rr + D * px + E * py + G;
      var tol = 1e-6 * (Math.abs(A) * rr + Math.abs(D * px) + Math.abs(E * py) + Math.abs(G) + 1);
      if (!isFinite(v) || Math.abs(v - model) > tol) return null;
    }
    var h = -D / (2 * A);
    var k = -E / (2 * A);
    var r2 = h * h + k * k - G / A;
    if (!(r2 > 0)) return null;
    return { kind: "circle", h: h, k: k, r: Math.sqrt(r2) };
  }

  // Closest point of a target to (x, y).
  function projectOn(t, x, y) {
    var s = shapeOf(t);
    if (s) {
      if (s.kind === "circle") {
        var ang = Math.atan2(y - s.k, x - s.h);
        return { x: s.h + s.r * Math.cos(ang), y: s.k + s.r * Math.sin(ang) };
      }
      if (s.kind === "arc") return arcProject(s, x, y);
      if (s.kind === "polyline" || s.kind === "locus" || s.kind === "segments") {
        var q = shapeProject(s, x, y);
        return q ? { x: q.x, y: q.y } : null;
      }
      if (s.kind === "sector") {
        return arcProject({ h: s.h, k: s.k, r: s.r, a0: s.a0, a1: s.a1, ccw: s.ccw }, x, y);
      }
      if (s.kind === "line" || s.kind === "segment" || s.kind === "ray" ||
          s.kind === "vector" || s.kind === "equalVector") {
        var dx = s.x2 - s.x1;
        var dy = s.y2 - s.y1;
        var len2 = dx * dx + dy * dy;
        if (len2 < 1e-18) return null;
        var u = ((x - s.x1) * dx + (y - s.y1) * dy) / len2;
        if (s.kind === "segment" || s.kind === "vector" || s.kind === "equalVector") u = clamp(u, 0, 1);
        else if (s.kind === "ray") u = Math.max(0, u);
        return { x: s.x1 + u * dx, y: s.y1 + u * dy };
      }
      return null;
    }
    if (!t.F) return null;
    // Newton steps along the gradient of F.
    var px = x;
    var py = y;
    for (var i = 0; i < 30; i++) {
      var f = t.F(px, py);
      if (!isFinite(f)) return null;
      var h = 1e-5 * (1 + Math.abs(px) + Math.abs(py));
      var gx = (t.F(px + h, py) - t.F(px - h, py)) / (2 * h);
      var gy = (t.F(px, py + h) - t.F(px, py - h)) / (2 * h);
      var g2 = gx * gx + gy * gy;
      if (!isFinite(g2) || g2 < 1e-18) break;
      var sx = f * gx / g2;
      var sy = f * gy / g2;
      px -= sx;
      py -= sy;
      if (sx * sx + sy * sy < 1e-20) break;
    }
    return { x: px, y: py };
  }

  // World distance from a point to a target.
  function distanceTo(t, x, y) {
    var s = shapeOf(t);
    if (s) {
      if (s.kind === "circle") return Math.abs(Math.hypot(x - s.h, y - s.k) - s.r);
      if (s.kind === "arc") return arcDistance(s, x, y);
      if (s.kind === "polyline" || s.kind === "locus" || s.kind === "segments") {
        return shapeDistance(s, x, y);
      }
      if (s.kind === "sector") {
        var q = arcProject({ h: s.h, k: s.k, r: s.r, a0: s.a0, a1: s.a1, ccw: s.ccw }, x, y);
        return Math.hypot(x - q.x, y - q.y);
      }
      if (s.kind === "line" || s.kind === "segment" || s.kind === "ray" ||
          s.kind === "vector" || s.kind === "equalVector") {
        var dx = s.x2 - s.x1;
        var dy = s.y2 - s.y1;
        var len2 = dx * dx + dy * dy;
        if (len2 < 1e-18) return Infinity;
        var u = ((x - s.x1) * dx + (y - s.y1) * dy) / len2;
        if (s.kind === "segment" || s.kind === "vector" || s.kind === "equalVector") u = clamp(u, 0, 1);
        else if (s.kind === "ray") u = Math.max(0, u);
        return Math.hypot(x - (s.x1 + u * dx), y - (s.y1 + u * dy));
      }
      return Infinity;
    }
    if (!t.F) return Infinity;
    // First-order distance |F| / |grad F|.
    var f = t.F(x, y);
    if (!isFinite(f)) return Infinity;
    var h = 1e-4 * (1 + Math.abs(x) + Math.abs(y));
    var gx = (t.F(x + h, y) - t.F(x - h, y)) / (2 * h);
    var gy = (t.F(x, y + h) - t.F(x, y - h)) / (2 * h);
    var g = Math.hypot(gx, gy);
    if (!isFinite(g) || g < 1e-12) return Infinity;
    return Math.abs(f) / g;
  }

  // Whether a point on the supporting line of a segment or ray lies on it.
  function withinExtent(t, x, y) {
    var s = shapeOf(t);
    if (!s || s.kind === "line" || s.kind === "circle") return true;
    if (s.kind === "arc") return inArc(s, Math.atan2(y - s.k, x - s.h));
    if (s.kind === "polyline" || s.kind === "locus" || s.kind === "segments") return true;
    if (s.kind !== "segment" && s.kind !== "ray" &&
        s.kind !== "vector" && s.kind !== "equalVector") return false;
    var dx = s.x2 - s.x1;
    var dy = s.y2 - s.y1;
    var len2 = dx * dx + dy * dy;
    if (len2 < 1e-18) return false;
    var u = ((x - s.x1) * dx + (y - s.y1) * dy) / len2;
    if (s.kind === "segment" || s.kind === "vector" || s.kind === "equalVector") {
      return u >= -1e-6 && u <= 1 + 1e-6;
    }
    return u >= -1e-6;
  }

  function swept(a, t1, t2) {
    var span = t2 - t1;
    while (span > Math.PI) span -= TAU;
    while (span < -Math.PI) span += TAU;
    var rel = a - t1;
    while (rel > Math.PI) rel -= TAU;
    while (rel < -Math.PI) rel += TAU;
    return span >= 0 ? (rel >= -1e-9 && rel <= span + 1e-9) : (rel <= 1e-9 && rel >= span - 1e-9);
  }

  function angleDistance(s, x, y, scale) {
    var a = Math.atan2(y - s.vy, x - s.vx);
    var t1 = Math.atan2(s.ay - s.vy, s.ax - s.vx);
    var t2 = Math.atan2(s.cy - s.vy, s.cx - s.vx);
    if (!swept(a, t1, t2)) return Infinity;
    return Math.abs(Math.hypot(x - s.vx, y - s.vy) - ARC_PX / scale);
  }

  // ------------------------------------------------------------------
  // Sampling and intersections
  // ------------------------------------------------------------------
  function circleSegments(s, step) {
    var n = clamp(Math.ceil(TAU * s.r / step), 24, 1440);
    var out = [];
    var px = s.h + s.r;
    var py = s.k;
    for (var i = 1; i <= n; i++) {
      var a = TAU * i / n;
      var x = s.h + s.r * Math.cos(a);
      var y = s.k + s.r * Math.sin(a);
      out.push([px, py, x, y]);
      px = x;
      py = y;
    }
    return out;
  }

  function lineSegments(s, b) {
    var dx = s.x2 - s.x1;
    var dy = s.y2 - s.y1;
    if (Math.abs(dx) < 1e-12 && Math.abs(dy) < 1e-12) return [];
    if (s.kind === "segment" || s.kind === "vector" || s.kind === "equalVector") {
      return [[s.x1, s.y1, s.x2, s.y2]];
    }
    var range = clipRange(s.x1, s.y1, dx, dy, b);
    if (!range) return [];
    var t0 = s.kind === "ray" ? Math.max(0, range[0]) : range[0];
    var t1 = range[1];
    if (t0 > t1) return [];
    return [[s.x1 + t0 * dx, s.y1 + t0 * dy, s.x1 + t1 * dx, s.y1 + t1 * dy]];
  }

  function explicitSegments(f, b, step, swap) {
    var out = [];
    var lo = swap ? b.y0 : b.x0;
    var hi = swap ? b.y1 : b.x1;
    var extent = (swap ? b.x1 - b.x0 : b.y1 - b.y0) + 1;
    var prevU = null;
    var prevV = 0;
    for (var u = lo; u <= hi + step; u += step) {
      var v = swap ? f(0, u) : f(u, 0);
      if (!isFinite(v)) { prevU = null; continue; }
      if (prevU !== null) {
        var jump = Math.abs(v - prevV);
        if (jump <= 2 * extent && !(v * prevV < 0 && jump > 0.25 * extent)) {
          out.push(swap ? [prevV, prevU, v, u] : [prevU, prevV, u, v]);
        }
      }
      prevU = u;
      prevV = v;
    }
    return out;
  }

  // Marching squares over a grid of the given step.
  function implicitSegments(F, b, step) {
    var nx = Math.max(2, Math.ceil((b.x1 - b.x0) / step));
    var ny = Math.max(2, Math.ceil((b.y1 - b.y0) / step));
    var cx = (b.x1 - b.x0) / nx;
    var cy = (b.y1 - b.y0) / ny;
    var w = nx + 1;
    var vals = new Float64Array(w * (ny + 1));
    var i, j;
    for (j = 0; j <= ny; j++) {
      for (i = 0; i <= nx; i++) vals[j * w + i] = F(b.x0 + i * cx, b.y0 + j * cy);
    }
    var out = [];
    for (j = 0; j < ny; j++) {
      for (i = 0; i < nx; i++) {
        var va = vals[j * w + i];
        var vb = vals[j * w + i + 1];
        var vc = vals[(j + 1) * w + i + 1];
        var vd = vals[(j + 1) * w + i];
        if (!isFinite(va) || !isFinite(vb) || !isFinite(vc) || !isFinite(vd)) continue;
        var m = (va > 0 ? 8 : 0) | (vb > 0 ? 4 : 0) | (vc > 0 ? 2 : 0) | (vd > 0 ? 1 : 0);
        if (m === 0 || m === 15) continue;
        var xa = b.x0 + i * cx;
        var xb = xa + cx;
        var ya = b.y0 + j * cy;
        var yb = ya + cy;
        var bx = xa + va / (va - vb) * cx;
        var rx = xb;
        var ry = ya + vb / (vb - vc) * cy;
        var tx = xa + vd / (vd - vc) * cx;
        var ty = yb;
        var lx = xa;
        var ly = ya + va / (va - vd) * cy;
        switch (m) {
          case 1: case 14: out.push([lx, ly, tx, ty]); break;
          case 2: case 13: out.push([tx, ty, rx, ry]); break;
          case 3: case 12: out.push([lx, ly, rx, ry]); break;
          case 4: case 11: out.push([bx, ya, rx, ry]); break;
          case 6: case 9: out.push([bx, ya, tx, ty]); break;
          case 7: case 8: out.push([bx, ya, lx, ly]); break;
          case 5: out.push([bx, ya, lx, ly], [tx, ty, rx, ry]); break;
          case 10: out.push([bx, ya, rx, ry], [lx, ly, tx, ty]); break;
        }
      }
    }
    return out;
  }

  function segmentsOf(t, b, step) {
    var s = shapeOf(t);
    if (s) {
      if (s.kind === "circle") return circleSegments(s, step);
      if (s.kind === "arc") return arcSegments(s, step);
      if (s.kind === "polyline") {
        var out = [];
        for (var i = 0; i < s.pts.length - 1; i++) {
          out.push([s.pts[i].x, s.pts[i].y, s.pts[i + 1].x, s.pts[i + 1].y]);
        }
        return out;
      }
      if (s.kind === "locus") {
        var out2 = [];
        s.parts.forEach(function (part) {
          for (var i = 0; i < part.length - 1; i++) {
            out2.push([part[i].x, part[i].y, part[i + 1].x, part[i + 1].y]);
          }
        });
        return out2;
      }
      if (s.kind === "segments") return s.segs;
      return lineSegments(s, b);
    }
    if (t.kind === "explicit" && t.f) return explicitSegments(t.f, b, step, false);
    if (t.kind === "explicitX" && t.g) return explicitSegments(t.g, b, step, true);
    if (!t.F) return [];
    return implicitSegments(t.F, b, step);
  }

  function segHit(s, t) {
    var rx = s[2] - s[0];
    var ry = s[3] - s[1];
    var sx = t[2] - t[0];
    var sy = t[3] - t[1];
    var den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-14) return null;
    var qx = t[0] - s[0];
    var qy = t[1] - s[1];
    var u = (qx * sy - qy * sx) / den;
    var v = (qx * ry - qy * rx) / den;
    if (u < -1e-9 || u > 1 + 1e-9 || v < -1e-9 || v > 1 + 1e-9) return null;
    return { x: s[0] + u * rx, y: s[1] + u * ry };
  }

  // Newton refinement of an intersection of two targets.
  function refineIntersection(t1, t2, x, y, maxDrift) {
    var F1 = FOf(t1);
    var F2 = FOf(t2);
    if (!F1 || !F2) return null;
    var px = x;
    var py = y;
    for (var i = 0; i < 20; i++) {
      var f1 = F1(px, py);
      var f2 = F2(px, py);
      if (!isFinite(f1) || !isFinite(f2)) return null;
      var h = 1e-6 * (1 + Math.abs(px) + Math.abs(py));
      var a11 = (F1(px + h, py) - F1(px - h, py)) / (2 * h);
      var a12 = (F1(px, py + h) - F1(px, py - h)) / (2 * h);
      var a21 = (F2(px + h, py) - F2(px - h, py)) / (2 * h);
      var a22 = (F2(px, py + h) - F2(px, py - h)) / (2 * h);
      var det = a11 * a22 - a12 * a21;
      if (!isFinite(det) || Math.abs(det) < 1e-14) return null;
      var dx = (-f1 * a22 + f2 * a12) / det;
      var dy = (a21 * f1 - a11 * f2) / det;
      if (!isFinite(dx) || !isFinite(dy)) return null;
      px += dx;
      py += dy;
      if (dx * dx + dy * dy < 1e-24) break;
    }
    if (maxDrift && Math.hypot(px - x, py - y) > maxDrift) return null;
    var tol = 1e-6 * (1 + Math.abs(px) + Math.abs(py));
    if (distanceTo(t1, px, py) > tol || distanceTo(t2, px, py) > tol) return null;
    return { x: px, y: py };
  }

  // Every intersection of two targets inside the rectangle b.
  function findIntersections(t1, t2, b, step) {
    var A = segmentsOf(t1, b, step);
    var B = segmentsOf(t2, b, step);
    var tol = step * 0.6;
    var out = [];
    var i, j;
    for (i = 0; i < A.length; i++) {
      var s = A[i];
      var ax0 = Math.min(s[0], s[2]) - tol;
      var ax1 = Math.max(s[0], s[2]) + tol;
      var ay0 = Math.min(s[1], s[3]) - tol;
      var ay1 = Math.max(s[1], s[3]) + tol;
      for (j = 0; j < B.length; j++) {
        var t = B[j];
        if (Math.max(t[0], t[2]) < ax0 || Math.min(t[0], t[2]) > ax1 ||
            Math.max(t[1], t[3]) < ay0 || Math.min(t[1], t[3]) > ay1) continue;
        var hit = segHit(s, t);
        if (hit) out.push(hit);
      }
    }
    var found = [];
    for (i = 0; i < out.length; i++) {
      var p = refineIntersection(t1, t2, out[i].x, out[i].y, step * 2);
      if (!p) continue;
      if (!withinExtent(t1, p.x, p.y) || !withinExtent(t2, p.x, p.y)) continue;
      var dup = false;
      for (j = 0; j < found.length; j++) {
        if (Math.hypot(found[j].x - p.x, found[j].y - p.y) < tol) { dup = true; break; }
      }
      if (!dup) found.push(p);
    }
    return found;
  }

  function nearestOf(list, x, y, tol) {
    var best = null;
    var bestD = tol;
    for (var i = 0; i < list.length; i++) {
      var d = Math.hypot(list[i].x - x, list[i].y - y);
      if (d <= bestD) { bestD = d; best = list[i]; }
    }
    return best;
  }

  // Tangent lines of a circle through a point: one when the point is on the
  // circle, two when it is outside, none when it is inside.
  function tangents(circle, px, py) {
    var s = circleOf(circle);
    if (!s || !(s.r > 1e-12)) return [];
    var dx = px - s.h;
    var dy = py - s.k;
    var d = Math.hypot(dx, dy);
    if (!(d > 1e-12)) return [];
    if (Math.abs(d - s.r) <= 1e-6 * Math.max(1, s.r)) {
      var ux = dx / d;
      var uy = dy / d;
      return [{ x1: px, y1: py, x2: px - uy, y2: py + ux }];
    }
    if (d < s.r) return [];
    var base = Math.atan2(dy, dx);
    var alpha = Math.acos(s.r / d);
    return [1, -1].map(function (sign) {
      var a = base + sign * alpha;
      return { x1: px, y1: py, x2: s.h + s.r * Math.cos(a), y2: s.k + s.r * Math.sin(a) };
    });
  }

  // ------------------------------------------------------------------
  // Locus: the path of a dependent point while its mover slides
  // ------------------------------------------------------------------
  function updateLocusShape(o, self) {
    var dep = o.parents[0];
    var mover = o.parents[1];
    if (!dep || !mover || mover.type !== "pointOn") {
      o.defined = false;
      return;
    }
    var samples = moverSamples(mover, self);
    if (samples.length < 2) {
      o.defined = false;
      return;
    }
    var moverIdx = self.objects.indexOf(mover);
    var locusIdx = self.objects.indexOf(o);
    if (moverIdx < 0 || locusIdx < 0) {
      o.defined = false;
      return;
    }
    var targets = [];
    for (var i = moverIdx + 1; i < locusIdx; i++) {
      var q = self.objects[i];
      if (q.type === "locus") continue;
      if (dependsOn(q, mover, {})) targets.push(q);
    }
    var mx = mover.x;
    var my = mover.y;
    var parts = [];
    var cur = [];
    var b = self.bounds;
    var jump = Math.max(0.4, (b.x1 - b.x0 + b.y1 - b.y0) * 0.12);
    for (var k = 0; k < samples.length; k++) {
      mover.x = samples[k].x;
      mover.y = samples[k].y;
      for (i = 0; i < targets.length; i++) updateObject(targets[i], self);
      var px = dep.defined ? dep.x : NaN;
      var py = dep.defined ? dep.y : NaN;
      if (!isFinite(px) || !isFinite(py)) {
        if (cur.length > 1) parts.push(cur);
        cur = [];
        continue;
      }
      if (cur.length) {
        var last = cur[cur.length - 1];
        var step = Math.hypot(px - last.x, py - last.y);
        if (step > jump) {
          if (cur.length > 1) parts.push(cur);
          cur = [];
        } else if (step < 1e-9) {
          continue;
        }
      }
      cur.push({ x: px, y: py });
    }
    if (cur.length > 1) parts.push(cur);
    mover.x = mx;
    mover.y = my;
    for (i = 0; i < targets.length; i++) updateObject(targets[i], self);
    if (!parts.length) {
      o.defined = false;
      return;
    }
    o.shape = { kind: "locus", parts: parts };
  }

  // ------------------------------------------------------------------
  // Recomputing one object from its parents
  // ------------------------------------------------------------------
  function updateObject(o, self) {
    var P = o.parents;
    var a, b, c, s, d, q, i;
    o.defined = true;
    o.shape = null;

    switch (o.type) {
      case "point":
        o.defined = isFinite(o.x) && isFinite(o.y);
        break;

      case "pointOn":
        q = projectOn(P[0], o.x, o.y);
        if (q) { o.x = q.x; o.y = q.y; } else o.defined = false;
        break;

      case "midpoint":
        if (P.length === 2) {
          a = P[0];
          b = P[1];
          if (a.defined && b.defined) {
            o.x = (a.x + b.x) / 2;
            o.y = (a.y + b.y) / 2;
          } else o.defined = false;
        } else {
          s = circleOf(P[0]);
          if (s) {
            o.x = s.h;
            o.y = s.k;
          } else {
            s = shapeOf(P[0]);
            if (s && s.kind === "segment") {
              o.x = (s.x1 + s.x2) / 2;
              o.y = (s.y1 + s.y2) / 2;
            } else o.defined = false;
          }
        }
        break;

      case "intersection":
        q = refineIntersection(P[0], P[1], o.x, o.y);
        if (!q || !withinExtent(P[0], q.x, q.y) || !withinExtent(P[1], q.x, q.y)) {
          q = nearestOf(findIntersections(P[0], P[1], self.bounds, self.step), o.x, o.y, self.step * 3);
        }
        if (q) { o.x = q.x; o.y = q.y; } else o.defined = false;
        break;

      case "line":
      case "segment":
      case "ray":
        a = P[0];
        b = P[1];
        if (a.defined && b.defined && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 1e-9) {
          o.shape = { kind: o.type, x1: a.x, y1: a.y, x2: b.x, y2: b.y };
        } else o.defined = false;
        break;

      case "circle":
        a = P[0];
        b = P[1];
        if (a.defined && b.defined) {
          d = Math.hypot(b.x - a.x, b.y - a.y);
          if (d > 1e-9) o.shape = { kind: "circle", h: a.x, k: a.y, r: d };
        }
        if (!o.shape) o.defined = false;
        break;

      case "polygon":
      case "vectorPolygon":
        s = { kind: "polygon", pts: [] };
        for (i = 0; i < P.length; i++) {
          if (!P[i].defined) { o.defined = false; break; }
          s.pts.push({ x: P[i].x, y: P[i].y });
        }
        if (o.defined) o.shape = s;
        break;

      case "regularPolygon":
        a = P[0];
        b = P[1];
        if (a.defined && b.defined && (o.n || 0) >= 3) {
          s = { kind: "polygon", pts: [] };
          for (i = 0; i < o.n; i++) {
            q = rotatePoint(b.x, b.y, a.x, a.y, TAU * i / o.n);
            s.pts.push(q);
          }
          o.shape = s;
        } else o.defined = false;
        break;

      case "rigidPolygon":
        if (o.pts && o.pts.length >= 3) {
          o.shape = { kind: "polygon", pts: o.pts.map(function (p) {
            return { x: p.x, y: p.y };
          }) };
          o.x = o.pts[0].x;
          o.y = o.pts[0].y;
        } else o.defined = false;
        break;

      case "angle":
        a = P[0];
        b = P[1];
        c = P[2];
        if (a.defined && b.defined && c.defined &&
            Math.hypot(a.x - b.x, a.y - b.y) > 1e-9 &&
            Math.hypot(c.x - b.x, c.y - b.y) > 1e-9) {
          o.shape = { kind: "angle", ax: a.x, ay: a.y, vx: b.x, vy: b.y, cx: c.x, cy: c.y };
          var span = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
          while (span > Math.PI) span -= TAU;
          while (span < -Math.PI) span += TAU;
          o.measure = Math.abs(span) * 180 / Math.PI;
          o.text = fmt(o.measure, 2) + "°";
        } else {
          o.defined = false;
          o.text = "";
        }
        break;

      case "perpendicular":
      case "parallel":
        b = P[1];
        d = b.defined ? lineDirection(P[0]) : null;
        if (d) {
          var dir = o.type === "perpendicular" ? { x: -d.y, y: d.x } : d;
          o.shape = { kind: "line", x1: b.x, y1: b.y, x2: b.x + dir.x, y2: b.y + dir.y };
        } else o.defined = false;
        break;

      case "tangent":
        b = P[1];
        q = b.defined ? tangents(P[0], b.x, b.y)[o.variant || 0] : null;
        if (q) o.shape = { kind: "line", x1: q.x1, y1: q.y1, x2: q.x2, y2: q.y2 };
        else o.defined = false;
        break;

      case "bisector":
        a = P[0];
        b = P[1];
        c = P[2];
        if (a.defined && b.defined && c.defined) {
          var ux = a.x - b.x;
          var uy = a.y - b.y;
          var ul = Math.hypot(ux, uy);
          var wx = c.x - b.x;
          var wy = c.y - b.y;
          var wl = Math.hypot(wx, wy);
          if (ul > 1e-9 && wl > 1e-9) {
            var sx = ux / ul + wx / wl;
            var sy = uy / ul + wy / wl;
            var sl = Math.hypot(sx, sy);
            if (sl > 1e-9) {
              o.shape = { kind: "line", x1: b.x, y1: b.y, x2: b.x + sx / sl, y2: b.y + sy / sl };
            }
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "perpBisector":
        var ends = null;
        if (P.length === 2) {
          a = P[0];
          b = P[1];
          if (a.defined && b.defined) ends = [a.x, a.y, b.x, b.y];
        } else {
          s = shapeOf(P[0]);
          if (s && s.kind === "segment") ends = [s.x1, s.y1, s.x2, s.y2];
        }
        if (ends) {
          var ex = ends[2] - ends[0];
          var ey = ends[3] - ends[1];
          var el = Math.hypot(ex, ey);
          if (el > 1e-9) {
            var mx = (ends[0] + ends[2]) / 2;
            var my = (ends[1] + ends[3]) / 2;
            o.shape = { kind: "line", x1: mx, y1: my, x2: mx - ey / el, y2: my + ex / el };
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "distance":
        a = P[0];
        b = P[1];
        if (a.defined && b.defined) {
          o.x = (a.x + b.x) / 2;
          o.y = (a.y + b.y) / 2;
          o.measure = Math.hypot(b.x - a.x, b.y - a.y);
          o.text = fmt(o.measure, 2);
          o.shape = { kind: "segment", x1: a.x, y1: a.y, x2: b.x, y2: b.y };
        } else {
          o.defined = false;
          o.text = "";
        }
        break;

      case "area":
        s = shapeOf(P[0]);
        if (s && s.kind === "polygon") {
          var area = 0;
          var cx = 0;
          var cy = 0;
          for (i = 0; i < s.pts.length; i++) {
            var p0 = s.pts[i];
            var p1 = s.pts[(i + 1) % s.pts.length];
            var cross = p0.x * p1.y - p1.x * p0.y;
            area += cross;
            cx += (p0.x + p1.x) * cross;
            cy += (p0.y + p1.y) * cross;
          }
          area /= 2;
          if (Math.abs(area) > 1e-12) {
            o.x = cx / (6 * area);
            o.y = cy / (6 * area);
          } else {
            o.x = s.pts[0].x;
            o.y = s.pts[0].y;
          }
          o.measure = Math.abs(area);
          o.text = fmt(o.measure, 2);
        } else if (s && s.kind === "circle") {
          o.x = s.h;
          o.y = s.k;
          o.measure = Math.PI * s.r * s.r;
          o.text = fmt(o.measure, 2);
        } else if (s && s.kind === "sector") {
          var sweep = s.ccw ? normAngle(s.a1 - s.a0) : normAngle(s.a0 - s.a1);
          o.measure = 0.5 * s.r * s.r * sweep;
          var midA = s.ccw ? s.a0 + sweep / 2 : s.a0 - sweep / 2;
          var cent = sweep > 1e-9 ? 4 * s.r * Math.sin(sweep / 2) / (3 * sweep) : 0;
          o.x = s.h + cent * Math.cos(midA);
          o.y = s.k + cent * Math.sin(midA);
          o.text = fmt(o.measure, 2);
        } else if (s && s.kind === "polyline" && s.closed) {
          var parea = 0;
          var pcx = 0;
          var pcy = 0;
          for (i = 0; i < s.pts.length - 1; i++) {
            var q0 = s.pts[i];
            var q1 = s.pts[i + 1];
            var pcross = q0.x * q1.y - q1.x * q0.y;
            parea += pcross;
            pcx += (q0.x + q1.x) * pcross;
            pcy += (q0.y + q1.y) * pcross;
          }
          parea /= 2;
          o.measure = Math.abs(parea);
          o.text = fmt(o.measure, 2);
          if (Math.abs(parea) > 1e-12) {
            o.x = pcx / (6 * parea);
            o.y = pcy / (6 * parea);
          } else {
            o.x = s.pts[0].x;
            o.y = s.pts[0].y;
          }
        } else {
          o.defined = false;
          o.text = "";
        }
        break;

      case "complex":
        o.defined = isFinite(o.x) && isFinite(o.y);
        o.text = fmt(o.x, 2) + (o.y < 0 ? " - " : " + ") + fmt(Math.abs(o.y), 2) + "i";
        break;

      case "fixedPoint":
        a = P[0];
        if (a.defined && isFinite(o.len) && isFinite(o.angle)) {
          o.x = a.x + o.len * Math.cos(o.angle);
          o.y = a.y + o.len * Math.sin(o.angle);
        } else o.defined = false;
        break;

      case "regVertex":
        a = P[0];
        b = P[1];
        if (a.defined && b.defined) {
          q = rotatePoint(b.x, b.y, a.x, a.y, TAU * (o.index || 0) / (o.n || 3));
          o.x = q.x;
          o.y = q.y;
        } else o.defined = false;
        break;

      case "root":
      case "extremum":
        var cv = P[0];
        if (cv && cv.kind === "explicit" && cv.f) {
          o.x = o.param;
          o.y = cv.f(o.param, 0);
        } else if (cv && cv.kind === "explicitX" && cv.g) {
          o.y = o.param;
          o.x = cv.g(0, o.param);
        } else {
          o.defined = false;
        }
        if (o.defined && (!isFinite(o.x) || !isFinite(o.y))) o.defined = false;
        break;

      case "vector":
      case "equalVector":
        if (o.type === "vector") {
          a = P[0];
          b = P[1];
          if (a.defined && b.defined &&
              Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 1e-9) {
            o.shape = { kind: "vector", x1: a.x, y1: a.y, x2: b.x, y2: b.y };
          }
        } else {
          a = P[0];
          s = shapeOf(P[1]);
          if (a.defined && s &&
              (s.kind === "vector" || s.kind === "segment" || s.kind === "equalVector")) {
            o.shape = {
              kind: "vector", x1: a.x, y1: a.y,
              x2: a.x + s.x2 - s.x1, y2: a.y + s.y2 - s.y1
            };
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "polyline":
        s = { kind: "polyline", pts: [] };
        for (i = 0; i < P.length; i++) {
          if (!P[i].defined) { o.defined = false; break; }
          s.pts.push({ x: P[i].x, y: P[i].y });
        }
        if (o.defined && s.pts.length >= 2) o.shape = s;
        else o.defined = false;
        break;

      case "circleRadius":
        a = P[0];
        if (a.defined && o.radius > 1e-9) {
          o.shape = { kind: "circle", h: a.x, k: a.y, r: o.radius };
        } else o.defined = false;
        break;

      case "semicircle":
        a = P[0];
        b = P[1];
        if (a.defined && b.defined && Math.hypot(b.x - a.x, b.y - a.y) > 1e-9) {
          q = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          o.shape = {
            kind: "arc", h: q.x, k: q.y,
            r: Math.hypot(b.x - a.x, b.y - a.y) / 2,
            a0: Math.atan2(b.y - q.y, b.x - q.x),
            a1: Math.atan2(b.y - q.y, b.x - q.x) + Math.PI,
            ccw: true
          };
        } else o.defined = false;
        break;

      case "circle3":
        a = P[0];
        b = P[1];
        c = P[2];
        if (a.defined && b.defined && c.defined) {
          q = circumcenter(a, b, c);
          if (q) {
            o.shape = { kind: "circle", h: q.x, k: q.y, r: Math.hypot(a.x - q.x, a.y - q.y) };
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "arc":
        a = P[0];
        b = P[1];
        c = P[2];
        if (a.defined && b.defined && c.defined) {
          var ar = Math.hypot(b.x - a.x, b.y - a.y);
          if (ar > 1e-9 && Math.hypot(c.x - a.x, c.y - a.y) > 1e-9) {
            o.shape = {
              kind: "arc", h: a.x, k: a.y, r: ar,
              a0: Math.atan2(b.y - a.y, b.x - a.x),
              a1: Math.atan2(c.y - a.y, c.x - a.x),
              ccw: true
            };
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "circArc":
      case "circSector":
        a = P[0];
        b = P[1];
        c = P[2];
        if (a.defined && b.defined && c.defined) {
          q = circumcenter(a, b, c);
          if (q) {
            var rr = Math.hypot(a.x - q.x, a.y - q.y);
            var aa0 = Math.atan2(a.y - q.y, a.x - q.x);
            var aa1 = Math.atan2(c.y - q.y, c.x - q.x);
            var ab = Math.atan2(b.y - q.y, b.x - q.x);
            var through = normAngle(ab - aa0) <= normAngle(aa1 - aa0) + 1e-9;
            o.shape = {
              kind: o.type === "circArc" ? "arc" : "sector",
              h: q.x, k: q.y, r: rr, a0: aa0, a1: aa1, ccw: through
            };
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "sector":
        a = P[0];
        b = P[1];
        c = P[2];
        if (a.defined && b.defined && c.defined) {
          var sr = Math.hypot(b.x - a.x, b.y - a.y);
          if (sr > 1e-9 && Math.hypot(c.x - a.x, c.y - a.y) > 1e-9) {
            o.shape = {
              kind: "sector", h: a.x, k: a.y, r: sr,
              a0: Math.atan2(b.y - a.y, b.x - a.x),
              a1: Math.atan2(c.y - a.y, c.x - a.x),
              ccw: true
            };
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "ellipse":
        a = P[0];
        b = P[1];
        c = P[2];
        if (a.defined && b.defined && c.defined) {
          var d1 = Math.hypot(c.x - a.x, c.y - a.y);
          var d2 = Math.hypot(c.x - b.x, c.y - b.y);
          var ea = (d1 + d2) / 2;
          var ec = Math.hypot(b.x - a.x, b.y - a.y) / 2;
          var eb2 = ea * ea - ec * ec;
          if (ea > 1e-9 && eb2 > 0) {
            var eb = Math.sqrt(eb2);
            var eh = (a.x + b.x) / 2;
            var ek = (a.y + b.y) / 2;
            var erot = Math.atan2(b.y - a.y, b.x - a.x);
            var ecr = Math.cos(erot);
            var esr = Math.sin(erot);
            var epts = [];
            for (i = 0; i <= 160; i++) {
              var et = TAU * i / 160;
              var ex = ea * Math.cos(et);
              var ey = eb * Math.sin(et);
              epts.push({ x: eh + ex * ecr - ey * esr, y: ek + ex * esr + ey * ecr });
            }
            o.shape = { kind: "polyline", pts: epts, closed: true };
            o.implicit = {
              kind: "ellipse", f1x: a.x, f1y: a.y, f2x: b.x, f2y: b.y,
              sum: 2 * ea
            };
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "parabola":
        a = P[0];
        if (a.defined) {
          var sup = supportOf(P[1]);
          if (sup) {
            var plen = Math.hypot(sup.dx, sup.dy);
            if (plen > 1e-12) {
              var ux = sup.dx / plen;
              var uy = sup.dy / plen;
              var foot = {
                x: sup.x + ((a.x - sup.x) * ux + (a.y - sup.y) * uy) * ux,
                y: sup.y + ((a.x - sup.x) * ux + (a.y - sup.y) * uy) * uy
              };
              var pp = Math.hypot(a.x - foot.x, a.y - foot.y);
              if (pp > 1e-9) {
                var axisx = (a.x - foot.x) / pp;
                var axisy = (a.y - foot.y) / pp;
                var vert = { x: (a.x + foot.x) / 2, y: (a.y + foot.y) / 2 };
                var pdiag = (self.bounds.x1 - self.bounds.x0) + (self.bounds.y1 - self.bounds.y0) + 10;
                var ptmax = Math.sqrt(2 * pp * pdiag) * 1.2;
                var ppts = [];
                for (i = 0; i <= 140; i++) {
                  var ptv = -ptmax + 2 * ptmax * i / 140;
                  var pax = ptv * ptv / (2 * pp);
                  ppts.push({
                    x: vert.x + axisx * pax - axisy * ptv,
                    y: vert.y + axisy * pax + axisx * ptv
                  });
                }
                o.shape = { kind: "polyline", pts: ppts };
                o.implicit = {
                  kind: "parabola", fx: a.x, fy: a.y,
                  px: foot.x, py: foot.y, nx: axisx, ny: axisy
                };
              }
            }
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "hyperbola":
        a = P[0];
        b = P[1];
        c = P[2];
        if (a.defined && b.defined && c.defined) {
          var hd1 = Math.hypot(c.x - a.x, c.y - a.y);
          var hd2 = Math.hypot(c.x - b.x, c.y - b.y);
          var ha = Math.abs(hd1 - hd2) / 2;
          var hc = Math.hypot(b.x - a.x, b.y - a.y) / 2;
          if (ha > 1e-9 && hc > ha + 1e-9) {
            var hb = Math.sqrt(hc * hc - ha * ha);
            var hh = (a.x + b.x) / 2;
            var hk = (a.y + b.y) / 2;
            var hrot = Math.atan2(b.y - a.y, b.x - a.x);
            var hcr = Math.cos(hrot);
            var hsr = Math.sin(hrot);
            var hdiag = (self.bounds.x1 - self.bounds.x0) + (self.bounds.y1 - self.bounds.y0) + 10;
            var htmax = Math.min(5, Math.log((hdiag + ha) / ha +
              Math.sqrt(((hdiag + ha) / ha) * ((hdiag + ha) / ha) - 1)));
            if (!isFinite(htmax) || htmax < 0.2) htmax = 1.5;
            var hparts = [];
            for (var hs = -1; hs <= 1; hs += 2) {
              var hpart = [];
              for (i = 0; i <= 80; i++) {
                var ht = -htmax + 2 * htmax * i / 80;
                var hx = hs * ha * Math.cosh(ht);
                var hy = hb * Math.sinh(ht);
                hpart.push({ x: hh + hx * hcr - hy * hsr, y: hk + hx * hsr + hy * hcr });
              }
              hparts.push(hpart);
            }
            o.shape = { kind: "locus", parts: hparts };
            o.implicit = {
              kind: "hyperbola", f1x: a.x, f1y: a.y, f2x: b.x, f2y: b.y,
              diff: 2 * ha
            };
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "conic5":
        o.F = null;
        var cp = [];
        for (i = 0; i < P.length; i++) {
          if (!P[i].defined) { o.defined = false; break; }
          cp.push({ x: P[i].x, y: P[i].y });
        }
        if (o.defined && cp.length === 5) {
          var cF = conicFunction(cp);
          if (cF) {
            var cstep = Math.max(0.1,
              (self.bounds.x1 - self.bounds.x0) / 130,
              (self.bounds.y1 - self.bounds.y0) / 130);
            var csegs = implicitSegments(cF, self.bounds, cstep);
            if (csegs.length) {
              o.F = cF;
              o.shape = { kind: "segments", segs: csegs };
              o.x = (csegs[0][0] + csegs[0][2]) / 2;
              o.y = (csegs[0][1] + csegs[0][3]) / 2;
            } else {
              o.F = null;
              o.defined = false;
            }
          } else {
            o.F = null;
            o.defined = false;
          }
        }
        break;

      case "polar":
        s = circleOf(P[0]);
        a = P[1];
        if (s && a.defined) {
          var pdx = a.x - s.h;
          var pdy = a.y - s.k;
          var pdd = pdx * pdx + pdy * pdy;
          var pl = Math.hypot(pdx, pdy);
          if (pdd > 1e-12 && pl > 1e-9) {
            var pf = s.r * s.r / pdd;
            var pqx = s.h + pf * pdx;
            var pqy = s.k + pf * pdy;
            o.shape = {
              kind: "line", x1: pqx, y1: pqy,
              x2: pqx - pdy / pl, y2: pqy + pdx / pl
            };
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "fitLine":
        if (P.length >= 2) {
          var fmx = 0;
          var fmy = 0;
          for (i = 0; i < P.length; i++) {
            if (!P[i].defined) { o.defined = false; break; }
            fmx += P[i].x;
            fmy += P[i].y;
          }
          if (o.defined) {
            fmx /= P.length;
            fmy /= P.length;
            var fsxx = 0;
            var fsyy = 0;
            var fsxy = 0;
            for (i = 0; i < P.length; i++) {
              var fdx = P[i].x - fmx;
              var fdy = P[i].y - fmy;
              fsxx += fdx * fdx;
              fsyy += fdy * fdy;
              fsxy += fdx * fdy;
            }
            if (fsxx + fsyy > 1e-12) {
              var fang = 0.5 * Math.atan2(2 * fsxy, fsxx - fsyy);
              var fux = Math.cos(fang);
              var fuy = Math.sin(fang);
              o.shape = { kind: "line", x1: fmx, y1: fmy, x2: fmx + fux, y2: fmy + fuy };
              o.measure = Math.abs(fux) < 1e-9 ? Infinity : fuy / fux;
              o.text = isFinite(o.measure) ? "k = " + fmt(o.measure, 2) : "竖直直线";
            } else o.defined = false;
          }
        } else o.defined = false;
        break;

      case "slope":
        var sd = lineDirection(P[0]);
        var ssup = supportOf(P[0]);
        if (sd && ssup) {
          o.shape = { kind: "line", x1: ssup.x, y1: ssup.y, x2: ssup.x + sd.x, y2: ssup.y + sd.y };
          var srange = clipRange(ssup.x, ssup.y, sd.x, sd.y, self.bounds);
          if (srange) {
            var st = (srange[0] + srange[1]) / 2;
            o.x = ssup.x + sd.x * st;
            o.y = ssup.y + sd.y * st;
          } else {
            o.x = ssup.x;
            o.y = ssup.y;
          }
          o.measure = Math.abs(sd.x) < 1e-9 ? Infinity : sd.y / sd.x;
          o.text = isFinite(o.measure) ? "k = " + fmt(o.measure, 2) : "斜率未定义";
        } else o.defined = false;
        break;

      case "fixedAngle":
        a = P[0];
        b = P[1];
        if (a.defined && b.defined) {
          q = rotatePoint(b.x, b.y, a.x, a.y, (o.angleDeg || 0) * Math.PI / 180);
          o.shape = {
            kind: "angle", ax: b.x, ay: b.y, vx: a.x, vy: a.y,
            cx: q.x, cy: q.y
          };
          o.text = fmt(o.angleDeg || 0, 2) + "°";
        } else o.defined = false;
        break;

      case "tPoint":
        var psrc = P[0];
        if (psrc && psrc.defined) {
          q = applyTransform(o.op, o, P.slice(1), psrc.x, psrc.y);
          if (q) { o.x = q.x; o.y = q.y; }
          else o.defined = false;
        } else o.defined = false;
        break;

      case "tLine":
        s = shapeOf(P[0]);
        if (s && (s.kind === "line" || s.kind === "segment" || s.kind === "ray" ||
            s.kind === "vector" || s.kind === "equalVector")) {
          var tq1 = applyTransform(o.op, o, P.slice(1), s.x1, s.y1);
          var tq2 = applyTransform(o.op, o, P.slice(1), s.x2, s.y2);
          if (tq1 && tq2 && Math.hypot(tq2.x - tq1.x, tq2.y - tq1.y) > 1e-9) {
            o.shape = { kind: s.kind, x1: tq1.x, y1: tq1.y, x2: tq2.x, y2: tq2.y };
          }
        }
        if (!o.shape) o.defined = false;
        break;

      case "tPolygon":
        s = shapeOf(P[0]);
        if (s && s.kind === "polygon") {
          var tpts = [];
          for (i = 0; i < s.pts.length; i++) {
            q = applyTransform(o.op, o, P.slice(1), s.pts[i].x, s.pts[i].y);
            if (!q) { o.defined = false; break; }
            tpts.push(q);
          }
          if (o.defined) o.shape = { kind: "polygon", pts: tpts };
        } else o.defined = false;
        break;

      case "tCircle":
        s = circleOf(P[0]);
        if (s) {
          var tcx;
          var tcy;
          var trr = s.r;
          if (o.op === "invert") {
            var invc = circleOf(P[1]);
            if (!invc) { o.defined = false; break; }
            var ivx = s.h - invc.h;
            var ivy = s.k - invc.k;
            var ivd = ivx * ivx + ivy * ivy - s.r * s.r;
            if (Math.abs(ivd) < 1e-9) { o.defined = false; break; }
            var ivf = invc.r * invc.r / ivd;
            tcx = invc.h + ivf * ivx;
            tcy = invc.k + ivf * ivy;
            trr = Math.abs(s.r * invc.r * invc.r / ivd);
          } else {
            q = applyTransform(o.op, o, P.slice(1), s.h, s.k);
            if (!q) { o.defined = false; break; }
            tcx = q.x;
            tcy = q.y;
            if (o.op === "dilate") trr = s.r * Math.abs(o.k);
          }
          if (trr > 1e-9) o.shape = { kind: "circle", h: tcx, k: tcy, r: trr };
          else o.defined = false;
        } else if (o.op === "invert") {
          // A line not through the inversion centre maps to a circle through
          // the centre; its diameter ends at the centre and the image of the
          // foot of the perpendicular from the centre.
          var lsrc = shapeOf(P[0]);
          var invc2 = circleOf(P[1]);
          if (!lsrc || !invc2 || (lsrc.kind !== "line" && lsrc.kind !== "segment" &&
              lsrc.kind !== "ray")) {
            o.defined = false;
            break;
          }
          var ldx = lsrc.x2 - lsrc.x1;
          var ldy = lsrc.y2 - lsrc.y1;
          var ldd = ldx * ldx + ldy * ldy;
          if (ldd < 1e-18) { o.defined = false; break; }
          var lt = ((invc2.h - lsrc.x1) * ldx + (invc2.k - lsrc.y1) * ldy) / ldd;
          var lhx = lsrc.x1 + lt * ldx;
          var lhy = lsrc.y1 + lt * ldy;
          var ld2 = (lhx - invc2.h) * (lhx - invc2.h) + (lhy - invc2.k) * (lhy - invc2.k);
          if (ld2 < 1e-12) { o.defined = false; break; }
          var lf = invc2.r * invc2.r / (2 * ld2);
          var lr = invc2.r * invc2.r / (2 * Math.sqrt(ld2));
          if (lr > 1e-9) {
            o.shape = { kind: "circle", h: invc2.h + lf * (lhx - invc2.h), k: invc2.k + lf * (lhy - invc2.k), r: lr };
          } else o.defined = false;
        } else o.defined = false;
        break;

      case "locus":
        updateLocusShape(o, self);
        break;

      case "list":
        if (P.length) o.text = "{" + P.map(refName).join(", ") + "}";
        else o.defined = false;
        break;
    }
  }

  function dependsOn(obj, target, seen) {
    if (obj === target) return true;
    if (!obj || !obj.id || seen[obj.id]) return false;
    seen[obj.id] = true;
    var parents = obj.parents || [];
    for (var i = 0; i < parents.length; i++) {
      if (dependsOn(parents[i], target, seen)) return true;
    }
    return false;
  }

  // ------------------------------------------------------------------
  // Store
  // ------------------------------------------------------------------
  function Construction() {
    this.objects = [];
    this.nextId = 1;
    this.counters = {};
    this.bounds = { x0: -20, y0: -20, x1: 20, y1: 20 };
    this.step = 0.1;
  }

  Construction.prototype.setView = function (bounds, step) {
    this.bounds = bounds;
    this.step = step;
  };

  Construction.prototype.nextLabel = function (group) {
    var n = this.counters[group] || 0;
    this.counters[group] = n + 1;
    if (group === "point") return seqLabel(POINT_LETTERS, n);
    if (group === "line") return seqLabel(LINE_LETTERS, n);
    if (group === "angle") return seqLabel(GREEK, n);
    if (group === "polygon") return "poly" + (n + 1);
    if (group === "distance") return "d" + subscript(n + 1);
    if (group === "area") return "S" + subscript(n + 1);
    if (group === "vector") return "u" + subscript(n + 1);
    if (group === "circle") return "c" + subscript(n + 1);
    if (group === "complex") return "z" + subscript(n + 1);
    if (group === "locus") return "loc" + subscript(n + 1);
    if (group === "list") return "L" + subscript(n + 1);
    if (group === "slope") return "m" + subscript(n + 1);
    return group + (n + 1);
  };

  Construction.prototype.create = function (type, group, parents, extra) {
    var o = {
      id: "o" + (this.nextId++),
      type: type,
      label: this.nextLabel(group),
      color: POINT_TYPES[type] || type === "angle" || type === "distance" || type === "area"
        ? "auto"
        : COLORS[this.objects.length % COLORS.length],
      visible: true,
      defined: false,
      parents: parents || [],
      x: 0,
      y: 0,
      shape: null,
      text: "",
      curve: null
    };
    if (extra) {
      for (var key in extra) o[key] = extra[key];
    }
    this.objects.push(o);
    return o;
  };

  Construction.prototype.update = function () {
    for (var i = 0; i < this.objects.length; i++) updateObject(this.objects[i], this);
  };

  Construction.prototype.addPoint = function (x, y) {
    var o = this.create("point", "point", [], { x: x, y: y });
    this.update();
    return o;
  };

  // A coordinate anchor: a normal point for constructions, but the move tool
  // cannot drag it away from its typed coordinates.
  Construction.prototype.addLockedPoint = function (x, y) {
    var o = this.create("point", "point", [], { x: x, y: y, locked: true });
    this.update();
    return o;
  };

  Construction.prototype.addPointOn = function (target, x, y) {
    var q = projectOn(target, x, y) || { x: x, y: y };
    var o = this.create("pointOn", "point", [target], { x: q.x, y: q.y });
    this.update();
    return o;
  };

  Construction.prototype.addIntersection = function (t1, t2) {
    var self = this;
    var made = findIntersections(t1, t2, this.bounds, this.step).map(function (p) {
      return self.create("intersection", "point", [t1, t2], { x: p.x, y: p.y });
    });
    this.update();
    return made;
  };

  Construction.prototype.addMidpoint = function (a, b) {
    var o = this.create("midpoint", "point", [a, b]);
    this.update();
    return o;
  };

  Construction.prototype.addMidpointOf = function (target) {
    var o = this.create("midpoint", "point", [target]);
    this.update();
    return o;
  };

  Construction.prototype.addLine = function (a, b) {
    var o = this.create("line", "line", [a, b]);
    this.update();
    return o;
  };

  Construction.prototype.addSegment = function (a, b) {
    var o = this.create("segment", "line", [a, b]);
    this.update();
    return o;
  };

  Construction.prototype.addRay = function (a, b) {
    var o = this.create("ray", "line", [a, b]);
    this.update();
    return o;
  };

  Construction.prototype.addCircle = function (center, through) {
    var o = this.create("circle", "line", [center, through]);
    this.update();
    return o;
  };

  Construction.prototype.addPolygon = function (points) {
    var o = this.create("polygon", "polygon", points.slice());
    this.update();
    return o;
  };

  Construction.prototype.addAngle = function (a, vertex, c) {
    var o = this.create("angle", "angle", [a, vertex, c]);
    this.update();
    return o;
  };

  Construction.prototype.addPerpendicular = function (reference, point) {
    var o = this.create("perpendicular", "line", [reference, point]);
    this.update();
    return o;
  };

  Construction.prototype.addParallel = function (reference, point) {
    var o = this.create("parallel", "line", [reference, point]);
    this.update();
    return o;
  };

  Construction.prototype.addTangent = function (circle, point) {
    var self = this;
    var made = tangents(circle, point.x, point.y).map(function (line, index) {
      return self.create("tangent", "line", [circle, point], { variant: index });
    });
    this.update();
    return made;
  };

  Construction.prototype.addBisector = function (a, vertex, c) {
    var o = this.create("bisector", "line", [a, vertex, c]);
    this.update();
    return o;
  };

  Construction.prototype.addPerpendicularBisector = function (a, b) {
    var o = this.create("perpBisector", "line", [a, b]);
    this.update();
    return o;
  };

  Construction.prototype.addPerpendicularBisectorOf = function (segment) {
    var o = this.create("perpBisector", "line", [segment]);
    this.update();
    return o;
  };

  Construction.prototype.addDistance = function (a, b) {
    var o = this.create("distance", "distance", [a, b]);
    this.update();
    return o;
  };

  Construction.prototype.addArea = function (polygon) {
    var o = this.create("area", "area", [polygon]);
    this.update();
    return o;
  };

  Construction.prototype.addComplex = function (x, y) {
    var o = this.create("complex", "complex", [], { x: x, y: y });
    this.update();
    return o;
  };

  Construction.prototype.addFixedPoint = function (a, len, angle) {
    var o = this.create("fixedPoint", "point", [a], { len: len, angle: angle });
    this.update();
    return o;
  };

  Construction.prototype.addRegVertex = function (a, b, n, index) {
    var o = this.create("regVertex", "point", [a, b], { n: n, index: index });
    this.update();
    return o;
  };

  Construction.prototype.addRoot = function (curve, param) {
    var o = this.create("root", "point", [curve], { param: param });
    this.update();
    return o;
  };

  Construction.prototype.addExtremum = function (curve, param) {
    var o = this.create("extremum", "point", [curve], { param: param });
    this.update();
    return o;
  };

  Construction.prototype.addVector = function (a, b) {
    var o = this.create("vector", "vector", [a, b]);
    this.update();
    return o;
  };

  Construction.prototype.addEqualVector = function (point, vector) {
    var o = this.create("equalVector", "vector", [point, vector]);
    this.update();
    return o;
  };

  Construction.prototype.addPolyline = function (points) {
    var o = this.create("polyline", "polyline", points.slice());
    this.update();
    return o;
  };

  Construction.prototype.addCircleRadius = function (center, radius) {
    var o = this.create("circleRadius", "circle", [center], { radius: radius });
    this.update();
    return o;
  };

  Construction.prototype.addSemicircle = function (a, b) {
    var o = this.create("semicircle", "circle", [a, b]);
    this.update();
    return o;
  };

  Construction.prototype.addCircle3 = function (a, b, c) {
    var o = this.create("circle3", "circle", [a, b, c]);
    this.update();
    return o;
  };

  Construction.prototype.addArc = function (center, a, b) {
    var o = this.create("arc", "circle", [center, a, b]);
    this.update();
    return o;
  };

  Construction.prototype.addCircArc = function (a, b, c) {
    var o = this.create("circArc", "circle", [a, b, c]);
    this.update();
    return o;
  };

  Construction.prototype.addSector = function (center, a, b) {
    var o = this.create("sector", "circle", [center, a, b]);
    this.update();
    return o;
  };

  Construction.prototype.addCircSector = function (a, b, c) {
    var o = this.create("circSector", "circle", [a, b, c]);
    this.update();
    return o;
  };

  Construction.prototype.addEllipse = function (f1, f2, through) {
    var o = this.create("ellipse", "circle", [f1, f2, through]);
    this.update();
    return o;
  };

  Construction.prototype.addParabola = function (focus, directrix) {
    var o = this.create("parabola", "circle", [focus, directrix]);
    this.update();
    return o;
  };

  Construction.prototype.addHyperbola = function (f1, f2, through) {
    var o = this.create("hyperbola", "circle", [f1, f2, through]);
    this.update();
    return o;
  };

  Construction.prototype.addConic5 = function (points) {
    var o = this.create("conic5", "circle", points.slice());
    this.update();
    return o;
  };

  Construction.prototype.addPolar = function (circle, point) {
    var o = this.create("polar", "line", [circle, point]);
    this.update();
    return o;
  };

  Construction.prototype.addFitLine = function (points) {
    var o = this.create("fitLine", "line", points.slice());
    this.update();
    return o;
  };

  Construction.prototype.addSlope = function (line) {
    var o = this.create("slope", "slope", [line]);
    this.update();
    return o;
  };

  Construction.prototype.addFixedAngle = function (a, b, deg) {
    var o = this.create("fixedAngle", "angle", [a, b], { angleDeg: deg });
    this.update();
    return o;
  };

  Construction.prototype.addRegularPolygon = function (a, b, n) {
    var o = this.create("regularPolygon", "polygon", [a, b], { n: n });
    this.update();
    return o;
  };

  Construction.prototype.addVectorPolygon = function (points) {
    var o = this.create("vectorPolygon", "polygon", points.slice());
    this.update();
    return o;
  };

  Construction.prototype.addRigidPolygon = function (polygon) {
    var s = shapeOf(polygon);
    if (!s || s.kind !== "polygon") return null;
    var pts = s.pts.map(function (p) { return { x: p.x, y: p.y }; });
    var o = this.create("rigidPolygon", "polygon", [], {
      pts: pts, x: pts[0].x, y: pts[0].y
    });
    this.update();
    return o;
  };

  Construction.prototype.addLocus = function (dep, mover) {
    var o = this.create("locus", "locus", [dep, mover]);
    this.update();
    return o;
  };

  Construction.prototype.addList = function (points) {
    var o = this.create("list", "list", points.slice());
    this.update();
    return o;
  };

  Construction.prototype.addTransformPoint = function (op, source, refs, opts) {
    var extra = { op: op };
    if (opts) { extra.angleDeg = opts.angleDeg; extra.k = opts.k; }
    var o = this.create("tPoint", "point", [source].concat(refs || []), extra);
    this.update();
    return o;
  };

  Construction.prototype.addTransformLine = function (op, source, refs, opts) {
    var extra = { op: op };
    if (opts) { extra.angleDeg = opts.angleDeg; extra.k = opts.k; }
    var o = this.create("tLine", "line", [source].concat(refs || []), extra);
    this.update();
    return o;
  };

  Construction.prototype.addTransformPolygon = function (op, source, refs, opts) {
    var extra = { op: op };
    if (opts) { extra.angleDeg = opts.angleDeg; extra.k = opts.k; }
    var o = this.create("tPolygon", "polygon", [source].concat(refs || []), extra);
    this.update();
    return o;
  };

  Construction.prototype.addTransformCircle = function (op, source, refs, opts) {
    var extra = { op: op };
    if (opts) { extra.angleDeg = opts.angleDeg; extra.k = opts.k; }
    var o = this.create("tCircle", "circle", [source].concat(refs || []), extra);
    this.update();
    return o;
  };

  // Removes an object together with everything that depends on it.
  Construction.prototype.remove = function (obj) {
    var before = this.objects.length;
    var gone = [];
    this.objects = this.objects.filter(function (o) {
      if (dependsOn(o, obj, {})) { gone.push(o); return false; }
      return true;
    });
    return gone.length !== before;
  };

  // Drops everything that depends on a target that has gone away (a typed
  // curve the user deleted).
  Construction.prototype.forget = function (target) {
    this.objects = this.objects.filter(function (o) {
      return !dependsOn(o, target, {});
    });
  };

  Construction.prototype.clear = function () {
    this.objects = [];
  };

  // Curve-like views of the visible objects that divide the plane. The same
  // view object is returned every time, so the region model keeps recognising
  // the curve as the same one while a point is dragged.
  Construction.prototype.planeCurves = function () {
    var out = [];
    for (var i = 0; i < this.objects.length; i++) {
      var o = this.objects[i];
      if (!o.visible || !o.defined) continue;
      var divides = !!PLANE_TYPES[o.type] ||
        (o.type === "tLine" && o.shape && o.shape.kind === "line") ||
        (o.type === "conic5" && o.F && o.shape);
      if (!divides) continue;
      out.push(planeCurveOf(o));
    }
    return out;
  };

  function insideSectorShape(s, x, y) {
    var dx = x - s.h;
    var dy = y - s.k;
    if (dx * dx + dy * dy > s.r * s.r + 1e-9) return false;
    var ang = Math.atan2(dy, dx);
    var sweep = s.ccw ? normAngle(s.a1 - s.a0) : normAngle(s.a0 - s.a1);
    var offset = s.ccw ? normAngle(ang - s.a0) : normAngle(s.a0 - ang);
    return offset <= sweep + 1e-9;
  }

  function implicitValue(imp, x, y) {
    if (imp.kind === "ellipse") {
      return Math.hypot(x - imp.f1x, y - imp.f1y) +
        Math.hypot(x - imp.f2x, y - imp.f2y) - imp.sum;
    }
    if (imp.kind === "parabola") {
      var dist = Math.hypot(x - imp.fx, y - imp.fy);
      var side = (x - imp.px) * imp.nx + (y - imp.py) * imp.ny;
      return dist - Math.abs(side);
    }
    if (imp.kind === "hyperbola") {
      return Math.abs(Math.hypot(x - imp.f1x, y - imp.f1y) -
        Math.hypot(x - imp.f2x, y - imp.f2y)) - imp.diff;
    }
    return 1;
  }

  function planeCurveOf(o) {
    var c = o.curve;
    if (!c) {
      c = o.curve = {
        id: o.id,
        kind: "implicit",
        color: o.color,
        visible: true,
        raw: "",
        sides: ["", ""],
        owner: o,
        F: function (x, y) {
          if (o.type === "conic5") return o.F ? o.F(x, y) : 1;
          if (o.implicit) return implicitValue(o.implicit, x, y);
          var s = o.shape;
          if (!s) return 1;
          if (s.kind === "circle") {
            var u = x - s.h;
            var v = y - s.k;
            return u * u + v * v - s.r * s.r;
          }
          if (s.kind === "polygon") {
            var box = c.polyBox;
            if (box && (x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1)) return 1;
            var scan = c.polyScan;
            if (!scan) scan = c.polyScan = { y: NaN, xs: [] };
            if (scan.y !== y) {
              scan.y = y;
              scan.xs = polygonCrossings(s, y);
            }
            return insideFromCrossings(scan.xs, x) ? -1 : 1;
          }
          if (s.kind === "sector" ||
              (s.kind === "arc" && o.type === "semicircle")) {
            return insideSectorShape(s, x, y) ? -1 : 1;
          }
          return (s.x2 - s.x1) * (y - s.y1) - (s.y2 - s.y1) * (x - s.x1);
        }
      };
    }
    var name = TYPE_NAMES[o.type] + " " + o.label;
    c.color = o.color;
    c.visible = o.visible;
    if (o.type === "conic5") {
      c.sides = [name + " F < 0", name + " F > 0"];
    } else if (o.implicit) {
      c.sides = o.implicit.kind === "parabola"
        ? [name + " 开口内侧", name + " 开口外侧"]
        : o.implicit.kind === "hyperbola"
          ? [name + " 两支之间", name + " 两支之外"]
          : [name + " 内部", name + " 外部"];
    } else if (o.shape && o.shape.kind === "circle") {
      c.sides = [name + " 圆内", name + " 圆外"];
    } else if (o.shape && (o.shape.kind === "polygon" ||
        o.shape.kind === "sector" || o.type === "semicircle")) {
      c.sides = [name + " 内部", name + " 外部"];
    } else {
      c.sides = [name + " 右侧", name + " 左侧"];
    }
    // Polygon tests run for every field cell; reject outside its bounds first.
    if (o.shape && o.shape.kind === "polygon" && o.shape.pts.length) {
      var pts = o.shape.pts;
      var bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
      for (var pi = 0; pi < pts.length; pi++) {
        var px = pts[pi].x;
        var py = pts[pi].y;
        if (px < bx0) bx0 = px;
        if (px > bx1) bx1 = px;
        if (py < by0) by0 = py;
        if (py > by1) by1 = py;
      }
      c.polyBox = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    } else {
      c.polyBox = null;
    }
    c.polyScan = null;
    return c;
  }

  // ------------------------------------------------------------------
  // Hit testing
  // ------------------------------------------------------------------
  Construction.prototype.hitPoint = function (x, y, scale) {
    var best = null;
    var bestD = HIT_POINT_PX / scale;
    for (var i = 0; i < this.objects.length; i++) {
      var o = this.objects[i];
      if (!o.visible || !o.defined || !POINT_TYPES[o.type]) continue;
      var d = Math.hypot(o.x - x, o.y - y);
      if (d < bestD) { bestD = d; best = o; }
    }
    return best;
  };

  // Curve-like targets: lines, segments, rays and circles of this
  // construction plus the typed curves passed in `extra`.
  Construction.prototype.hitTarget = function (x, y, scale, extra) {
    var best = null;
    var bestD = HIT_TARGET_PX / scale;
    var i;
    for (i = 0; i < this.objects.length; i++) {
      var o = this.objects[i];
      if (!o.visible || !o.defined || !o.shape) continue;
      if (!CURVE_TYPES[o.type]) continue;
      var d = distanceTo(o, x, y);
      if (d < bestD) { bestD = d; best = o; }
    }
    var list = extra || [];
    for (i = 0; i < list.length; i++) {
      if (!list[i].visible) continue;
      var de = distanceTo(list[i], x, y);
      if (de < bestD) { bestD = de; best = list[i]; }
    }
    return best;
  };

  // Any object of this construction, for selecting, deleting and measuring.
  // Distances are normalised by the hit radius, so the closest object wins.
  Construction.prototype.hitObject = function (x, y, scale) {
    var best = null;
    var bestD = Infinity;
    for (var i = 0; i < this.objects.length; i++) {
      var o = this.objects[i];
      if (!o.visible || !o.defined) continue;
      var d;
      if (POINT_TYPES[o.type] || !o.shape) {
        d = Math.hypot(o.x - x, o.y - y) * scale / HIT_POINT_PX;
      } else if (o.type === "angle") {
        d = angleDistance(o.shape, x, y, scale) * scale / 9;
      } else if (o.type === "polygon") {
        d = polygonDistance(o.shape, x, y) * scale / HIT_TARGET_PX;
        if (d > 1) d = insidePolygon(o.shape, x, y) ? 1.5 : Infinity;
      } else if (o.shape.kind === "polygon") {
        d = polygonDistance(o.shape, x, y) * scale / HIT_TARGET_PX;
        if (d > 1) d = insidePolygon(o.shape, x, y) ? 1.5 : Infinity;
      } else {
        d = distanceTo(o, x, y) * scale / HIT_TARGET_PX;
      }
      if (d < bestD) { bestD = d; best = o; }
    }
    return bestD <= 1.5 ? best : null;
  };

  function polygonDistance(s, x, y) {
    var best = Infinity;
    for (var i = 0; i < s.pts.length; i++) {
      var p = s.pts[i];
      var q = s.pts[(i + 1) % s.pts.length];
      var dx = q.x - p.x;
      var dy = q.y - p.y;
      var len2 = dx * dx + dy * dy;
      if (len2 < 1e-18) continue;
      var u = clamp(((x - p.x) * dx + (y - p.y) * dy) / len2, 0, 1);
      var d = Math.hypot(x - (p.x + u * dx), y - (p.y + u * dy));
      if (d < best) best = d;
    }
    return best;
  }

  function insidePolygon(s, x, y) {
    var inside = false;
    for (var i = 0, j = s.pts.length - 1; i < s.pts.length; j = i++) {
      var a = s.pts[i];
      var b = s.pts[j];
      if ((a.y > y) !== (b.y > y) &&
          x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  }

  // Same even-odd rule, prepared once for a whole grid row of field samples.
  function polygonCrossings(s, y) {
    var xs = [];
    for (var i = 0, j = s.pts.length - 1; i < s.pts.length; j = i++) {
      var a = s.pts[i];
      var b = s.pts[j];
      if ((a.y > y) !== (b.y > y)) {
        xs.push((b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x);
      }
    }
    xs.sort(function (u, v) { return u - v; });
    return xs;
  }

  function insideFromCrossings(xs, x) {
    var lo = 0;
    var hi = xs.length;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (xs[mid] <= x) lo = mid + 1; else hi = mid;
    }
    return ((xs.length - lo) & 1) === 1;
  }

  // What a click at (x, y) would do for a tool that needs a point: reuse an
  // existing point, put a new point on a curve, or place a free point.
  Construction.prototype.planPoint = function (x, y, scale, extra) {
    var existing = this.hitPoint(x, y, scale);
    if (existing) return { existing: existing, x: existing.x, y: existing.y };
    var target = this.hitTarget(x, y, scale, extra);
    if (target) {
      var q = projectOn(target, x, y);
      if (q && distanceTo(target, q.x, q.y) * scale <= 4) {
        return { target: target, x: q.x, y: q.y };
      }
    }
    return { x: x, y: y };
  };

  // ------------------------------------------------------------------
  // Text for the object list
  // ------------------------------------------------------------------
  Construction.prototype.describe = function (o) {
    var P = o.parents;
    var n = refName;
    switch (o.type) {
      case "point":
        if (o.locked) return "坐标固定于 (" + fmt(o.x, 2) + ", " + fmt(o.y, 2) + ")";
        return "自由点 (" + fmt(o.x, 2) + ", " + fmt(o.y, 2) + ")";
      case "pointOn": return n(P[0]) + " 上的点";
      case "midpoint":
        if (P.length === 2) return "中点 " + n(P[0]) + n(P[1]);
        return n(P[0]) + (circleOf(P[0]) ? " 的圆心" : " 的中点");
      case "intersection": return "交点 " + n(P[0]) + " ∩ " + n(P[1]);
      case "line": return "过 " + n(P[0]) + "、" + n(P[1]) + " 的直线";
      case "segment": return "线段 " + n(P[0]) + n(P[1]);
      case "ray": return "射线 " + n(P[0]) + n(P[1]);
      case "circle": return "圆心 " + n(P[0]) + "，过 " + n(P[1]);
      case "polygon": return "多边形 " + P.map(n).join("");
      case "angle": return "∠" + n(P[0]) + n(P[1]) + n(P[2]) + " = " + o.text;
      case "perpendicular": return "过 " + n(P[1]) + " 垂直于 " + n(P[0]);
      case "parallel": return "过 " + n(P[1]) + " 平行于 " + n(P[0]);
      case "tangent": return "过 " + n(P[1]) + " 与 " + n(P[0]) + " 相切";
      case "bisector": return "∠" + n(P[0]) + n(P[1]) + n(P[2]) + " 的角平分线";
      case "perpBisector":
        return P.length === 2 ? n(P[0]) + n(P[1]) + " 的中垂线" : n(P[0]) + " 的中垂线";
      case "distance": return "|" + n(P[0]) + n(P[1]) + "| = " + o.text;
      case "area": return (circleOf(P[0]) ? "圆 " : "多边形 ") + n(P[0]) + " 的面积 = " + o.text;
      case "complex": return "复数 " + o.label + " = " + o.text;
      case "fixedPoint":
        return "与 " + n(P[0]) + " 距离 " + fmt(o.len, 2) + " 的定点";
      case "regVertex": return "正 " + o.n + " 边形的第 " + ((o.index || 0) + 1) + " 个顶点";
      case "root": return "曲线 " + n(P[0]) + " 的零点";
      case "extremum": return "曲线 " + n(P[0]) + " 的极值点";
      case "vector": return "向量 " + n(P[0]) + n(P[1]);
      case "equalVector": return "与 " + n(P[1]) + " 相等的向量（起点 " + n(P[0]) + "）";
      case "polyline": return "折线 " + P.map(n).join("–");
      case "circleRadius":
        return "圆心 " + n(P[0]) + "，半径 " + fmt(o.radius, 2);
      case "semicircle": return "以 " + n(P[0]) + n(P[1]) + " 为直径的半圆";
      case "circle3": return "过 " + P.map(n).join("、") + " 的圆";
      case "arc": return "圆心 " + n(P[0]) + " 的圆弧";
      case "circArc": return "过 " + P.map(n).join("、") + " 的圆弧";
      case "sector": return "圆心 " + n(P[0]) + " 的扇形";
      case "circSector": return "过 " + P.map(n).join("、") + " 的扇形";
      case "ellipse": return "以 " + n(P[0]) + "、" + n(P[1]) + " 为焦点的椭圆";
      case "parabola": return "焦点 " + n(P[0]) + "，准线 " + n(P[1]);
      case "hyperbola": return "以 " + n(P[0]) + "、" + n(P[1]) + " 为焦点的双曲线";
      case "conic5": return "过 " + P.map(n).join("、") + " 的圆锥曲线";
      case "polar": return "点 " + n(P[1]) + " 关于 " + n(P[0]) + " 的极线";
      case "fitLine": return P.length + " 个点的拟合直线";
      case "slope": return n(P[0]) + " 的" + o.text;
      case "fixedAngle": return "∠" + n(P[0]) + n(P[1]) + " = " + o.text;
      case "regularPolygon": return "正 " + o.n + " 边形 " + n(P[0]) + n(P[1]);
      case "vectorPolygon": return "向量多边形 " + P.map(n).join("");
      case "rigidPolygon": return "刚体多边形（顶点 " + (o.pts ? o.pts.length : 0) + " 个）";
      case "locus": return "点 " + n(P[0]) + " 随 " + n(P[1]) + " 移动的轨迹";
      case "list": return "列表 " + o.text;
      case "tPoint":
      case "tLine":
      case "tPolygon":
      case "tCircle":
        return (TRANSFORM_NAMES[o.op] || "变换") +
          (o.op === "rotate" ? " " + fmt(o.angleDeg, 1) + "°" : "") +
          (o.op === "dilate" ? " k=" + fmt(o.k, 2) : "") +
          "：" + n(P[0]);
    }
    return "";
  };

  Construction.isPoint = function (o) {
    return !!POINT_TYPES[o.type];
  };
  Construction.isPlane = function (o) {
    return !!PLANE_TYPES[o.type] ||
      (o.type === "tLine" && o.shape && o.shape.kind === "line") ||
      (o.type === "conic5" && !!o.F);
  };
  Construction.isCurve = function (o) {
    return !!CURVE_TYPES[o.type];
  };
  Construction.typeName = function (o) {
    if (o.type === "point" && o.locked) return "定点";
    return TYPE_NAMES[o.type] || "";
  };
  Construction.clipSegment = clipSegment;
  Construction.tangents = tangents;
  Construction.directionOf = lineDirection;
  Construction.circleOf = circleOf;
  Construction.ARC_PX = ARC_PX;

  global.Construction = Construction;
})(window);
