import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of ['js/core.js', 'js/world-data.js', 'js/icons.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), sandbox, { filename: file });
}
const XRC = sandbox.window.XRC;
const { ROOMS, ROOM_ORDER, TABLETS, SHOP_ITEMS } = XRC.WorldData;

const errors = [];
const warnings = [];
const fail = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

const VALID_PAINT = new Set(['#', '=', '^', '~', 'B', 'F', 'g', 'h', 's', 't', 'C']);
const T = 32;

function buildGrid(room) {
  const W = room.w, H = room.h;
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  for (const op of room.paint) {
    const [ch, x, y, w, h] = op;
    if (!VALID_PAINT.has(ch)) fail(`${room.id}: invalid paint char ${ch}`);
    if (x < 1 || y < 1 || x + w > W - 1 || y + h > H - 1) {
      fail(`${room.id}: paint ${ch} out of interior (${x},${y},${w},${h})`);
    }
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) {
        if (yy >= 0 && yy < H && xx >= 0 && xx < W) g[yy][xx] = ch;
      }
    }
  }
  for (let x = 0; x < W; x++) { g[0][x] = '#'; g[H - 1][x] = '#'; }
  for (let y = 0; y < H; y++) { g[y][0] = '#'; g[y][W - 1] = '#'; }
  return g;
}

const rooms = ROOMS;
for (const id of ROOM_ORDER) {
  if (!rooms[id]) fail(`missing room ${id}`);
}
for (const id of Object.keys(rooms)) {
  if (!ROOM_ORDER.includes(id)) fail(`room ${id} not in ROOM_ORDER`);
  const room = rooms[id];
  if (room.id !== id) fail(`${id}: id mismatch`);
  if (!['hub', 'moss', 'fungal', 'crystal', 'city', 'sanctum', 'deep', 'abyss'].includes(room.region)) fail(`${id}: bad region`);
  room.grid = buildGrid(room);
  const W = room.w, H = room.h;

  // spawn default on interior
  if (!room.spawn || room.spawn.x < 1 || room.spawn.x > W - 1 || room.spawn.y < 1 || room.spawn.y > H - 1) fail(`${id}: bad spawn`);

  // rooms bounds
  if (W < 30 || H < 22) fail(`${id}: room too small ${W}x${H}`);

  // portals
  const pids = new Set();
  if (!Array.isArray(room.portals) || room.portals.length === 0) fail(`${id}: no portals`);
  for (const p of room.portals) {
    if (pids.has(p.id)) fail(`${id}: duplicate portal id ${p.id}`);
    pids.add(p.id);
    if (p.x < 1 || p.x + p.w > W - 1 || p.y < 1 || p.y + p.h > H - 1) fail(`${id}.${p.id}: portal out of interior`);
    if (p.w !== 2 || p.h !== 2) fail(`${id}.${p.id}: portal should be 2x2`);
    // floor row under portal must be static solid
    for (let xx = p.x; xx < p.x + p.w; xx++) {
      if (room.grid[p.y + p.h][xx] !== '#') fail(`${id}.${p.id}: portal floor at col ${xx} row ${p.y + p.h} is '${room.grid[p.y + p.h][xx]}' not '#'`);
    }
    // zone cells must be empty
    for (let yy = p.y; yy < p.y + p.h; yy++) {
      for (let xx = p.x; xx < p.x + p.w; xx++) {
        if (room.grid[yy][xx] !== '.') fail(`${id}.${p.id}: portal zone cell (${xx},${yy}) is '${room.grid[yy][xx]}' not empty`);
      }
    }
    // access: cells directly above and sides? check at least side cells at standing rows empty
    const target = rooms[p.to];
    if (!target) { fail(`${id}.${p.id}: target room ${p.to} missing`); continue; }
    const tp = (target.portals || []).find(q => q.id === p.t);
    if (!tp) { fail(`${id}.${p.id}: target portal ${p.to}.${p.t} missing`); continue; }
    if (tp.to !== id || tp.t !== p.id) fail(`${id}.${p.id}: portal link not symmetric with ${p.to}.${p.t} (${tp.to}.${tp.t})`);
  }
  // portal overlap
  for (let i = 0; i < room.portals.length; i++) {
    for (let j = i + 1; j < room.portals.length; j++) {
      const a = room.portals[i], b = room.portals[j];
      if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) fail(`${id}: portals ${a.id} and ${b.id} overlap`);
    }
  }

  // items
  const itemIds = new Set();
  for (const it of (room.items || [])) {
    if (itemIds.has(it.id)) fail(`${id}: duplicate item id ${it.id}`);
    itemIds.add(it.id);
    if (!['note', 'heart'].includes(it.t)) fail(`${id}: bad item type ${it.t}`);
    if (it.x < 1 || it.x > W - 1 || it.y < 1 || it.y > H - 1) fail(`${id}: item ${it.id} out of bounds`);
  }

  // spawns
  const validTypes = new Set(['crawler', 'spitter', 'hopper', 'drone', 'sentry', 'shadow', 'shield', 'npc', 'board', 'tablet']);
  for (const s of (room.spawns || [])) {
    if (!validTypes.has(s.t)) fail(`${id}: unknown spawn type ${s.t}`);
    if (s.x < 1 || s.x > W - 1 || s.y < 1 || s.y > H - 1) fail(`${id}: spawn ${s.t} out of bounds (${s.x},${s.y})`);
    if (s.t === 'tablet' && !TABLETS[s.id]) fail(`${id}: tablet ${s.id} missing text`);
  }

  // boss
  if (room.boss) {
    const b = room.boss;
    if (!b.name) fail(`${id}: boss missing name`);
    if (b.x < b.arena.x1 || b.x > b.arena.x2) fail(`${id}: boss x outside arena`);
    if (!Array.isArray(b.gates)) fail(`${id}: boss gates must be array`);
    for (const g of (b.gates || [])) {
      if (g.x < 1 || g.y < 1 || g.x + g.w > W - 1 || g.y + g.h > H - 1) fail(`${id}: boss gate out of bounds`);
      // no gate over ground surface row beneath (gate should sit on floor row at most)
      if (g.y + g.h > b.arena.floor) fail(`${id}: boss gate extends below floor`);
      // no portal inside gate
      for (const p of room.portals) {
        if (p.x < g.x + g.w && p.x + p.w > g.x && p.y < g.y + g.h && p.y + p.h > g.y) fail(`${id}: portal ${p.id} overlaps boss gate`);
      }
    }
    const tr = b.trigger;
    if (tr.x < 1 || tr.y < 1 || tr.x + tr.w > W - 1 || tr.y + tr.h > H - 1) fail(`${id}: boss trigger out of bounds`);
    for (const p of room.portals) {
      if (p.x < tr.x + tr.w && p.x + p.w > tr.x && p.y < tr.y + tr.h && p.y + p.h > tr.y) fail(`${id}: portal ${p.id} overlaps boss trigger`);
    }
    // floor under arena should be solid across
    for (let xx = Math.max(1, b.arena.x1); xx < Math.min(W - 1, b.arena.x2); xx++) {
      if (room.grid[b.arena.floor][xx] !== '#') fail(`${id}: arena floor missing solid at col ${xx} row ${b.arena.floor}`);
    }
  }

  // switch/gate consistency
  const gatesA = [];
  const gatesB = [];
  const swA = [];
  const swB = [];
  let benchCount = 0;
  room.grid.forEach((row, y) => row.forEach((ch, x) => {
    if (ch === 'g') gatesA.push([x, y]);
    if (ch === 'h') gatesB.push([x, y]);
    if (ch === 's') swA.push([x, y]);
    if (ch === 't') swB.push([x, y]);
    if (ch === 'C') benchCount++;
  }));
  if (gatesA.length && !swA.length) fail(`${id}: gates A without switch A`);
  if (swA.length && !gatesA.length) fail(`${id}: switch A without gates A`);
  if (gatesB.length && !swB.length) fail(`${id}: gates B without switch B`);
  if (swB.length && !gatesB.length) fail(`${id}: switch B without gates B`);
  if (swA.length > 1 || swB.length > 1) fail(`${id}: multiple switches on same channel`);

  // sanity: collectible stair/ground presence
}

// global checks
const allNotes = [];
const allHearts = [];
for (const id of ROOM_ORDER) {
  const r = rooms[id];
  for (const it of r.items || []) {
    if (it.t === 'note') allNotes.push(it.id);
    if (it.t === 'heart') allHearts.push(it.id);
  }
}
if (allNotes.length !== 12) fail(`expected 12 notes, got ${allNotes.length}`);
if (new Set(allNotes).size !== allNotes.length) fail('duplicate note ids');
// 3 heart pickups + 1 deep boss heart = 4
if (allHearts.length !== 3) fail(`expected 3 heart pickups + deep boss heart, got ${allHearts.length}`);

const tabletSpawns = new Set();
for (const id of ROOM_ORDER) for (const s of rooms[id].spawns || []) if (s.t === 'tablet') tabletSpawns.add(s.id);
for (const tid of Object.keys(TABLETS)) if (!tabletSpawns.has(tid)) fail(`tablet text ${tid} not placed`);
for (const tid of tabletSpawns) if (!TABLETS[tid]) fail(`tablet ${tid} has no text`);
if (Object.keys(TABLETS).length !== 6) fail(`expected 6 tablets, got ${Object.keys(TABLETS).length}`);

if (SHOP_ITEMS.length !== 4) fail('expected 4 shop items');

// map grid uniqueness
const mapCells = new Set();
for (const id of ROOM_ORDER) {
  const m = rooms[id].map;
  if (!m || m[0] < 0 || m[0] >= XRC.WorldData.MAP_COLS || m[1] < 0 || m[1] >= XRC.WorldData.MAP_ROWS) fail(`${id}: map coords out of grid`);
  const key = m.join(',');
  if (mapCells.has(key)) fail(`map cell duplicate ${key} (${id})`);
  mapCells.add(key);
}

// boss list
const bosses = ROOM_ORDER.filter(id => rooms[id].boss).map(id => rooms[id].boss.type);
if (bosses.length !== 6) fail(`expected 6 bosses, got ${bosses.length}`);

/* =========================================================
   DLC validation: folder DLC, merged world, imports, enable/disable, guide template
   ========================================================= */
function makeDlcSandbox(seed) {
  const timers = [];
  const store = new Map(Object.entries(seed || {}));
  const quiet = { log() {}, error() {}, warn() {} };
  const sb = {
    console: quiet,
    window: {
      setTimeout(fn) { timers.push(fn); return timers.length; },
      clearTimeout() {},
      localStorage: {
        getItem(k) { return store.has(k) ? store.get(k) : null; },
        setItem(k, v) { store.set(k, String(v)); },
        removeItem(k) { store.delete(k); }
      }
    }
  };
  vm.createContext(sb);
  for (const file of ['js/core.js', 'js/world-data.js', 'js/icons.js', 'js/audio.js', 'js/entities.js', 'js/bosses.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), sb, { filename: file });
  }
  const run = (code, filename) => vm.runInContext(code, sb, { filename: filename || 'inline.js' });
  const flush = () => { let guard = 0; while (timers.length && guard++ < 100) timers.shift()(); };
  return { sb, store, run, flush, XRC: sb.window.XRC };
}

function bootDlcEnv(env, manifestRel) {
  env.run(fs.readFileSync(path.join(root, 'js/dlc.js'), 'utf8'), 'js/dlc.js');
  if (manifestRel) {
    env.run(fs.readFileSync(path.join(root, manifestRel), 'utf8'), manifestRel);
    const list = env.sb.window.XRC_DLC_FILES || [];
    for (const rel of list) {
      const p = path.join(root, 'dlc', rel);
      if (!fs.existsSync(p)) { fail(`${manifestRel}: listed DLC file missing: dlc/${rel}`); continue; }
      env.run(fs.readFileSync(p, 'utf8'), 'dlc/' + rel);
      env.XRC.DLC.loadedFiles.push(rel);
    }
  }
  env.flush();
  env.XRC.DLC.finalize();
  return env.XRC.DLC;
}

function gridOf(room) {
  const W = room.w, H = room.h;
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  for (const op of room.paint || []) {
    const [ch, x, y, w, h] = op;
    if (!VALID_PAINT.has(ch)) fail(`${room.id}: invalid paint char ${ch}`);
    if (x < 1 || y < 1 || x + w > W - 1 || y + h > H - 1) fail(`${room.id}: paint ${ch} out of interior (${x},${y},${w},${h})`);
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) {
        if (yy >= 0 && yy < H && xx >= 0 && xx < W) g[yy][xx] = ch;
      }
    }
  }
  for (let x = 0; x < W; x++) { g[0][x] = '#'; g[H - 1][x] = '#'; }
  for (let y = 0; y < H; y++) { g[y][0] = '#'; g[y][W - 1] = '#'; }
  return g;
}

function validateMergedRooms(env, tag, ids) {
  const X = env.XRC;
  const WDM = X.WorldData;
  const TILE = X.TILE || 32;
  const seenItemIds = new Set();
  const oneWayPortals = [];
  for (const rid of WDM.ROOM_ORDER) {
    for (const it of (WDM.ROOMS[rid].items || [])) {
      if (!it || !it.id) continue;
      if (seenItemIds.has(it.id)) fail(`${tag}: duplicate item id across rooms: ${it.id}`);
      seenItemIds.add(it.id);
    }
  }
  for (const id of ids) {
    const room = WDM.ROOMS[id];
    if (!room) { fail(`${tag}: missing room ${id}`); continue; }
    const W = room.w, H = room.h;
    const g = room.grid = gridOf(room);
    const label = `${tag}.${id}`;
    if (!WDM.REGIONS[room.region]) fail(`${label}: region ${room.region} not registered`);
    if (!WDM.BIOMES[room.region]) fail(`${label}: biome ${room.region} not built`);
    if (X.Audio.scenes().indexOf(room.music) === -1) fail(`${label}: music scene ${room.music} missing`);
    if (W < 20 || W > 120 || H < 14 || H > 60) fail(`${label}: room size ${W}x${H} outside 20..120 x 14..60`);
    if (!Array.isArray(room.map) || room.map.length !== 2 || room.map[0] < 0 || room.map[1] < 0) fail(`${label}: bad map coords`);

    // spawn point
    const sp = room.spawn || {};
    if (!(sp.x >= 1 && sp.x <= W - 1 && sp.y >= 1 && sp.y <= H - 1)) fail(`${label}: spawn out of bounds`);
    else {
      const sx = Math.floor(sp.x), sy = Math.floor(sp.y);
      if (g[sy][sx] !== '#' && g[sy][sx] !== '=') fail(`${label}: spawn not on solid ground (col ${sx} row ${sy} = '${g[sy][sx]}')`);
      if (g[sy - 1] && g[sy - 1][sx] !== '.') fail(`${label}: spawn head cell (${sx},${sy - 1}) blocked by '${g[sy - 1][sx]}'`);
    }

    // portals
    const portals = room.portals || [];
    if (!portals.length) fail(`${label}: no portals`);
    const pids = new Set();
    for (const p of portals) {
      const pl = `${label}.${p.id}`;
      if (pids.has(p.id)) fail(`${pl}: duplicate portal id`);
      pids.add(p.id);
      if (p.x < 1 || p.x + p.w > W - 1 || p.y < 1 || p.y + p.h > H - 1) fail(`${pl}: portal out of interior`);
      if (p.w !== 2 || p.h !== 2) fail(`${pl}: portal should be 2x2`);
      for (let xx = p.x; xx < p.x + p.w; xx++) {
        const ch = g[p.y + p.h] && g[p.y + p.h][xx];
        if (ch !== '#' && ch !== '=') fail(`${pl}: portal floor at col ${xx} row ${p.y + p.h} is '${ch}' (need '#' or '=')`);
      }
      for (let yy = p.y; yy < p.y + p.h; yy++) {
        for (let xx = p.x; xx < p.x + p.w; xx++) {
          if (g[yy] && g[yy][xx] !== '.') fail(`${pl}: portal zone cell (${xx},${yy}) is '${g[yy][xx]}' not empty`);
        }
      }
      const target = WDM.ROOMS[p.to];
      if (!target) { fail(`${pl}: target room ${p.to} missing`); continue; }
      const tp = (target.portals || []).find(q => q.id === p.t);
      if (!tp) { fail(`${pl}: target portal ${p.to}.${p.t} missing`); continue; }
      // 允许单向门（例如打完首领后的退潮道）；但目标门若指回本房间，回程 id 必须对上
      if (tp.to === id && tp.t !== p.id) fail(`${pl}: back link mismatch with ${p.to}.${p.t} (${tp.to}.${tp.t})`);
      if (tp.to !== id) oneWayPortals.push(`${id}.${p.id} -> ${p.to}.${p.t}`);
    }
    for (let i = 0; i < portals.length; i++) {
      for (let j = i + 1; j < portals.length; j++) {
        const a = portals[i], b = portals[j];
        if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) fail(`${label}: portals ${a.id} and ${b.id} overlap`);
      }
    }

    // spawns
    const validTypes = new Set([...Object.keys(X.Enemies.types || {}), 'npc', 'board', 'tablet']);
    const solidRects = [];
    for (const s of (room.spawns || [])) {
      const sl = `${label}: spawn ${s.t}`;
      if (!validTypes.has(s.t)) fail(`${sl} unknown type`);
      if (!(s.x >= 1 && s.x <= W - 1 && s.y >= 1 && s.y <= H - 1)) fail(`${sl} out of bounds (${s.x},${s.y})`);
      if (s.t === 'tablet') {
        if (!WDM.TABLETS[s.id]) fail(`${sl} tablet ${s.id} has no text`);
        if (g[Math.floor(s.y)] && g[Math.floor(s.y)][Math.floor(s.x)] !== '#') fail(`${sl} tablet ${s.id} is not standing on '#'`);
      } else if (s.t === 'npc') {
        if (!s.id || !s.name) fail(`${sl} npc needs id and name`);
        if (typeof s.talk !== 'function' && !(s.dialog && Array.isArray(s.dialog.lines))) fail(`${sl} npc ${s.id} needs talk() or dialog.lines`);
        if (g[Math.floor(s.y)] && g[Math.floor(s.y)][Math.floor(s.x)] !== '#') fail(`${sl} npc ${s.id} is not standing on '#'`);
        solidRects.push({ name: 'npc ' + s.id, x: s.x * TILE - 14, y: (s.y - 1.5) * TILE, w: 28, h: 1.5 * TILE });
      } else if (s.t === 'board') {
        solidRects.push({ name: 'board', x: s.x * TILE - 20, y: (s.y - 1.5) * TILE, w: 40, h: 1.5 * TILE });
      } else if (!X.Enemies.cfg || !X.Enemies.cfg[s.t]) {
        fail(`${sl} enemy type ${s.t} has no cfg`);
      }
    }

    // items
    const itemIds = new Set();
    for (const it of (room.items || [])) {
      if (itemIds.has(it.id)) fail(`${label}: duplicate item id ${it.id}`);
      itemIds.add(it.id);
      if (it.t !== 'note' && it.t !== 'heart') fail(`${label}: bad item type ${it.t}`);
      if (!(it.x >= 1 && it.x <= W - 1 && it.y >= 1 && it.y <= H - 1)) fail(`${label}: item ${it.id} out of bounds`);
      const cx = Math.floor(it.x), cy = Math.floor(it.y);
      const ch = g[cy] && g[cy][cx];
      if (ch !== '.') fail(`${label}: item ${it.id} center cell (${cx},${cy}) is '${ch}' not air`);
    }

    // portal zone vs npc/board footprints
    for (const p of portals) {
      const pr = { x: p.x * TILE, y: p.y * TILE, w: p.w * TILE, h: p.h * TILE };
      for (const r of solidRects) {
        if (pr.x < r.x + r.w && pr.x + pr.w > r.x && pr.y < r.y + r.h && pr.y + pr.h > r.y) fail(`${label}: portal ${p.id} overlaps ${r.name}`);
      }
    }

    // boss
    if (room.boss) {
      const b = room.boss;
      const bl = `${label}.boss`;
      if (!X.Enemies.bossTypes[b.type]) fail(`${bl}: boss type ${b.type} not registered`);
      if (!b.name) fail(`${bl}: missing name`);
      const a = b.arena || {};
      if (!(a.x1 >= 1 && a.x2 <= W - 2 && a.x1 < a.x2 - 2)) fail(`${bl}: bad arena x ${a.x1}..${a.x2}`);
      if (!(a.floor >= 2 && a.floor <= H - 2)) fail(`${bl}: bad arena floor ${a.floor}`);
      if (a.floor >= 0 && a.floor < H) {
        for (let xx = Math.max(1, a.x1); xx <= Math.min(W - 2, a.x2); xx++) {
          if (g[a.floor][xx] !== '#') fail(`${bl}: arena floor col ${xx} row ${a.floor} is '${g[a.floor][xx]}' not '#'`);
        }
      }
      if (!(b.x >= a.x1 && b.x <= a.x2)) fail(`${bl}: boss x ${b.x} outside arena`);
      const bx = Math.floor(b.x);
      if (b.float) {
        const by = Math.floor(b.y);
        if (g[by] && g[by][bx] !== '.') fail(`${bl}: float boss cell (${bx},${by}) is '${g[by][bx]}' not air`);
        if (!(b.y > a.floor - 12 && b.y < a.floor)) fail(`${bl}: float boss y ${b.y} not above floor ${a.floor}`);
      } else {
        const fy = Math.round(b.y);
        if (g[fy] && g[fy][bx] !== '#') fail(`${bl}: boss feet row ${fy} col ${bx} is '${g[fy] && g[fy][bx]}' not '#'`);
        if (g[fy - 1] && g[fy - 1][bx] !== '.') fail(`${bl}: boss body cell (${bx},${fy - 1}) is '${g[fy - 1][bx]}' not air`);
      }
      if (!Array.isArray(b.gates) || !b.gates.length) fail(`${bl}: gates missing`);
      for (const gt of (b.gates || [])) {
        if (gt.x < 1 || gt.y < 1 || gt.x + gt.w > W - 1 || gt.y + gt.h > H - 1) fail(`${bl}: gate out of bounds`);
        if (gt.y + gt.h > a.floor) fail(`${bl}: gate extends below floor`);
        for (let yy = Math.max(1, gt.y); yy < gt.y + gt.h; yy++) {
          for (let xx = Math.max(1, gt.x); xx < gt.x + gt.w; xx++) {
            if (g[yy] && g[yy][xx] !== '.') fail(`${bl}: gate cell (${xx},${yy}) is '${g[yy][xx]}' not empty in paint`);
          }
        }
        for (const p of portals) {
          if (p.x < gt.x + gt.w && p.x + p.w > gt.x && p.y < gt.y + gt.h && p.y + p.h > gt.y) fail(`${bl}: portal ${p.id} overlaps gate`);
        }
      }
      const tr = b.trigger || {};
      if (!(tr.x >= 1 && tr.y >= 1 && tr.x + tr.w <= W - 1 && tr.y + tr.h <= H - 1)) fail(`${bl}: trigger out of bounds`);
      for (const p of portals) {
        if (p.x < tr.x + tr.w && p.x + p.w > tr.x && p.y < tr.y + tr.h && p.y + p.h > tr.y) fail(`${bl}: portal ${p.id} overlaps boss trigger`);
      }
    }

    // switch / gate / bench consistency
    const gatesA = [], gatesB = [], swA = [], swB = [];
    g.forEach((row, y) => row.forEach((ch, x) => {
      if (ch === 'g') gatesA.push([x, y]);
      if (ch === 'h') gatesB.push([x, y]);
      if (ch === 's') swA.push([x, y]);
      if (ch === 't') swB.push([x, y]);
      if (ch === 'C') {
        if (g[y + 1] && g[y + 1][x] !== '#') fail(`${label}: bench at (${x},${y}) has no solid below`);
        if (g[y - 1] && g[y - 1][x] !== '.') fail(`${label}: bench at (${x},${y}) head blocked`);
      }
    }));
    if (gatesA.length && !swA.length) fail(`${label}: gates A without switch A`);
    if (swA.length && !gatesA.length) fail(`${label}: switch A without gates A`);
    if (gatesB.length && !swB.length) fail(`${label}: gates B without switch B`);
    if (swB.length && !gatesB.length) fail(`${label}: switch B without gates B`);
    if (swA.length > 1 || swB.length > 1) fail(`${label}: multiple switches on same channel`);
  }
  env._oneWay = oneWayPortals;
  return seenItemIds;
}

// DLC 房间指向原版房间（注入门）时，检查注入门在原版房间里的落点
function validateInjectedPortals(env, tag, dlcIds) {
  const X = env.XRC;
  const WDM = X.WorldData;
  const TILE = X.TILE || 32;
  const checked = [];
  for (const rid of WDM.ROOM_ORDER) {
    const room = WDM.ROOMS[rid];
    if (!room.dlc || (dlcIds && dlcIds.indexOf(room.dlc) === -1)) continue;
    for (const p of (room.portals || [])) {
      const target = WDM.ROOMS[p.to];
      if (!target || target.dlc) continue;
      const tp = (target.portals || []).find(q => q.id === p.t);
      if (!tp) { fail(`${tag}: ${rid}.${p.id} points at missing base portal ${p.to}.${p.t}`); continue; }
      const label = `${tag}: injected ${p.to}.${tp.id}`;
      const tg = target._injectGrid || (target._injectGrid = gridOf(target));
      if (!(tp.x >= 1 && tp.x + tp.w <= target.w - 1 && tp.y >= 1 && tp.y + tp.h <= target.h - 1)) fail(`${label}: out of interior`);
      if (tp.w !== 2 || tp.h !== 2) fail(`${label}: should be 2x2`);
      for (let xx = tp.x; xx < tp.x + tp.w; xx++) {
        const ch = tg[tp.y + tp.h] && tg[tp.y + tp.h][xx];
        if (ch !== '#' && ch !== '=') fail(`${label}: floor at col ${xx} row ${tp.y + tp.h} is '${ch}' (need '#' or '=')`);
      }
      for (let yy = tp.y; yy < tp.y + tp.h; yy++) {
        for (let xx = tp.x; xx < tp.x + tp.w; xx++) {
          if (tg[yy] && tg[yy][xx] !== '.') fail(`${label}: zone cell (${xx},${yy}) is '${tg[yy][xx]}' not empty`);
        }
      }
      for (const q of (target.portals || [])) {
        if (q === tp) continue;
        if (tp.x < q.x + q.w && tp.x + tp.w > q.x && tp.y < q.y + q.h && tp.y + tp.h > q.y) fail(`${label}: overlaps portal ${q.id}`);
      }
      const pr = { x: tp.x * TILE, y: tp.y * TILE, w: tp.w * TILE, h: tp.h * TILE };
      for (const it of (target.items || [])) {
        const ix = it.x * TILE, iy = it.y * TILE;
        if (ix + 16 > pr.x && ix - 16 < pr.x + pr.w && iy + 16 > pr.y && iy - 16 < pr.y + pr.h) fail(`${label}: overlaps item ${it.id}`);
      }
      for (const s of (target.spawns || [])) {
        if (s.t === 'npc' || s.t === 'board' || s.t === 'tablet') {
          const sx = s.x * TILE, sy = s.y * TILE;
          if (sx + 20 > pr.x && sx - 20 < pr.x + pr.w && sy > pr.y && sy - 56 < pr.y + pr.h) fail(`${label}: overlaps spawn ${s.t} ${s.id || s.name || ''}`);
        }
      }
      checked.push(p.to + '.' + tp.id);
    }
  }
  return checked;
}

const TF_IDS = ['tide_a', 'tide_b', 'tide_c', 'brine_a', 'brine_b', 'brine_c', 'brine_d'];

// 1) folder DLC as shipped
const dlcEnv = makeDlcSandbox();
const DLC = bootDlcEnv(dlcEnv, 'dlc/index.js');
const WDX = dlcEnv.XRC.WorldData;
for (const e of DLC.errors) fail('[dlc] ' + e);
if (DLC.activeIds.indexOf('tidefall') === -1) fail('dlc: tidefall should be active by default');
const manifestList = dlcEnv.sb.window.XRC_DLC_FILES || [];
if (!manifestList.length) fail('dlc/index.js lists no files');
if (DLC.loadedFiles.length !== manifestList.length) fail(`dlc: manifest lists ${manifestList.length} files but loaded ${DLC.loadedFiles.length}`);
const tfPack = DLC.packs.tidefall;
if (!tfPack) fail('dlc: tidefall pack missing');
else {
  if (tfPack.origin !== 'folder') fail('dlc: tidefall origin should be folder');
  const st = tfPack.stats;
  const expectStats = { rooms: 7, bosses: 2, notes: 5, hearts: 1, tablets: 4, npcs: 2, doorways: 16, regions: 2, enemies: 2, icons: 5, music: 2 };
  for (const k of Object.keys(expectStats)) {
    if (st[k] !== expectStats[k]) fail(`dlc: tidefall stats.${k} = ${st[k]}, expected ${expectStats[k]}`);
  }
}
for (const id of TF_IDS) {
  const r = WDX.ROOMS[id];
  if (!r) { fail('dlc: tidefall room missing: ' + id); continue; }
  if (r.dlc !== 'tidefall') fail(`dlc: ${id} dlc field should be tidefall`);
  if (WDX.ROOM_ORDER.indexOf(id) === -1) fail(`dlc: ${id} not in ROOM_ORDER`);
}
if (WDX.ROOM_ORDER.length !== 24) fail(`dlc: expected 24 rooms after tidefall, got ${WDX.ROOM_ORDER.length}`);
validateMergedRooms(dlcEnv, 'tidefall', TF_IDS);
const injected = validateInjectedPortals(dlcEnv, 'tidefall');
for (const key of ['hub.tidegate']) {
  if (injected.indexOf(key) === -1) fail(`dlc: injected portal ${key} not resolved`);
}
if (!(WDX.ROOMS.hub.portals || []).some(p => p.id === 'tidegate' && p.to === 'tide_a' && p.t === 'w')) fail('dlc: hub.tidegate missing or wrong target');
{
  const total = WDX.TOTALS || {};
  if (total.notes !== 17 || total.hearts !== 4 || total.bosses !== 8) fail(`dlc: merged totals mismatch ${JSON.stringify(total)}`);
  const bt = WDX.BASE_TOTALS || {};
  if (bt.notes !== 12 || bt.hearts !== 3 || bt.bosses !== 6) fail(`dlc: BASE_TOTALS mismatch ${JSON.stringify(bt)}`);
  if (Object.keys(WDX.BASE_NOTE_IDS || {}).length !== 12) fail('dlc: BASE_NOTE_IDS should hold 12 base notes');
  if (Object.keys(WDX.BASE_NOTE_IDS || {}).some(k => !String(k).startsWith('n_'))) fail('dlc: BASE_NOTE_IDS has non-base ids');
}
for (const ic of ['tide', 'lantern', 'bell', 'conch', 'salt']) {
  try {
    const svg = dlcEnv.XRC.icon(ic);
    if (!svg || String(svg).indexOf(ic) === -1) fail(`dlc: icon ${ic} not registered in sprite`);
  } catch (err) { fail(`dlc: icon ${ic} threw: ${err.message}`); }
}
for (const sc of ['tide', 'brine']) {
  if (dlcEnv.XRC.Audio.scenes().indexOf(sc) === -1) fail(`dlc: music scene ${sc} not registered`);
}
for (const et of ['saltcrab', 'lantern']) {
  if (!dlcEnv.XRC.Enemies.types[et]) fail(`dlc: enemy type ${et} not registered`);
}
for (const bt of ['boss_tide_warden', 'boss_tide_drowned']) {
  if (!dlcEnv.XRC.Enemies.bossTypes[bt]) fail(`dlc: boss type ${bt} not registered`);
}
for (const tk of ['t_tide_c', 't_brine_a', 't_brine_b', 't_brine_d']) {
  if (!WDX.TABLETS[tk]) fail(`dlc: tablet ${tk} not merged`);
}

// 2) import / validate API on the same env
const guide = fs.readFileSync(path.join(root, 'dlc/DLC编写指南.md'), 'utf8');
let templateSrc = '';
let dlcApiOk = false;
{
  const s3 = guide.indexOf('## 3. 最小可运行模板');
  const s4 = guide.indexOf('## 4. ', s3);
  if (s3 === -1 || s4 === -1) fail('guide: section 3 最小可运行模板 not found');
  else {
    const m = /```js\r?\n([\s\S]*?)```/.exec(guide.slice(s3, s4));
    if (m) templateSrc = m[1];
    else fail('guide: no js code block in section 3');
  }
}
if (templateSrc) {
  const D = dlcEnv.XRC.DLC;
  const vEmpty = D.validateSource('');
  if (vEmpty.ok || vEmpty.error.indexOf('没有调用') === -1) fail('dlc api: validateSource(\'\') should report missing register');
  const vSyn = D.validateSource('function (');
  if (vSyn.ok || vSyn.error.indexOf('脚本执行出错') === -1) fail('dlc api: syntax error should be reported');
  const vId = D.validateSource("window.XRC.DLC.register({ id: 'x', name: '太短' })");
  if (vId.ok || vId.error.indexOf('id 无效') === -1) fail('dlc api: bad id should be rejected');
  const vName = D.validateSource("window.XRC.DLC.register({ id: 'ab', name: '' })");
  if (vName.ok || vName.error.indexOf('缺少 name') === -1) fail('dlc api: missing name should be rejected');
  const emptySrc = D.importSource('', 'x.js');
  if (emptySrc.ok || emptySrc.error.indexOf('内容为空') === -1) fail('dlc api: empty import should be rejected');
  const bigSrc = D.importSource('a'.repeat(1024 * 1024 + 8), 'big.js');
  if (bigSrc.ok || bigSrc.error.indexOf('1MB') === -1) fail('dlc api: >1MB import should be rejected');
  const dupSrc = D.importSource("window.XRC.DLC.register({ id: 'tidefall', name: '冒名顶替' });", 'dup.js');
  if (dupSrc.ok || dupSrc.error.indexOf('已存在同 ID 的文件夹 DLC') === -1) fail('dlc api: folder id conflict should be rejected: ' + JSON.stringify(dupSrc));
  const imp = D.importSource(templateSrc, 'coin-vault.js');
  if (!imp.ok) fail('dlc api: guide template import failed: ' + imp.error);
  else {
    if (imp.pack.id !== 'coinvault') fail('dlc api: template id should be coinvault, got ' + imp.pack.id);
    if (imp.replaced) fail('dlc api: first import should not be a replacement');
    if (imp.pack.origin !== 'import') fail('dlc api: template origin should be import');
    if (imp.pack.stats.rooms !== 1 || imp.pack.stats.notes !== 1 || imp.pack.stats.tablets !== 1) fail('dlc api: template stats mismatch ' + JSON.stringify(imp.pack.stats));
    const re = D.importSource(templateSrc, 'coin-vault-2.js');
    if (!re.ok || !re.replaced) fail('dlc api: re-import should replace existing import');
    if (D.listImports().length !== 1) fail('dlc api: re-import should keep a single storage entry');
    const rm = D.removeImport('coinvault');
    if (!rm.ok) fail('dlc api: removeImport failed: ' + rm.error);
    if (D.listImports().length !== 0) fail('dlc api: imports storage not cleared after remove');
    const rmFolder = D.removeImport('tidefall');
    if (rmFolder.ok || rmFolder.error.indexOf('只能移除') === -1) fail('dlc api: removing a folder DLC should be rejected');
  }
  D.setEnabled('tidefall', false);
  if (D.isEnabled('tidefall') !== false) fail('dlc api: setEnabled(false) did not persist');
  const st1 = JSON.parse(dlcEnv.store.get('xrc_dlc_state_v1') || '{}');
  if (!(st1.disabled && st1.disabled.tidefall)) fail('dlc api: state storage missing disabled.tidefall');
  D.setEnabled('tidefall', true);
  if (D.isEnabled('tidefall') !== true) fail('dlc api: setEnabled(true) did not persist');
  const st2 = JSON.parse(dlcEnv.store.get('xrc_dlc_state_v1') || '{}');
  if (st2.disabled && st2.disabled.tidefall) fail('dlc api: disabled.tidefall not cleared after enable');

  // 3) fresh session seeded with the imported template: tidefall + coinvault both enabled
  const seedImports = JSON.stringify({
    coinvault: { id: 'coinvault', name: '旧币窖', filename: 'coin-vault.js', source: templateSrc, importedAt: 1 }
  });
  const env2 = makeDlcSandbox({ xrc_dlc_imports_v1: seedImports });
  const D2 = bootDlcEnv(env2, 'dlc/index.js');
  const WD2 = env2.XRC.WorldData;
  for (const e of D2.errors) fail('[dlc import seed] ' + e);
  if (D2.activeIds.slice().sort().join(',') !== 'coinvault,tidefall') fail('dlc seed: activeIds should be tidefall + coinvault, got ' + D2.activeIds.join(','));
  const pack2 = D2.packs.coinvault;
  if (!pack2 || pack2.origin !== 'import') fail('dlc seed: imported coinvault pack missing or wrong origin');
  if (!WD2.ROOMS.coin_vault || WD2.ROOMS.coin_vault.dlc !== 'coinvault') fail('dlc seed: coin_vault room not merged');
  validateMergedRooms(env2, 'coinvault', ['coin_vault']);
  const injected2 = validateInjectedPortals(env2, 'coinvault');
  if (injected2.indexOf('hub.vaultgate') === -1) fail('dlc seed: hub.vaultgate not resolved');
  if (!(WD2.ROOMS.hub.portals || []).some(p => p.id === 'vaultgate' && p.to === 'coin_vault' && p.t === 'w')) fail('dlc seed: hub.vaultgate missing');
  if (!WD2.TOTALS || WD2.TOTALS.notes !== 18 || WD2.TOTALS.hearts !== 4 || WD2.TOTALS.bosses !== 8) fail('dlc seed: totals mismatch ' + JSON.stringify(WD2.TOTALS));
  if (Object.keys(WD2.BASE_NOTE_IDS || {}).length !== 12) fail('dlc seed: BASE_NOTE_IDS should still hold 12 base notes');

  // 4) coinvault disabled: its room and injected portal disappear
  const env3 = makeDlcSandbox({ xrc_dlc_imports_v1: seedImports, xrc_dlc_state_v1: JSON.stringify({ disabled: { coinvault: true } }) });
  const D3 = bootDlcEnv(env3, 'dlc/index.js');
  const WD3 = env3.XRC.WorldData;
  for (const e of D3.errors) fail('[dlc disabled import] ' + e);
  if (D3.activeIds.join(',') !== 'tidefall') fail('dlc disabled: activeIds should be tidefall only, got ' + D3.activeIds.join(','));
  if (WD3.ROOMS.coin_vault) fail('dlc disabled: coin_vault should not be merged');
  if ((WD3.ROOMS.hub.portals || []).some(p => p.id === 'vaultgate')) fail('dlc disabled: hub.vaultgate should not be injected');
  if (D3.packs.coinvault && !D3.packs.coinvault.disabled) fail('dlc disabled: pack.disabled flag not set');
  if (!WD3.TOTALS || WD3.TOTALS.notes !== 17) fail('dlc disabled: totals.notes should be 17, got ' + JSON.stringify(WD3.TOTALS));

  // 5) everything disabled: base world intact
  const env4 = makeDlcSandbox({ xrc_dlc_imports_v1: seedImports, xrc_dlc_state_v1: JSON.stringify({ disabled: { tidefall: true, coinvault: true } }) });
  const D4 = bootDlcEnv(env4, 'dlc/index.js');
  const WD4 = env4.XRC.WorldData;
  for (const e of D4.errors) fail('[dlc all disabled] ' + e);
  if (D4.activeIds.length !== 0) fail('dlc all disabled: no pack should be active');
  if (WD4.ROOM_ORDER.length !== 17) fail('dlc all disabled: expected 17 base rooms, got ' + WD4.ROOM_ORDER.length);
  if (WD4.ROOMS.tide_a || env4.XRC.Enemies.types.saltcrab || env4.XRC.Enemies.bossTypes.boss_tide_warden) fail('dlc all disabled: tidefall content leaked into base world');
  if ((WD4.ROOMS.hub.portals || []).some(p => p.id === 'tidegate' || p.id === 'vaultgate')) fail('dlc all disabled: injected portals leaked');
  if (!WD4.TOTALS || WD4.TOTALS.notes !== 12 || WD4.TOTALS.hearts !== 3 || WD4.TOTALS.bosses !== 6) fail('dlc all disabled: base totals mismatch ' + JSON.stringify(WD4.TOTALS));
  dlcApiOk = true;
}

// emoji scan
const emojiRe = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{1F1E6}-\u{1F1FF}]/u;
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) { if (ent.name !== 'tools') walk(p); continue; }
    if (!/\.(js|css|html|md|json)$/.test(ent.name)) continue;
    const txt = fs.readFileSync(p, 'utf8');
    const m = txt.match(emojiRe);
    if (m) fail(`emoji-like character ${JSON.stringify(m[0])} found in ${path.relative(root, p)}`);
  }
}
walk(root);

console.log('Rooms:', ROOM_ORDER.length, '| Bosses:', bosses.join(', '));
console.log('Portals:', ROOM_ORDER.reduce((n, id) => n + rooms[id].portals.length, 0), '| Notes:', allNotes.length, '| Heart pickups:', allHearts.length, '| Tablets:', Object.keys(TABLETS).length);
console.log('DLC active (default):', DLC.activeIds.join(', '), '| merged rooms:', WDX.ROOM_ORDER.length,
  '| notes:', WDX.TOTALS.notes, '| hearts:', WDX.TOTALS.hearts, '| bosses:', WDX.TOTALS.bosses,
  '| injected portals:', injected.join(', '));
console.log('Guide template import + seeded import/disable scenarios:', dlcApiOk ? 'OK' : 'SKIPPED');
if (!dlcApiOk) fail('dlc api checks did not run');
if (warnings.length) {
  console.log('\nWarnings:');
  for (const w of warnings) console.log(' -', w);
}
if (errors.length) {
  console.error('\nVALIDATION FAILED (' + errors.length + '):');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}
console.log('\nData validation passed.');
