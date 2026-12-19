(function () {
  'use strict';
  const XRC = (window.XRC = window.XRC || {});
  const T = XRC.TILE, VW = XRC.VIEW_W, VH = XRC.VIEW_H;
  const U = XRC.util;
  const FONT = '"Microsoft YaHei", "Segoe UI", "Bahnschrift", sans-serif';

  function label(ctx, text, x, y, color, opts) {
    opts = opts || {};
    const size = opts.size || 10;
    ctx.font = (opts.weight || 600) + ' ' + size + 'px ' + FONT;
    ctx.textAlign = opts.center ? 'center' : (opts.align || 'left');
    ctx.textBaseline = 'middle';
    if (opts.bg !== false) {
      const w = ctx.measureText(text).width;
      let bx = x - 3;
      if (opts.center) bx = x - w / 2 - 3;
      else if (opts.align === 'right') bx = x - w - 3;
      ctx.fillStyle = opts.bgColor || 'rgba(6,9,15,0.72)';
      ctx.fillRect(Math.round(bx), Math.round(y - size / 2 - 2), Math.round(w + 6), size + 4);
    }
    ctx.fillStyle = color || '#dfe8ff';
    ctx.fillText(text, x, y);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function frameBox(ctx, x, y, w, h, fill, stroke, lw) {
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || 2;
      ctx.strokeRect(x + (lw || 2) / 2, y + (lw || 2) / 2, w - (lw || 2), h - (lw || 2));
    }
  }

  function cornerTicks(ctx, x, y, w, h, len, color, lw) {
    const l = Math.min(len, w * 0.32, h * 0.32);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 2;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(x, y + l); ctx.lineTo(x, y); ctx.lineTo(x + l, y);
    ctx.moveTo(x + w - l, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + l);
    ctx.moveTo(x + w, y + h - l); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - l, y + h);
    ctx.moveTo(x + l, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - l);
    ctx.stroke();
  }

  function bracket(ctx, r, color, len, lw) {
    const x = r.x - 4, y = r.y - 4, w = r.w + 8, h = r.h + 8;
    const l = len || Math.min(12, w * 0.4, h * 0.4);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw || 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y + l); ctx.lineTo(x, y); ctx.lineTo(x + l, y);
    ctx.moveTo(x + w - l, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + l);
    ctx.moveTo(x + w, y + h - l); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - l, y + h);
    ctx.moveTo(x + l, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - l);
    ctx.stroke();
  }

  const BLOCK_COLORS = { barrier: '#ff6bd6', seal: '#e8eeff', gateA: '#6fe6ff', gateB: '#c197ff' };

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.dpr = 1;
      this.bgCache = {};
      this.titleBg = null;
      this.titleFade = null;
      this.titleT = 0;
      this.cacheRoomRef = null;
      this.applyQuality();
    }

    applyQuality() {
      const p = XRC.Quality.preset;
      this.dpr = Math.max(0.5, p.dpr || 1);
      this.canvas.width = Math.round(VW * this.dpr);
      this.canvas.height = Math.round(VH * this.dpr);
      this.bgCache = {};
      this.titleBg = null;
      this.titleFade = null;
      this.cacheRoomRef = null;
    }

    /* =========================================================
       BACKGROUND
       ========================================================= */
    buildBackdrop(key) {
      const pal = XRC.WorldData.BIOMES[key] || XRC.WorldData.BIOMES.hub;
      const c = document.createElement('canvas');
      c.width = VW; c.height = VH;
      const g = c.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 0, VH);
      grad.addColorStop(0, pal.bg0);
      grad.addColorStop(0.55, pal.bg1);
      grad.addColorStop(1, pal.bg0);
      g.fillStyle = grad;
      g.fillRect(0, 0, VW, VH);

      let seed = 7;
      for (let i = 0; i < key.length; i++) seed = (seed * 131 + key.charCodeAt(i)) >>> 0;
      const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

      g.strokeStyle = U.hexA(pal.near, 0.32);
      g.lineWidth = 1;
      for (let x = 0; x <= VW; x += 64) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, VH); g.stroke(); }
      for (let y = 0; y <= VH; y += 64) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(VW, y + 0.5); g.stroke(); }

      for (let i = 0; i < 10; i++) {
        const w = 70 + rnd() * 110, h = 180 + rnd() * 360;
        const x = Math.round(rnd() * VW), y = Math.round(VH - h - rnd() * 40);
        g.fillStyle = U.hexA(pal.far, 0.6);
        g.fillRect(x, y, w, h);
        g.strokeStyle = U.hexA(pal.near, 0.85);
        g.lineWidth = 1.5;
        g.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);
        g.strokeStyle = U.hexA(pal.near, 0.55);
        g.lineWidth = 1;
        for (let j = 1; j < 3; j++) {
          g.beginPath(); g.moveTo(x + w * j / 3, y + 10); g.lineTo(x + w * j / 3, y + h - 10); g.stroke();
        }
        if (rnd() < 0.55) {
          g.fillStyle = U.hexA(pal.accent, 0.22);
          g.fillRect(x + Math.round(w * 0.3), y + 24 + Math.round(rnd() * 90), 10, 10);
        }
        if (rnd() < 0.4) {
          g.fillStyle = U.hexA(pal.accent2, 0.1);
          g.fillRect(x + 10, y + 30, w - 20, 5);
        }
      }
      for (let i = 0; i < 6; i++) {
        const w = 90 + rnd() * 100, h = 70 + rnd() * 130;
        const x = Math.round(rnd() * VW), y = Math.round(VH - h);
        g.fillStyle = U.hexA(pal.near, 0.4);
        g.fillRect(x, y, w, h);
        g.strokeStyle = U.hexA(pal.tileLine, 0.32);
        g.lineWidth = 1;
        g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      }

      const vg = g.createRadialGradient(VW / 2, VH / 2, VH * 0.35, VW / 2, VH / 2, VH * 0.98);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.55)');
      g.fillStyle = vg;
      g.fillRect(0, 0, VW, VH);
      return c;
    }

    drawBackdrop(ctx, region, camX, camY, time) {
      let bg = this.bgCache[region];
      if (!bg) bg = this.bgCache[region] = this.buildBackdrop(region);
      ctx.drawImage(bg, 0, 0, VW, VH);
      const preset = XRC.Quality.preset;
      if (preset.parallax > 0) {
        const pal = XRC.WorldData.BIOMES[region] || XRC.WorldData.BIOMES.hub;
        const layers = preset.parallax >= 2 ? 2 : 1;
        for (let l = 0; l < layers; l++) {
          const shift = ((-camX * (0.1 + l * 0.1) + time * (5 + l * 7)) % 260 + 260) % 260 - 260;
          ctx.strokeStyle = U.hexA(pal.accent, 0.06 + l * 0.03);
          ctx.lineWidth = 1;
          for (let i = 0; i < 7; i++) {
            const x = Math.round(shift + i * 260);
            if (x > VW || x + 88 < 0) continue;
            const top = 74 + l * 38;
            const h = 236 - l * 58;
            ctx.fillStyle = U.hexA(pal.accent, 0.018);
            ctx.fillRect(x, top, 88, h);
            ctx.strokeRect(x + 0.5, top + 0.5, 87, h - 1);
            ctx.fillStyle = U.hexA(pal.accent2, 0.05);
            ctx.fillRect(x + 8, top + 10, 18, 5);
          }
        }
      }
    }

    /* =========================================================
       ROOM TERRAIN CACHE
       ========================================================= */
    buildRoomCache(room) {
      const preset = XRC.Quality.preset;
      const cs = Math.max(0.5, preset.cacheScale || 1);
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.ceil(room.pxW * cs));
      c.height = Math.max(1, Math.ceil(room.pxH * cs));
      const g = c.getContext('2d');
      g.setTransform(cs, 0, 0, cs, 0, 0);
      const pal = room.palette;
      const grid = room.grid;

      for (let ty = 0; ty < room.h; ty++) {
        for (let tx = 0; tx < room.w; tx++) {
          const ch = grid[ty][tx];
          const x = tx * T, y = ty * T;
          if (ch === '#') {
            g.fillStyle = pal.tileFill;
            g.fillRect(x + 1, y + 1, T - 2, T - 2);
            g.strokeStyle = U.hexA(pal.tileLine, 0.85);
            g.lineWidth = 1;
            g.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
            const openTop = ty > 0 && grid[ty - 1][tx] !== '#';
            if (openTop) {
              g.fillStyle = pal.tileTop;
              g.fillRect(x + 1, y + 1, T - 2, 3);
            }
            // blueprint corner tick on top-left of open tiles
            if (openTop || (tx > 0 && grid[ty][tx - 1] !== '#')) {
              g.fillStyle = U.hexA(pal.tileLine, 0.95);
              g.fillRect(x + 3, y + 6, 4, 2);
              g.fillRect(x + 3, y + 6, 2, 4);
            }
            if (((tx * 13 + ty * 7) % 9) === 0) {
              g.fillStyle = U.hexA(pal.tileTop, 0.35);
              g.fillRect(x + 13, y + 13, 5, 5);
            }
          } else if (ch === '=') {
            g.fillStyle = U.hexA(pal.accent, 0.26);
            g.fillRect(x + 1, y + 2, T - 2, 8);
            g.strokeStyle = U.hexA(pal.accent, 0.9);
            g.lineWidth = 1.5;
            g.strokeRect(x + 1.75, y + 2.75, T - 3.5, 6.5);
            g.fillStyle = pal.accent;
            g.fillRect(x + 4, y + 4, 4, 3);
            g.fillRect(x + T - 8, y + 4, 3, 3);
          }
        }
      }

      for (const hz of room.hazards) {
        const col = hz.type === 'acid' ? pal.acid : pal.hazard;
        g.fillStyle = U.hexA(col, 0.3);
        g.fillRect(hz.x, hz.y, hz.w, hz.h);
        g.strokeStyle = col;
        g.lineWidth = 1.5;
        g.strokeRect(hz.x + 0.75, hz.y + 0.75, hz.w - 1.5, hz.h - 1.5);
        if (hz.type === 'spike') {
          g.fillStyle = U.hexA(col, 0.85);
          g.beginPath();
          g.moveTo(hz.x + 3, hz.y + hz.h);
          g.lineTo(hz.x + hz.w / 2, hz.y + 1);
          g.lineTo(hz.x + hz.w - 3, hz.y + hz.h);
          g.closePath();
          g.fill();
        } else {
          g.fillStyle = U.hexA(col, 0.7);
          g.fillRect(hz.x + 3, hz.y + 3, hz.w - 6, 2);
          g.fillRect(hz.x + 8, hz.y + 9, hz.w - 16, 2);
        }
      }

      room.cache = c;
      room.cacheScale = cs;
      this.cacheRoomRef = room;
    }

    /* =========================================================
       IN-GAME ENTITY DRAWING
       ========================================================= */
    drawPortal(ctx, game, room, p, pal) {
      const x = p.x * T, y = p.y * T, w = p.w * T, h = p.h * T;
      const col = pal.portal;
      const pulse = 0.5 + 0.5 * Math.sin(room.time * 3 + p.x * 0.4);
      ctx.fillStyle = U.hexA(col, 0.1 + 0.08 * pulse);
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
      ctx.strokeStyle = U.hexA(col, 0.8);
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -room.time * 18;
      ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
      ctx.setLineDash([]);
      cornerTicks(ctx, x + 3, y + 3, w - 6, h - 6, 7, col, 2);
      ctx.strokeStyle = U.hexA(col, 0.35);
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 10.5, y + 10.5, w - 21, h - 21);
      // center arrow marker
      ctx.fillStyle = U.hexA(col, 0.35 + 0.25 * pulse);
      ctx.fillRect(x + w / 2 - 12, y + h / 2 - 14, 24, 4);
      const target = XRC.WorldData.ROOMS[p.to];
      if (target) label(ctx, '→ ' + target.short, x + w / 2, y + h / 2 + 8, col, { size: 10, center: true });
    }

    drawBlocks(ctx, room) {
      for (const b of room.dyn.values()) {
        const r = b.rect, col = BLOCK_COLORS[b.kind] || '#ffffff';
        const x = r.x, y = r.y;
        if (b.kind === 'barrier') {
          ctx.fillStyle = U.hexA(col, 0.26);
          ctx.fillRect(x + 1, y + 1, T - 2, T - 2);
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 2.75, y + 2.75, T - 5.5, T - 5.5);
          ctx.beginPath();
          ctx.moveTo(x + 6, y + T / 2); ctx.lineTo(x + T / 2, y + 6); ctx.lineTo(x + T - 6, y + T / 2); ctx.lineTo(x + T / 2, y + T - 6); ctx.closePath();
          ctx.fillStyle = U.hexA(col, 0.34);
          ctx.fill();
        } else if (b.kind === 'seal') {
          ctx.fillStyle = U.hexA(col, 0.2);
          ctx.fillRect(x + 1, y + 1, T - 2, T - 2);
          ctx.strokeStyle = U.hexA(col, 0.85);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 2.75, y + 2.75, T - 5.5, T - 5.5);
          cornerTicks(ctx, x + 2, y + 2, T - 4, T - 4, 5, col, 1.5);
          ctx.fillStyle = U.hexA(col, 0.5);
          ctx.fillRect(x + T / 2 - 2, y + T / 2 - 2, 4, 4);
        } else {
          const cc = col;
          ctx.fillStyle = U.hexA(cc, 0.22);
          ctx.fillRect(x + 1, y + 1, T - 2, T - 2);
          ctx.strokeStyle = U.hexA(cc, 0.85);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 2.75, y + 2.75, T - 5.5, T - 5.5);
          ctx.strokeStyle = U.hexA(cc, 0.5);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x + 4, y + T - 4); ctx.lineTo(x + T - 4, y + 4);
          ctx.stroke();
        }
      }
      for (const g of room.activeGates) {
        const x = g.x * T, y = g.y * T, w = g.w * T, h = g.h * T;
        const col = '#ff9a5c';
        ctx.fillStyle = U.hexA(col, 0.16);
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = U.hexA(col, 0.9);
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
        ctx.strokeStyle = U.hexA(col, 0.45);
        ctx.lineWidth = 1.5;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + 2, y + 2, w - 4, h - 4);
        ctx.clip();
        for (let yy = y - w; yy < y + h + w; yy += 18) {
          ctx.beginPath();
          ctx.moveTo(x, yy); ctx.lineTo(x + w, yy + w);
          ctx.stroke();
        }
        ctx.restore();
        cornerTicks(ctx, x + 1, y + 1, w - 2, h - 2, 8, col, 2.5);
        for (let yy = y + 30; yy < y + h - 10; yy += 92) {
          label(ctx, '封锁', x + w / 2, yy, col, { size: 9, center: true });
        }
      }
    }

    drawSwitch(ctx, sw, time) {
      const r = sw.rect;
      const col = sw.channel === 'A' ? '#6fe6ff' : '#c197ff';
      if (sw.latched) {
        ctx.fillStyle = U.hexA('#6f7a92', 0.2);
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = U.hexA('#8793ad', 0.8);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(r.x + 0.75, r.y + 0.75, r.w - 1.5, r.h - 1.5);
        ctx.fillStyle = U.hexA('#8793ad', 0.55);
        ctx.fillRect(sw.cx - 4, sw.cy - 1.5, 8, 3);
        ctx.fillRect(sw.cx - 1.5, sw.cy - 4, 3, 8);
      } else {
        const pulse = 0.5 + 0.5 * Math.sin(time * 4);
        const ring = 6 + pulse * 8;
        ctx.strokeStyle = U.hexA(col, 0.45 * (1 - pulse * 0.4));
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sw.cx - ring, sw.cy - ring, ring * 2, ring * 2);
        ctx.fillStyle = U.hexA(col, 0.3 + 0.15 * pulse);
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
        cornerTicks(ctx, r.x, r.y, r.w, r.h, 5, col, 2);
        ctx.fillStyle = U.hexA(col, 0.8);
        ctx.fillRect(sw.cx - 4, sw.cy - 4, 8, 8);
        label(ctx, sw.channel === 'A' ? '鸣晶 A' : '鸣晶 B', sw.cx, r.y - 10, col, { size: 9, center: true });
      }
    }

    drawBench(ctx, b, pal) {
      const r = b.rect;
      ctx.fillStyle = U.hexA(pal.accent2, 0.14);
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = U.hexA(pal.accent2, 0.85);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(r.x + 0.75, r.y + 0.75, r.w - 1.5, r.h - 1.5);
      // backrest & seat
      ctx.fillStyle = U.hexA(pal.accent2, 0.32);
      ctx.fillRect(r.x + 3, r.y + 4, r.w - 6, 12);
      ctx.strokeStyle = pal.accent2;
      ctx.strokeRect(r.x + 3.5, r.y + 4.5, r.w - 7, 11);
      ctx.fillStyle = U.hexA(pal.accent2, 0.5);
      ctx.fillRect(r.x + 1, r.y + r.h - 14, r.w - 2, 7);
      ctx.fillStyle = U.hexA(pal.accent2, 0.75);
      ctx.fillRect(r.x + 3, r.y + r.h - 7, 4, 7);
      ctx.fillRect(r.x + r.w - 7, r.y + r.h - 7, 4, 7);
      // ember flame marker
      const fy = r.y - 12 + Math.sin(b.tx + performance.now() * 0.004) * 2;
      ctx.fillStyle = U.hexA(pal.accent2, 0.85);
      ctx.fillRect(b.x - 3, fy - 5, 6, 8);
      label(ctx, '余烬碑', b.x, r.y - 22, pal.accent2, { size: 10, center: true });
    }

    drawItem(ctx, it) {
      const bob = Math.sin(it.bob) * 4;
      const x = it.x, y = it.y + bob;
      if (it.kind === 'note') {
        const col = '#ffd37a';
        ctx.fillStyle = U.hexA(col, 0.28);
        ctx.fillRect(x - 9, y - 11, 18, 22);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 8.25, y - 10.25, 16.5, 20.5);
        cornerTicks(ctx, x - 9, y - 11, 18, 22, 4, '#fff3cc', 1.5);
        ctx.fillStyle = U.hexA(col, 0.75);
        ctx.fillRect(x - 5, y - 5, 10, 2);
        ctx.fillRect(x - 5, y - 1, 10, 2);
        ctx.fillRect(x - 5, y + 3, 6, 2);
        label(ctx, '残页', x, y - 20, col, { size: 9, center: true });
      } else {
        const col = '#ff6b8a';
        ctx.fillStyle = U.hexA(col, 0.3);
        ctx.fillRect(x - 12, y - 12, 24, 24);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 11, y - 11, 22, 22);
        cornerTicks(ctx, x - 12, y - 12, 24, 24, 5, '#ffd0da', 2);
        ctx.fillStyle = col;
        ctx.fillRect(x - 3, y - 7, 6, 14);
        ctx.fillRect(x - 7, y - 3, 14, 6);
        label(ctx, '心核', x, y - 21, col, { size: 9, center: true });
      }
    }

    drawInteractable(ctx, game, e, isNear) {
      const r = e.rect;
      const col = e.kind === 'tablet' ? e.color : (e.kind === 'board' ? '#ffd37a' : e.color);
      ctx.fillStyle = U.hexA(col, 0.16);
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = U.hexA(col, 0.9);
      ctx.lineWidth = 2;
      ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
      cornerTicks(ctx, r.x, r.y, r.w, r.h, 6, col, 2);
      if (e.kind === 'npc') {
        ctx.fillStyle = U.hexA(col, 0.5);
        ctx.fillRect(r.x + r.w / 2 - 7, r.y + 5, 14, 14);
        ctx.fillStyle = U.hexA(col, 0.28);
        ctx.fillRect(r.x + 5, r.y + 23, r.w - 10, r.h - 27);
        ctx.fillStyle = '#0b0f17';
        ctx.fillRect(r.x + r.w / 2 - 4, r.y + 10, 3, 3);
        ctx.fillRect(r.x + r.w / 2 + 1, r.y + 10, 3, 3);
      } else if (e.kind === 'board') {
        ctx.strokeStyle = U.hexA(col, 0.6);
        ctx.lineWidth = 1;
        ctx.strokeRect(r.x + 5.5, r.y + 6.5, r.w - 11, r.h - 20);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = U.hexA(col, 0.55);
          ctx.fillRect(r.x + 8 + (i % 2) * 8, r.y + 10 + Math.floor(i / 2) * 7, 4, 4);
        }
        ctx.fillStyle = U.hexA(col, 0.6);
        ctx.fillRect(r.x + 6, r.y + r.h - 10, 4, 10);
        ctx.fillRect(r.x + r.w - 10, r.y + r.h - 10, 4, 10);
      } else {
        const read = game.save.flags.tablets[e.id];
        ctx.fillStyle = U.hexA(col, 0.45);
        for (let i = 0; i < 3; i++) ctx.fillRect(r.x + 5, r.y + 9 + i * 7, r.w - 10 - (i === 2 ? 5 : 0), 2);
        if (read) {
          ctx.fillStyle = U.hexA('#8cf5a8', 0.8);
          ctx.fillRect(r.x + r.w - 8, r.y + 4, 4, 4);
        }
      }
      label(ctx, e.name, e.x, r.y - 12, col, { size: 10, center: true, bgColor: 'rgba(6,9,15,0.6)' });
      if (isNear) bracket(ctx, r, '#fff3cc', 10, 2.5);
    }

    drawEnemy(ctx, game, e, room) {
      if (e.dead) return;
      const col = e.color;
      const x = e.x - e.w / 2, y = e.y - e.h / 2, w = e.w, h = e.h;

      if (e.isBoss && e.dormant) {
        ctx.fillStyle = U.hexA(col, 0.09);
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = U.hexA(col, 0.5);
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
        cornerTicks(ctx, x, y, w, h, 10, U.hexA(col, 0.7), 2);
        ctx.fillStyle = U.hexA(col, 0.22);
        ctx.fillRect(e.x - 10, e.y - 10, 20, 20);
        label(ctx, e.name + ' · 休眠', e.x, y - 14, U.hexA(col, 0.85), { size: 11, center: true });
        return;
      }

      let fill = U.hexA(col, e.isBoss ? 0.26 : 0.24);
      if (e.hitFlash > 0) fill = 'rgba(255,255,255,0.62)';
      else if (e.blockFlash > 0) fill = 'rgba(200,225,255,0.55)';
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = e.blockFlash > 0 ? '#ffffff' : col;
      ctx.lineWidth = e.isBoss ? 3 : 2;
      ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
      cornerTicks(ctx, x, y, w, h, e.isBoss ? 12 : 6, e.phase >= 2 ? '#ffd37a' : col, e.isBoss ? 3 : 2);

      const f = e.facing;

      if (!e.isBoss) {
        if (e.tag === 'CRW') {
          ctx.fillStyle = U.hexA(col, 0.8);
          for (let i = -1; i <= 1; i++) {
            const lx = e.x + i * 7;
            ctx.fillRect(lx - 2, y + h - 2 + (Math.sin(e.age * 12 + i) > 0 ? 2 : 0), 4, 4);
          }
          ctx.fillStyle = col;
          ctx.fillRect(f > 0 ? x + w - 8 : x + 3, y + 5, 5, 5);
          ctx.fillStyle = U.hexA(col, 0.5);
          ctx.fillRect(x + w / 2 - 1, y + 3, 2, h - 10);
        } else if (e.tag === 'SPT') {
          ctx.fillStyle = U.hexA(col, 0.55);
          ctx.fillRect(e.x - 5, e.y - 9 + Math.sin(e.age * 4) * 2, 10, 10);
          ctx.strokeStyle = U.hexA(col, 0.8);
          ctx.lineWidth = 1;
          ctx.strokeRect(e.x - 4.5, e.y - 8.5 + Math.sin(e.age * 4) * 2, 9, 9);
          ctx.fillStyle = col;
          ctx.fillRect(f > 0 ? x + w - 7 : x + 3, e.y - 2, 4, 4);
          ctx.fillStyle = U.hexA(col, 0.7);
          ctx.fillRect(x + 3, y + h - 3, 5, 3);
          ctx.fillRect(x + w - 8, y + h - 3, 5, 3);
        } else if (e.tag === 'HOP') {
          const air = !e.onGround;
          ctx.fillStyle = U.hexA(col, 0.6);
          if (air) {
            ctx.fillRect(x + 3, y + 2, w - 6, 4);
            ctx.fillRect(x + 3, y + h - 6, w - 6, 4);
          } else {
            ctx.fillRect(f > 0 ? x + w - 10 : x + 4, y + 6, 6, 4);
          }
          ctx.fillStyle = col;
          ctx.fillRect(e.x - 2, y + h / 2 - 2, 4, 4);
        } else if (e.tag === 'DRN') {
          const wv = Math.sin(e.age * 16) * 3;
          ctx.fillStyle = U.hexA(col, 0.55);
          ctx.fillRect(x - 5, y + 2 + wv, 6, 8);
          ctx.fillRect(x + w - 1, y + 2 - wv, 6, 8);
          ctx.fillStyle = col;
          ctx.fillRect(f > 0 ? x + w - 7 : x + 4, e.y - 3, 4, 4);
        } else if (e.tag === 'SEN') {
          ctx.save();
          ctx.translate(e.x, e.y);
          ctx.rotate(e.age * 1.2);
          ctx.strokeStyle = U.hexA(col, 0.85);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-7, -7, 14, 14);
          ctx.restore();
          ctx.fillStyle = col;
          ctx.fillRect(e.x - 2, e.y - 2, 4, 4);
        } else if (e.tag === 'SHD') {
          const tele = e.state === 'tele';
          if (tele) {
            ctx.strokeStyle = U.hexA('#ffffff', 0.5 + 0.5 * Math.sin(e.age * 40));
            ctx.lineWidth = 2;
            ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
          }
          ctx.fillStyle = tele ? '#ffffff' : U.hexA(col, 0.75);
          ctx.fillRect(e.x - 3, y + 5, 6, h - 12);
          ctx.fillStyle = col;
          ctx.fillRect(f > 0 ? x + w - 6 : x + 1, e.y - 2, 5, 4);
        } else if (e.tag === 'GRD') {
          const gx = f > 0 ? x + w - 7 : x + 1;
          ctx.fillStyle = U.hexA(col, e.alert ? 0.85 : 0.55);
          ctx.fillRect(gx, y + 3, 6, h - 6);
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(gx + 0.75, y + 3.75, 4.5, h - 7.5);
          ctx.fillStyle = col;
          ctx.fillRect(f > 0 ? x + w - 13 : x + 8, y + 7, 5, 4);
          if (e.alert) label(ctx, '警戒', e.x, y - 8, col, { size: 9, center: true });
          if (e.blockFlash > 0) {
            const bx = f > 0 ? x + w + 2 : x - 2;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx - 2, e.y - 10, 4, 20);
            ctx.fillRect(bx - 10, e.y - 2, 20, 4);
          }
        }
        if (e.hp < e.maxHp) {
          const n = e.maxHp, pw = 6, gap = 2;
          const total = n * pw + (n - 1) * gap;
          let px = Math.round(e.x - total / 2);
          const py = Math.round(y - 7);
          for (let i = 0; i < n; i++) {
            ctx.fillStyle = i < e.hp ? col : 'rgba(255,255,255,0.16)';
            ctx.fillRect(px + i * (pw + gap), py, pw, 3);
          }
        }
        if (typeof e.drawExtra === 'function') e.drawExtra(ctx, e, this);
        return;
      }

      // ---- boss extras ----
      if (e.bossType === 'boss_moss') {
        if (e.state === 'tele_charge') {
          const dir = e.facing;
          const gy = e.y + e.h / 2 + 6;
          ctx.strokeStyle = '#ffd37a';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 5]);
          ctx.beginPath();
          ctx.moveTo(e.x + dir * (e.w / 2), gy);
          ctx.lineTo(e.x + dir * (e.w / 2 + 130), gy);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#ffd37a';
          const ax = e.x + dir * (e.w / 2 + 130);
          ctx.beginPath();
          ctx.moveTo(ax + dir * 12, gy); ctx.lineTo(ax, gy - 7); ctx.lineTo(ax, gy + 7); ctx.closePath(); ctx.fill();
        } else if (e.state === 'air') {
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.fillRect(e.x - 30, e.floorY - 8, 60, 8);
          ctx.strokeStyle = U.hexA(col, 0.7);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(e.x - 30.75, e.floorY - 8.75, 61.5, 9.5);
        }
      } else if (e.bossType === 'boss_city') {
        if (e.guardFront) {
          const gx = f > 0 ? x + w - 8 : x;
          ctx.fillStyle = U.hexA('#cfe2ff', 0.6);
          ctx.fillRect(gx, y + 2, 8, h - 4);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.strokeRect(gx + 1, y + 3, 6, h - 6);
          label(ctx, '格挡', e.x, y - 12, '#cfe2ff', { size: 10, center: true });
        } else if (e.state === 'air') {
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.fillRect(e.x - 28, e.floorY - 8, 56, 8);
          ctx.strokeStyle = U.hexA(col, 0.7);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(e.x - 28.75, e.floorY - 8.75, 57.5, 9.5);
        } else if (e.state === 'tele_dash') {
          const dir = e.facing, gy = e.floorY + 2;
          ctx.strokeStyle = '#ffd37a';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 5]);
          ctx.beginPath(); ctx.moveTo(e.x + dir * (e.w / 2), gy); ctx.lineTo(e.x + dir * (e.w / 2 + 120), gy); ctx.stroke();
          ctx.setLineDash([]);
        }
        // bell-shaped center motif
        ctx.fillStyle = U.hexA(col, 0.5);
        ctx.fillRect(e.x - 12, e.y - 18, 24, 6);
        ctx.fillRect(e.x - 16, e.y - 12, 32, 5);
        ctx.fillStyle = col;
        ctx.fillRect(e.x - 3, e.y + 20, 6, 6);
      } else if (e.bossType === 'boss_fungal') {
        ctx.fillStyle = U.hexA(col, 0.55);
        for (let i = 0; i < 4; i++) {
          const a = e.age * 1.4 + i * Math.PI / 2;
          ctx.fillRect(e.x + Math.cos(a) * (w * 0.32) - 4, e.y + Math.sin(a) * (h * 0.32) - 4, 8, 8);
        }
        if (e.state === 'tele_burst') {
          const rr = 96 + Math.sin(e.age * 24) * 6;
          ctx.strokeStyle = U.hexA('#ffb35c', 0.75);
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 8]);
          ctx.strokeRect(e.x - rr / 2, e.y - rr / 2, rr, rr);
          ctx.setLineDash([]);
        }
      } else if (e.bossType === 'boss_crystal') {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(e.age * 0.6);
        ctx.strokeStyle = U.hexA('#9ff0ff', 0.85);
        ctx.lineWidth = 2;
        ctx.strokeRect(-16, -16, 32, 32);
        ctx.restore();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(e.x - 4, e.y - 4, 8, 8);
      } else if (e.bossType === 'boss_deep') {
        ctx.fillStyle = U.hexA(col, 0.6);
        for (let i = -2; i <= 2; i++) {
          const lx = e.x + i * 15;
          const lift = Math.sin(e.age * 9 + i) > 0 ? 4 : 0;
          ctx.fillRect(lx - 3, y + h - 2 - lift, 6, 8);
        }
        ctx.fillStyle = U.hexA(col, 0.45);
        ctx.fillRect(e.x - 20, e.y - 6, 40, 4);
        ctx.fillStyle = col;
        ctx.fillRect(e.x - 18, e.y - 10, 5, 5);
        ctx.fillRect(e.x + 13, e.y - 10, 5, 5);
      } else if (e.bossType === 'boss_final') {
        // clock-hand motif
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.strokeStyle = U.hexA(col, 0.35);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-34, -44, 68, 88);
        const a1 = e.age * (0.8 + e.phase * 0.35);
        ctx.strokeStyle = U.hexA(e.phase === 3 ? '#ffb35c' : '#a9c6ff', 0.9);
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a1) * 54, Math.sin(a1) * 62); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-a1 * 0.5) * 34, Math.sin(-a1 * 0.5) * 40); ctx.stroke();
        ctx.fillStyle = col;
        ctx.fillRect(-6, -6, 12, 12);
        ctx.restore();
        for (let i = 1; i <= e.phase; i++) {
          ctx.fillStyle = i === e.phase ? (e.phase === 3 ? '#ffb35c' : '#ffd37a') : U.hexA('#ffd37a', 0.4);
          ctx.fillRect(e.x - 12 + (i - 1) * 10, y - 12, 6, 4);
        }
        if (e.state === 'tele_rings') {
          const rr = 190 + Math.sin(e.age * 20) * 8;
          ctx.strokeStyle = U.hexA('#a9c6ff', 0.5);
          ctx.lineWidth = 2;
          ctx.setLineDash([12, 10]);
          ctx.strokeRect(e.x - rr / 2, e.y - rr / 2, rr, rr);
          ctx.setLineDash([]);
        }
      }
      if (typeof e.drawExtra === 'function') e.drawExtra(ctx, e, this);
      if (e.phase >= 2) {
        ctx.strokeStyle = U.hexA('#ffd37a', 0.35 + 0.2 * Math.sin(e.age * 8));
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 5.5, y - 5.5, w + 11, h + 11);
      }
    }

    drawProjectile(ctx, p) {
      if (p.dead) return;
      const col = p.color || '#ff8a9a';
      if (p.kind === 'beam') {
        const x = p.x - p.w / 2, y = p.y - p.h / 2, w = p.w, h = p.h;
        if (p.delay > 0) {
          const total = p.telegraph || 1;
          const ratio = 1 - p.delay / total;
          const pulse = 0.5 + 0.5 * Math.sin(p.delay * 44);
          ctx.fillStyle = U.hexA(col, 0.06 + 0.1 * ratio + 0.04 * pulse);
          ctx.fillRect(x, y, w, h);
          ctx.strokeStyle = U.hexA(col, 0.45 + 0.5 * ratio);
          ctx.lineWidth = 1.5;
          ctx.setLineDash([8, 6]);
          ctx.lineDashOffset = -p.delay * 100;
          ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
          ctx.setLineDash([]);
          ctx.fillStyle = U.hexA('#ffffff', 0.1 + 0.18 * ratio);
          if (w < h) ctx.fillRect(p.x - 2, y + 3, 4, h - 6);
          else ctx.fillRect(x + 3, p.y - 2, w - 6, 4);
        } else {
          const k = p.maxLife ? U.clamp(p.life / p.maxLife, 0, 1) : 1;
          ctx.fillStyle = U.hexA(col, 0.5 + 0.35 * k);
          ctx.fillRect(x, y, w, h);
          ctx.fillStyle = 'rgba(255,255,255,' + (0.55 + 0.4 * k) + ')';
          if (w < h) ctx.fillRect(p.x - 4, y + 2, 8, h - 4);
          else ctx.fillRect(x + 2, p.y - 4, w - 4, 8);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);
        }
        return;
      }
      const x = p.x - p.w / 2, y = p.y - p.h / 2;
      if (p.delay > 0) {
        ctx.strokeStyle = U.hexA(col, 0.7);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 2, y + 2, p.w - 4, p.h - 4);
        return;
      }
      if (p.kind === 'wave') {
        ctx.fillStyle = U.hexA(col, 0.4);
        ctx.fillRect(x, y, p.w, p.h);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, p.w - 2, p.h - 2);
        ctx.fillStyle = U.hexA(col, 0.85);
        ctx.fillRect(x + 4, y - 5, 4, 6);
        ctx.fillRect(x + p.w / 2 - 2, y - 9, 4, 10);
        ctx.fillRect(x + p.w - 8, y - 5, 4, 6);
        cornerTicks(ctx, x, y, p.w, p.h, 5, col, 2);
        return;
      }
      ctx.fillStyle = U.hexA(col, 0.32);
      ctx.fillRect(x, y, p.w, p.h);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.75, y + 0.75, p.w - 1.5, p.h - 1.5);
      if (p.destructible) {
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
        cornerTicks(ctx, x, y, p.w, p.h, 4, U.hexA('#ffffff', 0.7), 1.5);
      } else {
        ctx.fillStyle = U.hexA(col, 0.7);
        ctx.fillRect(x + 3, y + 3, p.w - 6, p.h - 6);
      }
      if (p.floorY !== undefined && p.vy > 30) {
        ctx.fillStyle = U.hexA(col, 0.25);
        ctx.fillRect(p.x - 10, p.floorY - 4, 20, 4);
        ctx.strokeStyle = U.hexA(col, 0.55);
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - 10.5, p.floorY - 4.5, 21, 5);
      }
    }

    drawPlayer(ctx, game) {
      const pl = game.player;
      const ab = pl.abilities;
      // burst ring
      if (pl.burstRadius > 0) {
        const k = Math.max(0, pl.burstAnim) / 0.28;
        ctx.strokeStyle = U.hexA('#ffd37a', 0.85 * k);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pl.x, pl.y, pl.burstRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = U.hexA('#ffffff', 0.5 * k);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pl.x, pl.y, pl.burstRadius * 0.78, 0, Math.PI * 2);
        ctx.stroke();
      }
      // heal progress
      if (pl.healing || pl.healTimer > 0) {
        const bw = 36, bh = 5, bx = pl.x - bw / 2, by = pl.y - pl.h / 2 - 14;
        ctx.fillStyle = 'rgba(6,9,15,0.8)';
        ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        ctx.fillStyle = '#0f2a1c';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#8cf5a8';
        ctx.fillRect(bx, by, bw * U.clamp(pl.healTimer / 0.65, 0, 1), bh);
        ctx.strokeStyle = '#8cf5a8';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx - 0.5, by - 0.5, bw + 1, bh + 1);
      }
      const blink = pl.invuln > 0 && pl.hurtTimer <= 0 && Math.floor(pl.invuln * 20) % 2 === 0;
      if (!blink) {
        const x = pl.x - pl.w / 2, y = pl.y - pl.h / 2, w = pl.w, h = pl.h;
        const dashing = pl.dashTime > 0;
        ctx.fillStyle = pl.hurtTimer > 0 ? 'rgba(255,255,255,0.72)' : U.hexA('#7fd8ff', dashing ? 0.45 : 0.3);
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = dashing ? '#ffffff' : '#9fe6ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
        cornerTicks(ctx, x, y, w, h, 6, '#d8f4ff', 2);
        // visor
        ctx.fillStyle = '#e6f8ff';
        const vx = pl.facing > 0 ? x + w - 8 : x + 3;
        ctx.fillRect(vx, y + 9, 5, 7);
        // resonance core
        const rk = pl.res / 100;
        ctx.fillStyle = U.hexA('#ffd37a', 0.2 + 0.65 * rk);
        ctx.fillRect(x + 7, y + 19, 8, 8);
        ctx.strokeStyle = U.hexA('#ffd37a', 0.5 + 0.4 * rk);
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 6.5, y + 18.5, 9, 9);
        // double jump pip
        if (ab.doubleJump) {
          ctx.fillStyle = pl.airJumpsLeft > 0 ? '#6fe6ff' : U.hexA('#6fe6ff', 0.25);
          ctx.fillRect(x + 2, y - 7, 7, 3);
          ctx.strokeStyle = U.hexA('#6fe6ff', 0.6);
          ctx.strokeRect(x + 1.5, y - 7.5, 8, 4);
        }
        // dash pip
        if (ab.dash) {
          ctx.fillStyle = (pl.dashCd <= 0 && (pl.onGround || !pl.airDashUsed)) ? '#8cf5a8' : U.hexA('#8cf5a8', 0.25);
          ctx.fillRect(x + w - 9, y - 7, 7, 3);
          ctx.strokeStyle = U.hexA('#8cf5a8', 0.6);
          ctx.strokeRect(x + w - 9.5, y - 7.5, 8, 4);
        }
        if (XRC.settings.labels) label(ctx, 'PLR', pl.x, y - 15, '#9fe6ff', { size: 9, center: true });
      }
      // ring
      const r = pl.ring;
      if (r.active) {
        if (r.state === 'back') {
          ctx.strokeStyle = U.hexA('#ffd37a', 0.35);
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(pl.x, pl.y - 4);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        const s = r.state === 'out' ? 18 : 16;
        const x = r.x - s / 2, y = r.y - s / 2;
        ctx.fillStyle = U.hexA('#ffd37a', 0.46);
        ctx.fillRect(x, y, s, s);
        ctx.strokeStyle = '#ffe6a8';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
        cornerTicks(ctx, x, y, s, s, 4, '#fff3cc', 2);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillRect(r.x - 2, r.y - 2, 4, 4);
        if (ab.song) {
          ctx.strokeStyle = U.hexA('#ffd37a', 0.35);
          ctx.lineWidth = 1;
          ctx.strokeRect(x - 3.5, y - 3.5, s + 7, s + 7);
        }
      }
    }

    drawRoom(ctx, game, room, dt) {
      const pal = room.palette;
      const cam = game.cam;
      const vx0 = cam.x - 90, vy0 = cam.y - 90, vx1 = cam.x + VW + 90, vy1 = cam.y + VH + 90;
      const inView = (x, y, w, h) => x + w >= vx0 && x <= vx1 && y + h >= vy0 && y <= vy1;
      const labels = XRC.settings.labels;

      if (this.cacheRoomRef !== room || !room.cache) this.buildRoomCache(room);
      ctx.drawImage(room.cache, 0, 0, room.cache.width, room.cache.height, 0, 0, room.pxW, room.pxH);

      // portals
      for (const p of room.portals) {
        const x = p.x * T, y = p.y * T;
        if (inView(x, y, p.w * T, p.h * T)) this.drawPortal(ctx, game, room, p, pal);
      }

      // dynamic blocks & gates
      this.drawBlocks(ctx, room);

      // switches
      for (const sw of room.switches) {
        if (inView(sw.cx - 30, sw.cy - 30, 60, 60)) this.drawSwitch(ctx, sw, room.time);
      }
      // benches
      for (const b of room.benches) {
        if (inView(b.rect.x, b.rect.y, b.rect.w, b.rect.h + 20)) this.drawBench(ctx, b, pal);
      }
      // interactables
      const near = game.interact && game.interact.obj;
      for (const e of room.interactables) {
        if (!inView(e.rect.x, e.rect.y, e.rect.w, e.rect.h + 20)) continue;
        this.drawInteractable(ctx, game, e, near === e);
      }
      if (game.interact && game.interact.kind === 'bench') {
        // bench bracket handled via near? benches not in interactables; draw bracket here
        const b = game.interact.obj;
        if (inView(b.rect.x, b.rect.y, b.rect.w, b.rect.h)) bracket(ctx, b.rect, '#fff3cc', 10, 2.5);
      }
      if (game.interact && game.interact.kind === 'seal' && game.interact.block) {
        bracket(ctx, game.interact.block.rect, '#fff3cc', 10, 2.5);
      }

      // items
      for (const it of room.items) {
        if (it.taken) continue;
        if (inView(it.x - 20, it.y - 30, 40, 60)) this.drawItem(ctx, it);
      }
      // shards
      for (const s of room.shards) {
        if (s.taken || !inView(s.x - 10, s.y - 10, 20, 20)) continue;
        const tw = 0.5 + 0.5 * Math.sin(s.bob);
        const sz = 7 + Math.round(tw * 2);
        ctx.fillStyle = U.hexA('#ffd37a', 0.35 + 0.25 * tw);
        ctx.fillRect(s.x - sz / 2, s.y - sz / 2, sz, sz);
        ctx.strokeStyle = '#ffe6a8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(s.x - sz / 2 + 0.75, s.y - sz / 2 + 0.75, sz - 1.5, sz - 1.5);
        if (tw > 0.7) { ctx.fillStyle = '#fff7dd'; ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3); }
      }

      // enemies (regular first, boss last)
      for (const e of room.enemies) {
        if (e.dead || e.isBoss) continue;
        if (inView(e.x - e.w / 2 - 10, e.y - e.h / 2 - 22, e.w + 20, e.h + 44)) this.drawEnemy(ctx, game, e, room);
        if (labels && inView(e.x - 30, e.y - 30, 60, 60)) {
          label(ctx, e.tag, e.x, e.y - e.h / 2 - 17, U.hexA(e.color, 0.75), { size: 8, center: true, bg: false });
        }
      }
      // particles
      const parts = room.particles;
      for (let i = 0; i < parts.length; i++) {
        const pt = parts[i];
        if (pt.life <= 0 || !inView(pt.x - 6, pt.y - 6, 12, 12)) continue;
        const k = U.clamp(pt.life / pt.max, 0, 1);
        const sz = Math.max(2, Math.round(pt.size * (0.5 + 0.5 * k)));
        ctx.globalAlpha = 0.35 + 0.6 * k;
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x - sz / 2), Math.round(pt.y - sz / 2), sz, sz);
      }
      ctx.globalAlpha = 1;

      // player & ring
      this.drawPlayer(ctx, game);

      // boss on top of player? draw after player so big telegraphs visible
      if (room.boss && !room.boss.dead) {
        const e = room.boss;
        if (inView(e.x - e.w / 2 - 40, e.y - e.h / 2 - 40, e.w + 80, e.h + 80)) this.drawEnemy(ctx, game, e, room);
      }

      // projectiles
      for (const p of room.projectiles) {
        if (p.dead) continue;
        const ex = (p.kind === 'beam' ? 30 : 20);
        if (inView(p.x - p.w / 2 - ex, p.y - p.h / 2 - ex, p.w + ex * 2, p.h + ex * 2)) this.drawProjectile(ctx, p);
      }
      // interact diamond ping
      if (game.interact) {
        let r = null;
        if (game.interact.kind === 'bench' || game.interact.obj && game.interact.obj.rect && game.interact.kind !== 'seal') r = game.interact.obj.rect;
        if (game.interact.kind === 'seal' && game.interact.block) r = game.interact.block.rect;
        if (r) {
          const py = r.y - 20 + Math.sin(room.time * 5) * 3;
          const px = r.x + r.w / 2;
          ctx.fillStyle = '#fff3cc';
          ctx.fillRect(px - 4, py - 4, 8, 8);
          ctx.strokeStyle = '#0b0f17';
          ctx.lineWidth = 1;
          ctx.strokeRect(px - 3.5, py - 3.5, 7, 7);
        }
      }
    }

    /* =========================================================
       TITLE SCENE
       ========================================================= */
    drawTitle(ctx, game, dt) {
      this.titleT += dt;
      const t = this.titleT;
      const pal = XRC.WorldData.BIOMES.hub;
      if (!this.titleBg) this.titleBg = this.buildBackdrop('hub');
      ctx.drawImage(this.titleBg, 0, 0, VW, VH);

      const camX = 36 + Math.sin(t * 0.12) * 34;
      ctx.save();
      ctx.translate(-camX, 0);

      // ground hitbox tiles
      const floorY = 566;
      for (let i = 0; i < 42; i++) {
        const x = i * 36 - 10;
        let top = floorY;
        if (i >= 8 && i <= 9) top = floorY + 20;
        if (i >= 26 && i <= 28) top = floorY - 18;
        ctx.fillStyle = pal.tileFill;
        ctx.fillRect(x, top, 34, 720 - top);
        ctx.strokeStyle = U.hexA(pal.tileLine, 0.85);
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, top + 0.5, 33, 720 - top);
        ctx.fillStyle = pal.tileTop;
        ctx.fillRect(x, top, 34, 3);
        ctx.strokeStyle = U.hexA(pal.tileLine, 0.32);
        for (let yy = top + 32; yy < 720; yy += 32) {
          ctx.beginPath(); ctx.moveTo(x, yy + 0.5); ctx.lineTo(x + 34, yy + 0.5); ctx.stroke();
        }
        ctx.fillStyle = U.hexA(pal.tileLine, 0.95);
        ctx.fillRect(x + 4, top + 8, 5, 2);
        ctx.fillRect(x + 4, top + 8, 2, 5);
      }
      // platforms
      const plats = [[470, 448, 126], [806, 404, 152], [1120, 462, 112]];
      for (const pp of plats) {
        ctx.fillStyle = U.hexA(pal.accent, 0.24);
        ctx.fillRect(pp[0], pp[1], pp[2], 8);
        ctx.strokeStyle = U.hexA(pal.accent, 0.9);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pp[0] + 0.75, pp[1] + 0.75, pp[2] - 1.5, 6.5);
        ctx.fillStyle = pal.accent;
        ctx.fillRect(pp[0] + 5, pp[1] + 3, 5, 3);
        ctx.fillRect(pp[0] + pp[2] - 10, pp[1] + 3, 5, 3);
      }
      // light shafts
      for (let i = 0; i < 4; i++) {
        const bx = 150 + i * 280 + Math.sin(t * 0.4 + i * 1.3) * 14;
        ctx.fillStyle = U.hexA(pal.accent, 0.03 + 0.018 * Math.sin(t + i));
        ctx.fillRect(bx, 0, 84, 566);
        ctx.strokeStyle = U.hexA(pal.accent, 0.08);
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, 0.5, 83, 564);
      }

      // hero hitbox
      const hop = Math.sin(t * 1.5) > 0.9 ? -8 : 0;
      const hx = 500 + Math.sin(t * 0.45) * 8, hy = floorY - 36 + hop;
      ctx.fillStyle = U.hexA('#7fd8ff', 0.3);
      ctx.fillRect(hx, hy, 22, 36);
      ctx.strokeStyle = '#9fe6ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(hx + 1, hy + 1, 20, 34);
      cornerTicks(ctx, hx, hy, 22, 36, 6, '#d8f4ff', 2);
      ctx.fillStyle = '#e6f8ff';
      ctx.fillRect(hx + 14, hy + 9, 5, 7);
      ctx.fillStyle = '#ffd37a';
      ctx.fillRect(hx + 7, hy + 19, 8, 8);
      label(ctx, 'PLR', hx + 11, hy - 11, '#9fe6ff', { size: 9, center: true });

      // orbiting ring
      const oa = t * 1.5;
      for (let i = 4; i >= 1; i--) {
        const a2 = oa - i * 0.2;
        const tx2 = hx + 11 + Math.cos(a2) * 84, ty2 = hy + 6 + Math.sin(a2 * 2) * 28;
        ctx.fillStyle = U.hexA('#ffd37a', 0.24 - i * 0.045);
        ctx.fillRect(tx2 - 3, ty2 - 3, 6, 6);
      }
      const ox = hx + 11 + Math.cos(oa) * 84, oy = hy + 6 + Math.sin(oa * 2) * 28;
      ctx.fillStyle = U.hexA('#ffd37a', 0.46);
      ctx.fillRect(ox - 9, oy - 9, 18, 18);
      ctx.strokeStyle = '#ffe6a8';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox - 8, oy - 8, 16, 16);
      cornerTicks(ctx, ox - 9, oy - 9, 18, 18, 4, '#fff3cc', 2);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(ox - 2, oy - 2, 4, 4);

      // patrolling crawler
      const cxp = 616 + ((t * 44) % 240);
      const cyp = floorY - 20;
      ctx.fillStyle = U.hexA('#7ee08c', 0.26);
      ctx.fillRect(cxp, cyp, 24, 20);
      ctx.strokeStyle = '#7ee08c';
      ctx.lineWidth = 2;
      ctx.strokeRect(cxp + 1, cyp + 1, 22, 18);
      ctx.fillStyle = '#7ee08c';
      ctx.fillRect(cxp + 4, cyp + 17, 4, 4);
      ctx.fillRect(cxp + 16, cyp + 17, 4, 4);
      ctx.fillRect(cxp + 15, cyp + 5, 5, 5);
      label(ctx, 'CRW', cxp + 12, cyp - 10, '#7ee08c', { size: 8, center: true });

      // spitter
      const sx2 = 862, sy2 = 404 - 26;
      ctx.fillStyle = U.hexA('#e6b24c', 0.24);
      ctx.fillRect(sx2, sy2, 26, 26);
      ctx.strokeStyle = '#e6b24c';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx2 + 1, sy2 + 1, 24, 24);
      ctx.fillStyle = U.hexA('#e6b24c', 0.5);
      ctx.fillRect(sx2 + 8 + Math.sin(t * 2) * 3, sy2 + 8, 10, 10);
      label(ctx, 'SPT', sx2 + 13, sy2 - 11, '#e6b24c', { size: 8, center: true });

      // portal
      const px2 = 900, py2 = floorY - 64;
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      ctx.fillStyle = U.hexA(pal.portal, 0.1 + 0.08 * pulse);
      ctx.fillRect(px2, py2, 64, 64);
      ctx.strokeStyle = pal.portal;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -t * 18;
      ctx.strokeRect(px2 + 3, py2 + 3, 58, 58);
      ctx.setLineDash([]);
      cornerTicks(ctx, px2 + 3, py2 + 3, 58, 58, 8, pal.portal, 2);
      label(ctx, '→ 苔语回廊', px2 + 32, py2 + 34, pal.portal, { size: 10, center: true });

      // drifting dust boxes
      for (let i = 0; i < 16; i++) {
        const dx = ((i * 173 + t * (10 + (i % 4) * 6)) % 1420) - 70;
        const dy = 72 + ((i * 97) % 400) + Math.sin(t * 0.7 + i * 1.7) * 18;
        const sz = 3 + (i % 3) * 2;
        ctx.fillStyle = U.hexA(i % 3 === 0 ? '#ffd37a' : '#9fe6ff', 0.12 + (i % 3) * 0.05);
        ctx.fillRect(dx, dy, sz, sz);
      }

      ctx.restore();

      if (!this.titleFade) {
        const g = ctx.createLinearGradient(0, 400, 0, 720);
        g.addColorStop(0, 'rgba(6,9,15,0)');
        g.addColorStop(0.65, 'rgba(6,9,15,0.72)');
        g.addColorStop(1, 'rgba(6,9,15,0.96)');
        this.titleFade = g;
      }
      ctx.fillStyle = this.titleFade;
      ctx.fillRect(0, 400, VW, 320);
      label(ctx, 'XRC // 碰撞箱原型 · 实时渲染', 26, 30, U.hexA('#9fe6ff', 0.55), { size: 11, bg: false, weight: 500 });
      label(ctx, 'TILE 32 · 1280×720 · FIXED 60 HZ', 26, 48, U.hexA('#8ea4c8', 0.5), { size: 10, bg: false, weight: 500 });
    }

    /* =========================================================
       MAIN RENDER
       ========================================================= */
    render(game, dt) {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (game.mode === 'title') {
        this.drawTitle(ctx, game, dt);
        return;
      }
      const room = game.room;
      if (!room) {
        ctx.fillStyle = '#0b0f17';
        ctx.fillRect(0, 0, VW, VH);
        return;
      }
      const cam = game.cam;
      this.drawBackdrop(ctx, room.def.region, cam.x, cam.y, room.time);

      let sx = 0, sy = 0;
      if (game.shakeVal > 0.2 && XRC.settings.shake !== false) {
        sx = Math.round((Math.random() * 2 - 1) * game.shakeVal);
        sy = Math.round((Math.random() * 2 - 1) * game.shakeVal);
      }
      ctx.save();
      ctx.translate(-Math.round(cam.x) + sx, -Math.round(cam.y) + sy);
      this.drawRoom(ctx, game, room, dt);
      ctx.restore();

      // low HP pulse border
      if (game.mode === 'play' && game.player && !game.player.dead && game.player.hp === 1) {
        const pulse = 0.18 + 0.12 * Math.sin(room.time * 6);
        ctx.strokeStyle = U.hexA('#ff4d5f', pulse);
        ctx.lineWidth = 14;
        ctx.strokeRect(7, 7, VW - 14, VH - 14);
      }
    }
  }

  XRC.Renderer = Renderer;
})();
