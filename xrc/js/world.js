(function () {
  'use strict';
  const XRC = (window.XRC = window.XRC || {});
  const T = XRC.TILE;
  const U = XRC.util;

  /* ---------------- Shared AABB physics (center-based) ---------------- */
  const Physics = XRC.Physics = {
    moveX(ent, room, dt) {
      ent.x += ent.vx * dt;
      const half = ent.w / 2, eps = 0.01;
      let hit = false;
      if (ent.vx > 0) {
        const tx = Math.floor((ent.x + half - eps) / T);
        const y1 = Math.floor((ent.y - ent.h / 2 + eps) / T);
        const y2 = Math.floor((ent.y + ent.h / 2 - eps) / T);
        for (let ty = y1; ty <= y2; ty++) {
          if (room.isSolid(tx, ty)) { ent.x = tx * T - half - eps; hit = true; break; }
        }
      } else if (ent.vx < 0) {
        const tx = Math.floor((ent.x - half + eps) / T);
        const y1 = Math.floor((ent.y - ent.h / 2 + eps) / T);
        const y2 = Math.floor((ent.y + ent.h / 2 - eps) / T);
        for (let ty = y1; ty <= y2; ty++) {
          if (room.isSolid(tx, ty)) { ent.x = (tx + 1) * T + half + eps; hit = true; break; }
        }
      }
      ent.hitWall = hit;
      return hit;
    },
    moveY(ent, room, dt, useOneWay) {
      const prevBottom = ent.y + ent.h / 2;
      ent.y += ent.vy * dt;
      const halfW = ent.w / 2, halfH = ent.h / 2, eps = 0.01;
      let onGround = false, hitCeil = false, onOneWay = false;
      const x1 = Math.floor((ent.x - halfW + eps) / T);
      const x2 = Math.floor((ent.x + halfW - eps) / T);
      if (ent.vy >= 0) {
        const ty = Math.floor((ent.y + halfH - eps) / T);
        for (let tx = x1; tx <= x2; tx++) {
          let hit = room.isSolid(tx, ty);
          let ow = false;
          if (!hit && useOneWay && room.isOneWay(tx, ty) && prevBottom <= ty * T + 1.5) {
            hit = true; ow = true;
          }
          if (hit) {
            ent.y = ty * T - halfH - eps;
            ent.vy = 0;
            onGround = true;
            onOneWay = ow;
            break;
          }
        }
      } else {
        const ty = Math.floor((ent.y - halfH + eps) / T);
        for (let tx = x1; tx <= x2; tx++) {
          if (room.isSolid(tx, ty)) {
            ent.y = (ty + 1) * T + halfH + eps;
            ent.vy = 0;
            hitCeil = true;
            break;
          }
        }
      }
      ent.onGround = onGround;
      ent.onOneWay = onOneWay;
      ent.hitCeil = hitCeil;
      return { onGround, hitCeil, onOneWay };
    }
  };

  const CHANNEL_KIND = { s: 'A', t: 'B' };
  const GATE_KIND = { g: 'A', h: 'B' };

  class Room {
    constructor(game, def) {
      this.game = game;
      this.def = def;
      this.id = def.id;
      this.w = def.w;
      this.h = def.h;
      this.pxW = def.w * T;
      this.pxH = def.h * T;
      this.palette = XRC.WorldData.BIOMES[def.region] || XRC.WorldData.BIOMES.hub;
      this.grid = [];
      this.dyn = new Map();
      this.switches = [];
      this.benches = [];
      this.hazards = [];
      this.portals = def.portals || [];
      this.activeGates = [];
      this.gateTiles = new Set();
      this.enemies = [];
      this.projectiles = [];
      this.particles = [];
      this.shards = [];
      this.items = [];
      this.interactables = [];
      this.npcs = {};
      this.tablets = {};
      this.board = null;
      this.boss = null;
      this.bossActive = false;
      this.bossDefeated = false;
      this.cache = null;
      this.cacheScale = 1;
      this.time = 0;
      this.build();
    }

    build() {
      const def = this.def, W = this.w, H = this.h;
      const flags = this.game.save.flags;
      const grid = Array.from({ length: H }, () => Array(W).fill('.'));
      for (const op of def.paint) {
        const ch = op[0], x = op[1], y = op[2], w = op[3], h = op[4];
        for (let yy = y; yy < y + h; yy++) {
          for (let xx = x; xx < x + w; xx++) {
            if (yy > 0 && yy < H - 1 && xx > 0 && xx < W - 1) grid[yy][xx] = ch;
          }
        }
      }
      for (let x = 0; x < W; x++) { grid[0][x] = '#'; grid[H - 1][x] = '#'; }
      for (let y = 0; y < H; y++) { grid[y][0] = '#'; grid[y][W - 1] = '#'; }

      for (let ty = 0; ty < H; ty++) {
        for (let tx = 0; tx < W; tx++) {
          const ch = grid[ty][tx];
          const key = tx + ',' + ty;
          if (ch === 'B') {
            grid[ty][tx] = '.';
            this.dyn.set(key, { tx, ty, kind: 'barrier', key, rect: { x: tx * T, y: ty * T, w: T, h: T } });
          } else if (ch === 'F') {
            grid[ty][tx] = '.';
            if (!flags.seal_abyss_a) this.dyn.set(key, { tx, ty, kind: 'seal', key, rect: { x: tx * T, y: ty * T, w: T, h: T } });
          } else if (ch === 'g' || ch === 'h') {
            grid[ty][tx] = '.';
            const chn = GATE_KIND[ch];
            if (!flags.switches[def.id + ':' + chn]) {
              this.dyn.set(key, { tx, ty, kind: 'gate' + chn, key, channel: chn, rect: { x: tx * T, y: ty * T, w: T, h: T } });
            }
          } else if (ch === 's' || ch === 't') {
            grid[ty][tx] = '.';
            const chn = CHANNEL_KIND[ch];
            const latched = !!flags.switches[def.id + ':' + chn];
            this.switches.push({
              tx, ty, channel: chn, latched,
              cx: (tx + 0.5) * T, cy: (ty + 0.5) * T,
              rect: { x: (tx + 0.5) * T - 11, y: (ty + 0.5) * T - 11, w: 22, h: 22 }
            });
          } else if (ch === 'C') {
            grid[ty][tx] = '.';
            const bx = (tx + 0.5) * T, by = (ty + 1) * T;
            this.benches.push({
              tx, ty, x: bx, y: by, w: 28, h: 40,
              rect: { x: bx - 14, y: by - 40, w: 28, h: 40 }
            });
          } else if (ch === '^') {
            this.hazards.push({ x: tx * T + 4, y: ty * T + 14, w: T - 8, h: T - 18, type: 'spike' });
          } else if (ch === '~') {
            this.hazards.push({ x: tx * T + 1, y: ty * T + 9, w: T - 2, h: T - 23, type: 'acid' });
          }
        }
      }
      this.grid = grid;

      // items (notes / hearts)
      for (const it of (def.items || [])) {
        const collected = it.t === 'note' ? flags.notes[it.id] : flags.hearts[it.id];
        if (collected) continue;
        const w = it.t === 'note' ? 18 : 24, h = it.t === 'note' ? 22 : 24;
        this.items.push({
          kind: it.t, id: it.id, x: it.x * T, y: it.y * T, w, h,
          bob: Math.random() * Math.PI * 2, taken: false
        });
      }

      // spawns
      for (const s of (def.spawns || [])) {
        if (s.t === 'npc') {
          const e = {
            kind: 'npc', id: s.id, name: s.name, color: s.color || '#ffd37a', x: s.x * T, y: s.y * T, w: 26, h: 44,
            talk: typeof s.talk === 'function' ? s.talk : null,
            dialog: s.dialog || null, prompt: s.prompt || null
          };
          e.rect = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
          this.npcs[s.id] = e;
          this.interactables.push(e);
        } else if (s.t === 'board') {
          const e = { kind: 'board', name: '墟壤图志', x: s.x * T, y: s.y * T, w: 34, h: 46 };
          e.rect = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
          this.board = e;
          this.interactables.push(e);
        } else if (s.t === 'tablet') {
          const info = XRC.WorldData.TABLETS[s.id] || { name: '石碑', color: '#ffd37a', lines: ['……'] };
          const e = { kind: 'tablet', id: s.id, name: info.name, color: info.color, x: s.x * T, y: s.y * T, w: 24, h: 36 };
          e.rect = { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
          this.tablets[s.id] = e;
          this.interactables.push(e);
        } else if (XRC.Enemies) {
          const e = XRC.Enemies.create(s, this, this.game);
          if (e) this.enemies.push(e);
        }
      }

      // boss
      if (def.boss && !flags.bosses[def.boss.type]) {
        const b = XRC.Enemies.createBoss(def.boss, this, this.game);
        if (b) {
          this.boss = b;
          b.dormant = true;
          this.enemies.push(b);
        }
      } else if (def.boss) {
        this.bossDefeated = true;
      }
    }

    /* ---------------- tile queries ---------------- */
    isSolid(tx, ty) {
      if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h) return true;
      if (this.grid[ty][tx] === '#') return true;
      if (this.dyn.size && this.dyn.has(tx + ',' + ty)) return true;
      if (this.gateTiles.size && this.gateTiles.has(tx + ',' + ty)) return true;
      return false;
    }
    isOneWay(tx, ty) {
      return ty >= 0 && ty < this.h && tx >= 0 && tx < this.w && this.grid[ty][tx] === '=';
    }
    isSolidPixel(px, py) {
      return this.isSolid(Math.floor(px / T), Math.floor(py / T));
    }
    baseSolidAt(tx, ty) {
      return ty >= 0 && ty < this.h && tx >= 0 && tx < this.w && this.grid[ty][tx] === '#';
    }

    /* ---------------- boss gates ---------------- */
    setBossGates(on) {
      this.activeGates = [];
      this.gateTiles.clear();
      if (!on || !this.def.boss) return;
      for (const g of (this.def.boss.gates || [])) {
        const r = { x: g.x, y: g.y, w: g.w, h: g.h };
        this.activeGates.push(r);
        for (let ty = g.y; ty < g.y + g.h; ty++) for (let tx = g.x; tx < g.x + g.w; tx++) this.gateTiles.add(tx + ',' + ty);
      }
    }
    getTriggerRect() {
      const t = this.def.boss && this.def.boss.trigger;
      if (!t) return null;
      return { x: t.x * T, y: t.y * T, w: t.w * T, h: t.h * T };
    }

    /* ---------------- switches & barriers & seal ---------------- */
    latchSwitch(sw) {
      if (sw.latched) return false;
      sw.latched = true;
      const key = this.id + ':' + sw.channel;
      this.game.save.flags.switches[key] = true;
      const kind = 'gate' + sw.channel;
      const broken = [];
      for (const [k, b] of this.dyn) {
        if (b.kind === kind) { broken.push(b); this.dyn.delete(k); }
      }
      for (const b of broken) this.burst(b.rect.x + T / 2, b.rect.y + T / 2, this.palette.accent, 5, { speed: 130, life: 0.45 });
      this.burst(sw.cx, sw.cy, '#ffffff', 10, { speed: 150, life: 0.5 });
      XRC.Audio.sfx('switch');
      const hint = (this.def.switchHints && this.def.switchHints[key]) || '鸣晶已响应';
      if (XRC.UI) XRC.UI.toast(hint, 'spark', '#6fe6ff');
      this.game.saveGame();
      return true;
    }
    hitSwitches(rect) {
      let hit = false;
      for (const sw of this.switches) {
        if (!sw.latched && U.overlap(rect, sw.rect)) {
          if (this.latchSwitch(sw)) hit = true;
        }
      }
      return hit;
    }
    pulseSwitches(cx, cy, radius) {
      let hit = false;
      for (const sw of this.switches) {
        if (!sw.latched && Math.hypot(sw.cx - cx, sw.cy - cy) <= radius + 18) {
          if (this.latchSwitch(sw)) hit = true;
        }
      }
      this.hitSwitches({ x: cx - radius, y: cy - radius, w: radius * 2, h: radius * 2 });
      return hit;
    }
    breakBarriersNear(cx, cy, radius) {
      let count = 0;
      const removed = [];
      for (const [k, b] of this.dyn) {
        if (b.kind !== 'barrier') continue;
        const bx = b.rect.x + T / 2, by = b.rect.y + T / 2;
        if (Math.hypot(bx - cx, by - cy) <= radius + 18) { removed.push(b); this.dyn.delete(k); }
      }
      for (const b of removed) {
        count++;
        this.burst(b.rect.x + T / 2, b.rect.y + T / 2, '#ff6bd6', 7, { speed: 170, life: 0.55 });
      }
      if (count && XRC.UI) XRC.UI.toast('琉璃壁被震碎', 'burst', '#ff6bd6');
      return count;
    }
    hasSeal() {
      for (const b of this.dyn.values()) if (b.kind === 'seal') return true;
      return false;
    }
    openSeal() {
      const removed = [];
      for (const [k, b] of this.dyn) {
        if (b.kind === 'seal') { removed.push(b); this.dyn.delete(k); }
      }
      if (!removed.length) return 0;
      this.game.save.flags.seal_abyss_a = true;
      for (const b of removed) this.burst(b.rect.x + T / 2, b.rect.y + T / 2, '#e8eeff', 8, { speed: 220, life: 0.8 });
      XRC.Audio.sfx('seal');
      if (XRC.UI) XRC.UI.toast('三芯共鸣 · 封印已开启', 'seal', '#e8eeff');
      this.game.shake(12);
      this.game.saveGame();
      return removed.length;
    }

    /* ---------------- particles ---------------- */
    burst(x, y, color, count, opts) {
      opts = opts || {};
      const preset = XRC.Quality.preset;
      if (!this.game.settings.particles) count = Math.ceil(count * 0.25);
      else count = Math.ceil(count * (0.35 + preset.particles * 0.75));
      if (this.particles.length > 240) count = Math.min(count, 3);
      const speed = opts.speed || 160;
      const life = opts.life || 0.5;
      const size = opts.size || 4;
      const gravity = opts.gravity !== undefined ? opts.gravity : 220;
      for (let i = 0; i < count; i++) {
        const a = opts.angle !== undefined ? opts.angle + U.rand(-(opts.spread || 0.5), (opts.spread || 0.5)) : Math.random() * Math.PI * 2;
        const sp = speed * U.rand(0.35, 1);
        const l = life * U.rand(0.6, 1.25);
        this.particles.push({
          x, y,
          vx: Math.cos(a) * sp + (opts.vx || 0),
          vy: Math.sin(a) * sp + (opts.vy || 0),
          life: l, max: l,
          size: Math.max(2, Math.round(size * U.rand(0.7, 1.3))),
          color, gravity
        });
      }
    }

    /* ---------------- shards ---------------- */
    spawnShards(x, y, count, value) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = U.rand(60, 170);
        this.shards.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
          delay: 0.38 + Math.random() * 0.18, life: 14, value: value || 1, bob: Math.random() * 6.28, taken: false
        });
      }
    }

    /* ---------------- interactions ---------------- */
    nearestInteraction(player) {
      const px = player.x, py = player.y;
      let best = null, bestD = 1e9;
      const consider = (kind, obj, dist, label, extra) => {
        if (dist < bestD) {
          bestD = dist;
          best = Object.assign({ kind, obj, label, x: obj.x, y: obj.y }, extra || {});
        }
      };
      for (const b of this.benches) {
        const d = Math.hypot(b.x - px, b.y - 20 - py);
        if (d < 78) consider('bench', b, d, '在余烬碑休整并记录');
      }
      for (const it of this.interactables) {
        const d = Math.hypot(it.x - px, (it.y - it.h / 2) - py);
        if (d < 88) {
          let label = it.prompt || '交谈';
          if (it.kind === 'board') label = '查看墟壤图志';
          if (it.kind === 'tablet') label = '阅读石碑';
          consider(it.kind === 'npc' ? 'npc:' + it.id : (it.kind === 'board' ? 'board' : 'tablet:' + it.id), it, d, label, { name: it.name });
        }
      }
      if (this.dyn.size) {
        let near = null, nd = 120;
        for (const b of this.dyn.values()) {
          if (b.kind !== 'seal') continue;
          const cx = b.rect.x + T / 2, cy = b.rect.y + T / 2;
          const d = Math.hypot(cx - px, cy - py);
          if (d < nd) { nd = d; near = b; }
        }
        if (near) {
          const cores = this.game.coreCount();
          const label = cores >= 3 ? '开启三芯封印' : '查看封印（需要 3 枚钟芯）';
          consider('seal', { x: px, y: py - 30 }, nd, label, { block: near });
        }
      }
      return best;
    }

    /* ---------------- update ---------------- */
    update(dt) {
      this.time += dt;
      const game = this.game, player = game.player;

      // items pickup
      const pbox = player.box();
      for (const it of this.items) {
        if (it.taken) continue;
        it.bob += dt * 2.2;
        const b = { x: it.x - it.w / 2 - 6, y: it.y - it.h / 2 - 6, w: it.w + 12, h: it.h + 12 };
        if (U.overlap(pbox, b)) {
          it.taken = true;
          game.collectItem(it);
        }
      }

      // enemies
      for (const e of this.enemies) {
        if (e.dead) continue;
        e.update(dt);
        if (!e.dead && e.touchEnabled !== false && !e.dormant) {
          const ex = e.x, ey = e.y, hw = e.w / 2 - 3, hh = e.h / 2 - 3;
          if (U.overlapBox(ex - hw, ey - hh, hw * 2, hh * 2, player.box())) {
            player.hurt(1, ex);
          }
        }
      }
      if (this.enemies.some(e => e.dead)) this.enemies = this.enemies.filter(e => !e.dead);

      // projectiles
      const ring = player.ring;
      const ringActive = ring.active;
      let ringRect = null;
      if (ringActive) {
        const rw = ring.state === 'out' ? 18 : 16;
        ringRect = { x: ring.x - rw / 2, y: ring.y - rw / 2, w: rw, h: rw };
      }
      const innerBox = player.innerBox();
      for (const p of this.projectiles) {
        if (p.dead) continue;
        if (p.delay > 0) {
          p.delay -= dt;
          continue;
        }
        if (p.life !== undefined) {
          p.life -= dt;
          if (p.life <= 0) { p.dead = true; continue; }
        }
        if (p.kind !== 'beam') {
          if (p.gravity) p.vy += p.gravity * dt;
          if (p.accel) { p.vx += p.ax || 0; }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.floorY !== undefined && p.y + p.h / 2 >= p.floorY) {
            if (p.bounce) {
              p.y = p.floorY - p.h / 2;
              p.vy *= -0.45;
              p.vx *= 0.7;
            } else {
              p.dead = true;
              this.burst(p.x, p.y, p.color || '#ff7a8a', 2, { speed: 70, life: 0.25, gravity: 0 });
              continue;
            }
          }
          if (p.hitWall !== false && p.kind !== 'ghost' && this.isSolidPixel(p.x, p.y)) {
            p.dead = true;
            this.burst(p.x, p.y, p.color || '#ff7a8a', 2, { speed: 70, life: 0.25, gravity: 0 });
            continue;
          }
        }
        // ring cancels destructible shots
        if (ringActive && ringRect && p.destructible && U.overlap(ringRect, { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h })) {
          p.dead = true;
          this.burst(p.x, p.y, p.color || '#ffd37a', 5, { speed: 110, life: 0.3, gravity: 0 });
          player.addRes(2);
          XRC.Audio.sfx('blocked');
          continue;
        }
        // hit player
        const pr = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
        if (!p.passThroughPlayer && U.overlap(innerBox, pr)) {
          player.hurt(p.dmg || 1, p.x);
          if (!p.pierce) p.dead = true;
        }
      }
      if (this.projectiles.length && this.projectiles.some(p => p.dead)) {
        this.projectiles = this.projectiles.filter(p => !p.dead);
      }

      // shards
      const magnetR = game.magnetRadius();
      for (const s of this.shards) {
        if (s.taken) continue;
        s.bob += dt * 4;
        if (s.delay > 0) {
          s.delay -= dt;
          s.x += s.vx * dt; s.y += s.vy * dt;
          s.vx *= Math.exp(-4.2 * dt); s.vy *= Math.exp(-4.2 * dt);
          continue;
        }
        s.life -= dt;
        if (s.life <= 0) { s.taken = true; continue; }
        const fx = player.x - s.x, fy = (player.y - 4) - s.y;
        const d = Math.hypot(fx, fy);
        if (d < magnetR) {
          const sp = 430;
          s.x += (fx / (d || 1)) * sp * dt;
          s.y += (fy / (d || 1)) * sp * dt;
          if (d < 24) {
            s.taken = true;
            game.addShards(s.value);
            XRC.Audio.sfx('shard');
          }
        }
      }
      if (this.shards.length && this.shards.some(s => s.taken)) this.shards = this.shards.filter(s => !s.taken);

      // particles
      for (const pt of this.particles) {
        pt.life -= dt;
        if (pt.life <= 0) continue;
        pt.vy += (pt.gravity || 0) * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }
      if (this.particles.length && this.particles.some(pt => pt.life <= 0)) {
        this.particles = this.particles.filter(pt => pt.life > 0);
      }

      // boss trigger
      if (this.boss && !this.bossActive && !this.bossDefeated) {
        const tr = this.getTriggerRect();
        if (tr && U.overlap(pbox, tr)) game.startBoss(this);
      }
    }
  }

  XRC.Room = Room;
})();
