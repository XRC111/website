/* ==========================================================================
   anim.js —— 分块动画引擎（数据驱动 DSL + Canvas 绘制）
   DSL 结构：
   {
     "bounds": [x0,x1,y0,y1],       // 世界坐标范围
     "aspect": 0.62,                 // 画布高宽比
     "duration": 6,                  // 一轮动画秒数
     "equal": true,                  // 等比例（保持圆是圆）
     "steps": [{"at":0.3,"text":"..."}],
     "items": [ {...}, ... ]
   }
   表达式：任何数值字段都可以写字符串表达式，可用变量 t(0~1)、参数名、
           以及 sin/cos/tan/sqrt/abs/pow/exp/log/ln/min/max/PI/E/atan2/hypot 等。
   通用字段：from/to（出现区间）、fade（渐显长度）、draw:[t0,t1]（逐步画出）、
            color、width、dash、fill、alpha
   图元：axes grid polygon segment line ray circle ellipse arc sector angle
        rightangle point vector text plot area dimension brace ticks arrow
   ========================================================================== */
(function (global) {
  'use strict';

  var FN = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos,
    atan: Math.atan, atan2: Math.atan2, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    sqrt: Math.sqrt, abs: Math.abs, pow: Math.pow, exp: Math.exp, log: Math.log,
    ln: Math.log, log2: Math.log2, log10: Math.log10, min: Math.min, max: Math.max,
    floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign, hypot: Math.hypot,
    PI: Math.PI, E: Math.E, TAU: Math.PI * 2,
    deg: function (r) { return r * 180 / Math.PI; },
    rad: function (d) { return d * Math.PI / 180; },
    clamp: function (v, a, b) { return Math.max(a, Math.min(b, v)); },
    lerp: function (a, b, k) { return a + (b - a) * k; },
    step: function (k) { return k <= 0 ? 0 : 1; },
    ease: function (k) { return k * k * (3 - 2 * k); },
    mod: function (a, b) { return ((a % b) + b) % b; }
  };

  var compileCache = {};
  function compile(src) {
    if (compileCache[src]) return compileCache[src];
    var fn;
    try {
      fn = new Function('S', 'with(S){return (' + src + ');}');
    } catch (e) {
      fn = function () { return NaN; };
      fn.error = e.message;
    }
    compileCache[src] = fn;
    return fn;
  }

  function ev(v, S) {
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (typeof v === 'string') {
      var f = compile(v), r;
      try { r = f(S); } catch (e) { r = NaN; }
      return typeof r === 'number' ? r : NaN;
    }
    return NaN;
  }

  function evPt(p, S) {
    if (Array.isArray(p)) return [ev(p[0], S), ev(p[1], S)];
    if (typeof p === 'string') {
      var parts = p.split(/[,;]/);
      return [ev(parts[0], S), ev(parts[1], S)];
    }
    return [NaN, NaN];
  }

  function scopeOf(spec, t, params) {
    var S = {};
    for (var k in FN) S[k] = FN[k];
    var ps = spec.params || [];
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      S[p.key] = params[p.key] !== undefined ? params[p.key] : p.value;
    }
    S.t = t;
    return S;
  }

  /* 主题色 */
  var COLOR_ALIAS = {
    acc: '--acc', accent: '--acc', main: '--acc', a: '--acc',
    acc2: '--acc2', accent2: '--acc2', sec: '--acc2', second: '--acc2',
    green: '--acc2', ok: '--acc2', b: '--acc2',
    warn: '--warn', orange: '--warn', c: '--warn',
    pink: '--pink', d: '--pink',
    txt: '--txt', text: '--txt', fg: '--txt',
    dim: '--dim', gray: '--dim', grey: '--dim',
    line: '--line', grid: '--line'
  };
  var cssCache = {}, cssStamp = '';
  function resolveColor(c, ctx) {
    if (!c) return null;
    if (typeof c !== 'string') return c;
    if (c.charAt(0) === '#') return c;
    if (/^rgba?\(/.test(c)) return c;
    if (COLOR_ALIAS[c]) {
      var stamp = document.documentElement.getAttribute('data-theme') || '';
      if (cssStamp !== stamp) { cssCache = {}; cssStamp = stamp; }
      if (!cssCache[c]) {
        cssCache[c] = getComputedStyle(document.documentElement)
          .getPropertyValue(COLOR_ALIAS[c]).trim() || '#5b9dff';
      }
      return cssCache[c];
    }
    /* 未识别的颜色名交给浏览器判断；无效则回退主题色，避免沿用上一次的填充色 */
    if (/^[a-z][a-z0-9]*$/i.test(c)) {
      if (cssCache['__' + c] === undefined) {
        var probe = document.createElement('span');
        probe.style.color = c;
        cssCache['__' + c] = probe.style.color ? c : '#5b9dff';
      }
      return cssCache['__' + c];
    }
    return c;
  }
  function withAlpha(color, a) {
    if (a >= 1) return color;
    if (/^#([0-9a-f]{6})$/i.test(color)) {
      var n = parseInt(color.slice(1), 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
    }
    if (/^#([0-9a-f]{3})$/i.test(color)) {
      var s = color.slice(1);
      return 'rgba(' + parseInt(s[0] + s[0], 16) + ',' + parseInt(s[1] + s[1], 16) + ',' + parseInt(s[2] + s[2], 16) + ',' + a + ')';
    }
    return color;
  }

  /* ---------------- 视图变换 ---------------- */
  function View(canvas, spec) {
    var w = canvas.clientWidth || 640;
    var aspect = spec.aspect || 0.62;
    var h = Math.round(w * aspect);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.height = h + 'px';
    this.w = w; this.h = h; this.dpr = dpr;
    this.ctx = canvas.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var b = spec.bounds || [-10, 10, -6, 6];
    this.x0 = b[0]; this.x1 = b[1]; this.y0 = b[2]; this.y1 = b[3];
    var pad = spec.pad === undefined ? 26 : spec.pad;
    this.pad = pad;
    var kw = (w - 2 * pad) / (this.x1 - this.x0);
    var kh = (h - 2 * pad) / (this.y1 - this.y0);
    if (spec.equal === false) { this.kx = kw; this.ky = kh; }
    else { var k = Math.min(kw, kh); this.kx = k; this.ky = k; }
    this.ox = pad + ((w - 2 * pad) - (this.x1 - this.x0) * this.kx) / 2;
    this.oy = pad + ((h - 2 * pad) - (this.y1 - this.y0) * this.ky) / 2;
  }
  View.prototype.X = function (x) { return this.ox + (x - this.x0) * this.kx; };
  View.prototype.Y = function (y) { return this.h - this.oy - (y - this.y0) * this.ky; };
  View.prototype.dx = function (d) { return d * this.kx; };
  View.prototype.dy = function (d) { return d * this.ky; };
  View.prototype.unit = function () { return this.kx; };

  /* ---------------- 图元绘制 ---------------- */
  var D = {};

  function path(ctx, v, pts) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var sx = v.X(pts[i][0]), sy = v.Y(pts[i][1]);
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
  }

  function polyLength(v, pts) {
    var L = 0;
    for (var i = 1; i < pts.length; i++) {
      L += Math.hypot(v.dx(pts[i][0] - pts[i - 1][0]), v.dy(pts[i][1] - pts[i - 1][1]));
    }
    return L;
  }

  function partialPath(ctx, v, pts, frac) {
    if (frac >= 1) { path(ctx, v, pts); return; }
    if (frac <= 0) { ctx.beginPath(); return; }
    var total = polyLength(v, pts), target = total * frac, acc = 0;
    ctx.beginPath();
    ctx.moveTo(v.X(pts[0][0]), v.Y(pts[0][1]));
    for (var i = 1; i < pts.length; i++) {
      var seg = Math.hypot(v.dx(pts[i][0] - pts[i - 1][0]), v.dy(pts[i][1] - pts[i - 1][1]));
      if (acc + seg <= target) {
        ctx.lineTo(v.X(pts[i][0]), v.Y(pts[i][1]));
        acc += seg;
      } else {
        var k = seg === 0 ? 0 : (target - acc) / seg;
        ctx.lineTo(v.X(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k),
                   v.Y(pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k));
        return;
      }
    }
  }

  D.axes = function (ctx, v, it, S) {
    var c = resolveColor(it.color || 'dim', ctx) || '#888';
    ctx.save();
    ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.globalAlpha *= 0.9;
    var yax = ev(it.axisY === undefined ? 0 : it.axisY, S);
    var xax = ev(it.axisX === undefined ? 0 : it.axisX, S);
    ctx.beginPath();
    ctx.moveTo(v.X(v.x0), v.Y(yax)); ctx.lineTo(v.X(v.x1), v.Y(yax));
    ctx.moveTo(v.X(xax), v.Y(v.y0)); ctx.lineTo(v.X(xax), v.Y(v.y1));
    ctx.stroke();
    /* 箭头 */
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(v.X(v.x1), v.Y(yax));
    ctx.lineTo(v.X(v.x1) - 9, v.Y(yax) - 4.5); ctx.lineTo(v.X(v.x1) - 9, v.Y(yax) + 4.5); ctx.fill();
    ctx.beginPath(); ctx.moveTo(v.X(xax), v.Y(v.y1));
    ctx.lineTo(v.X(xax) - 4.5, v.Y(v.y1) + 9); ctx.lineTo(v.X(xax) + 4.5, v.Y(v.y1) + 9); ctx.fill();
    ctx.globalAlpha /= 0.9;
    /* 刻度 */
    if (it.ticks) {
      var step = ev(it.step === undefined ? 1 : it.step, S);
      ctx.font = '12px "Cambria Math",Georgia,serif';
      ctx.fillStyle = c; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (var x = Math.ceil(v.x0 / step) * step; x <= v.x1; x += step) {
        if (Math.abs(x) < 1e-9) continue;
        ctx.beginPath(); ctx.moveTo(v.X(x), v.Y(yax) - 3.5); ctx.lineTo(v.X(x), v.Y(yax) + 3.5); ctx.stroke();
        ctx.fillText(fmt(x), v.X(x), v.Y(yax) + 6);
      }
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (var y = Math.ceil(v.y0 / step) * step; y <= v.y1; y += step) {
        if (Math.abs(y) < 1e-9) continue;
        ctx.beginPath(); ctx.moveTo(v.X(xax) - 3.5, v.Y(y)); ctx.lineTo(v.X(xax) + 3.5, v.Y(y)); ctx.stroke();
        ctx.fillText(fmt(y), v.X(xax) - 6, v.Y(y));
      }
    }
    if (it.xlabel) {
      ctx.font = 'italic 14px "Cambria Math",Georgia,serif';
      ctx.fillStyle = c; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillText(it.xlabel, v.X(v.x1) - 4, v.Y(yax) + 6);
    }
    if (it.ylab || it.ylabel) {
      ctx.font = 'italic 14px "Cambria Math",Georgia,serif';
      ctx.fillStyle = c; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(it.ylab || it.ylabel, v.X(xax) + 7, v.Y(v.y1) + 2);
    }
    ctx.restore();
  };

  D.grid = function (ctx, v, it, S) {
    var step = ev(it.step === undefined ? 1 : it.step, S);
    ctx.save();
    ctx.strokeStyle = resolveColor(it.color || 'line', ctx) || '#333';
    ctx.lineWidth = 0.7; ctx.globalAlpha *= it.alpha === undefined ? 0.5 : it.alpha;
    ctx.beginPath();
    for (var x = Math.ceil(v.x0 / step) * step; x <= v.x1 + 1e-9; x += step) {
      ctx.moveTo(v.X(x), v.Y(v.y0)); ctx.lineTo(v.X(x), v.Y(v.y1));
    }
    for (var y = Math.ceil(v.y0 / step) * step; y <= v.y1 + 1e-9; y += step) {
      ctx.moveTo(v.X(v.x0), v.Y(y)); ctx.lineTo(v.X(v.x1), v.Y(y));
    }
    ctx.stroke();
    ctx.restore();
  };

  function styleOf(ctx, v, it, S) {
    var lw = ev(it.width === undefined ? 2 : it.width, S);
    ctx.lineWidth = isNaN(lw) ? 2 : lw;
    ctx.strokeStyle = resolveColor(it.color || 'acc', ctx) || '#5b9dff';
    var fc = typeof it.fill === 'string' ? it.fill : (it.fillColor || it.color || 'acc');
    ctx.fillStyle = resolveColor(fc, ctx) || '#5b9dff';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (it.dash) ctx.setLineDash(String(it.dash).split(/[,\s]+/).map(Number));
    else ctx.setLineDash([]);
  }

  D.polygon = D.polyline = function (ctx, v, it, S) {
    var pts = (it.pts || []).map(function (p) { return evPt(p, S); });
    if (pts.length < 2) return;
    ctx.save(); styleOf(ctx, v, it, S);
    var frac = it._frac === undefined ? 1 : it._frac;
    if (it.close !== false && frac >= 1) {
      path(ctx, v, pts); ctx.closePath();
      if (it.fill || it.fillColor) { ctx.save(); ctx.globalAlpha *= (it.fillAlpha === undefined ? 0.22 : ev(it.fillAlpha, S)); ctx.fill(); ctx.restore(); }
    } else {
      partialPath(ctx, v, pts, frac);
    }
    ctx.stroke();
    ctx.restore();
  };

  D.segment = D.polyline;

  D.line = function (ctx, v, it, S) {
    var p1 = evPt(it.p1 || it.from, S), p2 = evPt(it.p2 || it.to, S);
    var dx = p2[0] - p1[0], dy = p2[1] - p1[1];
    if (!dx && !dy) return;
    var big = 1e4;
    var a = [p1[0] - dx * big, p1[1] - dy * big], b = [p1[0] + dx * big, p1[1] + dy * big];
    ctx.save(); styleOf(ctx, v, it, S);
    path(ctx, v, [a, b]); ctx.stroke(); ctx.restore();
  };

  D.ray = function (ctx, v, it, S) {
    var p1 = evPt(it.p1 || it.from, S), p2 = evPt(it.p2 || it.to, S);
    var dx = p2[0] - p1[0], dy = p2[1] - p1[1];
    var big = 1e4;
    ctx.save(); styleOf(ctx, v, it, S);
    path(ctx, v, [p1, [p1[0] + dx * big, p1[1] + dy * big]]); ctx.stroke(); ctx.restore();
  };

  D.circle = function (ctx, v, it, S) {
    var c = evPt(it.c || it.center, S), r = ev(it.r === undefined ? 1 : it.r, S);
    ctx.save(); styleOf(ctx, v, it, S);
    var frac = it._frac === undefined ? 1 : it._frac;
    ctx.beginPath();
    ctx.ellipse(v.X(c[0]), v.Y(c[1]), Math.abs(v.dx(r)), Math.abs(v.dy(r)), 0,
      -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    if (it.fill && frac >= 1) {
      ctx.save(); ctx.globalAlpha *= (it.fillAlpha === undefined ? 0.18 : ev(it.fillAlpha, S)); ctx.fill(); ctx.restore();
    }
    ctx.stroke(); ctx.restore();
  };

  D.ellipse = function (ctx, v, it, S) {
    var c = evPt(it.c || it.center, S);
    var rx = ev(it.rx === undefined ? it.r : it.rx, S), ry = ev(it.ry === undefined ? it.r : it.ry, S);
    ctx.save(); styleOf(ctx, v, it, S);
    ctx.beginPath();
    ctx.ellipse(v.X(c[0]), v.Y(c[1]), Math.abs(v.dx(rx)), Math.abs(v.dy(ry)), 0, 0, Math.PI * 2);
    if (it.fill) { ctx.save(); ctx.globalAlpha *= 0.18; ctx.fill(); ctx.restore(); }
    ctx.stroke(); ctx.restore();
  };

  /* 两圆的交集区域（韦恩图公共部分） */
  D.lens = function (ctx, v, it, S) {
    var c1 = evPt(it.c1, S), r1 = ev(it.r1, S);
    var c2 = evPt(it.c2, S), r2 = ev(it.r2, S);
    var dx = c2[0] - c1[0], dy = c2[1] - c1[1], d = Math.hypot(dx, dy);
    ctx.save(); styleOf(ctx, v, it, S);
    if (d < 1e-9 || d >= r1 + r2) { ctx.restore(); return; }
    if (d <= Math.abs(r1 - r2)) {
      var small = r1 < r2 ? [c1, r1] : [c2, r2];
      ctx.beginPath();
      ctx.arc(v.X(small[0][0]), v.Y(small[0][1]), Math.abs(v.dx(small[1])), 0, Math.PI * 2);
    } else {
      var a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
      var h = Math.sqrt(Math.max(r1 * r1 - a * a, 0));
      var ux = dx / d, uy = dy / d, px = -uy, py = ux;
      var bx = c1[0] + ux * a, by = c1[1] + uy * a;
      var P1 = [bx + px * h, by + py * h], P2 = [bx - px * h, by - py * h];
      var t1 = Math.atan2(P1[1] - c1[1], P1[0] - c1[0]);
      var t2 = Math.atan2(P2[1] - c1[1], P2[0] - c1[0]);
      var th = Math.atan2(dy, dx);
      function inArc(x, a0, a1, ccw) {
        var two = Math.PI * 2;
        function n(z) { z = z % two; return z < 0 ? z + two : z; }
        var s = n(a1 - a0), q = n(x - a0);
        return ccw ? (q <= s + 1e-9) : (q >= s - 1e-9);
      }
      var ccw1 = inArc(th, t1, t2, true) && !inArc(th, t1, t2, false);
      ctx.beginPath();
      ctx.arc(v.X(c1[0]), v.Y(c1[1]), Math.abs(v.dx(r1)), -t1, -t2, ccw1);
      var s1 = Math.atan2(P2[1] - c2[1], P2[0] - c2[0]);
      var s2 = Math.atan2(P1[1] - c2[1], P1[0] - c2[0]);
      var th2 = Math.atan2(-dy, -dx);
      var ccw2 = inArc(th2, s1, s2, true) && !inArc(th2, s1, s2, false);
      ctx.arc(v.X(c2[0]), v.Y(c2[1]), Math.abs(v.dx(r2)), -s1, -s2, ccw2);
      ctx.closePath();
    }
    ctx.save();
    ctx.globalAlpha *= (it.fillAlpha === undefined ? 0.4 : ev(it.fillAlpha, S));
    ctx.fill();
    ctx.restore();
    if (it.stroke) ctx.stroke();
    ctx.restore();
  };

  D.arc = function (ctx, v, it, S) {
    var c = evPt(it.c || it.center, S), r = ev(it.r === undefined ? 1 : it.r, S);
    var a0 = ev(it.a0 === undefined ? 0 : it.a0, S) * Math.PI / 180;
    var a1 = ev(it.a1 === undefined ? 180 : it.a1, S) * Math.PI / 180;
    ctx.save(); styleOf(ctx, v, it, S);
    ctx.beginPath();
    ctx.ellipse(v.X(c[0]), v.Y(c[1]), Math.abs(v.dx(r)), Math.abs(v.dy(r)), 0, -a0, -a1, a1 > a0);
    ctx.stroke(); ctx.restore();
  };

  D.sector = function (ctx, v, it, S) {
    var c = evPt(it.c || it.center, S), r = ev(it.r === undefined ? 1 : it.r, S);
    var a0 = ev(it.a0 === undefined ? 0 : it.a0, S) * Math.PI / 180;
    var a1 = ev(it.a1 === undefined ? 90 : it.a1, S) * Math.PI / 180;
    ctx.save(); styleOf(ctx, v, it, S);
    ctx.beginPath();
    ctx.moveTo(v.X(c[0]), v.Y(c[1]));
    ctx.ellipse(v.X(c[0]), v.Y(c[1]), Math.abs(v.dx(r)), Math.abs(v.dy(r)), 0, -a0, -a1, a1 > a0);
    ctx.closePath();
    ctx.save(); ctx.globalAlpha *= (it.fillAlpha === undefined ? 0.2 : ev(it.fillAlpha, S)); ctx.fill(); ctx.restore();
    ctx.stroke(); ctx.restore();
  };

  /* 角标记：顶点 v，两边经过 a、b */
  D.angle = function (ctx, v, it, S) {
    var o = evPt(it.v || it.vertex, S), A = evPt(it.a, S), B = evPt(it.b, S);
    var r = ev(it.r === undefined ? 0.7 : it.r, S);
    var t1 = Math.atan2(A[1] - o[1], A[0] - o[0]);
    var t2 = Math.atan2(B[1] - o[1], B[0] - o[0]);
    ctx.save();
    ctx.strokeStyle = resolveColor(it.color || 'warn', ctx) || '#f90';
    ctx.lineWidth = ev(it.width === undefined ? 1.6 : it.width, S);
    ctx.beginPath();
    ctx.ellipse(v.X(o[0]), v.Y(o[1]), Math.abs(v.dx(r)), Math.abs(v.dy(r)), 0, -t1, -t2, ((t2 - t1 + Math.PI * 3) % (Math.PI * 2)) > Math.PI);
    ctx.stroke();
    if (it.label) {
      var tm = (t1 + t2) / 2;
      var lr = r * 1.55;
      drawText(ctx, v, it.label, [o[0] + Math.cos(tm) * lr, o[1] + Math.sin(tm) * lr],
        { color: it.color || 'warn', size: it.size || 14, align: 'center', baseline: 'middle', math: true }, S);
    }
    ctx.restore();
  };

  D.rightangle = function (ctx, v, it, S) {
    var o = evPt(it.v || it.vertex, S), A = evPt(it.a, S), B = evPt(it.b, S);
    var s = ev(it.size === undefined ? 0.32 : it.size, S);
    function u(P) {
      var dx = P[0] - o[0], dy = P[1] - o[1], n = Math.hypot(dx, dy) || 1;
      return [dx / n, dy / n];
    }
    var u1 = u(A), u2 = u(B);
    var p1 = [o[0] + u1[0] * s, o[1] + u1[1] * s];
    var p3 = [o[0] + u2[0] * s, o[1] + u2[1] * s];
    var p2 = [p1[0] + u2[0] * s, p1[1] + u2[1] * s];
    ctx.save();
    ctx.strokeStyle = resolveColor(it.color || 'warn', ctx) || '#f90';
    ctx.lineWidth = 1.6;
    path(ctx, v, [p1, p2, p3]); ctx.stroke();
    ctx.restore();
  };

  D.point = function (ctx, v, it, S) {
    var p = evPt(it.p || it.at, S);
    var r = ev(it.r === undefined ? 3.6 : it.r, S);
    ctx.save();
    ctx.fillStyle = resolveColor(it.color || 'txt', ctx) || '#fff';
    ctx.beginPath(); ctx.arc(v.X(p[0]), v.Y(p[1]), r, 0, Math.PI * 2); ctx.fill();
    if (it.ring) {
      ctx.strokeStyle = resolveColor(it.color || 'txt', ctx) || '#fff';
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(v.X(p[0]), v.Y(p[1]), r + 3, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    if (it.labelDyn) {
      var off2 = it.labelOffset || [8, -8];
      drawText(ctx, v, (it.prefix || '') + '(' + num2str(p[0]) + ', ' + num2str(p[1]) + ')',
        [p[0], p[1]], {
        color: it.labelColor || it.color || 'txt', size: it.size || 13,
        align: 'left', baseline: 'middle', px: ev(off2[0], S), py: ev(off2[1], S)
      }, S);
    }
    if (it.label) {
      var off = it.labelOffset || [8, -8];
      drawText(ctx, v, it.label, [p[0], p[1]],
        { color: it.labelColor || it.color || 'txt', size: it.size || 14,
          align: it.labelAlign || 'left', baseline: 'middle',
          px: ev(off[0], S), py: ev(off[1], S), math: true }, S);
    }
  };
  D.dot = D.point;

  D.vector = function (ctx, v, it, S) {
    var a = evPt(it.from || it.p1, S), b = evPt(it.to || it.p2, S);
    ctx.save(); styleOf(ctx, v, it, S);
    var ax = v.X(a[0]), ay = v.Y(a[1]), bx = v.X(b[0]), by = v.Y(b[1]);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    var ang = Math.atan2(by - ay, bx - ax), hl = 10;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - hl * Math.cos(ang - 0.38), by - hl * Math.sin(ang - 0.38));
    ctx.lineTo(bx - hl * Math.cos(ang + 0.38), by - hl * Math.sin(ang + 0.38));
    ctx.closePath(); ctx.fill();
    ctx.restore();
    if (it.label) {
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      drawText(ctx, v, it.label, [mx, my],
        { color: it.color || 'acc', size: it.size || 14, align: 'center', baseline: 'bottom',
          px: ev(it.labelOffset ? it.labelOffset[0] : 0, S),
          py: ev(it.labelOffset ? it.labelOffset[1] : -8, S), math: true }, S);
    }
  };
  D.arrow = D.vector;

  function num2str(x, digits) {
    if (!isFinite(x)) return '--';
    var d = digits === undefined ? 2 : digits;
    var s = x.toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }

  D.text = function (ctx, v, it, S) {
    var p = evPt(it.p || it.at, S);
    var label = it.text;
    if (it.dyn !== undefined) {
      var val = ev(it.dyn, S);
      label = (it.prefix || '') + num2str(val, it.digits) + (it.suffix || '');
    }
    drawText(ctx, v, label, p, {
      color: it.color || 'txt', size: it.size || 15,
      align: it.align || 'center', baseline: it.baseline || 'middle',
      px: ev(it.dx === undefined ? 0 : it.dx, S), py: ev(it.dy === undefined ? 0 : it.dy, S),
      math: it.math !== false, bold: it.bold
    }, S);
  };

  D.plot = function (ctx, v, it, S) {
    var from = ev(it.from === undefined ? v.x0 : it.from, S);
    var to = ev(it.to === undefined ? v.x1 : it.to, S);
    var n = it.samples || 320;
    var f = compile(String(it.fn));
    var frac = it._frac === undefined ? 1 : it._frac;
    var end = from + (to - from) * frac;
    ctx.save(); styleOf(ctx, v, it, S);
    ctx.beginPath();
    var started = false, prevY = null;
    for (var i = 0; i <= n; i++) {
      var x = from + (end - from) * i / n;
      var y;
      try { y = f(Object.assign({}, S, { x: x })); } catch (e) { y = NaN; }
      if (typeof y !== 'number' || !isFinite(y) || Math.abs(y) > 1e4) { started = false; prevY = null; continue; }
      var sx = v.X(x), sy = v.Y(y);
      if (!started) { ctx.moveTo(sx, sy); started = true; }
      else {
        if (prevY !== null && Math.abs(y - prevY) > (v.y1 - v.y0) * 0.5) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      prevY = y;
    }
    ctx.stroke(); ctx.restore();
  };

  /* 参数曲线：x、y 用参数 u 表示 */
  D.curve = function (ctx, v, it, S) {
    var u0 = ev(it.u0 === undefined ? 0 : it.u0, S);
    var u1 = ev(it.u1 === undefined ? 1 : it.u1, S);
    var n = it.samples || 240;
    var fx = compile(String(it.x)), fy = compile(String(it.y));
    var frac = it._frac === undefined ? 1 : it._frac;
    var end = u0 + (u1 - u0) * frac;
    ctx.save(); styleOf(ctx, v, it, S); ctx.beginPath();
    var started = false;
    for (var i = 0; i <= n; i++) {
      var u = u0 + (end - u0) * i / n, x, y;
      try { var SS = Object.assign({}, S, { u: u }); x = fx(SS); y = fy(SS); } catch (e) { continue; }
      if (typeof x !== 'number' || typeof y !== 'number' || !isFinite(x) || !isFinite(y)) { started = false; continue; }
      var sx = v.X(x), sy = v.Y(y);
      if (!started) { ctx.moveTo(sx, sy); started = true; } else ctx.lineTo(sx, sy);
    }
    ctx.stroke(); ctx.restore();
  };

  D.area = function (ctx, v, it, S) {
    var from = ev(it.from === undefined ? v.x0 : it.from, S);
    var to = ev(it.to === undefined ? v.x1 : it.to, S);
    var base = ev(it.base === undefined ? 0 : it.base, S);
    var n = it.samples || 200;
    var f = compile(String(it.fn));
    ctx.save();
    ctx.fillStyle = resolveColor(it.fill || it.color || 'acc', ctx) || '#5b9dff';
    ctx.globalAlpha *= (it.alpha === undefined ? 0.25 : ev(it.alpha, S));
    ctx.beginPath();
    ctx.moveTo(v.X(from), v.Y(base));
    for (var i = 0; i <= n; i++) {
      var x = from + (to - from) * i / n, y;
      try { y = f(Object.assign({}, S, { x: x })); } catch (e) { y = base; }
      if (!isFinite(y)) y = base;
      ctx.lineTo(v.X(x), v.Y(y));
    }
    ctx.lineTo(v.X(to), v.Y(base));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  D.dimension = function (ctx, v, it, S) {
    var a = evPt(it.p1 || it.from, S), b = evPt(it.p2 || it.to, S);
    var off = ev(it.offset === undefined ? 0.35 : it.offset, S);
    var dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    var nx = -dy / n * off, ny = dx / n * off;
    var a2 = [a[0] + nx, a[1] + ny], b2 = [b[0] + nx, b[1] + ny];
    ctx.save();
    ctx.strokeStyle = resolveColor(it.color || 'dim', ctx) || '#888';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(v.X(a[0]), v.Y(a[1])); ctx.lineTo(v.X(a2[0]), v.Y(a2[1]));
    ctx.moveTo(v.X(b[0]), v.Y(b[1])); ctx.lineTo(v.X(b2[0]), v.Y(b2[1]));
    ctx.stroke();
    D.vector(ctx, v, { from: a2, to: b2, color: it.color || 'dim', width: 1.2 }, S);
    D.vector(ctx, v, { from: b2, to: a2, color: it.color || 'dim', width: 1.2 }, S);
    ctx.restore();
    if (it.text) {
      drawText(ctx, v, it.text, [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2], {
        color: it.color || 'dim', size: it.size || 14, align: 'center', baseline: 'middle',
        px: 0, py: ev(it.textOffset === undefined ? -10 : it.textOffset, S), math: true
      }, S);
    }
  };

  D.ticks = function (ctx, v, it, S) {
    var a = evPt(it.p1 || it.from, S), b = evPt(it.p2 || it.to, S);
    var n = ev(it.n === undefined ? 1 : it.n, S);
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var size = ev(it.size === undefined ? 0.18 : it.size, S);
    ctx.save();
    ctx.strokeStyle = resolveColor(it.color || 'txt', ctx) || '#fff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (var i = 0; i < n; i++) {
      var c = [mx + ux * (i - (n - 1) / 2) * size * 0.55, my + uy * (i - (n - 1) / 2) * size * 0.55];
      ctx.moveTo(v.X(c[0] - px * size / 2), v.Y(c[1] - py * size / 2));
      ctx.lineTo(v.X(c[0] + px * size / 2), v.Y(c[1] + py * size / 2));
    }
    ctx.stroke(); ctx.restore();
  };

  D.brace = function (ctx, v, it, S) {
    var a = evPt(it.p1 || it.from, S), b = evPt(it.p2 || it.to, S);
    var side = ev(it.side === undefined ? 1 : it.side, S);
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy * side, py = ux * side;
    var d = ev(it.depth === undefined ? 0.22 : it.depth, S);
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    var q1 = [a[0] + ux * L * 0.25 + px * d, a[1] + uy * L * 0.25 + py * d];
    var q2 = [a[0] + ux * L * 0.45 + px * d * 1.6, a[1] + uy * L * 0.45 + py * d * 1.6];
    var q3 = [a[0] + ux * L * 0.5 + px * d * 1.9, a[1] + uy * L * 0.5 + py * d * 1.9];
    var q4 = [a[0] + ux * L * 0.55 + px * d * 1.6, a[1] + uy * L * 0.55 + py * d * 1.6];
    var q5 = [a[0] + ux * L * 0.75 + px * d, a[1] + uy * L * 0.75 + py * d];
    ctx.save();
    ctx.strokeStyle = resolveColor(it.color || 'dim', ctx) || '#888';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(v.X(a[0]), v.Y(a[1]));
    ctx.quadraticCurveTo(v.X(q1[0]), v.Y(q1[1]), v.X(q2[0]), v.Y(q2[1]));
    ctx.quadraticCurveTo(v.X(q3[0]), v.Y(q3[1]), v.X(q4[0]), v.Y(q4[1]));
    ctx.quadraticCurveTo(v.X(q5[0]), v.Y(q5[1]), v.X(b[0]), v.Y(b[1]));
    ctx.stroke(); ctx.restore();
    if (it.text) {
      drawText(ctx, v, it.text, [mx + px * d * 2.6, my + py * d * 2.6], {
        color: it.color || 'dim', size: it.size || 14, align: 'center', baseline: 'middle', math: true
      }, S);
    }
  };

  function fmt(x) {
    var r = Math.round(x * 1000) / 1000;
    return String(r);
  }

  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* 文本一律走 DOM 覆盖层，从而支持完整 LaTeX 公式 */
  function drawText(ctx, v, str, worldPt, opt, S) {
    if (str === null || str === undefined || str === '') return;
    var sx = v.X(worldPt[0]) + (opt.px || 0);
    var sy = v.Y(worldPt[1]) + (opt.py || 0);
    var st = ctx._stage;
    if (st && st.putText) {
      var html = opt.math === false
        ? escHtml(str)
        : (global.TeX ? global.TeX.renderText(String(str)) : escHtml(str));
      st.putText(ctx._lblKey + ':' + (ctx._lblSeq++), html, sx, sy, opt, ctx.globalAlpha);
      return;
    }
    ctx.save();
    ctx.font = (opt.bold ? 'bold ' : '') + (opt.size || 15) + 'px "Cambria Math",Cambria,Georgia,"Microsoft YaHei",serif';
    ctx.fillStyle = resolveColor(opt.color || 'txt', ctx) || '#fff';
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = opt.baseline || 'middle';
    ctx.fillText(String(str).replace(/\$/g, ''), sx, sy);
    ctx.restore();
  }

  /* ---------------- 动画实例 ---------------- */
  function Stage(container, spec) {
    var self = this;
    this.spec = spec;
    this.params = {};
    (spec.params || []).forEach(function (p) { self.params[p.key] = p.value; });
    this.t = 0;
    this.playing = true;
    this.speed = 1;
    this.duration = spec.duration || 6;

    var wrap = document.createElement('div');
    wrap.className = 'stage';
    var inner = document.createElement('div');
    inner.className = 'stage-inner';
    this.canvas = document.createElement('canvas');
    inner.appendChild(this.canvas);
    this.ovl = document.createElement('div');
    this.ovl.className = 'ovl';
    inner.appendChild(this.ovl);
    wrap.appendChild(inner);
    container.appendChild(wrap);
    this.wrap = wrap;
    this._lbls = {}; this._seen = {};
    /* 允许通过 URL 参数 t0=0.6 固定所有动画进度（便于截图与讲解） */
    var m0 = /[?&]t0=([0-9]*\.?[0-9]+)/.exec(location.search || '');
    if (m0) {
      this.t = Math.max(0, Math.min(1, parseFloat(m0[1])));
      this.playing = false;
      this.userPaused = true;
    }

    var bar = document.createElement('div');
    bar.className = 'controls';
    var html = '';
    html += '<button class="btn primary" data-act="play">暂停</button>';
    html += '<button class="btn" data-act="reset">重置</button>';
    html += '<label>进度 <input type="range" data-act="t" min="0" max="1" step="0.001" value="0"><span class="val" data-out="t">0.00</span></label>';
    html += '<label>速度 <input type="range" data-act="speed" min="0.2" max="2.5" step="0.1" value="1"><span class="val" data-out="speed">1.0\u00D7</span></label>';
    (spec.params || []).forEach(function (p, i) {
      html += '<label>' + (p.label || p.key) + ' <input type="range" data-p="' + p.key + '" min="' + (p.min === undefined ? 0 : p.min) +
              '" max="' + (p.max === undefined ? 1 : p.max) + '" step="' + (p.step === undefined ? 0.1 : p.step) +
              '" value="' + p.value + '"><span class="val" data-out="' + p.key + '">' + p.value + '</span></label>';
    });
    bar.innerHTML = html;
    container.appendChild(bar);
    this.bar = bar;
    var tr0 = bar.querySelector('[data-act="t"]');
    if (tr0) tr0.value = String(this.t);
    var to0 = bar.querySelector('[data-out="t"]');
    if (to0) to0.textContent = this.t.toFixed(2);

    if (spec.steps && spec.steps.length) {
      var st = document.createElement('div');
      st.className = 'controls';
      st.innerHTML = '<span style="font-size:12.5px;color:var(--dim)">关键步骤：</span>' +
        spec.steps.map(function (s, i) {
          return '<button class="btn" data-step="' + i + '">' + (i + 1) + '</button>';
        }).join('');
      container.appendChild(st);
      this.stepBar = st;
    }

    this.cap = document.createElement('div');
    this.cap.className = 'cap';
    container.appendChild(this.cap);
    if (spec.caption) this.cap.innerHTML = spec.caption;

    bar.addEventListener('input', function (e) {
      var el = e.target;
      if (el.dataset.act === 't') { self.t = parseFloat(el.value); self.playing = false; self.syncPlay(); self.draw(); }
      else if (el.dataset.act === 'speed') { self.speed = parseFloat(el.value); syncOut(self, 'speed', self.speed.toFixed(1) + '\u00D7'); }
      else if (el.dataset.p) { self.params[el.dataset.p] = parseFloat(el.value); syncOut(self, el.dataset.p, el.value); self.draw(); }
    });
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.act === 'play') { self.playing = !self.playing; self.syncPlay(); }
      if (b.dataset.act === 'reset') { self.t = 0; self.playing = true; self.syncPlay(); self.draw(); }
    });
    if (this.stepBar) {
      this.stepBar.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        var s = spec.steps[parseInt(b.dataset.step, 10)];
        self.t = s.at; self.playing = false; self.syncPlay(); self.draw();
      });
    }

    function syncOut(self, key, val) {
      var o = self.bar.querySelector('[data-out="' + key + '"]');
      if (o) o.textContent = val;
    }
    this.syncOut = syncOut;

    this.view = null;
    this.resize();
    window.addEventListener('resize', function () { self.resize(); });
    if (typeof ResizeObserver !== 'undefined') {
      try { new ResizeObserver(function () { self.resize(); }).observe(this.canvas); } catch (e) {}
    }

    /* 进入视口自动播放 */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting && !self.userPaused) self.playing = true;
          else if (!en.isIntersecting) self.playing = false;
          self.syncPlay();
        });
      }, { threshold: 0.15 });
      io.observe(this.canvas);
    }

    var last = performance.now();
    function loop(now) {
      var dt = Math.min((now - last) / 1000, 0.06);
      last = now;
      if (self.playing) {
        self.t += dt * self.speed / self.duration;
        if (self.t > 1) { self.t = self.loopPause ? 1 : 0; self.loopPause = false; }
        if (self.t >= 1) self.loopPause = true;
        var tr = self.bar.querySelector('[data-act="t"]');
        if (tr) tr.value = String(self.t);
        syncOut(self, 't', self.t.toFixed(2));
        self.draw();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    this.draw();
  }

  Stage.prototype.beginLabels = function () { this._seen = {}; };

  Stage.prototype.putText = function (key, html, sx, sy, opt, alpha) {
    var el = this._lbls[key];
    if (!el) {
      el = document.createElement('span');
      el.className = 'ovl-label';
      this.ovl.appendChild(el);
      this._lbls[key] = el;
    }
    if (el._h !== html) { el.innerHTML = html; el._h = html; }
    var ax = opt.align === 'left' ? '0%' : (opt.align === 'right' ? '-100%' : '-50%');
    var ay = opt.baseline === 'top' ? '0%' : (opt.baseline === 'bottom' ? '-100%' : '-50%');
    el.style.transform = 'translate(' + sx + 'px,' + sy + 'px) translate(' + ax + ',' + ay + ')';
    el.style.color = resolveColor(opt.color || 'txt', this.view ? this.view.ctx : null) || '#e8edf7';
    el.style.fontSize = (opt.size || 15) + 'px';
    el.style.fontWeight = opt.bold ? '700' : '';
    el.style.opacity = (alpha === undefined ? 1 : alpha);
    el.style.display = '';
    this._seen[key] = 1;
  };

  Stage.prototype.endLabels = function () {
    for (var k in this._lbls) if (!this._seen[k]) this._lbls[k].style.display = 'none';
  };

  Stage.prototype.syncPlay = function () {
    var b = this.bar.querySelector('[data-act="play"]');
    if (b) b.textContent = this.playing ? '暂停' : '播放';
    this.userPaused = !this.playing;
  };

  Stage.prototype.resize = function () {
    this.view = new View(this.canvas, this.spec);
    this.draw();
  };

  Stage.prototype.draw = function () {
    var cw = this.canvas.clientWidth;
    if (cw && (!this.view || Math.abs(cw - this.view.w) > 1)) {
      this.view = new View(this.canvas, this.spec);
    }
    var v = this.view;
    if (!v) return;
    var ctx = v.ctx;
    ctx.clearRect(0, 0, v.w, v.h);
    ctx._stage = this;
    this.beginLabels();
    var S = scopeOf(this.spec, this.t, this.params);
    var items = this.spec.items || [];
    /* 步骤字幕 */
    if (this.spec.steps && this.spec.steps.length) {
      var cur = null;
      for (var s = 0; s < this.spec.steps.length; s++) {
        if (this.t >= this.spec.steps[s].at) cur = this.spec.steps[s];
      }
      this.cap.innerHTML = cur ? '<b style="color:var(--acc)">步骤 ' + (this.spec.steps.indexOf(cur) + 1) + '</b> \u00B7 ' + global.TeX.renderText(cur.text)
                               : (this.spec.caption || '');
    }
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var from = it.from === undefined ? 0 : ev(it.from, S);
      var to = it.to === undefined ? 1 : ev(it.to, S);
      if (this.t < from || this.t > to) continue;
      var fade = it.fade === undefined ? 0.08 : ev(it.fade, S);
      var alpha = 1;
      if (this.t < from + fade) alpha = (this.t - from) / fade;
      if (this.t > to - fade) alpha = Math.min(alpha, (to - this.t) / fade);
      if (alpha <= 0) continue;
      var frac = 1;
      if (it.draw) {
        var d0 = ev(it.draw[0], S), d1 = ev(it.draw[1], S);
        frac = (this.t - d0) / Math.max(d1 - d0, 1e-6);
        frac = Math.max(0, Math.min(1, frac));
        if (frac <= 0) continue;
      }
      var render = D[it.type];
      if (!render) continue;
      ctx.save();
      if (it.erase) ctx.globalCompositeOperation = 'destination-out';
      if (it.erase && it.fillAlpha === undefined) it.fillAlpha = 1;
      ctx.globalAlpha = alpha * (it.alpha === undefined ? 1 : ev(it.alpha, S));
      it._frac = frac;
      ctx._lblKey = i; ctx._lblSeq = 0;
      try { render(ctx, v, it, S); } catch (e) { /* 单项出错不影响整幅 */ }
      ctx.restore();
    }
    this.endLabels();
  };

  var Anim = { Stage: Stage, View: View, ev: ev, evPt: evPt, compile: compile, scopeOf: scopeOf,
               items: D, mount: function (el, spec) { return new Stage(el, spec); } };
  global.Anim = Anim;
  if (typeof module !== 'undefined' && module.exports) module.exports = Anim;
})(typeof window !== 'undefined' ? window : globalThis);
