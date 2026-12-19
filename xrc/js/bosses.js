(function () {
  'use strict';
  const XRC = (window.XRC = window.XRC || {});
  const T = XRC.TILE;
  const U = XRC.util;
  const GRAV = 1700, MAX_FALL = 900;

  /* =========================================================
     BOSS BASE
     ========================================================= */
  class Boss extends XRC.Enemy {
    constructor(room, game, def, xPx, yPx, cfg) {
      super(room, game, xPx, def.float ? yPx + cfg.h / 2 : yPx, cfg);
      this.isBoss = true;
      this.isFloat = !!def.float;
      this.def = def;
      this.bossType = def.type;
      this.name = def.name || cfg.name || '';
      this.arena = def.arena;
      this.floorY = def.arena.floor * T;
      this.phase = 1;
      this.state = 'dormant';
      this.stateT = 0;
      this.think = 0.8;
      this.facing = -1;
      this.guardFront = false;
      this.pendingAdds = [];
      this.dashDir = 1;
      this.spinOffset = 0;
      this.t = 0;
      this.dormant = true;
      this.touchEnabled = true;
    }

    get leftBound() { return this.arena.x1 * T + this.w / 2 + 2; }
    get rightBound() { return this.arena.x2 * T - this.w / 2 - 2; }
    clampArenaX() { this.x = U.clamp(this.x, this.leftBound, this.rightBound); }

    activate() {
      this.dormant = false;
      this.state = 'intro';
      this.stateT = 0.85;
      this.touchEnabled = false;
      this.guardFront = false;
      XRC.Audio.sfx('bossPhase');
      this.game.shake(6);
    }

    setState(s, t) { this.state = s; this.stateT = t || 0; }

    enterPhase(p) {
      if (p <= this.phase) return;
      this.phase = p;
      XRC.Audio.sfx('bossPhase');
      this.game.shake(10);
      this.room.burst(this.x, this.y, this.color, 24, { speed: 240, life: 0.75, gravity: this.isFloat ? 0 : 200 });
      if (XRC.UI) XRC.UI.toast(this.name + ' · 第 ' + p + ' 阶段', 'spark', this.color);
    }

    checkPhase() {}

    hurt(dmg, dirX, source) {
      if (this.dead || this.dormant || this.state === 'intro' || this.state === 'blink' || this.state === 'phase_tele') return false;
      if (this.guardFront && source === 'ring' && dirX === -this.facing) {
        this.blockFlash = 0.18;
        this.hitFlash = 0.05;
        return false;
      }
      this.hp -= dmg;
      this.hitFlash = 0.11;
      if (this.hp <= 0) { this.hp = 0; this.die(source); return true; }
      this.checkPhase();
      return true;
    }

    die(source) {
      if (this.dead) return;
      this.dead = true;
      this.touchEnabled = false;
      this.room.projectiles.length = 0;
      this.room.burst(this.x, this.y, this.color, 36, { speed: 270, life: 0.95, gravity: this.isFloat ? 0 : 220 });
      for (const e of this.room.enemies) {
        if (e !== this && !e.isBoss && !e.dead) {
          e.dead = true;
          this.room.burst(e.x, e.y, e.color, 6, { speed: 120, life: 0.4 });
        }
      }
      XRC.Audio.sfx('bossDown');
      this.game.shake(15);
      this.onDeath();
      this.game.onBossDefeated(this);
    }

    onDeath() {}

    queueAdd(type, px, y) { this.pendingAdds.push({ type, x: px, y }); }

    flushAdds() {
      if (!this.pendingAdds.length) return;
      const list = this.pendingAdds;
      this.pendingAdds = [];
      for (const a of list) {
        if (this.room.enemies.filter(e => !e.isBoss && !e.dead).length >= 4) break;
        const cfg = XRC.Enemies.cfg[a.type];
        if (!cfg) continue;
        const e = XRC.Enemies.create({ t: a.type, x: a.x / T, y: a.y / T }, this.room, this.game);
        if (!e) continue;
        e.x = a.x;
        if (!cfg.flying) e.y = a.y - cfg.h / 2;
        e.cool = 0.9;
        this.room.enemies.push(e);
        this.room.burst(a.x, a.y - (cfg.flying ? 0 : cfg.h / 2), e.color, 10, { speed: 150, life: 0.5, gravity: cfg.flying ? 0 : 140 });
        XRC.Audio.sfx('warp');
      }
    }

    spawnBeam(cx, cy, w, h, delay, life, color) {
      const p = {
        kind: 'beam', x: cx, y: cy, w, h, delay, telegraph: delay,
        life, maxLife: life, color: color || '#ff6bd6', dmg: 1,
        destructible: false, pierce: true, passThroughPlayer: false
      };
      this.room.projectiles.push(p);
      return p;
    }
    vBeam(cx, delay, color, life) {
      const top = 2 * T;
      const h = Math.max(T, this.floorY - top);
      cx = U.clamp(cx, this.arena.x1 * T + 14, this.arena.x2 * T - 14);
      return this.spawnBeam(cx, top + h / 2, 26, h, delay, life || 0.32, color);
    }
    hBeam(cy, delay, color, life) {
      const x1 = this.arena.x1 * T, x2 = this.arena.x2 * T;
      const w = x2 - x1;
      return this.spawnBeam(x1 + w / 2, cy, w, 26, delay, life || 0.32, color);
    }
    fireOrb(x, y, vx, vy, opts) {
      const p = Object.assign({
        kind: 'bolt', x, y, w: 16, h: 16, vx, vy, life: 5,
        color: this.color, destructible: true, dmg: 1, hitWall: true
      }, opts || {});
      this.room.projectiles.push(p);
      return p;
    }
  }

  /* =========================================================
     BOSS 1 — 苔甲卫 · 蘅  (dash)
     ========================================================= */
  class BossMoss extends Boss {
    constructor(room, game, def, x, y) {
      super(room, game, def, x, y, { w: 68, h: 62, hp: 26, color: '#7ee08c', shards: 30, tag: 'BOSS' });
      this.speedMul = 1;
      this.chargeCount = 0;
    }
    checkPhase() {
      if (this.phase < 2 && this.hp <= this.maxHp * 0.5) {
        this.enterPhase(2);
        this.speedMul = 1.12;
        this.queueAdd('crawler', (this.arena.x1 + 2) * T, this.floorY);
        this.queueAdd('crawler', (this.arena.x2 - 2) * T, this.floorY);
      }
    }
    beginLeap() {
      this.vx = 0;
      this.setState('leap_tele', 0.34);
      XRC.Audio.sfx('telegraph');
    }
    slamShock() {
      const room = this.room;
      this.game.shake(9);
      XRC.Audio.sfx('burst');
      room.burst(this.x, this.floorY, this.color, 14, { speed: 180, life: 0.5, gravity: 120, angle: -Math.PI / 2, spread: 1.5 });
      const sp = this.phase >= 2 ? 300 : 270;
      for (const dir of [-1, 1]) {
        room.projectiles.push({
          kind: 'wave', x: this.x + dir * (this.w / 2 + 14), y: this.floorY - 18, w: 22, h: 36,
          vx: dir * sp, vy: 0, life: 1.7, color: this.color, destructible: false, dmg: 1, hitWall: true, pierce: false
        });
      }
    }
    update(dt) {
      this.tickCommon(dt);
      this.flushAdds();
      if (this.state === 'dormant') return;
      this.t += dt;
      const p = this.game.player, room = this.room, s = this.speedMul;

      switch (this.state) {
        case 'intro':
          this.stateT -= dt; this.vx = 0;
          if (this.stateT <= 0) { this.touchEnabled = true; this.setState('idle'); this.think = 0.45; }
          break;
        case 'idle': {
          this.vx = U.approach(this.vx, 0, 1400 * dt);
          this.facing = p.x < this.x ? -1 : 1;
          this.think -= dt;
          if (this.think <= 0) {
            const dx = p.x - this.x;
            const near = Math.abs(dx) < 160;
            const roll = Math.random();
            if (near && roll < 0.55) this.beginLeap();
            else if (roll < 0.64) {
              this.setState('tele_charge', 0.55 / s);
              this.facing = U.sign(dx) || this.facing;
              XRC.Audio.sfx('telegraph');
            } else this.beginLeap();
          }
          break;
        }
        case 'tele_charge': {
          this.vx = 0; this.stateT -= dt;
          this.facing = U.sign(p.x - this.x) || this.facing;
          if (Math.random() < dt * 20) room.burst(this.x - this.facing * this.w * 0.4, this.y + this.h * 0.42, this.color, 1, { speed: 60, life: 0.3, gravity: 60, angle: -Math.PI / 2, spread: 1.2 });
          if (this.stateT <= 0) {
            this.dashDir = U.sign(p.x - this.x) || this.facing;
            this.facing = this.dashDir;
            this.chargeCount = 0;
            this.state = 'charge';
            this.stateT = 0.62 / s;
            this.vx = this.dashDir * 520 * s;
            XRC.Audio.sfx('dash');
            this.game.shake(4);
          }
          break;
        }
        case 'charge': {
          this.stateT -= dt;
          this.vx = this.dashDir * 520 * s;
          const atEdge = (this.dashDir > 0 && this.x >= this.rightBound - 2) || (this.dashDir < 0 && this.x <= this.leftBound + 2);
          if (this.stateT <= 0 || this.hitWall || atEdge) {
            if (this.phase >= 2 && this.chargeCount < 1 && !atEdge) {
              this.chargeCount++;
              this.vx = 0;
              this.setState('tele_charge', 0.3 / s);
              this.facing = U.sign(p.x - this.x) || -this.dashDir;
              XRC.Audio.sfx('telegraph');
            } else {
              this.vx = 0;
              this.setState('recover', 0.55 / s);
              room.burst(this.x, this.y + this.h * 0.42, this.color, 6, { speed: 120, life: 0.4, gravity: 120, angle: -Math.PI / 2, spread: 1.3 });
            }
          }
          break;
        }
        case 'leap_tele': {
          this.vx = 0; this.stateT -= dt;
          this.facing = U.sign(p.x - this.x) || this.facing;
          if (Math.random() < dt * 22) room.burst(this.x, this.y + this.h * 0.45, '#ffd37a', 1, { speed: 50, life: 0.3, gravity: -40 });
          if (this.stateT <= 0) {
            this.vx = U.clamp((p.x - this.x) / 0.72, -270, 270) * s;
            this.vy = -650;
            this.onGround = false;
            this.setState('air', 2);
            XRC.Audio.sfx('jump');
          }
          break;
        }
        case 'air':
          this.stateT -= dt;
          if (this.onGround && this.vy >= 0) {
            this.vx = 0;
            this.vy = 0;
            this.setState('land', 0.34);
            this.slamShock();
          }
          break;
        case 'land':
        case 'recover':
          this.vx = U.approach(this.vx, 0, 2000 * dt);
          this.stateT -= dt;
          if (this.stateT <= 0) { this.setState('idle'); this.think = (this.phase >= 2 ? 0.42 : 0.68) / s; }
          break;
      }

      this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      XRC.Physics.moveX(this, room, dt);
      XRC.Physics.moveY(this, room, dt, false);
      this.clampArenaX();
    }
  }

  /* =========================================================
     BOSS 2 — 霉冠母  (double jump)
     ========================================================= */
  class BossFungal extends Boss {
    constructor(room, game, def, x, y) {
      super(room, game, def, x, y, { w: 76, h: 56, hp: 32, color: '#e6b24c', shards: 40, tag: 'BOSS' });
      this.speedMul = 1;
      this.attackFlip = 0;
      this.rainOffsets = [];
      this.rainIdx = 0;
      this.rainTimer = 0;
    }
    frontY() { return this.floorY - 150; }
    checkPhase() {
      if (this.phase < 2 && this.hp <= this.maxHp * 0.5) {
        this.enterPhase(2);
        this.speedMul = 1.15;
        this.queueAdd('spitter', (this.arena.x1 + 3) * T, this.floorY);
        this.queueAdd('hopper', (this.arena.x2 - 3) * T, this.floorY);
        this.queueAdd('hopper', (this.arena.x1 + 7) * T, this.floorY);
      }
    }
    beginRain() {
      this.setState('tele_rain', 0.45);
      XRC.Audio.sfx('telegraph');
    }
    finishAttack(rec) {
      this.vx = 0;
      this.vy = 0;
      this.setState('recover', rec);
    }
    update(dt) {
      this.tickCommon(dt);
      this.flushAdds();
      if (this.state === 'dormant') return;
      this.t += dt;
      const p = this.game.player, room = this.room, s = this.speedMul;
      const minX = this.leftBound + 24, maxX = this.rightBound - 24;
      const minY = 3 * T + 30, maxY = this.floorY - 110;
      const hoverY = this.frontY() + Math.sin(this.t * 1.9) * 26;

      switch (this.state) {
        case 'intro':
          this.stateT -= dt;
          if (this.stateT <= 0) { this.touchEnabled = true; this.setState('idle'); this.think = 0.5; }
          break;
        case 'idle': {
          const tx = U.clamp(p.x + (this.x < p.x ? -120 : 120), minX, maxX);
          this.vx = U.approach(this.vx, U.clamp((tx - this.x) * 1.6, -95, 95), 300 * dt);
          this.vy = U.approach(this.vy, (hoverY - this.y) * 3.2, 420 * dt);
          this.facing = p.x < this.x ? -1 : 1;
          this.think -= dt;
          if (this.think <= 0) {
            this.attackFlip = (this.attackFlip + 1) % 3;
            if (this.attackFlip === 1) {
              this.vx = 0; this.vy = 0;
              this.setState('tele_burst', 0.5);
              XRC.Audio.sfx('telegraph');
            } else this.beginRain();
          }
          break;
        }
        case 'tele_rain': {
          this.stateT -= dt;
          this.vx = U.approach(this.vx, 0, 500 * dt);
          this.vy = U.approach(this.vy, (hoverY - this.y) * 3, 400 * dt);
          if (this.stateT <= 0) {
            const n = this.phase >= 2 ? 9 : 6;
            const span = this.phase >= 2 ? 150 : 125;
            this.rainOffsets = [];
            for (let i = 0; i < n; i++) this.rainOffsets.push(-span + (2 * span) * i / (n - 1));
            for (let i = this.rainOffsets.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              const tmp = this.rainOffsets[i]; this.rainOffsets[i] = this.rainOffsets[j]; this.rainOffsets[j] = tmp;
            }
            this.rainIdx = 0;
            this.rainTimer = 0;
            this.setState('rain', 0.6 + n * (this.phase >= 2 ? 0.085 : 0.105));
          }
          break;
        }
        case 'rain': {
          this.stateT -= dt;
          this.vx = U.approach(this.vx, 0, 500 * dt);
          this.vy = U.approach(this.vy, (hoverY - this.y) * 3, 400 * dt);
          this.rainTimer -= dt;
          if (this.rainIdx < this.rainOffsets.length && this.rainTimer <= 0) {
            const sx = U.clamp(p.x + this.rainOffsets[this.rainIdx], T + 20, room.pxW - T - 20);
            const sy = 2.5 * T;
            room.projectiles.push({
              kind: 'bolt', x: sx, y: sy, w: 16, h: 16, vx: 0, vy: 40, gravity: 300, life: 5,
              color: '#ffb35c', destructible: true, dmg: 1, hitWall: true, floorY: this.floorY
            });
            room.burst(sx, sy, '#ffb35c', 3, { speed: 60, life: 0.3, gravity: 100 });
            XRC.Audio.sfx('telegraph');
            this.rainTimer = this.phase >= 2 ? 0.085 : 0.105;
            this.rainIdx++;
          }
          if (this.stateT <= 0) this.finishAttack(0.55);
          break;
        }
        case 'tele_burst': {
          this.stateT -= dt;
          this.vx = 0;
          this.vy = U.approach(this.vy, 0, 300 * dt);
          if (this.stateT <= 0) {
            const n = this.phase >= 2 ? 10 : 8;
            const sp = this.phase >= 2 ? 172 : 150;
            const base = Math.random() * Math.PI * 2;
            for (let i = 0; i < n; i++) {
              const a = base + i * Math.PI * 2 / n;
              this.fireOrb(this.x + Math.cos(a) * 30, this.y + Math.sin(a) * 24, Math.cos(a) * sp, Math.sin(a) * sp, { w: 16, h: 16, color: '#ffb35c', life: 4.2 });
            }
            XRC.Audio.sfx('burst');
            room.burst(this.x, this.y, this.color, 16, { speed: 190, life: 0.5, gravity: 0 });
            this.finishAttack(0.7);
          }
          break;
        }
        case 'recover': {
          this.stateT -= dt;
          this.vx = U.approach(this.vx, 0, 500 * dt);
          this.vy = U.approach(this.vy, (hoverY - this.y) * 3, 400 * dt);
          if (this.stateT <= 0) { this.setState('idle'); this.think = (this.phase >= 2 ? 0.42 : 0.6) / s; }
          break;
        }
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.x = U.clamp(this.x, minX, maxX);
      this.y = U.clamp(this.y, minY, maxY);
    }
  }

  /* =========================================================
     BOSS 3 — 晶棱守卫  (burst)
     ========================================================= */
  class BossCrystal extends Boss {
    constructor(room, game, def, x, y) {
      super(room, game, def, x, y, { w: 62, h: 62, hp: 38, color: '#6fe6ff', shards: 50, tag: 'BOSS' });
      this.speedMul = 1;
      this.cycle = 0;
      this.dashTargetY = y;
    }
    frontY() { return this.floorY - 150; }
    checkPhase() {
      if (this.phase < 2 && this.hp <= this.maxHp * 0.5) {
        this.enterPhase(2);
        this.speedMul = 1.18;
      }
    }
    beginDash() {
      this.dashTargetY = U.clamp(this.game.player.y, 3 * T + 28, this.floorY - 64);
      this.setState('tele_dash', 0.5 / this.speedMul);
      XRC.Audio.sfx('telegraph');
    }
    update(dt) {
      this.tickCommon(dt);
      this.flushAdds();
      if (this.state === 'dormant') return;
      this.t += dt;
      const p = this.game.player, room = this.room, s = this.speedMul;
      const minX = this.leftBound + 16, maxX = this.rightBound - 16;
      const minY = 3 * T + 28, maxY = this.floorY - 64;

      switch (this.state) {
        case 'intro':
          this.stateT -= dt;
          this.y += Math.sin(this.t * 3) * 12 * dt;
          if (this.stateT <= 0) { this.touchEnabled = true; this.setState('idle'); this.think = 0.4; }
          break;
        case 'idle': {
          this.y += Math.sin(this.t * 2.2) * 16 * dt;
          this.vx = U.approach(this.vx, 0, 400 * dt);
          this.x += this.vx * dt;
          this.facing = p.x < this.x ? -1 : 1;
          this.think -= dt;
          if (this.think <= 0) {
            this.cycle = (this.cycle + 1) % (this.phase >= 2 ? 4 : 3);
            if (this.cycle === 0) {
              this.setState('blink', 0.24);
              this.touchEnabled = false;
              XRC.Audio.sfx('warp');
              room.burst(this.x, this.y, '#9ff0ff', 12, { speed: 160, life: 0.4, gravity: 0 });
            } else if (this.cycle === 1) {
              this.setState('tele_fan', 0.42 / s);
              XRC.Audio.sfx('telegraph');
            } else if (this.cycle === 2) {
              this.beginDash();
            } else {
              this.setState('tele_beams', 0.42 / s);
              XRC.Audio.sfx('telegraph');
            }
          }
          break;
        }
        case 'blink': {
          this.stateT -= dt;
          if (this.stateT <= 0) {
            this.x = U.clamp(U.rand(minX, maxX), minX, maxX);
            this.y = U.clamp(this.frontY() + U.rand(-30, 30), minY, maxY);
            room.burst(this.x, this.y, '#9ff0ff', 14, { speed: 190, life: 0.45, gravity: 0 });
            this.touchEnabled = true;
            if (this.phase >= 2) { this.setState('tele_beams', 0.45); XRC.Audio.sfx('telegraph'); }
            else { this.setState('idle'); this.think = 0.3; }
          }
          break;
        }
        case 'tele_fan': {
          this.stateT -= dt;
          this.y = U.approach(this.y, this.frontY(), 360 * dt);
          if (this.stateT <= 0) {
            const n = this.phase >= 2 ? 7 : 5;
            const base = Math.atan2((p.y - 6) - this.y, p.x - this.x);
            const sp = this.phase >= 2 ? 232 : 205;
            const spread = 0.95;
            for (let i = 0; i < n; i++) {
              const a = base + (-spread + 2 * spread * i / (n - 1));
              this.fireOrb(this.x + Math.cos(a) * 30, this.y + Math.sin(a) * 30, Math.cos(a) * sp, Math.sin(a) * sp, { w: 14, h: 14, color: '#9ff0ff', life: 4.5 });
            }
            XRC.Audio.sfx('ring');
            this.setState('recover', 0.5 / s);
          }
          break;
        }
        case 'tele_dash': {
          this.stateT -= dt;
          this.dashTargetY = U.clamp(p.y, minY, maxY);
          this.y = U.approach(this.y, this.dashTargetY, 900 * dt);
          this.facing = U.sign(p.x - this.x) || this.facing;
          if (this.stateT <= 0) {
            this.dashDir = U.sign(p.x - this.x) || this.facing;
            this.facing = this.dashDir;
            this.state = 'dash';
            this.stateT = 0.46;
            this.vx = this.dashDir * 530 * s;
            XRC.Audio.sfx('dash');
            this.game.shake(5);
          }
          break;
        }
        case 'dash': {
          this.stateT -= dt;
          this.vx = this.dashDir * 530 * s;
          this.x += this.vx * dt;
          const atEdge = this.x <= this.leftBound + 4 || this.x >= this.rightBound - 4;
          if (atEdge) { this.x = U.clamp(this.x, this.leftBound, this.rightBound); this.vx = 0; }
          if (Math.random() < dt * 34) room.burst(this.x - this.dashDir * 20, this.y, '#9ff0ff', 1, { speed: 30, life: 0.3, gravity: 0, size: 3 });
          if (this.stateT <= 0 || atEdge) { this.vx = 0; this.setState('recover', 0.5 / s); }
          break;
        }
        case 'tele_beams': {
          this.stateT -= dt;
          this.y += Math.sin(this.t * 2) * 10 * dt;
          if (this.stateT <= 0) {
            const px = U.clamp(p.x, this.arena.x1 * T + 40, this.arena.x2 * T - 40);
            const py = U.clamp(p.y, 4 * T, this.floorY - 70);
            if (this.phase >= 2) {
              const delay = 0.68;
              this.vBeam(px - 100, delay);
              this.vBeam(px, delay);
              this.vBeam(px + 100, delay);
              this.hBeam(py, delay + 0.28, '#6fe6ff', 0.3);
              XRC.Audio.sfx('bossPhase');
            } else {
              const delay = 0.78;
              this.vBeam(px, delay);
              if (Math.random() < 0.55) this.hBeam(py, delay, '#6fe6ff', 0.3);
              XRC.Audio.sfx('telegraph');
            }
            this.setState('recover', 0.85 / s);
          }
          break;
        }
        case 'recover': {
          this.stateT -= dt;
          if (this.stateT <= 0) { this.setState('idle'); this.think = (this.phase >= 2 ? 0.34 : 0.5) / s; }
          break;
        }
      }

      this.x = U.clamp(this.x, minX, maxX);
      this.y = U.clamp(this.y, minY, maxY);
    }
  }

  /* =========================================================
     BOSS 4 — 钟卫 · 铎  (song)
     ========================================================= */
  class BossCity extends Boss {
    constructor(room, game, def, x, y) {
      super(room, game, def, x, y, { w: 58, h: 64, hp: 44, color: '#8bb8ff', shards: 60, tag: 'BOSS' });
      this.speedMul = 1;
      this.cycle = 0;
    }
    checkPhase() {
      if (this.phase < 2 && this.hp <= this.maxHp * 0.5) {
        this.enterPhase(2);
        this.speedMul = 1.16;
      }
    }
    update(dt) {
      this.tickCommon(dt);
      this.flushAdds();
      if (this.state === 'dormant') return;
      this.t += dt;
      const p = this.game.player, room = this.room, s = this.speedMul;

      switch (this.state) {
        case 'intro':
          this.stateT -= dt; this.vx = 0;
          if (this.stateT <= 0) { this.touchEnabled = true; this.setState('idle'); this.think = 0.45; }
          break;
        case 'idle': {
          this.vx = U.approach(this.vx, 0, 1500 * dt);
          this.facing = p.x < this.x ? -1 : 1;
          this.think -= dt;
          if (this.think <= 0) {
            this.cycle++;
            if (this.phase >= 2 && this.cycle % 4 === 0) {
              this.setState('guard', 1.35);
              this.guardFront = true;
              XRC.Audio.sfx('blocked');
              room.burst(this.x, this.y, '#cfe2ff', 12, { speed: 130, life: 0.45, gravity: 0 });
              break;
            }
            const pick = this.cycle % 3;
            if (pick === 0) {
              this.facing = U.sign(p.x - this.x) || this.facing;
              this.setState('tele_dash', 0.5 / s);
              XRC.Audio.sfx('telegraph');
            } else if (pick === 1) {
              this.setState('leap_tele', 0.32);
              XRC.Audio.sfx('telegraph');
            } else {
              this.setState('volley_tele', 0.4 / s);
              XRC.Audio.sfx('telegraph');
            }
          }
          break;
        }
        case 'guard': {
          this.vx = 0;
          this.facing = U.sign(p.x - this.x) || this.facing;
          this.guardFront = true;
          this.stateT -= dt;
          if (this.stateT <= 0) { this.guardFront = false; this.setState('recover', 0.2); }
          break;
        }
        case 'tele_dash': {
          this.vx = 0; this.stateT -= dt;
          this.facing = U.sign(p.x - this.x) || this.facing;
          if (Math.random() < dt * 22) room.burst(this.x - this.facing * this.w * 0.45, this.y + this.h * 0.42, '#cfe2ff', 1, { speed: 55, life: 0.3, gravity: 60, angle: -Math.PI / 2, spread: 1.1 });
          if (this.stateT <= 0) {
            this.dashDir = U.sign(p.x - this.x) || this.facing;
            this.facing = this.dashDir;
            this.state = 'dash';
            this.stateT = 0.46;
            this.vx = this.dashDir * 500 * s;
            XRC.Audio.sfx('dash');
            this.game.shake(4);
          }
          break;
        }
        case 'dash': {
          this.stateT -= dt;
          this.vx = this.dashDir * 500 * s;
          const atEdge = (this.dashDir > 0 && this.x >= this.rightBound - 2) || (this.dashDir < 0 && this.x <= this.leftBound + 2);
          if (this.stateT <= 0 || this.hitWall || atEdge) { this.vx = 0; this.setState('recover', 0.5 / s); }
          break;
        }
        case 'leap_tele': {
          this.vx = 0; this.stateT -= dt;
          this.facing = U.sign(p.x - this.x) || this.facing;
          if (this.stateT <= 0) {
            this.vx = U.clamp((p.x - this.x) / 0.7, -240, 240) * s;
            this.vy = -640;
            this.onGround = false;
            this.setState('air', 2);
            XRC.Audio.sfx('jump');
          }
          break;
        }
        case 'air': {
          if (this.onGround && this.vy >= 0) {
            this.vx = 0; this.vy = 0;
            this.setState('land', 0.34);
            this.game.shake(9);
            XRC.Audio.sfx('burst');
            room.burst(this.x, this.floorY, this.color, 14, { speed: 180, life: 0.5, gravity: 110, angle: -Math.PI / 2, spread: 1.5 });
            const sp = this.phase >= 2 ? 320 : 285;
            for (const dir of [-1, 1]) {
              room.projectiles.push({
                kind: 'wave', x: this.x + dir * (this.w / 2 + 14), y: this.floorY - 18, w: 22, h: 36,
                vx: dir * sp, vy: 0, life: 1.6, color: this.color, destructible: false, dmg: 1, hitWall: true, pierce: false
              });
            }
          }
          break;
        }
        case 'volley_tele': {
          this.vx = 0; this.stateT -= dt;
          this.facing = U.sign(p.x - this.x) || this.facing;
          if (this.stateT <= 0) {
            const n = this.phase >= 2 ? 5 : 3;
            const sp = this.phase >= 2 ? 250 : 230;
            const base = Math.atan2((p.y - 8) - (this.y - 12), p.x - this.x);
            const spread = this.phase >= 2 ? 0.52 : 0.28;
            for (let i = 0; i < n; i++) {
              const a = base + (-spread + 2 * spread * i / (n - 1));
              room.projectiles.push({ kind: 'bolt', x: this.x + this.facing * 12, y: this.y - 12, w: 14, h: 14, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 3.6, color: '#8bb8ff', destructible: true, dmg: 1, hitWall: true });
            }
            XRC.Audio.sfx('ring');
            this.setState('recover', 0.42 / s);
          }
          break;
        }
        case 'recover': {
          this.vx = U.approach(this.vx, 0, 1800 * dt);
          this.stateT -= dt;
          if (this.stateT <= 0) { this.setState('idle'); this.think = (this.phase >= 2 ? 0.38 : 0.6) / s; }
          break;
        }
        case 'land': {
          this.vx = 0;
          this.stateT -= dt;
          if (this.stateT <= 0) { this.setState('idle'); this.think = 0.45 / s; }
          break;
        }
      }

      this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      XRC.Physics.moveX(this, room, dt);
      XRC.Physics.moveY(this, room, dt, false);
      this.clampArenaX();
    }
  }

  /* =========================================================
     BOSS 5 — 深壤织母  (extra heart)
     ========================================================= */
  class BossDeep extends Boss {
    constructor(room, game, def, x, y) {
      super(room, game, def, x, y, { w: 84, h: 52, hp: 42, color: '#ff7c8c', shards: 60, tag: 'BOSS' });
      this.speedMul = 1;
      this.cycle = 0;
    }
    checkPhase() {
      if (this.phase < 2 && this.hp <= this.maxHp * 0.5) {
        this.enterPhase(2);
        this.speedMul = 1.16;
        this.queueAdd('shadow', (this.arena.x1 + 2) * T, this.floorY);
        this.queueAdd('shadow', (this.arena.x2 - 2) * T, this.floorY);
      }
    }
    update(dt) {
      this.tickCommon(dt);
      this.flushAdds();
      if (this.state === 'dormant') return;
      this.t += dt;
      const p = this.game.player, room = this.room, s = this.speedMul;

      switch (this.state) {
        case 'intro':
          this.stateT -= dt; this.vx = 0;
          if (this.stateT <= 0) { this.touchEnabled = true; this.setState('idle'); this.think = 0.45; }
          break;
        case 'idle': {
          this.vx = U.approach(this.vx, 0, 1800 * dt);
          this.facing = p.x < this.x ? -1 : 1;
          this.think -= dt;
          if (this.think <= 0) {
            const dx = p.x - this.x;
            this.cycle++;
            if (Math.abs(dx) > 240 && this.cycle % 2 === 1) {
              this.facing = U.sign(dx) || this.facing;
              this.setState('skitter', 0.9 / s);
            } else if (Math.abs(dx) < 170 || this.cycle % 3 === 0) {
              this.dashDir = U.sign(dx) || this.facing;
              this.facing = this.dashDir;
              this.setState('lunge_tele', 0.42 / s);
              XRC.Audio.sfx('telegraph');
            } else {
              this.facing = U.sign(dx) || this.facing;
              this.setState('web_tele', 0.38 / s);
              XRC.Audio.sfx('telegraph');
            }
          }
          break;
        }
        case 'skitter': {
          this.stateT -= dt;
          this.vx = this.facing * 165 * s;
          if (Math.random() < dt * 26) room.burst(this.x, this.y + this.h * 0.4, '#ffb0c0', 1, { speed: 50, life: 0.3, gravity: 100, angle: -Math.PI / 2, spread: 1.2 });
          const atEdge = (this.facing > 0 && this.x >= this.rightBound - 4) || (this.facing < 0 && this.x <= this.leftBound + 4);
          if (this.stateT <= 0 || this.hitWall || atEdge) {
            this.vx = 0;
            if (Math.abs(p.x - this.x) < 270 && Math.random() < 0.72) {
              this.dashDir = U.sign(p.x - this.x) || this.facing;
              this.facing = this.dashDir;
              this.setState('lunge_tele', 0.3 / s);
              XRC.Audio.sfx('telegraph');
            } else this.setState('recover', 0.42 / s);
          }
          break;
        }
        case 'lunge_tele': {
          this.vx = 0; this.stateT -= dt;
          this.facing = U.sign(p.x - this.x) || this.facing;
          if (this.stateT <= 0) {
            this.dashDir = this.facing;
            this.state = 'lunge';
            this.stateT = 0.44;
            this.vx = this.dashDir * 430 * s;
            this.vy = -130;
            this.onGround = false;
            XRC.Audio.sfx('dash');
          }
          break;
        }
        case 'lunge': {
          this.stateT -= dt;
          this.vx = this.dashDir * 430 * s;
          const atEdge = (this.dashDir > 0 && this.x >= this.rightBound - 2) || (this.dashDir < 0 && this.x <= this.leftBound + 2);
          if (this.stateT <= 0 || this.hitWall || atEdge) { this.vx = 0; this.setState('recover', 0.55 / s); }
          break;
        }
        case 'web_tele': {
          this.vx = 0; this.stateT -= dt;
          if (this.stateT <= 0) {
            const n = this.phase >= 2 ? 5 : 3;
            const sp = this.phase >= 2 ? 230 : 210;
            const base = Math.atan2((p.y - 6) - (this.y - 10), p.x - this.x);
            const spread = 0.5;
            for (let i = 0; i < n; i++) {
              const a = base + (-spread + 2 * spread * i / (n - 1));
              room.projectiles.push({ kind: 'bolt', x: this.x + this.facing * 30, y: this.y - 8, w: 18, h: 18, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, gravity: 150, life: 4.2, color: '#ffb0c0', destructible: true, dmg: 1, hitWall: true });
            }
            XRC.Audio.sfx('ring');
            this.setState('recover', 0.5 / s);
          }
          break;
        }
        case 'recover': {
          this.vx = U.approach(this.vx, 0, 1800 * dt);
          this.stateT -= dt;
          if (this.stateT <= 0) { this.setState('idle'); this.think = (this.phase >= 2 ? 0.3 : 0.5) / s; }
          break;
        }
      }

      this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      XRC.Physics.moveX(this, room, dt);
      XRC.Physics.moveY(this, room, dt, false);
      this.clampArenaX();
    }
  }

  /* =========================================================
     BOSS 6 — 寂钟  (final, 3 phases)
     ========================================================= */
  class BossFinal extends Boss {
    constructor(room, game, def, x, y) {
      super(room, game, def, x, y, { w: 88, h: 104, hp: 78, color: '#e8eeff', shards: 0, tag: 'BOSS' });
      this.cycleIdx = 0;
    }
    get phaseSpd() { return this.phase === 1 ? 1 : (this.phase === 2 ? 1.15 : 1.3); }
    checkPhase() {
      const ratio = this.hp / this.maxHp;
      let np = this.phase;
      if (ratio <= 0.33) np = 3;
      else if (ratio <= 0.66) np = 2;
      if (np > this.phase) {
        this.enterPhase(np);
        this.game.shake(12);
        for (const p of this.room.projectiles) {
          if (p.destructible && !p.dead) {
            p.dead = true;
            this.room.burst(p.x, p.y, p.color || this.color, 4, { speed: 100, life: 0.3, gravity: 0 });
          }
        }
        this.state = 'phase_tele';
        this.stateT = 0.55;
        this.touchEnabled = false;
        this.vx = 0; this.vy = 0;
        this.room.burst(this.x, this.y, this.color, 30, { speed: 280, life: 0.8, gravity: 0 });
      }
    }
    pickAttack() {
      const lists = {
        1: ['rings', 'beams_v', 'fan', 'rings', 'teleport', 'fan'],
        2: ['rings', 'beams_v', 'double_h', 'fan', 'teleport', 'rings', 'fan'],
        3: ['rings', 'double_h', 'beams_v', 'fan', 'teleport', 'rings', 'double_h']
      };
      const list = lists[this.phase] || lists[1];
      const a = list[this.cycleIdx % list.length];
      this.cycleIdx++;
      return a;
    }
    fireRing() {
      const n = this.phase === 1 ? 12 : (this.phase === 2 ? 10 : 12);
      const sp = this.phase === 1 ? 148 : (this.phase === 2 ? 170 : 192);
      this.spinOffset = (this.spinOffset + 0.26) % (Math.PI * 2);
      const col = this.phase === 3 ? '#ffb35c' : '#a9c6ff';
      for (let i = 0; i < n; i++) {
        const a = this.spinOffset + i * Math.PI * 2 / n;
        this.room.projectiles.push({
          kind: 'bolt', x: this.x + Math.cos(a) * 46, y: this.y + Math.sin(a) * 52, w: 16, h: 16,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 5, color: col, destructible: true, dmg: 1, hitWall: true
        });
      }
      XRC.Audio.sfx('burst');
      this.game.shake(6);
      this.room.burst(this.x, this.y, col, 14, { speed: 190, life: 0.5, gravity: 0 });
    }
    fireBeamsV() {
      const p = this.game.player;
      const px = U.clamp(p.x, this.arena.x1 * T + 30, this.arena.x2 * T - 30);
      const delay = this.phase === 3 ? 0.72 : 0.82;
      const offs = this.phase === 3 ? [-220, -110, 0, 110, 220] : [-110, 0, 110];
      for (const o of offs) this.vBeam(px + o, delay, '#8fb6ff');
      XRC.Audio.sfx('telegraph');
    }
    fireDoubleH() {
      const standY = this.floorY - 18;
      const jumpY = this.floorY - 108;
      const d1 = this.phase === 3 ? 0.72 : 0.82;
      this.hBeam(standY, d1, '#8fb6ff', 0.3);
      this.hBeam(jumpY, d1 + 0.34, '#ffb35c', 0.3);
      XRC.Audio.sfx('telegraph');
    }
    fireFan() {
      const p = this.game.player;
      const n = this.phase === 1 ? 3 : (this.phase === 2 ? 5 : 7);
      const sp = this.phase === 1 ? 235 : (this.phase === 2 ? 255 : 275);
      const spread = this.phase === 1 ? 0.3 : (this.phase === 2 ? 0.5 : 0.66);
      const base = Math.atan2((p.y - 8) - this.y, p.x - this.x);
      for (let i = 0; i < n; i++) {
        const a = base + (-spread + 2 * spread * i / (n - 1));
        this.room.projectiles.push({
          kind: 'bolt', x: this.x + Math.cos(base) * 50, y: this.y + Math.sin(base) * 56, w: 14, h: 14,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 4.5, color: '#ffd37a', destructible: true, dmg: 1, hitWall: true
        });
      }
      XRC.Audio.sfx('ring');
    }
    update(dt) {
      this.tickCommon(dt);
      this.flushAdds();
      if (this.state === 'dormant') return;
      this.t += dt;
      const p = this.game.player, room = this.room;
      const minX = this.leftBound + 20, maxX = this.rightBound - 20;
      const minY = 150, maxY = this.floorY - 120;
      const spd = this.phaseSpd;
      const cxMid = ((this.arena.x1 + this.arena.x2) / 2) * T;
      const drift = (dt2) => {
        const tx = cxMid + Math.sin(this.t * 0.65) * (this.rightBound - this.leftBound) * 0.26;
        const ty = 290 + Math.sin(this.t * 1.35) * 54;
        const dx = tx - this.x, dy = ty - this.y;
        const dd = Math.hypot(dx, dy) || 1;
        const want = Math.min(110 * spd, dd * 2.2);
        this.vx = U.approach(this.vx, (dx / dd) * want, 320 * dt2);
        this.vy = U.approach(this.vy, (dy / dd) * want, 320 * dt2);
        this.x += this.vx * dt2;
        this.y += this.vy * dt2;
      };

      switch (this.state) {
        case 'intro':
          this.stateT -= dt;
          this.y += Math.sin(this.t * 2.4) * 14 * dt;
          if (this.stateT <= 0) { this.touchEnabled = true; this.setState('idle'); this.think = 0.45; }
          break;
        case 'phase_tele':
          this.stateT -= dt;
          this.vx = 0; this.vy = 0;
          if (Math.random() < dt * 44) room.burst(this.x + U.rand(-52, 52), this.y + U.rand(-60, 60), this.color, 1, { speed: 60, life: 0.35, gravity: 0 });
          if (this.stateT <= 0) { this.touchEnabled = true; this.setState('idle'); this.think = 0.3; }
          break;
        case 'idle': {
          drift(dt);
          this.facing = p.x < this.x ? -1 : 1;
          this.think -= dt;
          if (this.think <= 0) {
            const a = this.pickAttack();
            if (a === 'rings') { this.setState('tele_rings', 0.52 / spd); XRC.Audio.sfx('telegraph'); }
            else if (a === 'beams_v') { this.setState('tele_beams_v', 0.46 / spd); XRC.Audio.sfx('telegraph'); }
            else if (a === 'double_h') { this.setState('tele_double_h', 0.48 / spd); XRC.Audio.sfx('telegraph'); }
            else if (a === 'fan') { this.setState('tele_fan', 0.4 / spd); XRC.Audio.sfx('telegraph'); }
            else {
              this.setState('blink', 0.26);
              this.touchEnabled = false;
              XRC.Audio.sfx('warp');
              room.burst(this.x, this.y, this.color, 16, { speed: 200, life: 0.45, gravity: 0 });
            }
          }
          break;
        }
        case 'tele_rings': {
          this.stateT -= dt;
          drift(dt);
          if (Math.random() < dt * 38) {
            const a = Math.random() * 6.28;
            room.burst(this.x + Math.cos(a) * 92, this.y + Math.sin(a) * 92, '#a9c6ff', 1, { speed: 0, life: 0.3, gravity: 0, size: 3 });
          }
          if (this.stateT <= 0) { this.fireRing(); this.setState('recover', 0.55 / spd); }
          break;
        }
        case 'tele_beams_v':
          this.stateT -= dt;
          drift(dt);
          if (this.stateT <= 0) { this.fireBeamsV(); this.setState('recover', 0.8 / spd); }
          break;
        case 'tele_double_h':
          this.stateT -= dt;
          drift(dt);
          if (this.stateT <= 0) { this.fireDoubleH(); this.setState('recover', 0.9 / spd); }
          break;
        case 'tele_fan':
          this.stateT -= dt;
          drift(dt);
          if (this.stateT <= 0) { this.fireFan(); this.setState('recover', 0.5 / spd); }
          break;
        case 'blink': {
          this.stateT -= dt;
          if (this.stateT <= 0) {
            const side = Math.random() < 0.5 ? -1 : 1;
            this.x = cxMid + side * U.rand(120, Math.max(140, (this.rightBound - this.leftBound) * 0.32));
            this.y = 290 + U.rand(-50, 50);
            room.burst(this.x, this.y, this.color, 16, { speed: 200, life: 0.45, gravity: 0 });
            this.touchEnabled = true;
            this.setState('idle');
            this.think = 0.35;
          }
          break;
        }
        case 'recover':
          this.stateT -= dt;
          drift(dt);
          if (this.stateT <= 0) { this.setState('idle'); this.think = (this.phase === 3 ? 0.3 : 0.45) / spd; }
          break;
      }

      this.x = U.clamp(this.x, minX, maxX);
      this.y = U.clamp(this.y, minY, maxY);
    }
  }

  XRC.Boss = Boss;
  Object.assign(XRC.Enemies.bossTypes, {
    boss_moss: BossMoss,
    boss_fungal: BossFungal,
    boss_crystal: BossCrystal,
    boss_city: BossCity,
    boss_deep: BossDeep,
    boss_final: BossFinal
  });
})();
