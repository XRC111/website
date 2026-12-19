/* 沉潮遗响 · 卷二：潮里的活物
   —— 盐灯 记：两种小东西，两场大仗。数值都是我拿命试出来的，别乱改。
      契约：敌人构造函数 (room, game, x, y)，地面单位 y 是脚底，飞行单位 y 是中心；
      首领构造函数 (room, game, def, x, y)，由 XRC.Enemy / XRC.Boss 基类托管血量与死亡。 */
(function () {
  'use strict';
  const XRC = window.XRC;
  const T = XRC.TILE;
  const U = XRC.util;
  const Physics = XRC.Physics;
  const TF = (XRC.TideFall = XRC.TideFall || {});

  const GRAV = 1700;
  const MAX_FALL = 900;
  const TAU = Math.PI * 2;

  /* =========================================================
     小怪一：盐灯水母（漂在灯下的发光水母，会吐可被鸣环打掉的灯珠）
     ========================================================= */
  const LANTERN_CFG = { w: 24, h: 26, hp: 4, color: '#ffcf8a', shards: 5, tag: 'LTN', flying: true };

  class TideLantern extends XRC.Enemy {
    constructor(room, game, x, y) {
      super(room, game, x, y + LANTERN_CFG.h / 2, LANTERN_CFG);
      this.homeX = x;
      this.homeY = y;
      this.t = U.rand(0, 6.28);
      this.cool = U.rand(1.2, 2.2);
    }

    update(dt) {
      this.tickCommon(dt);
      this.t += dt;
      const room = this.room, p = this.game.player;
      const tx = this.homeX + Math.sin(this.t * 0.7) * 44;
      const ty = this.homeY + Math.sin(this.t * 1.6) * 18;
      this.vx = U.approach(this.vx, U.clamp((tx - this.x) * 1.2, -48, 48), 150 * dt);
      this.vy = U.approach(this.vy, U.clamp((ty - this.y) * 1.2, -40, 40), 150 * dt);
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      const dx = p.x - this.x, dy = (p.y - 4) - this.y;
      const d = Math.hypot(dx, dy) || 1;
      this.facing = dx < 0 ? -1 : 1;
      this.cool -= dt;
      if (this.cool <= 0) {
        if (d < 380 && !p.dead) {
          this.cool = 2.5;
          room.projectiles.push({
            kind: 'bolt', x: this.x + (dx / d) * 10, y: this.y + 4, w: 14, h: 14,
            vx: (dx / d) * 124, vy: (dy / d) * 124, gravity: 0, life: 4.2,
            color: '#ffcf8a', destructible: true, dmg: 1
          });
          XRC.Audio.sfx('telegraph');
          room.burst(this.x + (dx / d) * 10, this.y + 4, '#ffcf8a', 4, { speed: 60, life: 0.25, gravity: 0 });
        } else {
          this.cool = 0.35;
        }
      }
    }

    drawExtra(ctx, e) {
      const k = 0.5 + 0.5 * Math.sin(e.age * 5);
      // 挂线
      ctx.fillStyle = U.hexA('#ffcf8a', 0.35);
      ctx.fillRect(e.x - 1, e.y - e.h / 2 - 8, 2, 8);
      // 灯芯窗
      ctx.fillStyle = U.hexA('#fff3cc', 0.42 + 0.32 * k);
      ctx.fillRect(e.x - 5, e.y - 5, 10, 12);
      ctx.strokeStyle = '#fff3cc';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(e.x - 5.5, e.y - 5.5, 11, 13);
      // 摆动的触须
      ctx.fillStyle = U.hexA('#ffcf8a', 0.75);
      for (let i = -1; i <= 1; i++) {
        const sw = Math.sin(e.age * 6 + i) * 2;
        ctx.fillRect(e.x + i * 7 - 1.5 + sw, e.y + e.h / 2 - 4, 3, 5);
      }
    }
  }

  /* =========================================================
     小怪二：盐壳蟹（平地横走，发现目标先张钳蓄势，再直冲撞墙）
     ========================================================= */
  const SALTCARB_CFG = { w: 30, h: 22, hp: 5, color: '#d9a066', shards: 4, tag: 'CRB' };

  class SaltCrab extends XRC.Enemy {
    constructor(room, game, x, y) {
      super(room, game, x, y, SALTCARB_CFG);
      this.dir = Math.random() < 0.5 ? -1 : 1;
      this.facing = this.dir;
      this.state = 'walk';
      this.stateT = 0;
      this.cool = U.rand(0.4, 1.0);
    }

    update(dt) {
      this.tickCommon(dt);
      const room = this.room, p = this.game.player;
      const dx = p.x - this.x, dy = p.y - this.y;
      this.stateT -= dt;
      switch (this.state) {
        case 'walk':
          this.vx = this.dir * 60;
          this.facing = this.dir;
          this.cool -= dt;
          if (this.cool <= 0) {
            if (Math.abs(dx) < 230 && Math.abs(dy) < 96 && !p.dead) {
              this.state = 'alert';
              this.stateT = 0.44;
              this.facing = U.sign(dx) || this.facing;
              this.vx = 0;
              XRC.Audio.sfx('telegraph');
              room.burst(this.x, this.y - this.h / 2, this.color, 4, { speed: 70, life: 0.25, gravity: 0, angle: -Math.PI / 2, spread: 0.6 });
            } else {
              this.cool = 0.2;
            }
          }
          break;
        case 'alert':
          this.vx = 0;
          if (this.stateT <= 0) {
            this.state = 'charge';
            this.stateT = 0.55;
            this.dir = this.facing;
            XRC.Audio.sfx('dash');
          }
          break;
        case 'charge':
          this.vx = this.facing * 272;
          if (this.stateT <= 0) { this.state = 'rest'; this.stateT = 0.5; }
          break;
        case 'rest':
          this.vx = U.approach(this.vx, 0, 1400 * dt);
          if (this.stateT <= 0) {
            this.state = 'walk';
            this.dir = U.sign(dx) || this.dir;
            this.cool = U.rand(0.9, 1.5);
          }
          break;
      }

      this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      const hitWall = Physics.moveX(this, room, dt);
      if (hitWall) {
        if (this.state === 'charge') {
          this.state = 'rest';
          this.stateT = 0.5;
          this.vx = 0;
          this.game.shake(3);
          XRC.Audio.sfx('blocked');
          room.burst(this.x + this.facing * (this.w / 2), this.y, this.color, 6, { speed: 120, life: 0.35, gravity: 120 });
        } else if (this.state === 'walk') {
          this.dir *= -1;
          this.facing = this.dir;
        }
      }
      Physics.moveY(this, room, dt, true);
      if (this.onGround && this.state === 'walk') {
        const aheadX = this.x + this.dir * (this.w / 2 + 6);
        const tx = Math.floor(aheadX / T);
        const ty = Math.floor((this.y + this.h / 2 + 4) / T);
        if (!room.isSolid(tx, ty) && !room.isOneWay(tx, ty)) {
          this.dir *= -1;
          this.facing = this.dir;
        }
      }
    }

    drawExtra(ctx, e) {
      const x = e.x - e.w / 2, y = e.y - e.h / 2, w = e.w, h = e.h, f = e.facing;
      // 眼睛
      ctx.fillStyle = e.color;
      ctx.fillRect(e.x - 8, y + 4, 4, 4);
      ctx.fillRect(e.x + 4, y + 4, 4, 4);
      // 背上的盐粒
      ctx.fillStyle = U.hexA('#ffffff', 0.55);
      ctx.fillRect(e.x - 10, y - 3, 5, 4);
      ctx.fillRect(e.x - 1, y - 4, 4, 5);
      ctx.fillRect(e.x + 6, y - 2, 4, 3);
      // 前钳：蓄势时张开
      const cx = f > 0 ? x + w - 4 : x - 8;
      const open = e.state === 'alert' ? 4 + Math.sin(e.age * 30) * 2 : 2;
      ctx.fillStyle = U.hexA(e.color, 0.85);
      ctx.fillRect(cx, e.y - 6, 12, 4);
      ctx.fillRect(cx, e.y + 2 + open, 12, 4);
      if (e.state === 'alert') {
        ctx.strokeStyle = U.hexA('#ffffff', 0.5 + 0.5 * Math.sin(e.age * 26));
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
      }
      if (e.state === 'charge') {
        ctx.strokeStyle = U.hexA(e.color, 0.55);
        ctx.lineWidth = 2;
        const back = -f;
        for (let i = 0; i < 3; i++) {
          const ly = e.y - 8 + i * 8;
          const lx = e.x + back * (w / 2 + 6 + i * 6);
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + back * 12, ly);
          ctx.stroke();
        }
      }
    }
  }

  /* =========================================================
     首领一：盐壳守潮人 · 岬（守潮庭）
     滚壳碾人——正面有盐壳护着，打上去只会被弹开；
     撞够墙（或滚累了）壳会翻起，露出潮心，那就是出手的时候。
     二阶段会召两只盐壳蟹，滚得更快，跳砸后多撒两枚跳珠。
     ========================================================= */
  const WARDEN_CFG = { w: 62, h: 64, hp: 46, color: '#ffcf8a', shards: 70, tag: 'BOSS' };

  class BossTideWarden extends XRC.Boss {
    constructor(room, game, def, x, y) {
      super(room, game, def, x, y, WARDEN_CFG);
      this.speedMul = 1;
      this.rollDir = 1;
      this.rollHits = 0;
      this.attackFlip = -1;
      this.dustT = 0;
    }

    checkPhase() {
      if (this.phase < 2 && this.hp <= this.maxHp * 0.5) {
        this.enterPhase(2);
        this.speedMul = 1.2;
        this.queueAdd('saltcrab', (this.arena.x1 + 2) * T, this.floorY);
        this.queueAdd('saltcrab', (this.arena.x2 - 2) * T, this.floorY);
      }
    }

    dust(dt) {
      this.dustT -= dt;
      if (this.dustT <= 0) {
        this.dustT = 0.09;
        this.room.burst(this.x + U.rand(-16, 16), this.floorY - 2, this.color, 2, {
          speed: 70, life: 0.3, gravity: -60, angle: -Math.PI / 2, spread: 0.9
        });
      }
    }

    slam() {
      const room = this.room, p2 = this.phase >= 2;
      this.game.shake(9);
      XRC.Audio.sfx('burst');
      room.burst(this.x, this.floorY, this.color, 14, { speed: 190, life: 0.5, gravity: 140, angle: -Math.PI / 2, spread: 1.5 });
      const sp = p2 ? 330 : 295;
      for (const dir of [-1, 1]) {
        room.projectiles.push({
          kind: 'wave', x: this.x + dir * (this.w / 2 + 14), y: this.floorY - 18, w: 22, h: 36,
          vx: dir * sp, vy: 0, life: 1.7, color: '#58d6e0', destructible: false, dmg: 1, hitWall: true, pierce: false
        });
      }
      if (p2) {
        for (const dir of [-1, 1]) {
          this.fireOrb(this.x + dir * 18, this.y - this.h / 2 - 6, dir * 150, -330, {
            gravity: 520, floorY: this.floorY + 4, bounce: true, life: 3.4, w: 15, h: 15, color: '#ffcf8a'
          });
        }
      }
    }

    update(dt) {
      this.tickCommon(dt);
      this.flushAdds();
      if (this.state === 'dormant') return;
      this.t += dt;
      const p = this.game.player, room = this.room, s = this.speedMul;
      const p2 = this.phase >= 2;

      switch (this.state) {
        case 'intro':
          this.stateT -= dt;
          this.vx = 0; this.vy = 0;
          if (this.stateT <= 0) { this.touchEnabled = true; this.setState('idle'); this.think = 0.5; }
          break;
        case 'idle': {
          this.facing = p.x < this.x ? -1 : 1;
          this.vx = U.approach(this.vx, U.clamp((p.x - this.x) * 0.8, -72 * s, 72 * s), 500 * dt);
          this.guardFront = false;
          this.think -= dt;
          if (this.think <= 0) {
            const mod = p2 ? 3 : 2;
            this.attackFlip = (this.attackFlip + 1) % mod;
            XRC.Audio.sfx('telegraph');
            if (this.attackFlip === 0) {
              this.vx = 0;
              this.rollDir = U.sign(p.x - this.x) || this.facing;
              this.facing = this.rollDir;
              this.setState('tele_roll', 0.55 / s);
            } else if (this.attackFlip === 1) {
              this.vx = 0;
              this.facing = p.x < this.x ? -1 : 1;
              this.setState('tele_slam', 0.42 / s);
            } else {
              this.vx = 0;
              this.setState('tele_tide', 0.5 / s);
            }
          }
          break;
        }
        case 'tele_roll':
          this.stateT -= dt;
          this.vx = 0;
          this.facing = this.rollDir;
          this.dust(dt);
          if (this.stateT <= 0) {
            this.rollHits = 0;
            this.setState('roll', (p2 ? 4.5 : 3.1) / s);
            this.vx = this.rollDir * 470 * s;
            this.guardFront = true;
            XRC.Audio.sfx('dash');
            this.game.shake(4);
          }
          break;
        case 'roll': {
          this.stateT -= dt;
          this.vx = this.rollDir * 470 * s;
          this.facing = this.rollDir;
          this.guardFront = true;
          const hitL = this.rollDir < 0 && this.x <= this.leftBound + 2;
          const hitR = this.rollDir > 0 && this.x >= this.rightBound - 2;
          if (hitL || hitR) {
            this.x = hitL ? this.leftBound : this.rightBound;
            this.rollDir *= -1;
            this.rollHits++;
            this.game.shake(6);
            XRC.Audio.sfx('blocked');
            room.burst(this.x + (hitL ? -1 : 1) * this.w / 2, this.y, this.color, 8, { speed: 150, life: 0.4, gravity: 160 });
          }
          const need = p2 ? 3 : 2;
          if (this.rollHits >= need || this.stateT <= 0) {
            this.vx = 0;
            this.guardFront = false;
            this.setState('dizzy', this.rollHits >= need ? (p2 ? 1.2 : 1.55) : 0.95);
            XRC.Audio.sfx('warp');
            room.burst(this.x, this.y - this.h / 2, '#ffd37a', 10, { speed: 120, life: 0.45, gravity: -40 });
          }
          break;
        }
        case 'dizzy':
          this.stateT -= dt;
          this.vx = U.approach(this.vx, 0, 1800 * dt);
          this.guardFront = false;
          if (this.stateT <= 0) { this.setState('idle'); this.think = (p2 ? 0.34 : 0.55) / s; }
          break;
        case 'tele_slam':
          this.stateT -= dt;
          this.vx = 0;
          this.facing = p.x < this.x ? -1 : 1;
          this.dust(dt);
          if (this.stateT <= 0) {
            this.vx = U.clamp((p.x - this.x) / 0.72, -380, 380) * s;
            this.vy = -640;
            this.onGround = false;
            this.setState('air', 2.2);
            XRC.Audio.sfx('jump');
          }
          break;
        case 'air':
          this.stateT -= dt;
          break;
        case 'land':
          this.stateT -= dt;
          this.vx = U.approach(this.vx, 0, 1600 * dt);
          if (this.stateT <= 0) { this.setState('idle'); this.think = (p2 ? 0.38 : 0.6) / s; }
          break;
        case 'tele_tide':
          this.stateT -= dt;
          this.vx = 0;
          if (this.stateT <= 0) {
            this.vBeam(p.x, 0.14, '#58d6e0', 0.32);
            this.vBeam(p.x - 120, 0.38, '#58d6e0', 0.32);
            this.vBeam(p.x + 120, 0.62, '#58d6e0', 0.32);
            XRC.Audio.sfx('bossPhase');
            this.game.shake(6);
            this.setState('cast', 0.78 / s);
          }
          break;
        case 'cast':
          this.stateT -= dt;
          this.vx = U.approach(this.vx, 0, 1400 * dt);
          if (this.stateT <= 0) { this.setState('idle'); this.think = 0.3 / s; }
          break;
      }

      this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      Physics.moveX(this, room, dt);
      Physics.moveY(this, room, dt, false);
      this.clampArenaX();

      if (this.state === 'air' && this.onGround) {
        this.vx = 0;
        this.vy = 0;
        this.setState('land', 0.36);
        this.slam();
      }
    }

    drawExtra(ctx, e) {
      const x = e.x - e.w / 2, y = e.y - e.h / 2, w = e.w, h = e.h, f = e.facing;
      const rolling = e.state === 'roll' || e.state === 'tele_roll';
      if (rolling) {
        // 缩成壳滚：壳纹随滚动转
        ctx.save();
        ctx.translate(e.x, e.y);
        if (e.state === 'roll') ctx.rotate(e.age * 9 * e.rollDir);
        ctx.strokeStyle = U.hexA('#fff3cc', 0.6);
        ctx.lineWidth = 2;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(-w / 2 + 8, i * 16);
          ctx.lineTo(w / 2 - 8, i * 16);
          ctx.stroke();
          ctx.strokeRect(-w / 2 + 12, i * 16 - 4, 8, 8);
        }
        ctx.restore();
      } else {
        ctx.fillStyle = U.hexA('#fff3cc', 0.9);
        if (e.state === 'dizzy') {
          ctx.fillRect(x + 13, e.y - 12, 9, 2);
          ctx.fillRect(x + w - 22, e.y - 12, 9, 2);
        } else {
          ctx.fillRect(x + 13, e.y - 17, 7, 7);
          ctx.fillRect(x + w - 20, e.y - 17, 7, 7);
        }
        // 背上的盐壳板
        ctx.fillStyle = U.hexA(e.color, 0.35);
        ctx.fillRect(x + 7, y + 9, 11, 15);
        ctx.fillRect(x + 21, y + 7, 12, 10);
        ctx.fillRect(x + 36, y + 13, 10, 16);
      }
      if (e.guardFront) {
        const gx = f > 0 ? x + w - 9 : x;
        ctx.fillStyle = U.hexA('#fff3cc', 0.5);
        ctx.fillRect(gx, y + 4, 9, h - 8);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(gx + 1, y + 5, 7, h - 10);
      }
      ctx.save();
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      if (e.guardFront) {
        ctx.fillStyle = '#fff3cc';
        ctx.fillText('盐壳护前', e.x, y - 12);
      } else if (e.state === 'dizzy') {
        ctx.fillStyle = '#ffd37a';
        ctx.fillText('破绽', e.x, y - 14);
      }
      ctx.restore();
      if (e.state === 'dizzy') {
        ctx.strokeStyle = U.hexA('#ffd37a', 0.65 + 0.35 * Math.sin(e.age * 14));
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.strokeRect(x - 7, y - 7, w + 14, h + 14);
        ctx.setLineDash([]);
        ctx.fillStyle = '#ffd37a';
        for (let i = 0; i < 3; i++) {
          const a = e.age * 3.4 + i * (TAU / 3);
          ctx.fillRect(e.x + Math.cos(a) * 32 - 3, y - 10 + Math.sin(a) * 6 - 3, 6, 6);
        }
      }
      if (e.state === 'tele_roll') {
        const dir = e.rollDir;
        ctx.strokeStyle = U.hexA('#ffd37a', 0.8);
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.moveTo(e.x + dir * (w / 2 + 6), e.floorY - 6);
        ctx.lineTo(e.x + dir * (w / 2 + 150), e.floorY - 6);
        ctx.stroke();
        ctx.setLineDash([]);
        const ax = e.x + dir * (w / 2 + 150);
        ctx.fillStyle = '#ffd37a';
        ctx.beginPath();
        ctx.moveTo(ax + dir * 12, e.floorY - 6);
        ctx.lineTo(ax, e.floorY - 13);
        ctx.lineTo(ax, e.floorY + 1);
        ctx.closePath();
        ctx.fill();
      }
      if (e.state === 'tele_tide') {
        ctx.strokeStyle = U.hexA('#58d6e0', 0.45 + 0.4 * Math.sin(e.age * 22));
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 6]);
        const x1 = e.arena.x1 * T + 4, x2 = e.arena.x2 * T - 4;
        ctx.strokeRect(x1, e.floorY - 20, x2 - x1, 18);
        ctx.setLineDash([]);
      }
      if (e.state === 'air') {
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(e.x - 34, e.floorY - 7, 68, 7);
        ctx.strokeStyle = U.hexA(e.color, 0.7);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(e.x - 34.5, e.floorY - 7.5, 69, 8);
      }
    }
  }

  /* =========================================================
     首领二：溺钟 · 涵（灯芯井）
     悬在井心的旧钟，不肯停。
     一阶段：放射灯珠、横向扫射的竖直钟鸣、从空中砸落。
     二阶段：多一圈灯珠、扫射更快；横向钟鸣分三道低-高-低扫过井底，
             要么踩着拍子跳，要么别站在低处。灯珠都能被鸣环打掉。
     ========================================================= */
  const DROWNED_CFG = { w: 72, h: 74, hp: 62, color: '#9ff2e2', shards: 80, tag: 'BOSS' };

  class BossTideDrowned extends XRC.Boss {
    constructor(room, game, def, x, y) {
      super(room, game, def, x, y, DROWNED_CFG);
      this.speedMul = 1;
      this.attackFlip = -1;
      this.beamClock = 0;
      this.bubT = 0;
      this.hoverY = this.floorY - 235;
      this.minX = this.leftBound + 26;
      this.maxX = this.rightBound - 26;
      this.minY = this.floorY - 300;
      this.maxY = this.floorY - 130;
    }

    checkPhase() {
      if (this.phase < 2 && this.hp <= this.maxHp * 0.5) {
        this.enterPhase(2);
        this.speedMul = 1.18;
        this.queueAdd('lantern', (this.arena.x1 + 2) * T, 11 * T);
        this.queueAdd('lantern', (this.arena.x2 - 2) * T, 11 * T);
      }
    }

    drift(m, dt) {
      const p = this.game.player, s = this.speedMul;
      const targetX = U.clamp(p.x + (this.x < p.x ? -140 : 140), this.minX, this.maxX);
      this.vx = U.approach(this.vx, U.clamp((targetX - this.x) * 1.5, -112 * s, 112 * s) * m, 340 * dt);
      this.vy = U.approach(this.vy, U.clamp((this.hoverY - this.y) * 3.0, -160, 160) * m, 460 * dt);
    }

    bubble(dt) {
      this.bubT -= dt;
      if (this.bubT <= 0) {
        this.bubT = 0.12;
        this.room.burst(this.x + U.rand(-26, 26), this.y + U.rand(10, 30), '#9ff2e2', 2, {
          speed: 50, life: 0.35, gravity: -80, angle: -Math.PI / 2, spread: 0.8
        });
      }
    }

    landSlam() {
      const room = this.room, p2 = this.phase >= 2;
      this.game.shake(12);
      XRC.Audio.sfx('burst');
      room.burst(this.x, this.floorY, '#9ff2e2', 20, { speed: 220, life: 0.55, gravity: 160, angle: -Math.PI / 2, spread: 1.5 });
      const sp = p2 ? 335 : 300;
      for (const dir of [-1, 1]) {
        room.projectiles.push({
          kind: 'wave', x: this.x + dir * (this.w / 2 + 14), y: this.floorY - 18, w: 22, h: 36,
          vx: dir * sp, vy: 0, life: 1.7, color: '#58d6e0', destructible: false, dmg: 1, hitWall: true, pierce: false
        });
      }
      if (p2) {
        for (const dir of [-1, 1]) {
          this.fireOrb(this.x + dir * 18, this.y - 28, dir * 150, -310, {
            gravity: 560, floorY: this.floorY + 2, bounce: true, life: 3.4, w: 15, h: 15, color: '#ffcf8a'
          });
        }
      }
    }

    update(dt) {
      this.tickCommon(dt);
      this.flushAdds();
      if (this.state === 'dormant') return;
      this.t += dt;
      const p = this.game.player, room = this.room, s = this.speedMul, p2 = this.phase >= 2;
      this.hoverY = this.floorY - 235 + Math.sin(this.t * 1.7) * 26;

      switch (this.state) {
        case 'intro':
          this.stateT -= dt;
          this.vx = 0; this.vy = 0;
          if (this.stateT <= 0) { this.touchEnabled = true; this.setState('idle'); this.think = 0.5; }
          break;
        case 'idle':
          this.drift(1, dt);
          this.facing = p.x < this.x ? -1 : 1;
          this.think -= dt;
          if (this.think <= 0) {
            const mod = p2 ? 4 : 3;
            this.attackFlip = (this.attackFlip + 1) % mod;
            XRC.Audio.sfx('telegraph');
            this.vx = 0; this.vy = 0;
            if (this.attackFlip === 0) this.setState('tele_rings', 0.42 / s);
            else if (this.attackFlip === 1) { this.beamClock = 0; this.setState('tele_sweep', 0.4 / s); }
            else if (this.attackFlip === 2) this.setState('tele_drop', 0.44 / s);
            else this.setState('tele_tide', 0.46 / s);
          }
          break;
        case 'tele_rings':
          this.stateT -= dt;
          this.vx = 0; this.vy = 0;
          if (this.stateT <= 0) {
            const n = p2 ? 12 : 9;
            const sp = p2 ? 148 : 130;
            const base = Math.atan2(p.y - this.y, p.x - this.x) + 0.3;
            for (let i = 0; i < n; i++) {
              const a = base + (i * TAU) / n;
              this.fireOrb(this.x + Math.cos(a) * 34, this.y + Math.sin(a) * 30, Math.cos(a) * sp, Math.sin(a) * sp, {
                w: 15, h: 15, color: '#9ff2e2', life: 4.8, gravity: 0
              });
            }
            XRC.Audio.sfx('burst');
            room.burst(this.x, this.y, '#9ff2e2', 14, { speed: 170, life: 0.45, gravity: 0 });
            this.setState('recover', 0.8 / s);
          }
          break;
        case 'tele_sweep':
          this.stateT -= dt;
          this.vx = 0; this.vy = 0;
          this.y = U.approach(this.y, this.hoverY, 200 * dt);
          if (this.stateT <= 0) { this.beamClock = 0; this.setState('sweep', 1.0 / s); }
          break;
        case 'sweep': {
          this.stateT -= dt;
          this.vx = 0; this.vy = 0;
          const cx = ((this.arena.x1 + this.arena.x2) / 2) * T;
          const span = (this.rightBound - this.leftBound) * 0.46;
          const k = 1.0 / s - this.stateT;
          const tx = cx + Math.sin(k * 4.8 * s) * span;
          this.x = U.approach(this.x, U.clamp(tx, this.minX, this.maxX), 760 * dt);
          this.y = U.approach(this.y, this.hoverY, 220 * dt);
          this.facing = p.x < this.x ? -1 : 1;
          this.beamClock -= dt;
          if (this.beamClock <= 0) {
            this.beamClock = 0.16 / s;
            this.vBeam(this.x, 0.34, '#9ff2e2', 0.28);
            XRC.Audio.sfx('telegraph');
            room.burst(this.x, this.floorY - 4, '#58d6e0', 3, { speed: 80, life: 0.3, gravity: -40, angle: -Math.PI / 2, spread: 0.5 });
          }
          if (this.stateT <= 0) this.setState('recover', 0.55 / s);
          break;
        }
        case 'tele_drop':
          this.stateT -= dt;
          this.facing = p.x < this.x ? -1 : 1;
          this.vx = 0;
          this.vy = U.approach(this.vy, -70, 400 * dt);
          this.x = U.approach(this.x, U.clamp(p.x, this.minX, this.maxX), 300 * dt);
          this.bubble(dt);
          if (this.stateT <= 0) {
            this.vx = 0;
            this.vy = 1040;
            this.setState('drop', 2);
            XRC.Audio.sfx('dash');
          }
          break;
        case 'drop': {
          this.stateT -= dt;
          this.x += this.vx * dt;
          this.y += this.vy * dt;
          this.vy = Math.min(this.vy + 2600 * dt, 1300);
          const landY = this.floorY - this.h / 2 - 2;
          if (this.y >= landY) {
            this.y = landY;
            this.vx = 0; this.vy = 0;
            this.landSlam();
            this.setState('rise', 1.15);
          }
          break;
        }
        case 'rise':
          this.stateT -= dt;
          this.vx = U.approach(this.vx, 0, 600 * dt);
          this.vy = U.approach(this.vy, -200, 700 * dt);
          if (this.stateT <= 0) this.setState('recover', 0.3 / s);
          break;
        case 'tele_tide':
          this.stateT -= dt;
          this.vx = 0; this.vy = 0;
          if (this.stateT <= 0) {
            const fy = this.floorY;
            this.hBeam(fy - 40, 0.18, '#58d6e0', 0.3);
            this.hBeam(fy - 140, 0.62, '#58d6e0', 0.3);
            this.hBeam(fy - 40, 1.06, '#58d6e0', 0.3);
            XRC.Audio.sfx('bossPhase');
            this.game.shake(6);
            this.setState('cast', 1.55 / s);
          }
          break;
        case 'cast':
          this.stateT -= dt;
          this.vx = 0; this.vy = 0;
          this.y = U.approach(this.y, this.hoverY, 200 * dt);
          this.bubble(dt);
          if (this.stateT <= 0) this.setState('recover', 0.4 / s);
          break;
        case 'recover':
          this.drift(1, dt);
          this.stateT -= dt;
          if (this.stateT <= 0) { this.setState('idle'); this.think = (p2 ? 0.36 : 0.52) / s; }
          break;
      }

      if (this.state === 'drop') {
        this.x = U.clamp(this.x, this.minX, this.maxX);
        return;
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      const maxAllowed = this.state === 'rise' ? this.floorY - this.h / 2 - 2 : this.maxY;
      this.x = U.clamp(this.x, this.minX, this.maxX);
      this.y = U.clamp(this.y, this.minY, maxAllowed);
    }

    drawExtra(ctx, e) {
      const x = e.x - e.w / 2, y = e.y - e.h / 2, w = e.w, h = e.h;
      const sway = Math.sin(e.age * 2.4) * 3;
      // 钟肩
      ctx.fillStyle = U.hexA(e.color, 0.5);
      ctx.fillRect(e.x - 22 + sway * 0.5, y + 6, 44, 6);
      ctx.strokeStyle = '#9ff2e2';
      ctx.lineWidth = 2;
      ctx.strokeRect(e.x - 22 + sway * 0.5, y + 6, 44, 6);
      // 钟身
      ctx.strokeStyle = U.hexA('#9ff2e2', 0.75);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(e.x - 14 + sway, y + 16);
      ctx.lineTo(e.x - 22 + sway, y + h - 14);
      ctx.lineTo(e.x + 22 + sway, y + h - 14);
      ctx.lineTo(e.x + 14 + sway, y + 16);
      ctx.stroke();
      // 钟身刻纹
      ctx.fillStyle = U.hexA('#ffffff', 0.5);
      ctx.fillRect(e.x - 12 + sway, y + 26, 24, 3);
      ctx.fillRect(e.x - 15 + sway, y + 38, 30, 3);
      // 钟舌
      const cl = Math.sin(e.age * 3.1) * 6;
      ctx.fillStyle = '#ffcf8a';
      ctx.fillRect(e.x - 4, y + h - 12, 8, 8);
      ctx.fillRect(e.x - 2 + cl, y + h - 6, 4, 12);

      if (e.state === 'tele_rings') {
        const rr = 156 + Math.sin(e.age * 22) * 8;
        ctx.strokeStyle = U.hexA('#9ff2e2', 0.7);
        ctx.lineWidth = 1.5;
        ctx.setLineDash([10, 8]);
        ctx.strokeRect(e.x - rr / 2, e.y - rr / 2, rr, rr);
        ctx.setLineDash([]);
      }
      if (e.state === 'tele_drop') {
        ctx.strokeStyle = U.hexA('#ffd37a', 0.75);
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y + h / 2 + 4);
        ctx.lineTo(e.x, e.floorY - 6);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = U.hexA('#ffd37a', 0.22);
        ctx.fillRect(e.x - 44, e.floorY - 8, 88, 6);
        ctx.strokeStyle = U.hexA('#ffd37a', 0.8);
        ctx.strokeRect(e.x - 44, e.floorY - 8, 88, 6);
      }
      if (e.state === 'drop' || e.state === 'rise' || e.state === 'tele_drop') {
        const gy = e.floorY;
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(e.x - 34, gy - 7, 68, 7);
        ctx.strokeStyle = U.hexA('#9ff2e2', 0.6);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(e.x - 34.5, gy - 7.5, 69, 8);
      }
      if (e.state === 'tele_tide') {
        ctx.strokeStyle = U.hexA('#58d6e0', 0.45 + 0.4 * Math.sin(e.age * 22));
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 7]);
        const x1 = e.arena.x1 * T + 6, x2 = e.arena.x2 * T - 6;
        ctx.strokeRect(x1, e.floorY - 52, x2 - x1, 24);
        ctx.strokeRect(x1, e.floorY - 152, x2 - x1, 24);
        ctx.setLineDash([]);
      }
      if (e.state === 'sweep' || e.state === 'tele_sweep') {
        ctx.fillStyle = U.hexA('#9ff2e2', 0.8);
        ctx.fillRect(e.x - 10, y - 10, 20, 5);
      }
    }
  }

  TF.TideLantern = TideLantern;
  TF.SaltCrab = SaltCrab;
  TF.BossTideWarden = BossTideWarden;
  TF.BossTideDrowned = BossTideDrowned;
  TF.enemies = {
    lantern: { ctor: TideLantern, cfg: LANTERN_CFG },
    saltcrab: { ctor: SaltCrab, cfg: SALTCARB_CFG }
  };
  TF.bossTypes = {
    boss_tide_warden: BossTideWarden,
    boss_tide_drowned: BossTideDrowned
  };
})();
