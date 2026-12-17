/* tools/verify-dom.js —— 用无头 Edge 转储真实 DOM，检查运行时错误、公式渲染与画布像素 */
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'file:///' + ROOT.replace(/\\/g, '/') + '/index.html';

const win = { MATH_DATA_PARTS: [] };
fs.readdirSync(path.join(ROOT, 'content')).filter(f => /^data-.*\.js$/.test(f)).sort().forEach(f => {
  const ctx = { window: win, console }; ctx.globalThis = ctx; vm.createContext(ctx);
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'), ctx, { filename: f }); } catch (e) {}
});
const ids = [];
const animCount = {};
win.MATH_DATA_PARTS.forEach(p => p.books.forEach(b => b.chapters.forEach(c => (c.blocks || []).forEach(bl => {
  if (ids.indexOf(bl.id) < 0) ids.push(bl.id);
  var n = 0;
  (bl.sections || []).forEach(s => { if (s.anim) n++; });
  animCount[bl.id] = (animCount[bl.id] || 0) + n;
}))));

const args = process.argv.slice(2);
const pixel = args.indexOf('--pixel') >= 0;
const only = args.filter(a => !a.startsWith('--'));
const targets = only.length ? ids.filter(i => only.some(o => i.indexOf(o) >= 0)) : ids;

function dump(url) {
  return execFileSync(EDGE, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=5000',
    '--user-data-dir=' + path.join(process.env.TEMP || '.', 'edgedump'), '--dump-dom', url
  ], { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
}

let bad = 0;
const problems = [];
console.log('待验证页面数：' + targets.length + (pixel ? '（含画布像素检查）' : ''));
targets.forEach((id, n) => {
  const url = BASE + (pixel ? '?selftest=1&t0=0.9#/b/' : '?t0=0.9#/b/') + id;
  let dom = '';
  try { dom = dump(url); }
  catch (e) { problems.push(id + ' : 转储失败 ' + e.message); bad++; return; }
  const issues = [];
  const texerr = (dom.match(/class="texerr"/g) || []).length;
  if (texerr) issues.push('公式错误 ' + texerr + ' 处');
  const animErr = (dom.match(/动画出错/g) || []).length;
  if (animErr) issues.push('动画运行时异常 ' + animErr + ' 处');
  if (dom.indexOf('class="crumb"') < 0 && dom.indexOf('page-title') < 0) issues.push('页面未渲染');
  if (dom.indexOf('id="' + id + '"') < 0) issues.push('未找到该定理块');
  if (pixel) {
    const m = /SELFTEST canvases=(\d+) blank=(\d+) pct=\[([^\]]*)\]/.exec(dom);
    if (!m) issues.push('自检未执行');
    else {
      const cn = +m[1], blank = +m[2];
      const want = animCount[id] || 0;
      if (cn < want) issues.push('动画画布缺失 ' + cn + '/' + want);
      else if (blank > 0) issues.push('空白画布 ' + blank + '/' + cn + '  pct=[' + m[3] + ']');
    }
  }
  if (issues.length) { problems.push(id + ' : ' + issues.join(' / ')); bad++; }
  if ((n + 1) % 10 === 0) console.log('  已检查 ' + (n + 1) + '/' + targets.length);
});

console.log('\n=== 浏览器渲染验证' + (pixel ? '（含像素）' : '') + ' ===');
console.log('通过 ' + (targets.length - bad) + ' / ' + targets.length);
problems.slice(0, 40).forEach(p => console.log('  x ' + p));
process.exit(bad ? 1 : 0);
