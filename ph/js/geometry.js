/*
 * geometry.js - function / geometry objects drawn on the plane.
 *
 * Accepted input:
 *   y = f(x)            explicit function            -> kind "explicit"
 *   F(x, y) = 0         implicit curve (x^2+y^2=1)   -> kind "implicit"
 *   x = g(y)            explicit function of y       -> kind "explicitX"
 *   Circle((h, k), r)   GeoGebra-style command       -> implicit
 *   Line((x1, y1), (x2, y2))                         -> implicit
 * Every curve exposes F(x, y) whose sign tells which side of the curve a
 * point is on; the region model uses those signs to split the plane. The
 * `sides` pair names those two sides in the region list.
 */
(function (global) {
  "use strict";

  var COLORS = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#a855f7", "#14b8a6", "#ec4899", "#6366f1"];
  var MAX_CURVES = 16;
  var nextId = 1;

  function Curve(raw, color) {
    this.id = "c" + (nextId++);
    this.raw = raw;
    this.color = color;
    this.visible = true;
    this.kind = "implicit"; // "explicit" (y = f(x)), "explicitX" (x = g(y)) or "implicit"
    this.F = null; // F(x, y), sign = side of the curve
    this.f = null; // y = f(x) when kind === "explicit"
    this.g = null; // x = g(y) when kind === "explicitX"
    this.sides = null; // [name of the F < 0 side, name of the F > 0 side]
    this.lhs = null; // the two sides of the defining equation, as text
    this.rhs = null;
    this.ggbLabel = null; // label of the GeoGebra object this curve mirrors
  }

  function splitArgs(text) {
    var args = [];
    var depth = 0;
    var current = "";
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === "(") depth++;
      if (ch === ")") depth--;
      if (ch === "," && depth === 0) {
        args.push(current.trim());
        current = "";
        continue;
      }
      current += ch;
    }
    if (current.trim()) args.push(current.trim());
    return args;
  }

  function point(text) {
    var m = /^\(([\s\S]*)\)$/.exec(text.trim());
    if (!m) return null;
    var parts = splitArgs(m[1]);
    return parts.length === 2 ? parts : null;
  }

  function constantOf(text, vars) {
    var res = Expr.compile(text, vars);
    if (!res.ok) throw new Error(res.error);
    if (res.uses.x || res.uses.y) throw new Error("几何命令的参数必须是常数");
    var v = res.fn(0, 0);
    if (!isFinite(v)) throw new Error("几何命令的参数必须是有限数值");
    return v;
  }

  function num(v) {
    return "(" + v + ")";
  }

  // GeoGebra-style commands: F(x, y) whose zero set is the shape, plus a
  // readable name for each side (index 0: F < 0, index 1: F > 0).
  function parseCommand(text, vars) {
    var m = /^(circle|line)\s*\(([\s\S]*)\)$/i.exec(text);
    if (!m) return null;
    var args = splitArgs(m[2]);
    var a, b, h, k, r, x1, y1, x2, y2;

    if (m[1].toLowerCase() === "circle") {
      if (args.length === 2) {
        a = point(args[0]);
        if (!a) throw new Error("Circle 的圆心请写成 (h, k)");
        h = constantOf(a[0], vars);
        k = constantOf(a[1], vars);
        r = constantOf(args[1], vars);
      } else if (args.length === 3) {
        h = constantOf(args[0], vars);
        k = constantOf(args[1], vars);
        r = constantOf(args[2], vars);
      } else {
        throw new Error("Circle 用法：Circle((h, k), r)");
      }
      if (!(r > 0)) throw new Error("圆的半径必须大于 0");
      return {
        expr: "(x-" + num(h) + ")^2+(y-" + num(k) + ")^2-" + num(r) + "^2",
        sides: [text + " 圆内", text + " 圆外"]
      };
    }

    if (args.length === 2) {
      a = point(args[0]);
      b = point(args[1]);
      if (!a || !b) throw new Error("Line 的端点请写成 (x1, y1), (x2, y2)");
      x1 = constantOf(a[0], vars);
      y1 = constantOf(a[1], vars);
      x2 = constantOf(b[0], vars);
      y2 = constantOf(b[1], vars);
    } else if (args.length === 4) {
      x1 = constantOf(args[0], vars);
      y1 = constantOf(args[1], vars);
      x2 = constantOf(args[2], vars);
      y2 = constantOf(args[3], vars);
    } else {
      throw new Error("Line 用法：Line((x1, y1), (x2, y2))");
    }
    if (Math.abs(x2 - x1) < 1e-12 && Math.abs(y2 - y1) < 1e-12) {
      throw new Error("Line 的两个点不能重合");
    }
    // F grows to the left of the direction from the first point to the second.
    return {
      expr: "(y-" + num(y1) + ")*" + num(x2 - x1) + "-(x-" + num(x1) + ")*" + num(y2 - y1),
      sides: [text + " 右侧", text + " 左侧"]
    };
  }

  function build(curve, vars) {
    var text = Expr.normalize(curve.raw).trim();
    var command = parseCommand(text, vars);
    var expr = command ? command.expr : null;
    var res;

    if (command) {
      curve.sides = command.sides;
      curve.lhs = expr;
      curve.rhs = "0";
    } else {
      if (/[<>]/.test(text)) throw new Error("请输入等式（如 x^2+y^2=1），暂不支持不等式");
      var lhs = null;
      var rhs = text;
      if (text.indexOf("=") >= 0) {
        var parts = text.split("=");
        if (parts.length !== 2) throw new Error("等式中只能有一个 “=”");
        if (!parts[0].trim() || !parts[1].trim()) throw new Error("等号两侧不能为空");
        lhs = parts[0].trim();
        rhs = parts[1].trim();
      }
      curve.lhs = lhs;
      curve.rhs = rhs;
      res = Expr.compile(rhs, vars);
      if (!res.ok) throw new Error(res.error);

      // y = f(x) and x = g(y) are drawn by sampling, which handles
      // asymptotes (tan, 1/x) far better than the implicit contour tracer.
      if (!res.uses.y && (lhs === null || lhs === "y")) {
        curve.kind = "explicit";
        curve.f = res.fn;
        curve.F = function (x, y) { return y - res.fn(x, 0); };
        curve.sides = ["y < " + rhs, "y > " + rhs];
        return;
      }
      if (lhs === "x" && !res.uses.x) {
        curve.kind = "explicitX";
        curve.g = res.fn;
        curve.F = function (x, y) { return x - res.fn(0, y); };
        curve.sides = ["x < " + rhs, "x > " + rhs];
        return;
      }
      if (lhs === null) {
        curve.sides = [rhs + " < 0", rhs + " > 0"];
        expr = rhs;
      } else {
        curve.sides = [lhs + " < " + rhs, lhs + " > " + rhs];
        expr = "(" + lhs + ")-(" + rhs + ")";
      }
    }

    res = Expr.compile(expr, vars);
    if (!res.ok) throw new Error(res.error);
    curve.kind = "implicit";
    curve.F = res.fn;
  }

  function GeometryStore() {
    this.curves = [];
    this.variables = {}; // math slider values, substituted when a curve is compiled
  }

  GeometryStore.prototype.add = function (raw, color) {
    var text = String(raw || "").trim();
    if (!text) return { error: "请输入表达式" };
    if (this.curves.length >= MAX_CURVES) return { error: "最多支持 " + MAX_CURVES + " 条曲线" };
    var curve = new Curve(text, color || COLORS[this.curves.length % COLORS.length]);
    try {
      build(curve, this.variables);
    } catch (e) {
      return { error: e.message };
    }
    this.curves.push(curve);
    return { curve: curve };
  };

  GeometryStore.prototype.setVariable = function (name, value) {
    this.variables[name] = value;
    this.recompileAll();
  };

  GeometryStore.prototype.removeVariable = function (name) {
    delete this.variables[name];
    this.recompileAll();
  };

  GeometryStore.prototype.recompileAll = function () {
    var vars = this.variables;
    this.curves.forEach(function (curve) {
      var next = { raw: curve.raw, color: curve.color };
      try {
        build(next, vars);
      } catch (e) {
        curve.kind = "implicit";
        curve.F = function () { return NaN; };
        curve.f = null;
        curve.g = null;
        curve.sides = [curve.raw + " < 0", curve.raw + " > 0"];
        curve.lhs = null;
        curve.rhs = curve.raw;
        return;
      }
      curve.kind = next.kind;
      curve.F = next.F;
      curve.f = next.f;
      curve.g = next.g;
      curve.sides = next.sides;
      curve.lhs = next.lhs;
      curve.rhs = next.rhs;
    });
  };

  GeometryStore.prototype.remove = function (id) {
    this.curves = this.curves.filter(function (c) { return c.id !== id; });
  };

  GeometryStore.prototype.find = function (id) {
    for (var i = 0; i < this.curves.length; i++) {
      if (this.curves[i].id === id) return this.curves[i];
    }
    return null;
  };

  // Redefine a curve in place, so the object keeps its id, colour and
  // visibility and the region model still recognises it as the same curve.
  GeometryStore.prototype.replace = function (id, raw) {
    var curve = this.find(id);
    if (!curve) return { error: "曲线不存在" };
    var text = String(raw || "").trim();
    if (!text) return { error: "请输入表达式" };
    var next = new Curve(text, curve.color);
    try {
      build(next, this.variables);
    } catch (e) {
      return { error: e.message };
    }
    curve.raw = next.raw;
    curve.kind = next.kind;
    curve.F = next.F;
    curve.f = next.f;
    curve.g = next.g;
    curve.sides = next.sides;
    curve.lhs = next.lhs;
    curve.rhs = next.rhs;
    return { curve: curve };
  };

  GeometryStore.prototype.clear = function () {
    this.curves = [];
  };

  GeometryStore.prototype.active = function () {
    return this.curves.filter(function (c) { return c.visible; });
  };

  global.GeometryStore = GeometryStore;
  GeometryStore.MAX_CURVES = MAX_CURVES;
})(window);
