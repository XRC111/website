/*
 * expr.js - small math expression engine using GeoGebra-like syntax.
 * Compiles input such as "x^2 + y^2 = 1" into a fast function of (x, y).
 *
 * Supported: + - * / ^, parentheses, implicit multiplication (2x, (x+1)(y-1)),
 * variables x and y, constants pi and e, and the usual math functions.
 * Unicode input (x², π, ×, ÷, √, full-width brackets) is normalised first.
 */
(function (global) {
  "use strict";

  var FUNCTIONS = {
    sin: { n: 1, src: "Math.sin" },
    cos: { n: 1, src: "Math.cos" },
    tan: { n: 1, src: "Math.tan" },
    asin: { n: 1, src: "Math.asin" },
    acos: { n: 1, src: "Math.acos" },
    atan: { n: 1, src: "Math.atan" },
    sinh: { n: 1, src: "Math.sinh" },
    cosh: { n: 1, src: "Math.cosh" },
    tanh: { n: 1, src: "Math.tanh" },
    asinh: { n: 1, src: "Math.asinh" },
    acosh: { n: 1, src: "Math.acosh" },
    atanh: { n: 1, src: "Math.atanh" },
    sec: { n: 1, src: "sec" },
    csc: { n: 1, src: "csc" },
    cot: { n: 1, src: "cot" },
    sqrt: { n: 1, src: "Math.sqrt" },
    cbrt: { n: 1, src: "Math.cbrt" },
    abs: { n: 1, src: "Math.abs" },
    sign: { n: 1, src: "Math.sign" },
    sgn: { n: 1, src: "Math.sign" },
    exp: { n: 1, src: "Math.exp" },
    ln: { n: 1, src: "Math.log" },
    log: { n: 1, src: "Math.log10" },
    floor: { n: 1, src: "Math.floor" },
    ceil: { n: 1, src: "Math.ceil" },
    round: { n: 1, src: "Math.round" },
    min: { n: -1, src: "Math.min" },
    max: { n: -1, src: "Math.max" },
    hypot: { n: -1, src: "Math.hypot" },
    atan2: { n: 2, src: "Math.atan2" },
    mod: { n: 2, src: "mod" }
  };
  var CONSTANTS = { pi: "Math.PI", e: "Math.E" };
  var VARIABLES = { x: "x", y: "y", t: "t" };
  var DEFAULT_VARIABLES = ["x", "y"];
  var INVERSE = { sin: "asin", cos: "acos", tan: "atan", sinh: "asinh", cosh: "acosh", tanh: "atanh" };
  var SUPERSCRIPT = {
    "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
    "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
    "⁻": "-", "⁺": "+"
  };

  var HELPERS =
    "var sec=function(v){return 1/Math.cos(v)};" +
    "var csc=function(v){return 1/Math.sin(v)};" +
    "var cot=function(v){return Math.cos(v)/Math.sin(v)};" +
    "var mod=function(a,b){return ((a%b)+b)%b};";

  // GeoGebra prints powers and inverse functions with unicode superscripts.
  function superscriptRun(run) {
    var out = "";
    for (var i = 0; i < run.length; i++) out += SUPERSCRIPT[run[i]];
    return "^(" + out + ")";
  }

  function normalize(input) {
    return String(input)
      .replace(/（/g, "(")
      .replace(/）/g, ")")
      .replace(/，/g, ",")
      .replace(/＝/g, "=")
      .replace(/[−–—]/g, "-")
      .replace(/[×·⋅∙]/g, "*")
      .replace(/÷/g, "/")
      .replace(/\*\*/g, "^")
      .replace(/ℯ/g, "e")
      .replace(/\blg\b/g, "log")
      .replace(/([A-Za-z]+)\s*⁻¹\s*\(/g, function (m, name) {
        var inverse = INVERSE[name.toLowerCase()];
        return inverse ? inverse + "(" : m;
      })
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, superscriptRun)
      .replace(/π/g, "pi")
      .replace(/√\s*\(/g, "sqrt(")
      .replace(/√\s*([A-Za-z0-9_.]+)/g, "sqrt($1)");
  }

  function tokenize(src) {
    var tokens = [];
    var i = 0;
    while (i < src.length) {
      var ch = src[i];
      var rest = src.slice(i);
      var m;
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      if ((m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest))) {
        tokens.push({ type: "num", value: parseFloat(m[0]) });
        i += m[0].length;
        continue;
      }
      if ((m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest))) {
        tokens.push({ type: "id", value: m[0].toLowerCase() });
        i += m[0].length;
        continue;
      }
      if ("+-*/^(),=".indexOf(ch) >= 0) {
        tokens.push({ type: "op", value: ch });
        i++;
        continue;
      }
      throw new Error("无法识别的字符 “" + ch + "”");
    }
    tokens.push({ type: "eof", value: "" });
    return tokens;
  }

  function startsValue(t) {
    return t.type === "num" || t.type === "id" || (t.type === "op" && t.value === "(");
  }

  function endsValue(t) {
    return t.type === "num" || t.type === "id" || (t.type === "op" && t.value === ")");
  }

  function insertImplicitMultiplication(tokens) {
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      var next = tokens[i + 1];
      out.push(t);
      if (!next || !endsValue(t) || !startsValue(next)) continue;
      var isCall = t.type === "id" && FUNCTIONS[t.value] &&
        next.type === "op" && next.value === "(";
      if (!isCall) out.push({ type: "op", value: "*" });
    }
    return out;
  }

  function Parser(tokens, vars, allowed) {
    this.tokens = tokens;
    this.pos = 0;
    this.vars = vars || {};
    this.allowed = allowed || { x: true, y: true };
  }

  Parser.prototype.peek = function () {
    return this.tokens[this.pos];
  };

  Parser.prototype.next = function () {
    return this.tokens[this.pos++];
  };

  Parser.prototype.expect = function (op) {
    var t = this.next();
    if (t.type !== "op" || t.value !== op) throw new Error("缺少 “" + op + "”");
  };

  Parser.prototype.parse = function () {
    var node = this.parseAdd();
    var t = this.peek();
    if (t.type !== "eof") throw new Error("无法解析 “" + t.value + "”");
    return node;
  };

  Parser.prototype.parseAdd = function () {
    var node = this.parseMul();
    while (true) {
      var t = this.peek();
      if (t.type !== "op" || (t.value !== "+" && t.value !== "-")) return node;
      this.next();
      node = { type: t.value === "+" ? "add" : "sub", left: node, right: this.parseMul() };
    }
  };

  Parser.prototype.parseMul = function () {
    var node = this.parseUnary();
    while (true) {
      var t = this.peek();
      if (t.type !== "op" || (t.value !== "*" && t.value !== "/")) return node;
      this.next();
      node = { type: t.value === "*" ? "mul" : "div", left: node, right: this.parseUnary() };
    }
  };

  Parser.prototype.parseUnary = function () {
    var t = this.peek();
    if (t.type === "op" && t.value === "-") {
      this.next();
      return { type: "neg", arg: this.parseUnary() };
    }
    if (t.type === "op" && t.value === "+") {
      this.next();
      return this.parseUnary();
    }
    return this.parsePower();
  };

  Parser.prototype.parsePower = function () {
    var base = this.parseAtom();
    var t = this.peek();
    if (t.type === "op" && t.value === "^") {
      this.next();
      return { type: "pow", left: base, right: this.parseUnary() };
    }
    return base;
  };

  Parser.prototype.parseAtom = function () {
    var t = this.next();
    if (t.type === "num") return { type: "num", value: t.value };
    if (t.type === "op" && t.value === "(") {
      var inner = this.parseAdd();
      this.expect(")");
      return inner;
    }
    if (t.type === "id") {
      var spec = FUNCTIONS[t.value];
      if (spec) {
        var cur = this.peek();
        if (cur.type !== "op" || cur.value !== "(") {
          throw new Error("函数 " + t.value + " 后需要括号，例如 " + t.value + "(x)");
        }
        this.next();
        var args = [];
        var p = this.peek();
        if (!(p.type === "op" && p.value === ")")) {
          args.push(this.parseAdd());
          while (this.peek().type === "op" && this.peek().value === ",") {
            this.next();
            args.push(this.parseAdd());
          }
        }
        this.expect(")");
        if (spec.n === -1 ? args.length < 1 : args.length !== spec.n) {
          throw new Error("函数 " + t.value + " 需要" +
            (spec.n === -1 ? "至少 1 个" : " " + spec.n + " 个") + "参数");
        }
        return { type: "call", name: t.value, args: args };
      }
      if (VARIABLES[t.value] && this.allowed[t.value]) {
        return { type: "var", name: VARIABLES[t.value] };
      }
      if (CONSTANTS[t.value]) return { type: "const", name: CONSTANTS[t.value] };
      if (Object.prototype.hasOwnProperty.call(this.vars, t.value)) {
        var val = this.vars[t.value];
        if (!isFinite(val)) throw new Error("滑动条 “" + t.value + "” 的值无效");
        return { type: "num", value: val };
      }
      var names = Object.keys(this.allowed).join("、");
      var sliderHint = Object.keys(this.vars).length ? "和滑动条" : "";
      throw new Error("未知的名称 “" + t.value + "”（可用变量 " + names +
        "，常数 pi、e" + sliderHint + "）");
    }
    if (t.type === "eof") throw new Error("表达式不完整");
    throw new Error("无法解析 “" + t.value + "”");
  };

  // Emits JavaScript source. Only numbers, Math.* names and the variables
  // x / y are produced, so no user text reaches the compiled function.
  function emit(node) {
    switch (node.type) {
      case "num": return "(" + node.value + ")";
      case "var":
      case "const": return node.name;
      case "neg": return "(-" + emit(node.arg) + ")";
      case "add": return "(" + emit(node.left) + "+" + emit(node.right) + ")";
      case "sub": return "(" + emit(node.left) + "-" + emit(node.right) + ")";
      case "mul": return "(" + emit(node.left) + "*" + emit(node.right) + ")";
      case "div": return "(" + emit(node.left) + "/" + emit(node.right) + ")";
      case "pow": return "Math.pow(" + emit(node.left) + "," + emit(node.right) + ")";
      case "call":
        return FUNCTIONS[node.name].src + "(" + node.args.map(emit).join(",") + ")";
    }
    throw new Error("内部错误");
  }

  function compile(input, vars, options) {
    var tokens;
    try {
      tokens = tokenize(normalize(input));
    } catch (e) {
      return { ok: false, error: e.message };
    }
    var allowed = {};
    var names = (options && options.variables) || DEFAULT_VARIABLES;
    names.forEach(function (name) {
      if (VARIABLES[name]) allowed[name] = true;
    });
    var uses = {};
    Object.keys(allowed).forEach(function (name) { uses[name] = false; });
    tokens.forEach(function (t) {
      if (t.type === "id" && allowed[t.value]) uses[t.value] = true;
    });
    try {
      var ast = new Parser(insertImplicitMultiplication(tokens), vars, allowed).parse();
      var fn = new Function("x", "y", "t", HELPERS + "return (" + emit(ast) + ");");
      return { ok: true, fn: fn, uses: uses };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  global.Expr = { normalize: normalize, compile: compile };
})(window);
