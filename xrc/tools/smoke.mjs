// Headless Edge CDP smoke test for xrc.
// Usage: node tools/smoke.mjs
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9333;
const PROFILE = path.join(ROOT, 'tools', '.smoke-profile');
const SHOTS = path.join(ROOT, 'tools', '.shots');
const PAGE_URL = pathToFileURL(path.join(ROOT, 'xrc.html')).href;

fs.rmSync(PROFILE, { recursive: true, force: true });
fs.rmSync(SHOTS, { recursive: true, force: true });
fs.mkdirSync(SHOTS, { recursive: true });

const PROBE_GOOD = path.join(ROOT, 'tools', 'smoke-probe-good.js');
const PROBE_BAD = path.join(ROOT, 'tools', 'smoke-probe-bad.js');
const PROBE_SRC = `(function () {
  'use strict';
  var XRC = window.XRC;
  XRC.DLC.register({
    id: 'probe', name: '探针小窖', author: 'smoke', version: '0.9', game: 'xrc >= 1.1', color: '#7ee08c',
    description: '自动化冒烟测试临时导入的探针扩展。',
    tablets: { p_t1: { name: '探针刻石', color: '#7ee08c', lines: ['探针小窖的刻石，仅用于冒烟测试。'] } },
    rooms: {
      probe_room: {
        name: '探针小窖', short: '小窖', sub: '临时导入的探测房间', region: 'hub', music: 'hub', map: [9, 0],
        w: 32, h: 16, spawn: { x: 4, y: 13 },
        paint: [['#', 1, 13, 30, 2]],
        portals: [{ id: 'w', x: 2, y: 11, w: 2, h: 2, to: 'hub', t: 'probegate', label: '余烬站' }],
        spawns: [{ t: 'tablet', id: 'p_t1', x: 10, y: 13 }],
        items: [{ t: 'note', id: 'p_n1', x: 20, y: 11.6 }]
      }
    },
    roomOrder: ['probe_room'],
    injectPortals: { hub: [{ id: 'probegate', x: 29, y: 18, w: 2, h: 2, to: 'probe_room', t: 'w', label: '探针小窖' }] }
  });
})();
`;
const PROBE_BAD_SRC = "(function () { 'use strict'; var notADlc = 1 + 1; })();\n";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const errors = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail === undefined ? '' : String(detail) });
  console.log((ok ? '[PASS] ' : '[FAIL] ') + name + (detail !== undefined ? '  -- ' + detail : ''));
}

let proc = null;
let ws = null;
let msgId = 0;
const pending = new Map();

function send(method, params = {}) {
  return new Promise((res, rej) => {
    const id = ++msgId;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function ev(expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
  if (r.exceptionDetails) {
    const d = r.exceptionDetails.exception && r.exceptionDetails.exception.description
      ? r.exceptionDetails.exception.description : r.exceptionDetails.text;
    errors.push('EVAL ' + String(d).split('\n')[0] + ' :: ' + expression.slice(0, 90).replace(/\s+/g, ' '));
    return undefined;
  }
  return r.result ? r.result.value : undefined;
}

const VK = {
  KeyA: 65, KeyD: 68, KeyW: 87, KeyS: 83, KeyJ: 74, KeyE: 69, KeyF: 70, KeyK: 75, KeyM: 77, KeyP: 80, KeyZ: 90, KeyL: 76, KeyH: 72,
  Space: 32, Tab: 9, Escape: 27, Enter: 13, ShiftLeft: 16
};
const KEYNAME = { Space: ' ', Tab: 'Tab', Escape: 'Escape', Enter: 'Enter', ShiftLeft: 'Shift' };
async function keyDown(code) {
  await send('Input.dispatchKeyEvent', {
    type: 'rawKeyDown', code, key: KEYNAME[code] || code.replace('Key', '').toLowerCase(),
    windowsVirtualKeyCode: VK[code], nativeVirtualKeyCode: VK[code]
  });
}
async function keyUp(code) {
  await send('Input.dispatchKeyEvent', {
    type: 'keyUp', code, key: KEYNAME[code] || code.replace('Key', '').toLowerCase(),
    windowsVirtualKeyCode: VK[code], nativeVirtualKeyCode: VK[code]
  });
}
async function press(code, hold = 60, after = 90) {
  await keyDown(code);
  await sleep(hold);
  await keyUp(code);
  await sleep(after);
}

async function shot(name) {
  try {
    const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
  } catch (e) {
    errors.push('SCREENSHOT ' + name + ' :: ' + e.message);
  }
}

async function waitFor(expr, timeout = 6000, step = 80) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const v = await ev(expr);
    if (v) return v;
    await sleep(step);
  }
  return null;
}

// Quiet evaluate for page-reload transitions: no EVAL error logging, swallows rejected sends.
async function evQuiet(expression) {
  try {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (r.exceptionDetails) return undefined;
    return r.result ? r.result.value : undefined;
  } catch (e) { return undefined; }
}

async function waitReload(timeout = 12000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const v = await evQuiet('(window.__preReloadMark === undefined && !!(window.XRC && XRC.game && XRC.game.renderer && XRC.game.mode === "title" && document.getElementById("xrc-sprite"))) ? 1 : 0');
    if (v) { await sleep(550); return true; }
    await sleep(140);
  }
  return false;
}

async function setFileInput(selector, absPaths) {
  await send('DOM.enable');
  const doc = await send('DOM.getDocument', { depth: -1 });
  const q = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector });
  if (!q || !q.nodeId) throw new Error('file input not found: ' + selector);
  await send('DOM.setFileInputFiles', { nodeId: q.nodeId, files: absPaths });
}

// Upload through the hidden #dlc-file input (CDP file list first, in-page DataTransfer as fallback).
async function uploadFiles(selector, files) {
  let ok = false;
  try {
    await setFileInput(selector, files.map((f) => f.path));
    ok = await waitFor('(() => { const t = document.getElementById("dlc-import-msg").textContent; return (t && t !== "正在读取…") ? 1 : 0; })()', 2500, 100);
  } catch (e) { ok = false; }
  if (ok) return 'cdp';
  await ev(`(() => {
    const dt = new DataTransfer();
    const list = ${JSON.stringify(files.map((f) => ({ name: f.name, src: f.src })))};
    for (const f of list) dt.items.add(new File([f.src], f.name, { type: 'text/javascript' }));
    const inp = document.querySelector(${JSON.stringify(selector)});
    inp.files = dt.files;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    return 1;
  })()`);
  return 'dt';
}

const rowCaps = (label) => `(() => { const rows = Array.from(document.querySelectorAll('#keybind-list .kb-row')); const r = rows.find(x => x.querySelector('.kb-name').textContent === ${JSON.stringify(label)}); return r ? Array.from(r.querySelectorAll('.kb-keys .keycap')).map(k => k.textContent) : null; })()`;

async function main() {
  proc = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--hide-scrollbars', '--mute-audio',
    '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files',
    '--window-size=1280,720', '--remote-debugging-port=' + PORT,
    '--user-data-dir=' + PROFILE, 'about:blank'
  ], { stdio: 'ignore' });

  let target = null;
  for (let i = 0; i < 80 && !target; i++) {
    await sleep(200);
    try {
      const list = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      target = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
    } catch (e) { /* not ready */ }
  }
  if (!target) throw new Error('CDP target not found');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = (e) => rej(new Error('ws error')); });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      if (m.error) p.rej(new Error(m.error.message || JSON.stringify(m.error))); else p.res(m.result);
      return;
    }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      const txt = d.exception && d.exception.description ? d.exception.description : d.text;
      errors.push('EXCEPTION: ' + String(txt).split('\n').slice(0, 3).join(' | '));
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push('CONSOLE.ERROR: ' + m.params.args.map((a) => a.value !== undefined ? a.value : (a.description || '')).join(' '));
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      errors.push('LOG.ERROR: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: PAGE_URL });

  const booted = await waitFor('!!(window.XRC && XRC.game && XRC.game.renderer && document.getElementById("xrc-sprite"))', 8000);
  check('boot: game instance + svg sprite', !!booted);
  if (!booted) throw new Error('game did not boot');
  await sleep(700);

  /* ---------- 1. static checks ---------- */
  const stat = await ev(`(() => {
    const g = XRC.game;
    return {
      ver: XRC.VERSION, mode: g.mode, symbols: document.querySelectorAll('#xrc-sprite symbol').length,
      unfilled: document.querySelectorAll('[data-icon]').length - document.querySelectorAll('[data-icon] svg').length,
      cw: g.canvas.width, ch: g.canvas.height, titleMode: g.mode,
      contDisabled: document.getElementById('btn-continue').disabled,
      stageVisible: !document.getElementById('screen-title').classList.contains('hidden'),
      hudHidden: document.getElementById('hud').classList.contains('hidden'),
      dlcCount: document.getElementById('dlc-count').textContent,
      titleFoot: document.getElementById('title-foot').textContent,
      activeIds: XRC.DLC.activeIds.slice(), dlcErrors: XRC.DLC.errors.slice(), loadedFiles: XRC.DLC.loadedFiles.slice(),
      emojiFree: (() => { const re = /[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]/u; return !re.test(document.body.innerText); })()
    };
  })()`);
  let s;
  check('version 1.1.0', stat.ver === '1.1.0', stat.ver);
  check('svg sprite symbols present', stat.symbols >= 30, stat.symbols + ' symbols; unfilled slots=' + stat.unfilled);
  check('all data-icon slots hydrated', stat.unfilled === 0, 'unfilled=' + stat.unfilled);
  check('title screen initial state', stat.mode === 'title' && stat.stageVisible && stat.hudHidden && stat.contDisabled,
    JSON.stringify({ mode: stat.mode, title: stat.stageVisible, hudHidden: stat.hudHidden, contDisabled: stat.contDisabled }));
  check('folder DLC loaded from dlc/index.js', stat.activeIds.join(',') === 'tidefall' && stat.dlcErrors.length === 0 && stat.loadedFiles.length === 3,
    JSON.stringify({ activeIds: stat.activeIds, errors: stat.dlcErrors, files: stat.loadedFiles }));
  check('title shows 1 extension + footer tag', stat.dlcCount === '已启用 1 / 1 个扩展' && /v1\.1\.0/.test(stat.titleFoot) && stat.titleFoot.indexOf('扩展 ×1') >= 0,
    JSON.stringify({ count: stat.dlcCount, foot: stat.titleFoot }));
  await shot('01-title');

  /* ---------- 1b. title: key rebinding panel ---------- */
  await ev('document.getElementById("btn-title-controls").click(); 1');
  await sleep(220);
  s = await ev(`({ open: XRC.UI.controlsOpen, vis: !document.getElementById('screen-controls').classList.contains('hidden'),
    rows: document.querySelectorAll('#keybind-list .kb-row').length })`);
  check('controls panel opens from title with 11 key rows', s.open && s.vis && s.rows === 11, JSON.stringify(s));
  await ev('document.querySelector("#keybind-list button.kb-edit[data-action=jump]").click(); 1');
  await sleep(120);
  s = await ev(`({ capture: XRC.UI.capture, btn: document.querySelector('#keybind-list button.kb-edit[data-action=jump]').textContent,
    capturing: !!document.querySelector('#keybind-list .kb-row.capturing') })`);
  check('clicking rebind enters key capture', s.capture === 'jump' && s.btn.indexOf('请按键') >= 0 && s.capturing, JSON.stringify(s));
  await press('KeyL', 50, 130);
  s = await ev(`(() => { const I = XRC.Input; let set = {}; try { set = JSON.parse(localStorage.getItem('xrc_settings_v1') || '{}'); } catch (e) {}
    return { capture: XRC.UI.capture, jump: I.actionKeys('jump'), spaceAct: I.actionFor('Space'), keyLAct: I.actionFor('KeyL'), dash0: I.actionFor('ShiftLeft'),
      lsJump: set.keys && set.keys.jump, caps: ${rowCaps('跳跃（长按更高）')},
      toast: Array.from(document.querySelectorAll('#toasts .toast')).map(t => t.textContent).join(' | ') }; })()`);
  check('rebind jump -> L captures key + persists + label', s.capture === null && s.jump.join(',') === 'KeyL' && s.spaceAct === null && s.keyLAct === 'jump' &&
    s.lsJump && s.lsJump[0] === 'KeyL' && s.caps && s.caps.join(',') === 'L' && s.toast.indexOf('已绑定「跳跃（长按更高）」→ L') >= 0, JSON.stringify(s));
  // rebind dash onto the same key: jump must inherit dash's old primary key
  await ev('document.querySelector("#keybind-list button.kb-edit[data-action=dash]").click(); 1');
  await sleep(120);
  await press('KeyL', 50, 130);
  s = await ev(`(() => { const I = XRC.Input; return { capture: XRC.UI.capture, jump: I.actionKeys('jump'), dash: I.actionKeys('dash'),
    shiftAct: I.actionFor('ShiftLeft'), keyLAct: I.actionFor('KeyL'), keyKAct: I.actionFor('KeyK'),
    jumpCaps: ${rowCaps('跳跃（长按更高）')}, dashCaps: ${rowCaps('回风冲刺（获得后可用）')} }; })()`);
  check('rebind dash -> L swaps: jump falls back to ShiftLeft', s.capture === null && s.jump.join(',') === 'ShiftLeft' && s.dash.join(',') === 'KeyL' &&
    s.shiftAct === 'jump' && s.keyLAct === 'dash' && s.jumpCaps.join(',') === '左Shift' && s.dashCaps.join(',') === 'L', JSON.stringify(s));
  // Esc cancels capture without changing anything
  await ev('document.querySelector("#keybind-list button.kb-edit[data-action=attack]").click(); 1');
  await sleep(120);
  const capOn = await ev('XRC.UI.capture');
  await press('Escape', 50, 130);
  s = await ev('({ capture: XRC.UI.capture, attack: XRC.Input.actionKeys("attack"), open: XRC.UI.controlsOpen, vis: !document.getElementById("screen-controls").classList.contains("hidden") })');
  check('Esc cancels capture (attack unchanged, panel stays open)', capOn === 'attack' && s.capture === null && s.attack.join(',') === 'KeyJ,KeyZ' && s.open && s.vis, JSON.stringify(s));
  // rebind interact -> H updates title / prompt labels
  await ev('document.querySelector("#keybind-list button.kb-edit[data-action=interact]").click(); 1');
  await sleep(120);
  await press('KeyH', 50, 130);
  s = await ev(`(() => { const I = XRC.Input; return { capture: XRC.UI.capture, interact: I.actionKeys('interact'), fAct: I.actionFor('KeyF'),
    titleInteract: document.getElementById('title-key-interact').textContent, promptKey: document.getElementById('prompt-key').textContent,
    dialogHint: XRC.UI.dialogHintText(), caps: ${rowCaps('交谈 · 休整 · 阅读')} }; })()`);
  check('rebind interact -> H updates labels', s.capture === null && s.interact.join(',') === 'KeyH' && s.fAct === null && s.titleInteract === 'H' &&
    s.promptKey === 'H' && s.dialogHint === 'H / 左Shift 继续 · Esc 跳过' && s.caps.join(',') === 'H', JSON.stringify(s));
  await shot('01b-controls');
  await ev('document.getElementById("btn-controls-close").click(); 1');
  await sleep(180);
  s = await ev('({ open: XRC.UI.controlsOpen, hidden: document.getElementById("screen-controls").classList.contains("hidden") })');
  check('controls panel closes', !s.open && s.hidden, JSON.stringify(s));

  /* ---------- 1c. title: DLC manager (folder pack display + toggle) ---------- */
  await ev('document.getElementById("btn-title-dlc").click(); 1');
  await sleep(250);
  s = await ev(`(() => { const cards = document.querySelectorAll('#dlc-list .dlc-card'); const c = cards[0];
    const q = (n) => c ? c.querySelector(n) : null;
    return { open: XRC.UI.dlcOpen, vis: !document.getElementById('screen-dlc').classList.contains('hidden'), cards: cards.length,
      name: q('.dlc-name b') && q('.dlc-name b').textContent, ver: q('.dlc-ver') && q('.dlc-ver').textContent,
      badges: q('.dlc-name') ? Array.from(q('.dlc-name').querySelectorAll('.dlc-badge')).map(x => x.textContent) : [],
      by: q('.dlc-by') && q('.dlc-by').textContent, meta: q('.dlc-meta') && q('.dlc-meta').textContent,
      acts: c ? Array.from(c.querySelectorAll('button[data-act]')).map(x => x.textContent) : [],
      removes: document.querySelectorAll('#dlc-list button[data-act=remove]').length,
      errsHidden: document.getElementById('dlc-errors').classList.contains('hidden'),
      errsLen: XRC.DLC.errors.length, count: document.getElementById('dlc-count').textContent,
      dirty: document.getElementById('btn-dlc-reload').classList.contains('highlight'),
      reloadText: document.getElementById('btn-dlc-reload').textContent }; })()`);
  check('DLC manager lists folder pack with stats', s.open && s.vis && s.cards === 1 && s.name === '沉潮遗响' && s.ver === 'v1.0.0' &&
    s.badges.join('|') === '已启用|dlc 文件夹' && s.by === '盐灯 · id: tidefall' &&
    s.meta === '房间 7 · 区域 2 · 首领 2 · 残页 5 · 心核 1 · 石碑 4 · 人物 2 · 新敌人 2 · 乐曲 2' &&
    s.acts.join(',') === '停用' && s.removes === 0 && s.errsHidden && s.errsLen === 0 && s.count === '已启用 1 / 1 个扩展' &&
    !s.dirty && s.reloadText.indexOf('有改动') === -1, JSON.stringify(s));
  await shot('01c-dlc');
  await ev('document.querySelector("#dlc-list button[data-act=toggle][data-id=tidefall]").click(); 1');
  await sleep(220);
  s = await ev(`(() => { const c = document.querySelector('#dlc-list .dlc-card'); return { enabled: XRC.DLC.isEnabled('tidefall'),
    state: localStorage.getItem('xrc_dlc_state_v1'), off: c.classList.contains('off'), badge: c.querySelector('.dlc-badge').textContent,
    btn: c.querySelector('button[data-act=toggle]').textContent, count: document.getElementById('dlc-count').textContent,
    dirty: document.getElementById('btn-dlc-reload').classList.contains('highlight'), reloadText: document.getElementById('btn-dlc-reload').textContent,
    toast: Array.from(document.querySelectorAll('#toasts .toast')).map(t => t.textContent).join(' | ') }; })()`);
  check('toggle folder DLC off persists + marks reload', s.enabled === false && s.state === '{"disabled":{"tidefall":true}}' && s.off &&
    s.badge === '已停用' && s.btn === '启用' && s.count === '已启用 0 / 1 个扩展' && s.dirty && s.reloadText.indexOf('有改动') >= 0 &&
    s.toast.indexOf('《沉潮遗响》已停用 · 重载页面后生效') >= 0, JSON.stringify(s));
  await ev('document.querySelector("#dlc-list button[data-act=toggle][data-id=tidefall]").click(); 1');
  await sleep(220);
  s = await ev(`(() => { const c = document.querySelector('#dlc-list .dlc-card'); return { enabled: XRC.DLC.isEnabled('tidefall'),
    state: localStorage.getItem('xrc_dlc_state_v1'), off: c.classList.contains('off'), badge: c.querySelector('.dlc-badge').textContent,
    btn: c.querySelector('button[data-act=toggle]').textContent, count: document.getElementById('dlc-count').textContent,
    dirty: document.getElementById('btn-dlc-reload').classList.contains('highlight') }; })()`);
  check('toggle folder DLC back on clears dirty', s.enabled === true && s.state === '{"disabled":{}}' && !s.off && s.badge === '已启用' &&
    s.btn === '停用' && s.count === '已启用 1 / 1 个扩展' && !s.dirty, JSON.stringify(s));
  await press('Escape', 50, 200);
  s = await ev('({ open: XRC.UI.dlcOpen, hidden: document.getElementById("screen-dlc").classList.contains("hidden") })');
  check('Esc closes DLC manager', !s.open && s.hidden, JSON.stringify(s));

  /* ---------- 2. new game / hub ---------- */
  await ev('XRC.game.initAudio(); document.getElementById("btn-new").click(); 1');
  await sleep(500);
  s = await ev(`(() => { const g = XRC.game; return { mode: g.mode, room: g.room && g.room.id, hp: g.player.hp, maxHp: g.player.maxHp,
    audio: XRC.Audio.isReady(), titleHidden: document.getElementById('screen-title').classList.contains('hidden'),
    hudShown: !document.getElementById('hud').classList.contains('hidden'), px: g.player.x, py: g.player.y, onGround: g.player.onGround }; })()`);
  check('new game enters hub', s.mode === 'play' && s.room === 'hub' && s.hudShown && s.titleHidden, JSON.stringify(s));
  check('audio engine initialized', s.audio === true, s.audio);
  await sleep(500);
  s = await ev('(() => { const p = XRC.game.player; return { onGround: p.onGround, y: p.y, py: XRC.game.player.y }; })()');
  check('player grounded at hub spawn', s.onGround === true, JSON.stringify(s));
  await shot('02-hub');

  /* ---------- 2b. in-game: rebound keys drive play, reset restores defaults ---------- */
  const yb0 = await ev('XRC.game.player.y');
  await press('Space', 140, 130);
  s = await ev('(() => { const p = XRC.game.player; return { y: p.y, onGround: p.onGround }; })()');
  check('rebound: Space no longer jumps', s.y >= yb0 - 2 && s.onGround === true, 'y0=' + yb0.toFixed(1) + ' y=' + s.y.toFixed(1));
  await keyDown('ShiftLeft'); await sleep(150);
  s = await ev('(() => { const p = XRC.game.player; return { y: p.y, vy: p.vy, onGround: p.onGround }; })()');
  await keyUp('ShiftLeft'); await sleep(520);
  check('rebound: ShiftLeft (now jump) jumps', s.y < yb0 - 6, 'dy=' + (s.y - yb0).toFixed(1) + ' vy=' + (s.vy || 0).toFixed(0));
  await ev('XRC.game.player.place(7.5*32, 20*32); 1');
  await sleep(240);
  s = await ev('({ kind: XRC.game.interact && XRC.game.interact.kind, key: document.getElementById("prompt-key").textContent })');
  check('rebound: bench prompt uses H', s.kind === 'bench' && s.key === 'H', JSON.stringify(s));
  await ev('XRC.game.player.place(9.5*32, 20*32); 1');
  await sleep(150);
  await press('Escape', 50, 240);
  s = await ev('({ mode: XRC.game.mode, pauseVis: !document.getElementById("screen-pause").classList.contains("hidden") })');
  check('pause opens before key reset', s.mode === 'pause' && s.pauseVis, JSON.stringify(s));
  await ev('document.getElementById("btn-pause-controls").click(); 1');
  await sleep(200);
  s = await ev('({ open: XRC.UI.controlsOpen, vis: !document.getElementById("screen-controls").classList.contains("hidden") })');
  check('controls panel opens from pause', s.open && s.vis, JSON.stringify(s));
  await ev('document.getElementById("btn-keys-reset").click(); 1');
  await sleep(200);
  s = await ev(`(() => { const I = XRC.Input; let set = {}; try { set = JSON.parse(localStorage.getItem('xrc_settings_v1') || '{}'); } catch (e) {}
    return { jump: I.actionKeys('jump'), attack: I.actionKeys('attack'), interact: I.actionKeys('interact'), dash: I.actionKeys('dash'),
      spaceAct: I.actionFor('Space'), fAct: I.actionFor('KeyF'), keyLAct: I.actionFor('KeyL'),
      lsJump: set.keys && set.keys.jump, lsInteract: set.keys && set.keys.interact, promptKey: document.getElementById('prompt-key').textContent,
      toast: Array.from(document.querySelectorAll('#toasts .toast')).map(t => t.textContent).join(' | ') }; })()`);
  check('reset keys restores defaults + persists', s.jump.join(',') === 'Space' && s.attack.join(',') === 'KeyJ,KeyZ' && s.interact.join(',') === 'KeyF' &&
    s.dash.join(',') === 'ShiftLeft,ShiftRight,KeyK' && s.spaceAct === 'jump' && s.fAct === 'interact' && s.keyLAct === null &&
    s.lsJump && s.lsJump[0] === 'Space' && s.lsInteract && s.lsInteract[0] === 'KeyF' && s.promptKey === 'F' && s.toast.indexOf('已恢复默认键位') >= 0, JSON.stringify(s));
  await ev('document.getElementById("btn-controls-close").click(); 1');
  await sleep(180);
  await ev('document.getElementById("btn-resume").click(); 1');
  await sleep(240);
  s = await ev('({ mode: XRC.game.mode, kind: XRC.game.interact && XRC.game.interact.kind, key: document.getElementById("prompt-key").textContent, hidden: document.getElementById("screen-pause").classList.contains("hidden") })');
  check('resume after reset: prompt back to F on bench', s.mode === 'play' && s.hidden && s.kind === 'bench' && s.key === 'F', JSON.stringify(s));
  await ev('XRC.game.player.place(9.5*32, 20*32); 1');
  await sleep(150);

  /* ---------- 3. movement / jump / attack via real key events ---------- */
  const x0 = await ev('XRC.game.player.x');
  await keyDown('KeyD'); await sleep(450); await keyUp('KeyD'); await sleep(120);
  const x1 = await ev('XRC.game.player.x');
  check('walk right (KeyD)', x1 - x0 > 40, 'dx=' + (x1 - x0).toFixed(1));
  const y0 = await ev('XRC.game.player.y');
  await keyDown('Space'); await sleep(140);
  const mid = await ev('({ y: XRC.game.player.y, vy: XRC.game.player.vy, g: XRC.game.player.onGround })');
  await keyUp('Space'); await sleep(500);
  check('jump (Space) rises', mid.y < y0 - 6, 'dy=' + (mid.y - y0).toFixed(1) + ' vy=' + (mid.vy || 0).toFixed(0));
  await press('KeyJ', 50, 120);
  let ring = await ev('({ active: XRC.game.player.ring.active, state: XRC.game.player.ring.state })');
  check('throw ring (KeyJ)', ring.active === true, JSON.stringify(ring));
  await sleep(420);
  await press('KeyJ', 50, 120);
  ring = await ev('({ active: XRC.game.player.ring.active, state: XRC.game.player.ring.state })');
  check('ring recall/release after re-press', ring.active === false || ring.state === 'back', JSON.stringify(ring));
  await sleep(700);

  /* ---------- 4. NPC dialog / shop ---------- */
  await ev('XRC.game.player.place(12.5*32, 20*32); 1');
  await sleep(200);
  s = await ev('XRC.game.interact && XRC.game.interact.kind');
  check('near merchant prompt', s === 'npc:merchant', s);
  await press('KeyF', 50, 200);
  s = await ev('({ mode: XRC.game.mode, name: document.getElementById("dialog-name").textContent, visible: !document.getElementById("dialog").classList.contains("hidden") })');
  check('merchant dialog opens', s.mode === 'dialog' && s.visible && s.name.indexOf('调律师') >= 0, JSON.stringify(s));
  // advance with F (real key) then finish programmatically
  await press('KeyF', 50, 120);
  await press('KeyF', 50, 120);
  for (let i = 0; i < 20 && (await ev('XRC.game.mode')) === 'dialog'; i++) await ev('XRC.UI.advanceDialog(); 1');
  await sleep(200);
  s = await ev('({ mode: XRC.game.mode, shopVisible: !document.getElementById("screen-shop").classList.contains("hidden"), items: document.querySelectorAll("#shop-list .shop-item").length })');
  check('closing merchant dialog opens shop', s.mode === 'shop' && s.shopVisible && s.items === 4, JSON.stringify(s));
  await ev('document.querySelector("#shop-list .shop-item .s-buy").click(); 1');
  await sleep(150);
  s = await ev('({ bought: !!XRC.game.save.flags.shop.magnet, shards: XRC.game.save.shards, toasts: document.querySelectorAll("#toasts .toast").length })');
  check('shop denies purchase without shards', s.bought === false && s.toasts > 0, JSON.stringify(s));
  await ev('XRC.game.addShards(100); 1');
  await sleep(120);
  await ev('document.querySelectorAll("#shop-list .shop-item")[0].querySelector(".s-buy").click(); 1');
  await sleep(180);
  s = await ev('({ bought: !!XRC.game.save.flags.shop.magnet, shards: XRC.game.save.shards, radius: XRC.game.magnetRadius() })');
  check('buy magnet with shards', s.bought === true && s.shards === 65 && s.radius === 132, JSON.stringify(s));
  await ev('XRC.game.addShards(50); 1');
  await sleep(120);
  await ev('document.querySelectorAll("#shop-list .shop-item")[3].querySelector(".s-buy").click(); 1');
  await sleep(180);
  s = await ev('({ bought: !!XRC.game.save.flags.shop.chamber, maxHp: XRC.game.save.maxHp, pMax: XRC.game.player.maxHp, shards: XRC.game.save.shards })');
  check('buy chamber raises maxHp', s.bought === true && s.pMax === 6 && s.shards === 30, JSON.stringify(s));
  await shot('03-shop');
  await press('Escape', 50, 200);
  s = await ev('({ mode: XRC.game.mode, hidden: document.getElementById("screen-shop").classList.contains("hidden") })');
  check('close shop (Esc)', s.mode === 'play' && s.hidden, JSON.stringify(s));

  /* ---------- 5. keeper dialog ---------- */
  await ev('XRC.game.player.place(17.5*32, 20*32); 1');
  await sleep(200);
  s = await ev('XRC.game.interact && XRC.game.interact.kind');
  check('near keeper prompt', s === 'npc:keeper', s);
  await press('KeyF', 50, 200);
  s = await ev('({ mode: XRC.game.mode, name: document.getElementById("dialog-name").textContent, lines: XRC.UI.dialog.lines.length })');
  check('keeper dialog opens', s.mode === 'dialog' && s.name.indexOf('守灯人') >= 0 && s.lines >= 3, JSON.stringify(s));
  // test real F advance on typewriter
  await press('KeyF', 50, 120); await press('KeyF', 50, 120);
  s = await ev('({ idx: XRC.UI.dialog.idx, shown: XRC.UI.dialog.shown, len: (XRC.UI.dialog.lines[XRC.UI.dialog.idx] || "").length })');
  check('dialog advances (F key)', s.idx >= 1 || s.shown >= s.len, JSON.stringify(s));
  for (let i = 0; i < 30 && (await ev('XRC.game.mode')) === 'dialog'; i++) await ev('XRC.UI.advanceDialog(); 1');
  await sleep(150);
  s = await ev('({ mode: XRC.game.mode, keeper: !!XRC.game.save.flags.npc.keeper })');
  check('keeper dialog closes -> play, flag set', s.mode === 'play' && s.keeper === true, JSON.stringify(s));

  /* ---------- 6. board / map ---------- */
  await ev('XRC.game.player.place(24.5*32, 20*32); 1');
  await sleep(200);
  s = await ev('XRC.game.interact && XRC.game.interact.kind');
  check('near board prompt', s === 'board', s);
  await press('KeyF', 50, 250);
  s = await ev(`({ mode: XRC.game.mode, vis: !document.getElementById('screen-map').classList.contains('hidden'),
    nodes: document.querySelectorAll('#map-nodes .map-node').length, unknown: document.querySelectorAll('#map-nodes .map-node.unknown').length,
    lines: document.querySelectorAll('#map-lines line').length, current: !!document.querySelector('.map-node.current'),
    here: document.querySelectorAll('#map-legend span').length })`);
  check('map opens: 24 nodes, unknown fog, 10 region legend', s.mode === 'map' && s.vis && s.nodes === 24 && s.unknown === 23 && s.lines === 0 && s.current && s.here === 10, JSON.stringify(s));
  await shot('04-map');
  await press('Escape', 50, 200);
  s = await ev('({ mode: XRC.game.mode, hidden: document.getElementById("screen-map").classList.contains("hidden") })');
  check('close map (Esc)', s.mode === 'play' && s.hidden, JSON.stringify(s));

  /* ---------- 7. bench / checkpoint ---------- */
  await ev('XRC.game.player.place(7.5*32, 20*32); XRC.game.player.hp = 1; XRC.game.player.res = 12; 1');
  await sleep(200);
  s = await ev('({ kind: XRC.game.interact && XRC.game.interact.kind, label: XRC.game.interact && XRC.game.interact.label })');
  check('near bench prompt', s.kind === 'bench', JSON.stringify(s));
  await press('KeyF', 50, 250);
  s = await ev('(() => { const g = XRC.game; return { room: g.save.checkpoint.room, cx: g.save.checkpoint.x, cy: g.save.checkpoint.y, hp: g.player.hp, maxHp: g.player.maxHp, res: g.player.res }; })()');
  check('bench rests + stores checkpoint', s.room === 'hub' && Math.abs(s.cx - 7.5) < 0.01 && s.cy === 20 && s.hp === s.maxHp && s.res === 100, JSON.stringify(s));

  /* ---------- 8. pause / settings / quality ---------- */
  await press('Escape', 50, 220);
  s = await ev('({ mode: XRC.game.mode, vis: !document.getElementById("screen-pause").classList.contains("hidden") })');
  check('Esc opens pause', s.mode === 'pause' && s.vis, JSON.stringify(s));
  await ev('document.getElementById("btn-pause-settings").click(); 1');
  await sleep(200);
  s = await ev('({ vis: !document.getElementById("screen-settings").classList.contains("hidden"), open: XRC.UI.settingsOpen })');
  check('settings panel opens', s.vis && s.open, JSON.stringify(s));
  await ev('document.querySelector("#set-quality button[data-q=low]").click(); 1');
  await sleep(200);
  s = await ev('({ label: XRC.Quality.preset.label, dpr: XRC.Quality.preset.dpr, cw: XRC.game.canvas.width, q: XRC.game.settings.quality, note: document.getElementById("set-quality-note").textContent })');
  check('quality low preset applied', s.label === '流畅' && s.cw === Math.round(1280 * 0.75) && s.q === 'low' && s.note.indexOf('手动') >= 0, JSON.stringify(s));
  await ev('document.querySelector("#set-quality button[data-q=mid]").click(); 1');
  await sleep(150);
  await ev(`(() => { const s = document.getElementById('set-master'); s.value = '40'; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await sleep(100);
  await ev(`(() => { const b = document.querySelector('#screen-settings [data-toggle="particles"]'); b.click(); })()`);
  await sleep(100);
  s = await ev('({ master: XRC.game.settings.master, particles: XRC.game.settings.particles, cw: XRC.game.canvas.width })');
  check('sliders + toggles update settings', Math.abs(s.master - 0.4) < 0.001 && s.particles === false && s.cw === 1280, JSON.stringify(s));
  await shot('05-settings');
  await ev(`document.querySelector('#screen-settings [data-toggle="particles"]').click(); 1`);
  await press('Escape', 50, 150);
  s = await ev('({ mode: XRC.game.mode, open: XRC.UI.settingsOpen, setHidden: document.getElementById("screen-settings").classList.contains("hidden") })');
  check('Esc closes settings back to pause', s.mode === 'pause' && !s.open && s.setHidden, JSON.stringify(s));
  await ev('document.getElementById("btn-resume").click(); 1');
  await sleep(200);
  s = await ev('({ mode: XRC.game.mode, hidden: document.getElementById("screen-pause").classList.contains("hidden") })');
  check('resume button returns to play', s.mode === 'play' && s.hidden, JSON.stringify(s));
  await ev('XRC.game.applySettings("quality", "auto"); 1');
  await sleep(150);
  s = await ev('({ label: XRC.Quality.preset.label, auto: XRC.Quality.auto, cw: XRC.game.canvas.width })');
  check('quality auto restored', s.auto === true && s.label === '均衡' && s.cw === 1280, JSON.stringify(s));

  /* ---------- 9. room tour + all pickups + tablets ---------- */
  const order = await ev('XRC.WorldData.ROOM_ORDER.slice()');
  let tourOk = true; const tourBad = [];
  for (const id of order) {
    await ev(`XRC.game.enterRoom(${JSON.stringify(id)}, { reset: true, fullHeal: true }); 1`);
    await sleep(230);
    const r = await ev(`(() => { const g = XRC.game, r = g.room; return { id: r && r.id, cached: !!r.cache, enemies: r.enemies.length, pxW: r.pxW, pxH: r.pxH, mode: g.mode, bossActive: !!r.bossActive }; })()`);
    if (!r || r.id !== id || !r.cached || r.mode !== 'play' || r.bossActive) { tourOk = false; tourBad.push(id + ':' + JSON.stringify(r)); }
  }
  check('tour: all 24 rooms build + render cached + spawns clear of boss triggers', tourOk, tourBad.join('; ') || (order.length + ' rooms'));

  // full map after visiting every room
  await ev('XRC.game.enterRoom("hub", { reset: true, fullHeal: true }); XRC.UI.openMap("play"); 1');
  await sleep(300);
  s = await ev(`(() => {
    const WD = XRC.WorldData, drawn = new Set();
    for (const id of WD.ROOM_ORDER) { const a = WD.ROOMS[id]; if (!a) continue; for (const p of a.portals || []) { const b = WD.ROOMS[p.to]; if (!b) continue; drawn.add(id < p.to ? (id + '|' + p.to) : (p.to + '|' + id)); } }
    return { expect: drawn.size, mode: XRC.game.mode, vis: !document.getElementById('screen-map').classList.contains('hidden'),
      nodes: document.querySelectorAll('#map-nodes .map-node').length, unknown: document.querySelectorAll('#map-nodes .map-node.unknown').length,
      lines: document.querySelectorAll('#map-lines line').length, lit: document.querySelectorAll('#map-lines line.lit').length,
      visited: document.querySelectorAll('#map-nodes .map-node.visited').length };
  })()`);
  check('full map: all 24 nodes visited, links drawn', s.mode === 'map' && s.vis && s.nodes === 24 && s.unknown === 0 && s.visited === 24 && s.lines === s.expect && s.lit === s.expect, JSON.stringify(s));
  await shot('04b-map-full');
  await ev('XRC.UI.closeMap(); 1');
  await sleep(150);

  // screenshots for regions
  const regionShot = { moss: 'moss_a', fungal: 'fungal_a', crystal: 'crystal_a', city: 'city_a', sanctum: 'sanctum_a', deep: 'deep_a', abyss: 'abyss_a', tide: 'tide_a', brine: 'brine_b' };
  const regionBad = [];
  for (const [region, rid] of Object.entries(regionShot)) {
    await ev(`XRC.game.enterRoom(${JSON.stringify(rid)}, { reset: true, fullHeal: true }); 1`);
    await sleep(290);
    const cur = await ev('({ id: XRC.game.room.id, mode: XRC.game.mode, bossActive: !!XRC.game.room.bossActive })');
    if (!cur || cur.id !== rid || cur.mode !== 'play' || cur.bossActive) regionBad.push(region + ':' + JSON.stringify(cur));
    await ev('XRC.game.player.invuln = 0; 1');
    await sleep(60);
    await shot('06-' + region);
  }
  check('region shots stay in intended rooms (no spawn portal bounce)', regionBad.length === 0, regionBad.join('; ') || Object.keys(regionShot).length + '/' + Object.keys(regionShot).length + ' ok');

  // pickups: every note + heart
  const itemsTotal = await ev(`(() => { let n = 0, h = 0; for (const id of XRC.WorldData.ROOM_ORDER) { for (const it of XRC.WorldData.ROOMS[id].items || []) { if (it.t === 'note') n++; else h++; } } return { n, h }; })()`);
  check('world items: 17 notes + 4 hearts', itemsTotal.n === 17 && itemsTotal.h === 4, JSON.stringify(itemsTotal));
  const pickupFails = [];
  for (const id of order) {
    const defItems = await ev(`(XRC.WorldData.ROOMS[${JSON.stringify(id)}].items || []).map(i => i.id)`);
    if (!defItems.length) continue;
    await ev(`XRC.game.enterRoom(${JSON.stringify(id)}, { reset: true, fullHeal: true }); 1`);
    await sleep(120);
    await ev(`(() => {
      const g = XRC.game;
      for (const it of g.room.items) { it.taken = it.taken; }
      return g.room.items.length;
    })()`);
    for (let idx = 0; idx < defItems.length; idx++) {
      await ev(`(() => {
        const g = XRC.game, it = g.room.items[${idx}];
        if (it && !it.taken) { g.player.place(it.x, it.y + 4); g.player.invuln = 2; }
        return 1;
      })()`);
      await sleep(170);
    }
    for (const iid of defItems) {
      const got = await ev(`(() => { const g = XRC.game; const n = g.save.flags.notes[${JSON.stringify(iid)}], h = g.save.flags.hearts[${JSON.stringify(iid)}]; return !!(n || h); })()`);
      if (!got) pickupFails.push(id + '/' + iid);
    }
  }
  s = await ev(`(() => { const g = XRC.game; return { notes: Object.keys(g.save.flags.notes).length, hearts: Object.keys(g.save.flags.hearts).length, maxHp: g.save.maxHp, pMax: g.player.maxHp }; })()`);
  check('all pickups collected (17 notes, 4 hearts)', s.notes === 17 && s.hearts === 4 && s.maxHp === 10 && s.pMax === 10, JSON.stringify(s) + (pickupFails.length ? ' missing=' + pickupFails.join(',') : ''));

  // unlock banner check via last heart pickup? set manually to verify UI
  await ev(`XRC.UI.showUnlock({ kicker: '拾得心核', title: '生命上限 +1', desc: '生命上限提升至 9，并已回满。', icon: 'heart', color: '#ff6b8a' }); 1`);
  await sleep(250);
  s = await ev(`({ vis: !document.getElementById('unlock-banner').classList.contains('hidden'), title: document.getElementById('unlock-title').textContent })`);
  check('unlock banner renders', s.vis && s.title.indexOf('生命上限') >= 0, JSON.stringify(s));
  await shot('07-unlock');
  await ev('XRC.UI.hideUnlock(); 1');

  // scribe dialog with 12 notes
  await ev('XRC.game.enterRoom("sanctum_a", { reset: true, fullHeal: true }); 1');
  await sleep(200);
  const shardsBefore = await ev('XRC.game.save.shards');
  await ev('XRC.game.player.place(29.5*32 - 36, 19*32); 1');
  await sleep(200);
  s = await ev('XRC.game.interact && XRC.game.interact.kind');
  check('near scribe prompt', s === 'npc:scribe', s);
  await press('KeyF', 50, 220);
  s = await ev('({ mode: XRC.game.mode, name: document.getElementById("dialog-name").textContent, text: document.getElementById("dialog-text").textContent })');
  check('scribe dialog opens', s.mode === 'dialog' && s.name.indexOf('记谱人') >= 0, JSON.stringify({ mode: s.mode, name: s.name }));
  for (let i = 0; i < 30 && (await ev('XRC.game.mode')) === 'dialog'; i++) await ev('XRC.UI.advanceDialog(); 1');
  await sleep(150);
  s = await ev('({ mode: XRC.game.mode, reward: !!XRC.game.save.flags.npc.scribeReward, shards: XRC.game.save.shards })');
  check('scribe rewards 120 shards for 12 notes', s.mode === 'play' && s.reward === true && s.shards === shardsBefore + 120, JSON.stringify(s));

  // tablet read in abyss_a + seal handling
  await ev('XRC.game.enterRoom("abyss_a", { reset: true, fullHeal: true }); 1');
  await sleep(180);
  await ev('XRC.game.player.place(16*32 - 36, 19*32); XRC.game.player.invuln = 2; 1');
  await sleep(200);
  s = await ev('({ kind: XRC.game.interact && XRC.game.interact.kind, label: XRC.game.interact && XRC.game.interact.label })');
  check('near tablet prompt', s.kind === 'tablet:t_abyss_a', JSON.stringify(s));
  await press('KeyF', 50, 220);
  s = await ev('({ mode: XRC.game.mode, name: document.getElementById("dialog-name").textContent, flag: !!XRC.game.save.flags.tablets.t_abyss_a })');
  check('tablet opens lore dialog + flag', s.mode === 'dialog' && s.name.length > 4 && s.flag === true, JSON.stringify(s));
  await press('Escape', 50, 180);
  s = await ev('XRC.game.mode');
  check('Esc closes dialog', s === 'play', s);

  // seal closed before 3 cores
  await ev('XRC.game.player.place(752, 19*32); XRC.game.player.invuln = 2; 1');
  await sleep(200);
  s = await ev('({ kind: XRC.game.interact && XRC.game.interact.kind, label: XRC.game.interact && XRC.game.interact.label, hasSeal: XRC.game.room.hasSeal() })');
  check('seal prompt (locked)', s.kind === 'seal' && s.hasSeal === true && s.label.indexOf('3 枚') >= 0, JSON.stringify(s));
  await press('KeyF', 50, 200);
  s = await ev('({ mode: XRC.game.mode, locked: XRC.game.room.hasSeal(), text: document.getElementById("dialog-text").textContent })');
  check('locked seal explains missing cores', s.mode === 'dialog' && s.locked === true, JSON.stringify({ mode: s.mode, locked: s.locked }));
  for (let i = 0; i < 20 && (await ev('XRC.game.mode')) === 'dialog'; i++) await ev('XRC.UI.advanceDialog(); 1');
  await sleep(120);

  /* ---------- 10. portal travel (real overlap) ---------- */
  await ev('XRC.game.enterRoom("hub", { reset: true, fullHeal: true }); 1');
  await sleep(200);
  await ev('(() => { const g = XRC.game; const p = g.room.portals.find(q => q.id === "w"); g.player.place((p.x + 1) * 32, (p.y + 2) * 32); return 1; })()');
  const travel = await waitFor('XRC.game.room.id !== "hub" && XRC.game.mode === "play"', 3000, 80);
  await sleep(120);
  s = await ev('(() => { const g = XRC.game, p = g.player; return { room: g.room.id, px: p.x, py: p.y, blocked: g.blockPortalId, onGround: p.onGround }; })()');
  check('portal hub(w) -> moss_a(e) arrival placed', s.room === 'moss_a' && Math.abs(s.px - 41 * 32) < 6 && Math.abs(s.py - (19 * 32 - 18)) < 12 && s.blocked === 'e', JSON.stringify(s));
  await sleep(650);
  const still = await ev('XRC.game.room.id');
  check('arrival portal does not bounce back', still === 'moss_a', still);
  await keyDown('KeyA'); await sleep(350); await keyUp('KeyA'); await sleep(150);
  s = await ev('({ room: XRC.game.room.id, blocked: XRC.game.blockPortalId })');
  check('leaving arrival portal clears block', s.room === 'moss_a' && s.blocked === null, JSON.stringify(s));

  /* ---------- 11. boss fights ---------- */
  const bosses = [
    { room: 'moss_b', type: 'boss_moss' },
    { room: 'fungal_b', type: 'boss_fungal' },
    { room: 'crystal_b', type: 'boss_crystal' },
    { room: 'city_b', type: 'boss_city' },
    { room: 'deep_b', type: 'boss_deep' },
    { room: 'abyss_b', type: 'boss_final' }
  ];
  let sealDone = false;
  for (const b of bosses) {
    if (b.type === 'boss_city' && !sealDone) {
      // after 3 cores: open the seal in abyss_a
      await ev('XRC.game.enterRoom("abyss_a", { reset: true, fullHeal: true }); 1');
      await sleep(180);
      await ev('XRC.game.player.place(752, 19*32); XRC.game.player.invuln = 2; 1');
      await sleep(200);
      s = await ev('({ kind: XRC.game.interact && XRC.game.interact.kind, label: XRC.game.interact && XRC.game.interact.label, cores: XRC.game.coreCount() })');
      check('seal ready with 3 cores', s.kind === 'seal' && s.cores === 3 && s.label.indexOf('开启') >= 0, JSON.stringify(s));
      await press('KeyF', 50, 260);
      s = await ev('({ hasSeal: XRC.game.room.hasSeal(), flag: !!XRC.game.save.flags.seal_abyss_a, mode: XRC.game.mode })');
      check('seal opens and persists', s.hasSeal === false && s.flag === true && s.mode === 'play', JSON.stringify(s));
      sealDone = true;
    }
    const maxBefore = await ev('XRC.game.save.maxHp');
    await ev(`(() => { const g = XRC.game; g.enterRoom(${JSON.stringify(b.room)}, { reset: true, fullHeal: true });
      const r = g.room, boss = r.boss, p = g.player;
      if (!boss) return 0;
      const tx = ((boss.arena.x1 + boss.arena.x2) / 2) * 32, ty = boss.arena.floor * 32;
      p.place(tx, ty); p.invuln = 40;
      return 1; })()`);
    const started = await waitFor('!!(XRC.game.room && XRC.game.room.bossActive)', 2500, 80);
    if (!started) {
      await ev('(() => { const g = XRC.game; const r = g.room.getTriggerRect(); g.player.place(r.x + r.w / 2, r.y + r.h * 0.5); g.player.invuln = 40; return 1; })()');
      await waitFor('!!(XRC.game.room && XRC.game.room.bossActive)', 2000, 80);
    }
    await sleep(300);
    s = await ev(`(() => { const g = XRC.game, r = g.room, boss = r.boss; return { active: r.bossActive, dormant: boss && boss.dormant, state: boss && boss.state,
      gates: r.activeGates.length, barShown: !document.getElementById('boss-bar').classList.contains('hidden'), name: document.getElementById('boss-name').textContent }; })()`);
    check(b.type + ': triggers, gates, boss bar', s.active === true && s.barShown === true && s.name.length > 0 && (s.gates >= 0), JSON.stringify(s));
    if (b.type === 'boss_moss' || b.type === 'boss_final') { await sleep(750); await shot('08-' + b.type); }
    const res = await ev(`(async () => {
      const g = XRC.game, boss = g.room.boss;
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));
      for (let i = 0; i < 70 && boss && !boss.dead; i++) { boss.hurt(999, (i % 2) ? 1 : -1, 'smoke'); await sleep(140); }
      await sleep(250);
      return { dead: !!(boss && boss.dead), active: g.room.bossActive, flag: !!g.save.flags[${JSON.stringify('bosses')}][${JSON.stringify(b.type)}],
        gates: g.room.activeGates.length, mode: g.mode, pending: g.pendingEnding,
        ab: Object.assign({}, g.save.abilities), cores: g.coreCount(), maxHp: g.save.maxHp, shards: g.room.shards.length, ending: !!g.save.ending };
    })()`);
    check(b.type + ': defeated + flags + rewards', res.dead === true && res.active === false && res.flag === true && res.gates === 0,
      JSON.stringify(res));
    if (b.type === 'boss_moss') {
      check('reward: dash + moss core', res.ab.dash === true && res.cores === 1 && res.shards > 0, JSON.stringify({ dash: res.ab.dash, cores: res.cores, orbShards: res.shards }));
    } else if (b.type === 'boss_fungal') {
      check('reward: doubleJump + fungal core', res.ab.doubleJump === true && res.cores === 2, JSON.stringify({ dj: res.ab.doubleJump, cores: res.cores }));
    } else if (b.type === 'boss_crystal') {
      check('reward: burst + crystal core (3/3)', res.ab.burst === true && res.cores === 3, JSON.stringify({ burst: res.ab.burst, cores: res.cores }));
    } else if (b.type === 'boss_city') {
      check('reward: song', res.ab.song === true, JSON.stringify({ song: res.ab.song }));
    } else if (b.type === 'boss_deep') {
      check('reward: deep boss +1 maxHp', res.maxHp === maxBefore + 1, 'maxHp ' + maxBefore + ' -> ' + res.maxHp);
    } else if (b.type === 'boss_final') {
      check('final: ending pending -> ending overlay', res.ending === true && res.pending > 0, JSON.stringify({ ending: res.ending, pending: res.pending }));
      const ended = await waitFor('XRC.game.mode === "ending"', 4000, 100);
      await sleep(300);
      s = await ev(`({ mode: XRC.game.mode, vis: !document.getElementById('ending-overlay').classList.contains('hidden'), rows: document.querySelectorAll('#ending-stats .estat').length, sub: document.getElementById('ending-sub').textContent })`);
      check('ending overlay shows with stats', ended && s.mode === 'ending' && s.vis && s.rows === 9, JSON.stringify({ mode: s.mode, vis: s.vis, rows: s.rows }));
      await shot('09-ending');
    }
    // keep game state moving past unlock banner
    await sleep(120);
  }

  // ending continue
  await ev('document.getElementById("btn-ending-continue").click(); 1');
  await sleep(350);
  s = await ev('(() => { const g = XRC.game; return { mode: g.mode, room: g.room && g.room.id, hp: g.player.hp, maxHp: g.player.maxHp, endingVis: !document.getElementById("ending-overlay").classList.contains("hidden"), checkpoint: g.save.checkpoint.room }; })()');
  check('ending continue -> abyss_a (post-game)', s.mode === 'play' && s.room === 'abyss_a' && s.checkpoint === 'abyss_a' && s.endingVis === false && s.hp === s.maxHp, JSON.stringify(s));

  /* ---------- 11b. DLC content: portal, bosses, shortcut, NPC (沉潮遗响) ---------- */
  await ev('XRC.game.enterRoom("hub", { reset: true, fullHeal: true }); 1');
  await sleep(380);
  s = await ev(`(() => { const WD = XRC.WorldData, hub = WD.ROOMS.hub, pf = (hub.portals || []).find(p => p.id === 'tidegate');
    return { rooms: WD.ROOM_ORDER.length, hasTideA: !!WD.ROOMS.tide_a, pf: pf ? { x: pf.x, y: pf.y, to: pf.to, t: pf.t } : null,
      regions: Object.keys(WD.REGIONS).length, totals: Object.assign({}, WD.TOTALS) }; })()`);
  check('DLC merged into hub: tidegate portal + regions + totals', s.rooms === 24 && s.hasTideA && s.pf && s.pf.to === 'tide_a' && s.pf.t === 'w' &&
    s.regions === 10 && s.totals.notes === 17 && s.totals.hearts === 4 && s.totals.bosses === 8 && s.totals.cores === 3 && s.totals.abilities === 4, JSON.stringify(s));
  await ev('XRC.game.player.place(24*32, 15*32); 1');
  const dTideA = await waitFor('XRC.game.room.id === "tide_a" && XRC.game.mode === "play"', 3000, 80);
  await sleep(140);
  s = await ev('(() => { const g = XRC.game, p = g.player; return { room: g.room.id, px: p.x, py: p.y, blocked: g.blockPortalId, onGround: p.onGround }; })()');
  check('DLC portal hub(tidegate) -> tide_a(w) arrival placed', dTideA && s.room === 'tide_a' && Math.abs(s.px - 3 * 32) < 6 && Math.abs(s.py - (19 * 32 - 18)) < 12 && s.blocked === 'w', JSON.stringify(s));
  await sleep(650);
  const stillTide = await ev('XRC.game.room.id');
  check('DLC arrival portal does not bounce back', stillTide === 'tide_a', stillTide);
  await keyDown('KeyD'); await sleep(350); await keyUp('KeyD'); await sleep(150);
  s = await ev('({ room: XRC.game.room.id, blocked: XRC.game.blockPortalId })');
  check('leaving DLC arrival portal clears block', s.room === 'tide_a' && s.blocked === null, JSON.stringify(s));
  await shot('11c-tide-a');

  const dlcBosses = [
    { room: 'brine_b', type: 'boss_tide_warden', name: '盐壳守潮人 · 岬', addTag: 'CRB', hpGain: 1, shardsGain: 25, flag: 'tideWardenDown', kicker: '潮汐印记', title: '盐壳下的潮心', shot: '11b-warden' },
    { room: 'brine_c', type: 'boss_tide_drowned', name: '溺钟 · 涵', addTag: 'LTN', hpGain: 0, shardsGain: 40, flag: 'tideDrownedDown', kicker: '沉潮终章', title: '溺钟止息', shot: '11b-drowned' }
  ];
  for (const b of dlcBosses) {
    await ev(`XRC.game.enterRoom(${JSON.stringify(b.room)}, { reset: true, fullHeal: true }); 1`);
    await sleep(420);
    s = await ev('(() => { const g = XRC.game, r = g.room; return { room: r.id, mode: g.mode, bossActive: !!r.bossActive, hasBoss: !!r.boss, dormant: !!(r.boss && r.boss.dormant), name: r.boss && r.boss.name }; })()');
    check(b.type + ': spawn on upper ledge stays clear of boss', s.room === b.room && s.mode === 'play' && !s.bossActive && s.hasBoss && s.dormant && s.name === b.name, JSON.stringify(s));
    const maxBeforeDlc = await ev('XRC.game.save.maxHp');
    await ev(`(() => { const g = XRC.game, boss = g.room.boss, p = g.player; const tx = ((boss.arena.x1 + boss.arena.x2) / 2) * 32, ty = boss.arena.floor * 32; p.place(tx, ty); p.invuln = 60; return 1; })()`);
    const dlgStarted = await waitFor('!!(XRC.game.room && XRC.game.room.bossActive)', 2500, 80);
    await sleep(320);
    s = await ev(`(() => { const g = XRC.game, r = g.room, boss = r.boss; return { active: r.bossActive, gates: r.activeGates.length, barShown: !document.getElementById('boss-bar').classList.contains('hidden'), name: document.getElementById('boss-name').textContent }; })()`);
    check(b.type + ': triggers, gates, boss bar', !!dlgStarted && s.active === true && s.gates === 2 && s.barShown === true && s.name === b.name, JSON.stringify(s));
    await waitFor('!!(XRC.game.room && XRC.game.room.boss && XRC.game.room.boss.state !== "intro")', 3000, 80);
    await sleep(140);
    const res = await ev(`(async () => {
      const g = XRC.game, r = g.room, boss = r.boss, sv = g.save, p = g.player;
      const sl = (ms) => new Promise(res => setTimeout(res, ms));
      const shards0 = sv.shards;
      const hit1 = boss.hurt(Math.ceil(boss.maxHp * 0.5) + 1, 1, 'smoke');
      const queued = boss.pendingAdds ? boss.pendingAdds.length : 0;
      await sl(520);
      const phase = boss.phase, speedMul = boss.speedMul;
      const adds = r.enemies.filter(e => !e.isBoss && !e.dead && e.tag === ${JSON.stringify(b.addTag)}).length;
      const hit2 = boss.hurt(999, 1, 'smoke');
      const shardsDelta = sv.shards - shards0;
      const orbs = r.shards.length;
      await sl(140);
      return { hit1, hit2, queued, phase, speedMul, adds, dead: boss.dead, active: r.bossActive, flag: !!sv.flags.bosses[${JSON.stringify(b.type)}],
        top: !!sv.flags[${JSON.stringify(b.flag)}], gates: r.activeGates.length, maxHp: sv.maxHp, pHp: p.hp, pMax: p.maxHp,
        shardsDelta, orbs, mode: g.mode,
        unlockVis: !document.getElementById('unlock-banner').classList.contains('hidden'),
        kicker: document.getElementById('unlock-kicker').textContent, title: document.getElementById('unlock-title').textContent,
        desc: document.getElementById('unlock-desc').textContent };
    })()`);
    const wantMax = Math.min(12, maxBeforeDlc + b.hpGain);
    check(b.type + ': phase 2 at half HP queues 2 adds', res.hit1 === true && res.queued === 2 && res.phase === 2 && res.speedMul > 1 && res.adds === 2,
      JSON.stringify({ hit1: res.hit1, queued: res.queued, phase: res.phase, speedMul: res.speedMul, adds: res.adds }));
    check(b.type + ': defeated + flags + gates off', res.hit2 === true && res.dead === true && res.active === false && res.flag === true && res.top === true && res.gates === 0 && res.mode === 'play',
      JSON.stringify({ dead: res.dead, active: res.active, flag: res.flag, top: res.top, gates: res.gates, mode: res.mode }));
    check(b.type + ': reward maxHp/shard/unlock banner', res.maxHp === wantMax && res.pHp === res.pMax && res.shardsDelta === b.shardsGain && res.orbs > 0 &&
      res.unlockVis && res.kicker === b.kicker && res.title === b.title && res.desc.indexOf('生命上限提升至 ' + wantMax) >= 0,
      JSON.stringify({ maxHp: res.maxHp, want: wantMax, hp: res.pHp, pMax: res.pMax, shardsDelta: res.shardsDelta, orbs: res.orbs, kicker: res.kicker, title: res.title, vis: res.unlockVis, desc: res.desc }));
    await shot(b.shot);
    await sleep(150);
  }

  // one-way shortcut: brine_c west portal -> tide_a
  await ev('XRC.game.enterRoom("brine_c", { reset: true, fullHeal: true }); 1');
  await sleep(480);
  s = await ev('({ room: XRC.game.room.id, mode: XRC.game.mode, hasBoss: !!XRC.game.room.boss, defeated: !!XRC.game.room.bossDefeated })');
  check('drowned room after victory: no boss respawn, spawn quiet', s.room === 'brine_c' && s.mode === 'play' && !s.hasBoss && s.defeated === true, JSON.stringify(s));
  await ev('XRC.game.player.place(3*32, 19*32); 1');
  const dShort = await waitFor('XRC.game.room.id === "tide_a" && XRC.game.mode === "play"', 3000, 80);
  await sleep(140);
  s = await ev('(() => { const g = XRC.game, p = g.player; return { room: g.room.id, px: p.x, py: p.y, blocked: g.blockPortalId }; })()');
  check('one-way shortcut brine_c(w) -> tide_a(w) arrival placed', !!dShort && s.room === 'tide_a' && Math.abs(s.px - 3 * 32) < 6 && Math.abs(s.py - (19 * 32 - 18)) < 12 && s.blocked === 'w', JSON.stringify(s));

  // DLC NPC: 守闸人·渡
  await ev('XRC.game.player.place(10.5*32 - 30, 19*32); XRC.game.player.invuln = 2; 1');
  await sleep(240);
  s = await ev('({ kind: XRC.game.interact && XRC.game.interact.kind, label: XRC.game.interact && XRC.game.interact.label, key: document.getElementById("prompt-key").textContent })');
  check('DLC NPC prompt (守闸人·渡)', s.kind === 'npc:du' && s.label === '问问旧闸的事' && s.key === 'F', JSON.stringify(s));
  await press('KeyF', 50, 220);
  s = await ev('({ mode: XRC.game.mode, name: document.getElementById("dialog-name").textContent, lines: XRC.UI.dialog.lines.length })');
  check('DLC NPC dialog opens (post-DLC lines)', s.mode === 'dialog' && s.name === '守闸人·渡' && s.lines >= 2, JSON.stringify(s));
  for (let i = 0; i < 24 && (await ev('XRC.game.mode')) === 'dialog'; i++) await ev('XRC.UI.advanceDialog(); 1');
  await sleep(150);
  s = await ev('({ mode: XRC.game.mode, flag: !!XRC.game.save.flags.npc.tide_du })');
  check('DLC NPC dialog closes -> play, flag set', s.mode === 'play' && s.flag === true, JSON.stringify(s));

  /* ---------- 12. death / respawn ---------- */
  await ev('(() => { const g = XRC.game; g.save.shards = 100; g.hudDirty = true; g.killPlayer("hit"); return 1; })()');
  await sleep(250);
  s = await ev('({ mode: XRC.game.mode, vis: !document.getElementById("dead-overlay").classList.contains("hidden"), shards: XRC.game.save.shards, deaths: XRC.game.save.stats.deaths, timer: document.getElementById("dead-timer").textContent, info: document.getElementById("dead-info").textContent })');
  check('death overlay + 15% shard loss', s.mode === 'dead' && s.vis === true && s.shards === 85 && s.deaths >= 1 && s.timer.indexOf('自动') >= 0, JSON.stringify(s));
  await shot('10-dead');
  await ev('document.getElementById("btn-respawn").click(); 1');
  await sleep(350);
  s = await ev('({ mode: XRC.game.mode, room: XRC.game.room.id, hp: XRC.game.player.hp, maxHp: XRC.game.player.maxHp, deadVis: !document.getElementById("dead-overlay").classList.contains("hidden") })');
  check('respawn button -> checkpoint full heal', s.mode === 'play' && s.room === 'abyss_a' && s.hp === s.maxHp && s.deadVis === false, JSON.stringify(s));
  // auto respawn
  await ev('XRC.game.killPlayer("acid"); 1');
  await sleep(200);
  const autoMode0 = await ev('XRC.game.mode');
  const autoBack = await waitFor('XRC.game.mode === "play"', 3500, 100);
  check('auto respawn after timer', autoMode0 === 'dead' && !!autoBack, 'mode0=' + autoMode0 + ' back=' + !!autoBack);
  await sleep(300);

  /* ---------- 13. save / title / continue ---------- */
  const before = await ev(`(() => { const g = XRC.game, sv = g.save; return { notes: Object.keys(sv.flags.notes).length, hearts: Object.keys(sv.flags.hearts).length,
    bosses: Object.keys(sv.flags.bosses).length, cores: g.coreCount(), maxHp: sv.maxHp, ab: Object.assign({}, sv.abilities), shards: sv.shards,
    top: !!sv.flags.tideWardenDown && !!sv.flags.tideDrownedDown,
    ls: (() => { try { return !!localStorage.getItem('xrc_save_v1'); } catch (e) { return 'ERR'; } })() }; })()`);
  check('save persisted to localStorage (base + DLC progress)', before.ls === true && before.notes === 17 && before.hearts === 4 && before.bosses === 8 && before.cores === 3 && before.ab.song === true && before.top === true && before.maxHp === 12, JSON.stringify(before));
  await ev('XRC.game.toTitle(); 1');
  await sleep(350);
  s = await ev(`({ mode: XRC.game.mode, contDisabled: document.getElementById('btn-continue').disabled, meta: document.getElementById('continue-meta').textContent,
    titleVis: !document.getElementById('screen-title').classList.contains('hidden'), dlcCount: document.getElementById('dlc-count').textContent, foot: document.getElementById('title-foot').textContent })`);
  check('toTitle shows continue meta', s.mode === 'title' && s.contDisabled === false && s.titleVis && s.meta.indexOf('基座') >= 0 && s.meta.indexOf('终幕之后') >= 0, JSON.stringify(s));
  check('toTitle keeps DLC count + footer', s.dlcCount === '已启用 1 / 1 个扩展' && s.foot.indexOf('扩展 ×1') >= 0, JSON.stringify({ count: s.dlcCount, foot: s.foot }));
  await shot('11-title-continue');
  await ev('document.getElementById("btn-continue").click(); 1');
  await sleep(450);
  s = await ev(`(() => { const g = XRC.game, sv = g.save; return { mode: g.mode, room: g.room && g.room.id, notes: Object.keys(sv.flags.notes).length,
    bosses: Object.keys(sv.flags.bosses).length, maxHp: sv.maxHp, song: sv.abilities.song, cores: g.coreCount(), hp: g.player.hp, top: !!sv.flags.tideWardenDown && !!sv.flags.tideDrownedDown }; })()`);
  check('continue restores progress', s.mode === 'play' && s.room === 'abyss_a' && s.notes === 17 && s.bosses === 8 && s.cores === 3 && s.song === true && s.maxHp === before.maxHp && s.hp === s.maxHp && s.top === true, JSON.stringify(s));

  // reload page and continue from localStorage
  await send('Page.reload', { ignoreCache: false });
  await sleep(600);
  const booted2 = await waitFor('!!(window.XRC && XRC.game && XRC.game.renderer)', 8000);
  await sleep(500);
  s = await ev(`({ mode: XRC.game.mode, contDisabled: document.getElementById('btn-continue').disabled, meta: document.getElementById('continue-meta').textContent, foot: document.getElementById('title-foot').textContent })`);
  check('after reload: title offers continue', !!booted2 && s.mode === 'title' && s.contDisabled === false && s.meta.length > 4 && s.foot.indexOf('扩展 ×1') >= 0, JSON.stringify(s));
  await ev('document.getElementById("btn-continue").click(); 1');
  await sleep(500);
  s = await ev(`(() => { const g = XRC.game, sv = g.save; return { mode: g.mode, room: g.room && g.room.id, notes: Object.keys(sv.flags.notes).length, bosses: Object.keys(sv.flags.bosses).length, cores: g.coreCount(), maxHp: sv.maxHp, song: sv.abilities.song, hp: g.player.hp, maxP: g.player.maxHp, top: !!sv.flags.tideWardenDown && !!sv.flags.tideDrownedDown }; })()`);
  check('after reload: continue restores save', s.mode === 'play' && s.room === 'abyss_a' && s.notes === 17 && s.bosses === 8 && s.cores === 3 && s.song === true && s.maxHp === before.maxHp && s.hp === s.maxP && s.top === true, JSON.stringify(s));

  /* ---------- 14. new-game confirm + erase flow on title ---------- */
  await ev('XRC.game.toTitle(); 1');
  await sleep(300);
  await ev('document.getElementById("btn-new").click(); 1');
  await sleep(200);
  s = await ev('({ confirmVis: !document.getElementById("screen-confirm").classList.contains("hidden"), open: XRC.UI.confirmOpen, title: document.getElementById("confirm-title").textContent })');
  check('new game with existing save asks confirm', s.confirmVis && s.open, JSON.stringify(s));
  await ev('document.getElementById("btn-confirm-yes").click(); 1');
  await sleep(450);
  s = await ev('(() => { const g = XRC.game, sv = g.save; return { mode: g.mode, room: g.room && g.room.id, notes: Object.keys(sv.flags.notes).length, maxHp: sv.maxHp, shards: sv.shards, bosses: Object.keys(sv.flags.bosses).length }; })()');
  check('confirm new game resets progress', s.mode === 'play' && s.room === 'hub' && s.notes === 0 && s.bosses === 0 && s.maxHp === 5 && s.shards === 0, JSON.stringify(s));

  /* ---------- 14b. DLC manager: import probe (good + bad) -> reload -> play -> disable -> remove ---------- */
  await ev('XRC.game.toTitle(); 1');
  await sleep(350);
  await ev('document.getElementById("btn-title-dlc").click(); 1');
  await sleep(250);
  s = await ev(`({ open: XRC.UI.dlcOpen, cards: document.querySelectorAll('#dlc-list .dlc-card').length, removes: document.querySelectorAll('#dlc-list button[data-act=remove]').length,
    count: document.getElementById('dlc-count').textContent })`);
  check('DLC manager before import: 1 folder pack, no remove', s.open && s.cards === 1 && s.removes === 0 && s.count === '已启用 1 / 1 个扩展', JSON.stringify(s));

  fs.writeFileSync(PROBE_GOOD, PROBE_SRC, 'utf8');
  fs.writeFileSync(PROBE_BAD, PROBE_BAD_SRC, 'utf8');
  const upMode = await uploadFiles('#dlc-file', [
    { path: PROBE_GOOD, name: 'smoke-probe-good.js', src: PROBE_SRC },
    { path: PROBE_BAD, name: 'smoke-probe-bad.js', src: PROBE_BAD_SRC }
  ]);
  await waitFor('(() => { const t = document.getElementById("dlc-import-msg").textContent; return (t && t !== "正在读取…" && t.indexOf("已导入") >= 0) ? 1 : 0; })()', 5000, 100);
  await sleep(200);
  s = await ev(`(() => { const DLC = XRC.DLC, WD = XRC.WorldData;
    const msgEl = document.getElementById('dlc-import-msg');
    const cards = Array.from(document.querySelectorAll('#dlc-list .dlc-card'));
    const c = cards[1];
    const im = DLC.readImports();
    return { msg: msgEl.textContent, bad: msgEl.classList.contains('bad'), cards: cards.length,
      name: c ? c.querySelector('.dlc-name b').textContent : null, ver: c ? c.querySelector('.dlc-ver').textContent : null,
      badges: c ? Array.from(c.querySelectorAll('.dlc-badge')).map(b => b.textContent) : null,
      by: c ? c.querySelector('.dlc-by').textContent : null, meta: c ? c.querySelector('.dlc-meta').textContent : null,
      acts: c ? Array.from(c.querySelectorAll('.dlc-acts button')).map(b => b.textContent) : null,
      count: document.getElementById('dlc-count').textContent, dirty: document.getElementById('btn-dlc-reload').classList.contains('highlight'),
      reloadText: document.getElementById('btn-dlc-reload').textContent,
      impKeys: Object.keys(im).join(','), impFile: im.probe && im.probe.filename,
      merged: !!WD.ROOMS.probe_room, activeIds: DLC.activeIds.join(','), order: DLC.order.join(','),
      toasts: Array.from(document.querySelectorAll('#toasts .toast')).map(t => t.textContent).join(' | ') }; })()`);
  check('import probe (good + bad): file accepted, bad rejected with hint', (upMode === 'cdp' || upMode === 'dt') &&
    s.msg.indexOf('已导入《探针小窖》') === 0 && !s.bad &&
    s.msg.indexOf('「smoke-probe-bad.js」导入失败：脚本没有调用 XRC.DLC.register(...) 注册 DLC') >= 0 &&
    s.impKeys === 'probe' && s.impFile === 'smoke-probe-good.js' && s.activeIds === 'tidefall' && s.order === 'tidefall,probe' && !s.merged,
    'mode=' + upMode + ' ' + JSON.stringify({ msg: s.msg, bad: s.bad, imps: s.impKeys, file: s.impFile }));
  check('imported DLC card meta + dirty reload hint', s.cards === 2 && s.name === '探针小窖' && s.ver === 'v0.9' &&
    s.badges && s.badges.join('|') === '已启用|导入 · smoke-probe-good.js' && s.by === 'smoke · id: probe' &&
    s.meta === '房间 1 · 残页 1 · 石碑 1' && s.acts && s.acts.join(',') === '停用,移除' &&
    s.count === '已启用 2 / 2 个扩展' && s.dirty && s.reloadText.indexOf('有改动') >= 0, JSON.stringify({ cards: s.cards, name: s.name, ver: s.ver, badges: s.badges, by: s.by, meta: s.meta, acts: s.acts, count: s.count, dirty: s.dirty }));
  await shot('13a-dlc-import');

  // reload #1: imported probe loads and merges
  await ev('window.__preReloadMark = 1; 1');
  await evQuiet('document.getElementById("btn-dlc-reload").click(); 1');
  const rl1 = await waitReload(12000);
  await sleep(250);
  s = await ev(`(() => { const DLC = XRC.DLC, WD = XRC.WorldData, hub = WD.ROOMS.hub || {};
    const pf = (hub.portals || []).find(p => p.id === 'probegate');
    return { mode: XRC.game.mode, activeIds: DLC.activeIds.join(','), order: DLC.order.join(','), errors: DLC.errors.length,
      rooms: WD.ROOM_ORDER.length, hasProbe: !!WD.ROOMS.probe_room, hasGate: !!pf, gateTo: pf ? pf.to : null,
      notes: WD.TOTALS.notes, baseNotes: Object.keys(WD.BASE_NOTE_IDS || {}).length, hearts: WD.TOTALS.hearts, bosses: WD.TOTALS.bosses,
      dlcCount: document.getElementById('dlc-count').textContent, foot: document.getElementById('title-foot').textContent,
      probeOrigin: DLC.packs.probe && DLC.packs.probe.origin, probeFile: DLC.packs.probe && DLC.packs.probe.filename, dirty: DLC.isDirty() }; })()`);
  check('reload #1: imported probe merged (25 rooms, 18 notes, totals intact)', rl1 && s.mode === 'title' && s.activeIds === 'tidefall,probe' && s.order === 'tidefall,probe' &&
    s.errors === 0 && s.rooms === 25 && s.hasProbe && s.hasGate && s.gateTo === 'probe_room' &&
    s.notes === 18 && s.baseNotes === 12 && s.hearts === 4 && s.bosses === 8 &&
    s.probeOrigin === 'import' && s.probeFile === 'smoke-probe-good.js' && s.dirty === false, JSON.stringify(s));
  check('reload #1: title shows 2 extensions + footer tag', s.dlcCount === '已启用 2 / 2 个扩展' && s.foot.indexOf('扩展 ×2') >= 0, JSON.stringify({ count: s.dlcCount, foot: s.foot }));

  // continue -> hub -> port into imported room -> note pickup
  await ev('document.getElementById("btn-continue").click(); 1');
  await sleep(520);
  s = await ev('({ mode: XRC.game.mode, room: XRC.game.room && XRC.game.room.id })');
  check('imported probe: continue enters hub', s.mode === 'play' && s.room === 'hub', JSON.stringify(s));
  await ev('XRC.game.player.place(30*32, 20*32); 1');
  const dProbe = await waitFor('XRC.game.room.id === "probe_room" && XRC.game.mode === "play"', 3000, 80);
  await sleep(140);
  s = await ev(`(() => { const g = XRC.game, p = g.player, r = g.room;
    return { room: r.id, px: p.x, py: p.y, blocked: g.blockPortalId, onGround: p.onGround,
      items: r.items.map(i => i.id), tablets: Object.keys(r.tablets), portalTo: (r.portals[0] || {}).to, name: r.def.name }; })()`);
  check('imported DLC portal hub(probegate) -> probe_room(w) arrival placed', !!dProbe && s.room === 'probe_room' && s.name === '探针小窖' &&
    Math.abs(s.px - 3 * 32) < 6 && Math.abs(s.py - (13 * 32 - 18)) < 12 && s.blocked === 'w' && s.onGround === true &&
    s.items.join(',') === 'p_n1' && s.tablets.join(',') === 'p_t1' && s.portalTo === 'hub', JSON.stringify(s));
  await sleep(650);
  const stillProbe = await ev('XRC.game.room.id');
  check('imported arrival portal does not bounce back', stillProbe === 'probe_room', stillProbe);
  await keyDown('KeyD'); await sleep(320); await keyUp('KeyD'); await sleep(150);
  s = await ev('({ room: XRC.game.room.id, blocked: XRC.game.blockPortalId })');
  check('leaving imported arrival portal clears block', s.room === 'probe_room' && s.blocked === null, JSON.stringify(s));
  await ev(`(() => { const g = XRC.game, it = g.room.items.find(i => i.id === 'p_n1'); if (it && !it.taken) { g.player.place(it.x, it.y + 4); g.player.invuln = 2; } return 1; })()`);
  await sleep(280);
  s = await ev(`(() => { const g = XRC.game, it = g.room.items.find(i => i.id === 'p_n1'); return { taken: !it || it.taken, flag: !!g.save.flags.notes.p_n1, notes: Object.keys(g.save.flags.notes).length }; })()`);
  check('imported room note pickup writes flags.notes', s.taken === true && s.flag === true && s.notes === 1, JSON.stringify(s));
  await shot('13a-probe-room');

  // disable imported DLC -> dirty hint -> reload #2 keeps it stored but unmerged
  await ev('XRC.game.toTitle(); 1');
  await sleep(350);
  await ev('document.getElementById("btn-title-dlc").click(); 1');
  await sleep(250);
  await ev('document.querySelector("#dlc-list button[data-act=toggle][data-id=probe]").click(); 1');
  await sleep(250);
  s = await ev(`(() => { const cards = Array.from(document.querySelectorAll('#dlc-list .dlc-card')); const c = cards[1];
    return { enabled: XRC.DLC.isEnabled('probe'), cards: cards.length, off: c ? c.classList.contains('off') : null,
      badge: c ? c.querySelector('.dlc-badge').textContent : null, btn: c ? c.querySelector('button[data-act=toggle]').textContent : null,
      count: document.getElementById('dlc-count').textContent, state: localStorage.getItem('xrc_dlc_state_v1'),
      dirty: document.getElementById('btn-dlc-reload').classList.contains('highlight'),
      reloadText: document.getElementById('btn-dlc-reload').textContent,
      toast: Array.from(document.querySelectorAll('#toasts .toast')).map(t => t.textContent).join(' | ') }; })()`);
  check('disable imported DLC -> off card + state saved + dirty reload hint', s.enabled === false && s.cards === 2 && s.off === true && s.badge === '已停用' &&
    s.btn === '启用' && s.count === '已启用 1 / 2 个扩展' && s.state === '{"disabled":{"probe":true}}' && s.dirty &&
    s.reloadText.indexOf('有改动') >= 0 && s.toast.indexOf('《探针小窖》已停用 · 重载页面后生效') >= 0, JSON.stringify(s));
  await shot('13b-dlc-manager');

  await ev('window.__preReloadMark = 1; 1');
  await evQuiet('document.getElementById("btn-dlc-reload").click(); 1');
  const rl2 = await waitReload(12000);
  await sleep(250);
  s = await ev(`(() => { const DLC = XRC.DLC, WD = XRC.WorldData, hub = WD.ROOMS.hub || {};
    const pf = (hub.portals || []).find(p => p.id === 'probegate');
    return { mode: XRC.game.mode, activeIds: DLC.activeIds.join(','), order: DLC.order.join(','), errors: DLC.errors.length,
      rooms: WD.ROOM_ORDER.length, hasProbe: !!WD.ROOMS.probe_room, hasGate: !!pf, notes: WD.TOTALS.notes, hearts: WD.TOTALS.hearts, bosses: WD.TOTALS.bosses,
      probeOrigin: DLC.packs.probe && DLC.packs.probe.origin, probeEnabled: DLC.isEnabled('probe'), dirty: DLC.isDirty(),
      dlcCount: document.getElementById('dlc-count').textContent, foot: document.getElementById('title-foot').textContent }; })()`);
  check('reload #2: disabled probe stays stored but is not merged', rl2 && s.mode === 'title' && s.activeIds === 'tidefall' && s.order === 'tidefall,probe' &&
    s.errors === 0 && s.rooms === 24 && !s.hasProbe && !s.hasGate && s.notes === 17 && s.hearts === 4 && s.bosses === 8 &&
    s.probeOrigin === 'import' && s.probeEnabled === false && s.dirty === false &&
    s.dlcCount === '已启用 1 / 2 个扩展' && s.foot.indexOf('扩展 ×1') >= 0, JSON.stringify(s));

  // remove imported DLC (confirm) -> reload #3 clean
  await ev('document.getElementById("btn-title-dlc").click(); 1');
  await sleep(250);
  s = await ev(`(() => { const cards = Array.from(document.querySelectorAll('#dlc-list .dlc-card')); const c = cards[1];
    return { cards: cards.length, off: c ? c.classList.contains('off') : null, badge: c ? c.querySelector('.dlc-badge').textContent : null,
      acts: c ? Array.from(c.querySelectorAll('.dlc-acts button')).map(b => b.textContent) : null,
      removes: document.querySelectorAll('#dlc-list button[data-act=remove]').length }; })()`);
  check('DLC manager lists disabled import with remove action', s.cards === 2 && s.off === true && s.badge === '已停用' && s.acts && s.acts.join(',') === '启用,移除' && s.removes === 1, JSON.stringify(s));
  await ev('document.querySelector("#dlc-list button[data-act=remove][data-id=probe]").click(); 1');
  await sleep(220);
  s = await ev(`({ confirmVis: !document.getElementById('screen-confirm').classList.contains('hidden'), open: XRC.UI.confirmOpen,
    title: document.getElementById('confirm-title').textContent, yes: document.getElementById('confirm-yes-label').textContent })`);
  check('remove imported DLC asks confirm', s.confirmVis && s.open && s.title === '移除导入的 DLC' && s.yes === '移除', JSON.stringify(s));
  await ev('document.getElementById("btn-confirm-yes").click(); 1');
  await sleep(300);
  s = await ev(`(() => { const DLC = XRC.DLC, WD = XRC.WorldData;
    return { imports: localStorage.getItem('xrc_dlc_imports_v1'), state: localStorage.getItem('xrc_dlc_state_v1'),
      packs: Object.keys(DLC.packs).join(','), order: DLC.order.join(','), cards: document.querySelectorAll('#dlc-list .dlc-card').length,
      count: document.getElementById('dlc-count').textContent, activeIds: DLC.activeIds.join(','),
      merged: !!WD.ROOMS.probe_room, confirmVis: !document.getElementById('screen-confirm').classList.contains('hidden'),
      toast: Array.from(document.querySelectorAll('#toasts .toast')).map(t => t.textContent).join(' | ') }; })()`);
  check('confirm remove deletes import + pack + state', s.imports === '{}' && s.state === '{"disabled":{}}' && s.packs === 'tidefall' && s.order === 'tidefall' &&
    s.cards === 1 && s.count === '已启用 1 / 1 个扩展' && s.activeIds === 'tidefall' && !s.merged && !s.confirmVis &&
    s.toast.indexOf('已移除《探针小窖》 · 重载页面后生效') >= 0, JSON.stringify(s));

  await ev('window.__preReloadMark = 1; 1');
  await evQuiet('document.getElementById("btn-dlc-reload").click(); 1');
  const rl3 = await waitReload(12000);
  await sleep(250);
  s = await ev(`(() => { const DLC = XRC.DLC, WD = XRC.WorldData, hub = WD.ROOMS.hub || {};
    const pf = (hub.portals || []).find(p => p.id === 'probegate');
    return { mode: XRC.game.mode, activeIds: DLC.activeIds.join(','), order: DLC.order.join(','), errors: DLC.errors.length,
      rooms: WD.ROOM_ORDER.length, hasProbe: !!WD.ROOMS.probe_room || !!DLC.packs.probe, hasGate: !!pf,
      notes: WD.TOTALS.notes, hearts: WD.TOTALS.hearts, bosses: WD.TOTALS.bosses,
      imports: localStorage.getItem('xrc_dlc_imports_v1'), state: localStorage.getItem('xrc_dlc_state_v1'),
      dlcCount: document.getElementById('dlc-count').textContent, foot: document.getElementById('title-foot').textContent }; })()`);
  check('reload #3: import removed, folder pack intact (24 rooms, 17 notes)', rl3 && s.mode === 'title' && s.activeIds === 'tidefall' && s.order === 'tidefall' &&
    s.errors === 0 && s.rooms === 24 && !s.hasProbe && !s.hasGate && s.notes === 17 && s.hearts === 4 && s.bosses === 8 &&
    s.imports === '{}' && s.state === '{"disabled":{}}' && s.dlcCount === '已启用 1 / 1 个扩展' && s.foot.indexOf('扩展 ×1') >= 0, JSON.stringify(s));
  await ev('document.getElementById("btn-title-dlc").click(); 1');
  await sleep(250);
  s = await ev(`({ cards: document.querySelectorAll('#dlc-list .dlc-card').length, removes: document.querySelectorAll('#dlc-list button[data-act=remove]').length,
    errsHidden: document.getElementById('dlc-errors').classList.contains('hidden'), errsLen: document.getElementById('dlc-errors').children.length })`);
  check('DLC manager after cleanup: single folder pack, no errors', s.cards === 1 && s.removes === 0 && s.errsHidden && s.errsLen === 0, JSON.stringify(s));
  await ev('document.getElementById("btn-dlc-close").click(); 1');
  await sleep(220);

  /* ---------- 15. performance & auto-downgrade ---------- */
  await ev('document.getElementById("btn-continue").click(); 1');
  await sleep(520);
  s = await ev('({ mode: XRC.game.mode, room: XRC.game.room && XRC.game.room.id })');
  check('post-DLC title continue returns to hub', s.mode === 'play' && s.room === 'hub', JSON.stringify(s));
  await ev('XRC.game.enterRoom("hub", { reset: true, fullHeal: true }); 1');
  await sleep(600);
  const perf = await ev(`(async () => {
    const g = XRC.game;
    // pure render cost
    const t0 = performance.now();
    for (let i = 0; i < 90; i++) g.renderer.render(g, 1 / 60);
    const renderMs = (performance.now() - t0) / 90;
    // frame pacing
    const frames = await new Promise((res) => {
      const d = []; let last = 0;
      function f(t) { if (last) d.push(t - last); last = t; if (d.length < 150) requestAnimationFrame(f); else res(d); }
      requestAnimationFrame(f);
    });
    frames.sort((a, b) => a - b);
    return { renderMs: +renderMs.toFixed(3), med: +frames[75].toFixed(2), p95: +frames[Math.floor(frames.length * 0.95)].toFixed(2), max: +frames[frames.length - 1].toFixed(2) };
  })()`);
  check('hub render cost sane', perf && perf.renderMs < 12 && perf.med < 25, JSON.stringify(perf));
  // heavy room
  await ev('XRC.game.enterRoom("city_a", { reset: true, fullHeal: true }); 1');
  await sleep(500);
  const perf2 = await ev(`(() => { const g = XRC.game; const t0 = performance.now(); for (let i = 0; i < 90; i++) g.renderer.render(g, 1 / 60); return +((performance.now() - t0) / 90).toFixed(3); })()`);
  check('city_a render cost sane', perf2 < 12, 'renderMs=' + perf2);
  // auto downgrade logic
  const dg = await ev(`(() => { const g = XRC.game; g.applySettings('quality', 'auto'); const q = XRC.Quality; const before = q.preset.label;
    const changed = q.evaluate(30); const after = q.preset.label; const down = q.downgraded; g.renderer.applyQuality(); g.applySettings('quality', 'auto');
    return { before, changed, after, down, reset: q.preset.label, dg2: q.downgraded, lowEnd: typeof q.lowEnd() === 'boolean' }; })()`);
  check('auto quality downgrade works + resets', dg.changed === true && dg.after === '流畅' && dg.down === true && dg.reset === '均衡' && dg.dg2 === false, JSON.stringify(dg));
  await sleep(400);
  await shot('12-final-state');

  /* ---------- 16. final error check ---------- */
  const realErrors = errors.filter((e) => !/favicon/i.test(e));
  check('no runtime/console errors', realErrors.length === 0, realErrors.slice(0, 8).join(' || ') || '0 errors');

  const failed = results.filter((r) => !r.ok);
  console.log('\n==== SMOKE SUMMARY: ' + (results.length - failed.length) + '/' + results.length + ' passed, ' + failed.length + ' failed ====');
  if (failed.length) console.log('FAILED: ' + failed.map((f) => f.name).join(' ; '));
  return failed.length === 0;
}

let ok = false;
try {
  ok = await main();
} catch (e) {
  console.error('SMOKE CRASH: ' + (e && e.stack ? e.stack : e));
  if (errors.length) console.error('ERRORS SO FAR:\n' + errors.slice(0, 12).join('\n'));
} finally {
  try { if (ws) ws.close(); } catch (e) { /* ignore */ }
  try { if (proc && proc.pid) execSync('taskkill /PID ' + proc.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) { /* ignore */ }
  await sleep(500);
  try { fs.rmSync(PROBE_GOOD, { force: true }); } catch (e) { /* ignore */ }
  try { fs.rmSync(PROBE_BAD, { force: true }); } catch (e) { /* ignore */ }
  try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (e) { /* ignore */ }
}
process.exit(ok ? 0 : 1);
