/* tools/check.js —— 内容自检：公式渲染 + 动画表达式 + 参数引用 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const TeX = require(path.join(ROOT, 'assets', 'tex.js'));

/* ---------- 载入 anim.js（仅用其表达式引擎） ---------- */
const animSrc = fs.readFileSync(path.join(ROOT, 'assets', 'anim.js'), 'utf8');
const animSandbox = { console, Math, Object, String, Number, isFinite, parseFloat, parseInt };
animSandbox.globalThis = animSandbox;
vm.createContext(animSandbox);
vm.runInContext(animSrc, animSandbox, { filename: 'anim.js' });
const Anim = animSandbox.Anim;

/* ---------- 载入内容分块 ---------- */
const contentDir = path.join(ROOT, 'content');
const only = process.argv.slice(2).filter(a => !a.startsWith('-'));
const files = fs.readdirSync(contentDir).filter(f => /\.js$/.test(f))
  .filter(f => !only.length || only.some(o => f.indexOf(o) >= 0))
  .sort();
if (only.length) console.log('（仅检查：' + files.join(', ') + '）');
const loadErrors = [];
const win = { MATH_DATA_PARTS: [] };
files.forEach(f => {
  const src = fs.readFileSync(path.join(contentDir, f), 'utf8');
  const ctx = { window: win, console };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  try { vm.runInContext(src, ctx, { filename: f }); }
  catch (e) {
    var where = '';
    try {
      var lines = src.split('\n');
      var m = /<anonymous>:?(\d+)/.exec(e.stack || '');
      if (m) where = ' 第 ' + m[1] + ' 行: ' + (lines[parseInt(m[1], 10) - 1] || '').trim().slice(0, 120);
    } catch (e2) {}
    loadErrors.push('!! 载入失败 ' + f + ': ' + e.message + where);
  }
});
const parts = win.MATH_DATA_PARTS;
const data = { books: [] };
parts.forEach(p => (p.books || []).forEach(bk => {
  let f = data.books.find(x => x.id === bk.id);
  if (!f) { f = { id: bk.id, title: bk.title, chapters: [] }; data.books.push(f); }
  (bk.chapters || []).forEach(ch => {
    let fc = f.chapters.find(x => x.id === ch.id);
    if (!fc) { fc = { id: ch.id, title: ch.title, blocks: [] }; f.chapters.push(fc); }
    fc.blocks = fc.blocks.concat(ch.blocks || []);
  });
}));

/* ---------- 1. 公式检查 ---------- */
const errors = loadErrors, warns = [];
let formulaCount = 0, animCount = 0, blockCount = 0, stepCount = 0;
const ids = {};

function checkFormula(src, where) {
  formulaCount++;
  const html = TeX.renderText(src);
  if (/class="texerr"/.test(html)) {
    const bad = (html.match(/class="texerr"[^>]*>([^<]*)</g) || []).join(' , ');
    errors.push('[公式] ' + where + ' -> ' + bad + '  ::  ' + src.slice(0, 90));
  }
  if (/class="display"/.test(html) && src.indexOf('$$') < 0) { /* 正常 */ }
  if (/\$\$/.test(src)) warns.push('[公式] 建议 display 字段而非 $$ :: ' + where);
}

function walkStrings(node, cb, key) {
  if (typeof node === 'string') { cb(node, key); return; }
  if (Array.isArray(node)) { node.forEach(n => walkStrings(n, cb, key)); return; }
  if (node && typeof node === 'object') {
    Object.keys(node).forEach(k => walkStrings(node[k], cb, k));
  }
}

/* ---------- 2. 动画检查 ---------- */
const NUM_KEYS = ['from', 'to', 'fade', 'draw', 'width', 'alpha', 'r', 'rx', 'ry', 'a0', 'a1',
  'offset', 'size', 'depth', 'step', 'u0', 'u1', 'samples', 'pad', 'aspect', 'duration',
  'textOffset', 'fillAlpha', 'n', 'labelOffset', 'dx', 'dy', 'side', 'axisX', 'axisY'];

const SKIP_KEYS = {
  type: 1, text: 1, prefix: 1, suffix: 1, label: 1, labelDyn: 1, caption: 1, fn: 1,
  color: 1, fill: 1, fillColor: 1, labelColor: 1, dash: 1, align: 1, labelAlign: 1,
  baseline: 1, math: 1, bold: 1, ring: 1, stroke: 1, close: 1, ordered: 1, key: 1,
  xlabel: 1, ylab: 1, ylabel: 1, name: 1
};

function collectExprs(v, out, key) {
  if (typeof v === 'string') { out.push([key, v]); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => collectExprs(x, out, key)); return; }
  if (v && typeof v === 'object') Object.keys(v).forEach(k => collectExprs(v[k], out, k));
}

function checkAnim(a, where) {
  animCount++;
  if (!a.items || !a.items.length) errors.push('[动画] 没有 items :: ' + where);
  if (!a.bounds || a.bounds.length !== 4) errors.push('[动画] bounds 必须是 4 个数 :: ' + where);
  const keys = {};
  (a.params || []).forEach(p => {
    keys[p.key] = true;
    if (p.value === undefined) errors.push('[动画] 参数 ' + p.key + ' 缺少 value :: ' + where);
    if (p.value < p.min || p.value > p.max) errors.push('[动画] 参数 ' + p.key + ' 初值越界 :: ' + where);
  });
  if (a.steps) {
    a.steps.forEach((s, i) => {
      stepCount++;
      if (typeof s.at !== 'number' || s.at < 0 || s.at > 1) errors.push('[动画] 步骤 ' + i + ' at 越界 :: ' + where);
      if (!s.text) errors.push('[动画] 步骤 ' + i + ' 缺少文字 :: ' + where);
      if (i && a.steps[i - 1].at >= s.at) errors.push('[动画] 步骤 at 必须递增 :: ' + where + ' #' + i);
    });
  }
  const S = Anim.scopeOf(a, 0.5, {});
  (a.items || []).forEach((it, i) => {
    if (!Anim.items[it.type]) { errors.push('[动画] 未知图元 "' + it.type + '" :: ' + where); return; }
    const exprs = [];
    collectExprs(it, exprs, null);
    exprs.forEach(([k, v]) => {
      if (!v || typeof v !== 'string') return;
      if (k === 'x' || k === 'y') {
        /* 参数曲线：用 u 变量试算 */
        try {
          const f = Anim.compile(v);
          const r0 = f(Object.assign({}, S, { u: 0.5 }));
          if (typeof r0 !== 'number' || isNaN(r0)) warns.push('[动画] curve ' + k + ' 求值失败: ' + v + ' :: ' + where + ' item#' + i);
        } catch (e) { errors.push('[动画] curve ' + k + ' 表达式错误: ' + e.message + ' :: ' + where); }
        return;
      }
      if (SKIP_KEYS[k]) return;
      /* 表达式求值 */
      try {
        const val = Anim.ev(v, S);
        if (typeof val === 'number' && isNaN(val)) {
          warns.push('[动画] 表达式求值 NaN: ' + v + ' :: ' + where + ' item#' + i);
        }
      } catch (e) {
        errors.push('[动画] 表达式错误 "' + v + '": ' + e.message + ' :: ' + where + ' item#' + i);
      }
    });
    /* 点坐标必须两个分量 */
    ['p', 'at', 'c', 'center', 'p1', 'p2', 'from', 'to', 'v', 'vertex', 'a', 'b', 'c1', 'c2'].forEach(pk => {
      const val = it[pk];
      if (val === undefined) return;
      if (typeof val === 'string') {
        if (val.split(/[,;]/).length !== 2 && pk !== 'from' && pk !== 'to')
          errors.push('[动画] ' + pk + ' 需要两个分量: ' + val + ' :: ' + where + ' item#' + i);
        return;
      }
      if (Array.isArray(val) && val.length !== 2 && !(pk === 'draw' || pk === 'labelOffset'))
        errors.push('[动画] ' + pk + ' 需要两个分量 :: ' + where + ' item#' + i);
    });
    if (it.type === 'polygon' || it.type === 'polyline') {
      if (!Array.isArray(it.pts) || it.pts.length < 2) errors.push('[动画] polygon 缺少 pts :: ' + where + ' item#' + i);
    }
    if (it.type === 'plot' || it.type === 'area') {
      if (!it.fn) errors.push('[动画] ' + it.type + ' 缺少 fn :: ' + where + ' item#' + i);
      else {
        try {
          const f = Anim.compile(String(it.fn));
          const y = f(Object.assign({}, S, { x: 0.5 }));
          if (typeof y !== 'number') errors.push('[动画] fn 返回非数值 :: ' + where + ' item#' + i);
        } catch (e) { errors.push('[动画] fn 编译失败: ' + e.message + ' :: ' + where + ' item#' + i); }
      }
    }
    if (it.type === 'curve' && (!it.x || !it.y)) errors.push('[动画] curve 缺少 x/y :: ' + where + ' item#' + i);
    if (it.type === 'text' && it.text === undefined && it.dyn === undefined)
      errors.push('[动画] text 缺少 text/dyn :: ' + where + ' item#' + i);
    /* from/to 区间 */
    if (it.from !== undefined && it.to !== undefined) {
      const f0 = Anim.ev(it.from, S), t0 = Anim.ev(it.to, S);
      if (f0 >= t0) errors.push('[动画] from >= to :: ' + where + ' item#' + i);
      if (t0 > 1.0001 || f0 < -0.0001) errors.push('[动画] 区间超出 [0,1] :: ' + where + ' item#' + i);
    }
    if (it.draw) {
      const d0 = Anim.ev(it.draw[0], S), d1 = Anim.ev(it.draw[1], S);
      if (d0 >= d1) errors.push('[动画] draw 区间非法 :: ' + where + ' item#' + i);
      if (d1 > 1.0001) errors.push('[动画] draw 超出 [0,1] :: ' + where + ' item#' + i);
    }
  });

  /* ---- 可见性审计：整段动画里每个图元至少出现一次；每个关键步骤前后画面要有变化 ---- */
  const visibleAt = t => {
    const SS = Anim.scopeOf(a, t, {});
    const seen = [];
    (a.items || []).forEach((it, i) => {
      const f0 = it.from === undefined ? 0 : Anim.ev(it.from, SS);
      const t0 = it.to === undefined ? 1 : Anim.ev(it.to, SS);
      if (isNaN(f0) || isNaN(t0)) { seen.push(i); return; }
      if (t >= f0 - 1e-9 && t <= t0 + 1e-9) seen.push(i);
    });
    return seen;
  };
  const everSeen = {};
  for (let t = 0; t <= 1.0001; t += 0.02) visibleAt(Math.min(t, 1)).forEach(i => { everSeen[i] = 1; });
  (a.items || []).forEach((it, i) => {
    if (!everSeen[i]) warns.push('[动画] 图元始终不可见（from/to 有问题）item#' + i + ' ' + it.type + ' :: ' + where);
  });
  /* 画面签名：包含「哪些图元可见」以及「逐步画出的进度」 */
  const sigAt = t => {
    const SS = Anim.scopeOf(a, t, {});
    const parts = [];
    (a.items || []).forEach((it, i) => {
      const f0 = it.from === undefined ? 0 : Anim.ev(it.from, SS);
      const t0 = it.to === undefined ? 1 : Anim.ev(it.to, SS);
      if (isNaN(f0) || isNaN(t0) || t < f0 - 1e-9 || t > t0 + 1e-9) return;
      let d = '';
      if (it.draw) {
        const d0 = Anim.ev(it.draw[0], SS), d1 = Anim.ev(it.draw[1], SS);
        d = ':' + (Math.round(((t - d0) / Math.max(d1 - d0, 1e-6)) * 8) / 8);
      }
      parts.push(i + d);
    });
    return parts.join(',');
  };
  if (a.steps && a.steps.length > 1) {
    for (let s = 1; s < a.steps.length; s++) {
      const at = a.steps[s].at;
      if (at >= 0.999) continue;
      const before = sigAt(Math.max(0, at - 0.015));
      const after = sigAt(Math.min(1, at + 0.015));
      if (before === after) {
        warns.push('[动画] 步骤 ' + (s + 1) + '（at=' + at + '）画面没有变化 :: ' + where);
      }
    }
  }
}

/* ---------- 遍历全部内容 ---------- */
data.books.forEach(bk => bk.chapters.forEach(ch => ch.blocks.forEach(b => {
  blockCount++;
  const where = bk.title + '/' + ch.title + '/' + b.id;
  if (!b.id) errors.push('[结构] 缺少 id :: ' + where);
  if (ids[b.id]) errors.push('[结构] id 重复: ' + b.id);
  ids[b.id] = 1;
  if (!b.kind) errors.push('[结构] 缺少 kind :: ' + where);
  if (!b.title) errors.push('[结构] 缺少 title :: ' + where);
  if (!b.sections || !b.sections.length) errors.push('[结构] 缺少 sections :: ' + where);
  walkStrings({ t: b.title, s: b.sections }, (s, k) => {
    if (typeof s !== 'string') return;
    if (s.indexOf('$') >= 0) checkFormula(s, where + ' [' + (k || 'text') + ']');
  });
  (b.sections || []).forEach((sec, si) => {
    if (!sec.label) errors.push('[结构] 第 ' + (si + 1) + ' 段缺少 label :: ' + where);
    if (sec.display) checkFormula(sec.display, where + ' display');
    if (sec.anim) {
      checkAnim(sec.anim, where);
      const cap = sec.anim.caption, steps = sec.anim.steps || [];
      walkStrings({ c: cap, st: steps }, (s, k) => { if (s && s.indexOf('$') >= 0) checkFormula(s, where + ' anim-text'); });
    }
  });
})));

/* ---------- 输出 ---------- */
console.log('=== 内容统计 ===');
console.log('册数 ' + data.books.length + ' | 章 ' + data.books.reduce((a, b) => a + b.chapters.length, 0) +
  ' | 定理块 ' + blockCount + ' | 公式 ' + formulaCount + ' | 动画 ' + animCount + ' | 动画步骤 ' + stepCount);
console.log('\n=== 错误 ' + errors.length + ' 条 ===');
errors.slice(0, 60).forEach(e => console.log('  x ' + e));
console.log('\n=== 警告 ' + warns.length + ' 条 ===');
warns.slice(0, 30).forEach(e => console.log('  ! ' + e));
process.exit(errors.length ? 1 : 0);
