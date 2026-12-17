/* ==========================================================================
   tex.js —— 轻量 LaTeX 公式渲染器（零依赖，可离线运行）
   支持：分数 \frac、根式 \sqrt[n]、上下标 ^ _、希腊字母、常用数学符号、
        \text \mathrm \operatorname、\left \right 定界符、\vec \overline \hat、
        cases / aligned / matrix / array 等环境
   用法：TeX.renderText("当 $x>0$ 时");  TeX.inline("\\frac{a}{b}")
   ========================================================================== */
(function (global) {
  'use strict';

  var SYM = {
    cup: '\u222A', cap: '\u2229', in: '\u2208', notin: '\u2209', ni: '\u220B',
    subset: '\u2282', subseteq: '\u2286', supset: '\u2283', supseteq: '\u2287',
    subsetneq: '\u228A', supsetneq: '\u228B', emptyset: '\u2205', varnothing: '\u2205',
    forall: '\u2200', exists: '\u2203', nexists: '\u2204', neg: '\u00AC', lnot: '\u00AC',
    land: '\u2227', wedge: '\u2227', lor: '\u2228', vee: '\u2228',
    to: '\u2192', rightarrow: '\u2192', longrightarrow: '\u27F6', leftarrow: '\u2190',
    gets: '\u2190', leftrightarrow: '\u2194', Rightarrow: '\u21D2', Leftarrow: '\u21D0',
    Leftrightarrow: '\u21D4', iff: '\u21D4', implies: '\u21D2', mapsto: '\u21A6',
    cdot: '\u00B7', times: '\u00D7', div: '\u00F7', pm: '\u00B1', mp: '\u2213', ast: '\u2217',
    le: '\u2264', leq: '\u2264', ge: '\u2265', geq: '\u2265', ne: '\u2260', neq: '\u2260',
    approx: '\u2248', equiv: '\u2261', sim: '\u223C', simeq: '\u2243', cong: '\u2245',
    perp: '\u22A5', parallel: '\u2225', nparallel: '\u2226', angle: '\u2220',
    triangle: '\u25B3', square: '\u25A1', circ: '\u2218', infty: '\u221E', partial: '\u2202',
    nabla: '\u2207', sum: '\u2211', prod: '\u220F', int: '\u222B', oint: '\u222E',
    lim: 'lim', log: 'log', ln: 'ln', lg: 'lg', sin: 'sin', cos: 'cos', tan: 'tan',
    cot: 'cot', sec: 'sec', csc: 'csc', arcsin: 'arcsin', arccos: 'arccos', arctan: 'arctan',
    max: 'max', min: 'min', sup: 'sup', inf: 'inf', gcd: 'gcd', lcm: 'lcm',
    lfloor: '\u230A', rfloor: '\u230B', lceil: '\u2308', rceil: '\u2309',
    langle: '\u27E8', rangle: '\u27E9', setminus: '\u2216', backslash: '\\', mid: '\u2223',
    nmid: '\u2224', models: '\u22A8', vdash: '\u22A2', oplus: '\u2295', otimes: '\u2297',
    odot: '\u2299', star: '\u22C6', bullet: '\u2022', complement: '\u2201', aleph: '\u2135',
    hbar: '\u210F', ell: '\u2113', Re: '\u211C', Im: '\u2111', top: '\u22A4', bot: '\u22A5',
    uparrow: '\u2191', downarrow: '\u2193', propto: '\u221D', asymp: '\u224D', doteq: '\u2250',
    lesssim: '\u2272', gtrsim: '\u2273', ll: '\u226A', gg: '\u226B', deg: '\u00B0',
    ldots: '\u2026', cdots: '\u22EF', dots: '\u2026', vdots: '\u22EE', ddots: '\u22B1',
    because: '\u2235', therefore: '\u2234', prime: '\u2032', checkmark: '\u2713',
    circ: '\u2218', bigcirc: '\u25CB', bmod: 'mod', pmod: 'mod', hphantom: '', phantom: ''
  };

  var GREEK = {
    alpha: '\u03B1', beta: '\u03B2', gamma: '\u03B3', delta: '\u03B4', epsilon: '\u03B5',
    varepsilon: '\u03B5', zeta: '\u03B6', eta: '\u03B7', theta: '\u03B8', vartheta: '\u03D1',
    iota: '\u03B9', kappa: '\u03BA', lambda: '\u03BB', mu: '\u03BC', nu: '\u03BD', xi: '\u03BE',
    pi: '\u03C0', varpi: '\u03D6', rho: '\u03C1', sigma: '\u03C3', varsigma: '\u03C2',
    tau: '\u03C4', upsilon: '\u03C5', phi: '\u03C6', varphi: '\u03D5', chi: '\u03C7',
    psi: '\u03C8', omega: '\u03C9', Gamma: '\u0393', Delta: '\u0394', Theta: '\u0398',
    Lambda: '\u039B', Xi: '\u039E', Pi: '\u03A0', Sigma: '\u03A3', Upsilon: '\u03A5',
    Phi: '\u03A6', Psi: '\u03A8', Omega: '\u03A9'
  };

  var LIMFUN = { lim: 1, max: 1, min: 1, sup: 1, inf: 1, det: 1, gcd: 1, lcm: 1,
                 sum: 1, prod: 1, int: 1, oint: 1, bigcup: 1, bigcap: 1 };

  var MACRO = {
    R: '\\mathbf{R}', Z: '\\mathbf{Z}', Q: '\\mathbf{Q}', N: '\\mathbf{N}', C: '\\mathbf{C}',
    Degree: '^\\circ', half: '\\frac{1}{2}'
  };

  var BINOP = '=+\u2212-\u00B1\u2213\u00D7\u00F7\u00B7<\u2264>\u2265\u2260\u2248\u2261\u223C\u2245\u22A5\u2225\u2192\u2190\u2194\u21D2\u21D0\u21D4\u2208\u2209\u220B\u222A\u2229\u2282\u2286\u2283\u2287\u2216\u221D\u2234\u2235\u2192\u27F6\u21A6\u2261';
  var LIMITS = '\u2211\u220F\u222B\u222E';

  var SPACING = { ',': 'thin', ':': 'thin', ';': 'thick', '!': 'neg', ' ': ' ',
                  quad: 'quad', qquad: 'qquad', enspace: 'thin', thinspace: 'thin' };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---------------- 词法分析 ---------------- */
  function tokenize(src) {
    var toks = [], i = 0, n = src.length;
    while (i < n) {
      var c = src.charAt(i);
      if (c === '\\') {
        var m = /^\\([A-Za-z]+|[\s\S])/.exec(src.slice(i));
        if (!m) { i++; continue; }
        toks.push({ k: 'cmd', v: m[1], raw: '\\' + m[1] });
        i += m[0].length;
        continue;
      }
      if (c === '{' || c === '}' || c === '^' || c === '_' || c === '&') {
        toks.push({ k: c, raw: c }); i++; continue;
      }
      if (/\s/.test(c)) { i++; continue; }
      toks.push({ k: 'c', v: c, raw: c });
      i++;
    }
    return toks;
  }

  /* ---------------- 语法分析 ---------------- */
  function Parser(toks) { this.t = toks; this.i = 0; }
  Parser.prototype.peek = function () { return this.t[this.i]; };
  Parser.prototype.next = function () { return this.t[this.i++]; };

  Parser.prototype.list = function () {
    var out = [];
    while (this.i < this.t.length) {
      if (this.t[this.i].k === '}') break;
      if (this.t[this.i].k === '&') { this.i++; out.push({ t: 'sym', v: '&' }); continue; }
      var node = this.atom();
      if (!node) continue;
      node = this.scripts(node);
      out.push(node);
    }
    return out;
  };

  Parser.prototype.scripts = function (node) {
    var sup = null, sub = null;
    for (;;) {
      var p = this.peek();
      if (p && p.k === '^') { this.i++; sup = this.atom(); }
      else if (p && p.k === '_') { this.i++; sub = this.atom(); }
      else break;
    }
    if (sup || sub) return { t: 'script', base: node, sup: sup, sub: sub };
    return node;
  };

  Parser.prototype.atom = function () {
    var tk = this.next();
    if (!tk) return null;
    if (tk.k === '{') {
      var body = this.list();
      if (this.peek() && this.peek().k === '}') this.i++;
      return { t: 'grp', body: body };
    }
    if (tk.k === 'cmd') return this.command(tk.v);
    if (tk.k === '}' || tk.k === '&') return { t: 'sym', v: tk.k };
    return { t: 'sym', v: tk.v };
  };

  /* 读取原始 {...} 文本（用于 \text 等） */
  Parser.prototype.rawGroup = function () {
    var tk = this.peek();
    if (!tk || tk.k !== '{') {
      var one = this.next();
      return one ? (one.raw || '') : '';
    }
    this.i++;
    var depth = 1, buf = '';
    while (this.i < this.t.length) {
      var t2 = this.t[this.i];
      if (t2.k === '{') depth++;
      else if (t2.k === '}') { depth--; if (depth === 0) { this.i++; break; } }
      if (t2.k === 'cmd') {
        if (t2.v === '\\') buf += '\n';
        else if (t2.v === '{') buf += '{';
        else if (t2.v === '}') buf += '}';
        else if (t2.v === '%') buf += '%';
        else if (t2.v === '&') buf += '&';
        else if (t2.v === '_') buf += '_';
        else if (t2.v === ',') buf += ' ';
        else if (GREEK[t2.v]) buf += GREEK[t2.v];
        else if (SYM[t2.v] && SYM[t2.v].length <= 3 && /^[\u0000-\uFFFF]+$/.test(SYM[t2.v])) buf += SYM[t2.v];
        else buf += t2.raw;
      } else buf += t2.raw;
      this.i++;
    }
    return buf;
  };

  Parser.prototype.optionalBracket = function () {
    if (this.peek() && this.peek().k === 'c' && this.peek().v === '[') {
      this.i++;
      var depth = 1, buf = [];
      while (this.i < this.t.length) {
        var tk = this.t[this.i];
        if (tk.k === 'c' && tk.v === '[') depth++;
        if (tk.k === 'c' && tk.v === ']') { depth--; if (depth === 0) { this.i++; break; } }
        buf.push(tk); this.i++;
      }
      return new Parser(buf).list();
    }
    return null;
  };

  Parser.prototype.command = function (name) {
    if (name === '\\') return { t: 'rowbreak' };
    if (name === '{' || name === '}' || name === '%' || name === '&' || name === '_' ||
        name === '$' || name === '#' || name === ' ') return { t: 'sym', v: name };
    if (name === '|') return { t: 'sym', v: '\u2016' };
    if (name === 'begin') {
      var envName = this.rawGroup().trim();
      var rows = this.envBody();
      return { t: 'env', name: envName, rows: rows };
    }
    if (name === 'end') { this.rawGroup(); return { t: 'empty' }; }
    if (name === 'left' || name === 'right' || name === 'middle' || name === 'big' ||
        name === 'Big' || name === 'bigg' || name === 'Bigg') {
      var d = this.nextDelim();
      if (name === 'right' && d === '.') return { t: 'empty' };
      return { t: 'sym', v: d, cls: 'delim' };
    }
    if (name === 'frac' || name === 'dfrac' || name === 'tfrac' || name === 'cfrac') {
      return { t: 'frac', num: this.atom(), den: this.atom(), style: name };
    }
    if (name === 'sqrt') {
      var idx = this.optionalBracket();
      var body = this.atom();
      return { t: 'sqrt', index: idx, body: body };
    }
    if (name === 'text' || name === 'textrm' || name === 'mathrm' || name === 'mbox' ||
        name === 'operatorname' || name === 'mathbf' || name === 'mathit' || name === 'mathsf' ||
        name === 'mathtt' || name === 'textbf' || name === 'textit' || name === 'hbox') {
      var raw = this.rawGroup();
      return { t: 'text', v: raw, bold: name === 'mathbf' || name === 'textbf' };
    }
    if (name === 'vec' || name === 'overrightarrow' || name === 'boldsymbol') {
      return { t: 'accent', acc: 'vec', body: this.atom() };
    }
    if (name === 'overline' || name === 'bar' || name === 'widehat' || name === 'hat' ||
        name === 'underline' || name === 'widetilde' || name === 'tilde') {
      return { t: 'accent', acc: name, body: this.atom() };
    }
    if (name === 'binom' || name === 'dbinom' || name === 'tbinom') {
      return { t: 'binom', top: this.atom(), bot: this.atom() };
    }
    if (name === 'not') {
      var nx = this.atom();
      if (nx && nx.t === 'sym') return { t: 'sym', v: nx.v + '\u0338', cls: 'rel' };
      return { t: 'grp', body: [{ t: 'sym', v: '\u0338' }, nx] };
    }
    if (name === 'displaystyle' || name === 'textstyle' || name === 'scriptstyle' ||
        name === 'scriptscriptstyle' || name === 'limits' || name === 'nolimits' ||
        name === 'left.' || name === 'right.') {
      return { t: 'empty' };
    }
    if (name === 'quad') return { t: 'space', w: '2em' };
    if (name === 'qquad') return { t: 'space', w: '3.2em' };
    if (name === ',' || name === ':' || name === ';') return { t: 'space', w: '.22em' };
    if (name === ' ') return { t: 'space', w: '.28em' };
    if (name === '!') return { t: 'space', w: '-.18em' };
    if (name === 'pmod') return { t: 'grp', body: [{ t: 'space', w: '.3em' }, { t: 'text', v: '(mod ' },
      this.atom(), { t: 'text', v: ')' }] };
    if (name === 'bmod') return { t: 'text', v: 'mod' };
    if (MACRO[name]) return { t: 'grp', body: new Parser(tokenize(MACRO[name])).list() };
    if (GREEK[name]) return { t: 'sym', v: GREEK[name], cls: 'greek' };
    if (SYM[name] !== undefined) {
      var isLim = LIMITS.indexOf(SYM[name]) >= 0 || LIMFUN[name];
      var isFn = /^[a-z]{2,}$/.test(SYM[name]) && /^[a-z]+$/.test(name);
      return { t: 'sym', v: SYM[name], cls: isLim ? 'limop' : (isFn ? 'func' : 'rel') };
    }
    /* 未知命令：原样显示，便于发现书写错误 */
    return { t: 'unknown', v: name };
  };

  Parser.prototype.nextDelim = function () {
    var tk = this.next();
    if (!tk) return '';
    if (tk.k === 'cmd') {
      if (tk.v === '{') return '{';
      if (tk.v === '}') return '}';
      if (tk.v === '|') return '|';
      if (tk.v === '.') return '.';
      if (tk.v === 'lvert' || tk.v === 'rvert') return '|';
      if (tk.v === 'lVert' || tk.v === 'rVert') return '\u2016';
      if (tk.v === 'langle') return '\u27E8';
      if (tk.v === 'rangle') return '\u27E9';
      if (tk.v === 'lfloor') return '\u230A';
      if (tk.v === 'rfloor') return '\u230B';
      if (tk.v === 'lceil') return '\u2308';
      if (tk.v === 'rceil') return '\u2309';
      if (tk.v === 'backslash') return '\\';
      if (SYM[tk.v]) return SYM[tk.v];
      return tk.raw || '';
    }
    return tk.v || tk.raw || '';
  };

  /* 解析 \begin{env} ... \end{env} 的行/列结构 */
  Parser.prototype.envBody = function () {
    var rows = [[[]]], row = rows[0], cell = row[0];
    var self = this;
    function newRow() { row = [[]]; rows.push(row); cell = row[0]; }
    function newCell() { cell = []; row.push(cell); }
    while (this.i < this.t.length) {
      var tk = this.t[this.i];
      if (tk.k === 'cmd' && tk.v === 'end') { this.i++; this.rawGroup(); break; }
      if (tk.k === 'cmd' && tk.v === '\\') { this.i++; newRow(); continue; }
      if (tk.k === '&') { this.i++; newCell(); continue; }
      if (tk.k === 'cmd' && (tk.v === 'hline' || tk.v === 'toprule' || tk.v === 'midrule' ||
          tk.v === 'bottomrule' || tk.v === 'noalign')) { this.i++; continue; }
      var node = this.atom();
      if (!node) continue;
      if (node.t === 'rowbreak') { newRow(); continue; }
      node = self.scripts(node);
      cell.push(node);
    }
    rows = rows.filter(function (r) {
      return r.some(function (c) { return c.length > 0; });
    });
    return rows.length ? rows : [[]];
  };

  /* ---------------- 渲染 ---------------- */
  function sym(v) {
    if (v === '&') return '';
    if (v === '-' || v === '\u2212') return '<span class="op">\u2212</span>';
    if (v.length === 1 && BINOP.indexOf(v) >= 0) return '<span class="op">' + esc(v) + '</span>';
    if ('()[]|'.indexOf(v) >= 0) return '<span class="delim">' + esc(v) + '</span>';
    return esc(v);
  }

  function rn(node) { return node ? rnode(node) : ''; }

  function rlist(nodes) {
    var s = '';
    for (var i = 0; i < nodes.length; i++) s += rnode(nodes[i]);
    return s;
  }

  function rnode(n) {
    if (!n) return '';
    switch (n.t) {
      case 'sym': return n.cls === 'rel' || n.cls === 'delim' ? sym(n.v) : sym(n.v);
      case 'grp': return rlist(n.body);
      case 'space': return '<span style="display:inline-block;width:' + n.w + '"></span>';
      case 'empty': return '';
      case 'rowbreak': return '';
      case 'unknown': return '<span class="texerr" title="未知命令">\\' + esc(n.v) + '</span>';
      case 'text': return '<span class="txt">' + (n.bold ? '<b>' : '') + esc(n.v) + (n.bold ? '</b>' : '') + '</span>';
      case 'frac':
        return '<span class="frac"><span class="num">' + rn(n.num) + '</span>' +
               '<span class="den">' + rn(n.den) + '</span></span>';
      case 'binom':
        return '<span class="binom">(<span class="bcol"><span>' + rn(n.top) + '</span>' +
               '<span>' + rn(n.bot) + '</span></span>)</span>';
      case 'sqrt':
        return '<span class="sqrt">' + (n.index ? '<span class="radidx">' + rn(n.index) + '</span>' : '') +
               '<span class="radicand">' + rn(n.body) + '</span></span>';
      case 'accent':
        var inner = rn(n.body);
        if (n.acc === 'vec' || n.acc === 'overrightarrow') return '<span class="acc-vec">' + inner + '</span>';
        if (n.acc === 'overline' || n.acc === 'bar') return '<span class="acc-bar">' + inner + '</span>';
        if (n.acc === 'underline') return '<span class="acc-underline">' + inner + '</span>';
        if (n.acc === 'hat' || n.acc === 'widehat') return '<span class="acc-hat">' + inner + '</span>';
        if (n.acc === 'tilde' || n.acc === 'widetilde') return '<span class="acc-tilde">' + inner + '</span>';
        return inner;
      case 'script':
        var base = rnode(n.base);
        var isLim = n.base && n.base.t === 'sym' && n.base.cls === 'limop';
        if (isLim) {
          return '<span class="limop"><span class="lsup">' + rn(n.sup) + '</span>' +
                 '<span class="lbase">' + base + '</span>' +
                 '<span class="lsub">' + rn(n.sub) + '</span></span>';
        }
        var out = base;
        if (n.sub) out += '<span class="sub">' + rn(n.sub) + '</span>';
        if (n.sup) out += '<span class="sup">' + rn(n.sup) + '</span>';
        return out;
      case 'env': return renv(n.name, n.rows);
      default: return '';
    }
  }

  function renv(name, rows) {
    var i, j, cells, html;
    var isCases = /^cases|dcases$/.test(name);
    var isAligned = /^(aligned|align|align\*|split|gathered|gather|gather\*|equation|equation\*|multline|multline\*|flalign)$/.test(name);
    var isMatrix = /matrix$/.test(name) || name === 'array';
    if (isCases) {
      html = '<span class="cases"><span class="cases-brace">{</span><span class="cases-body">';
      for (i = 0; i < rows.length; i++) {
        cells = rows[i];
        html += '<span class="case-row">';
        for (j = 0; j < cells.length; j++) {
          html += '<span class="case-c' + (j === 0 ? '1' : '2') + '">' + rlist(cells[j]) + '</span>';
        }
        html += '</span>';
      }
      return html + '</span></span>';
    }
    if (isAligned) {
      var cols = 1;
      for (i = 0; i < rows.length; i++) cols = Math.max(cols, rows[i].length);
      html = '<span class="aligned" style="grid-template-columns:repeat(' + cols + ',auto)">';
      for (i = 0; i < rows.length; i++) {
        cells = rows[i];
        for (j = 0; j < cols; j++) {
          html += '<span class="ac' + (j % 2) + '">' + (cells[j] ? rlist(cells[j]) : '') + '</span>';
        }
      }
      return html + '</span>';
    }
    if (isMatrix) {
      var open = name.indexOf('p') === 0 ? '(' : (name.indexOf('b') === 0 ? '[' : (name.indexOf('v') === 0 ? '|' : ''));
      var close = name.indexOf('p') === 0 ? ')' : (name.indexOf('b') === 0 ? ']' : (name.indexOf('v') === 0 ? '|' : ''));
      html = '<span class="matrix">' + (open ? '<span class="mtx-d">' + open + '</span>' : '') +
             '<span class="mtx-body">';
      for (i = 0; i < rows.length; i++) {
        html += '<span class="mtx-row">';
        for (j = 0; j < rows[i].length; j++) html += '<span class="mtx-c">' + rlist(rows[i][j]) + '</span>';
        html += '</span>';
      }
      return html + '</span>' + (close ? '<span class="mtx-d">' + close + '</span>' : '') + '</span>';
    }
    /* 其它环境按行渲染 */
    html = '<span class="aligned" style="grid-template-columns:auto">';
    for (i = 0; i < rows.length; i++) html += '<span class="ac0">' + rlist(rows[i][0] || []) + '</span>';
    return html + '</span>';
  }

  function inline(src) {
    try {
      var p = new Parser(tokenize(src));
      return '<span class="m">' + rlist(p.list()) + '</span>';
    } catch (e) {
      return '<span class="texerr">' + esc(src) + '</span>';
    }
  }

  function display(src) {
    try {
      var p = new Parser(tokenize(src));
      return '<span class="m mwrap">' + rlist(p.list()) + '</span>';
    } catch (e) {
      return '<span class="texerr">' + esc(src) + '</span>';
    }
  }

  function mdLight(s) {
    return s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
            .replace(/\x60([^\x60]+)\x60/g, '<code>$1</code>');
  }

  /* 把含 $...$ 与 $$...$$ 的文本渲染为 HTML */
  function renderText(src) {
    if (src === null || src === undefined) return '';
    src = String(src);
    var out = '', i = 0;
    while (i < src.length) {
      var j = src.indexOf('$', i);
      if (j < 0) { out += mdLight(esc(src.slice(i))); break; }
      out += mdLight(esc(src.slice(i, j)));
      if (src.charAt(j + 1) === '$') {
        var k = src.indexOf('$$', j + 2);
        if (k < 0) { out += mdLight(esc(src.slice(j))); break; }
        out += '<span class="display">' + display(src.slice(j + 2, k)) + '</span>';
        i = k + 2;
      } else {
        var k2 = src.indexOf('$', j + 1);
        if (k2 < 0) { out += mdLight(esc(src.slice(j))); break; }
        out += inline(src.slice(j + 1, k2));
        i = k2 + 1;
      }
    }
    return out;
  }

  var TeX = { renderText: renderText, inline: inline, display: display, esc: esc, tokenize: tokenize, Parser: Parser };
  global.TeX = TeX;
  if (typeof module !== 'undefined' && module.exports) module.exports = TeX;
})(typeof window !== 'undefined' ? window : globalThis);
