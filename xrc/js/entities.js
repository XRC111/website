(function () {
  'use strict';
  const XRC = (window.XRC = window.XRC || {});
  const T = XRC.TILE;
  const U = XRC.util;

  const RUN = 250, ACC_G = 2600, ACC_A = 1850, GRAV = 1700, JUMP_V = -560, DJUMP_V = -520, MAX_FALL = 920;
  const DASH_V = 520, DASH_T = 0.16, DASH_CD = 0.42;
  const RING_OUT = 600, RING_BACK = 760;

  /* =========================================================
     PLAYER
     ========================================================= */
  class Player {
    constructor(game) {
      this.game = game;
      this.w = 22; this.h = 36;
      this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
      this.facing = 1;
      this.maxHp = 5; this.hp = 5; this.res = 0;
      this.invuln = 0; this.hurtTimer = 0;
      this.onGround = false; this.onOneWay = false; this.hitWall = false;
      this.coyote = 0; this.jumpBuf = 0; this.dropTimer = 0;
      this.airJumpsLeft = 0; this.airDashUsed = false;
      this.dashTime = 0; this.dashDir = 1; this.dashCd = 0;
      this.attackCd = 0; this.burstCd = 0; this.burstAnim = 0; this.burstRadius = 0;
      this.ePrev = false; this.eHold = 0; this.healing = false; this.healTimer = 0;
      this.lastSafe = { x: 0, y: 0 }; this.safeTimer = 0;
      this.dead = false;
      this.ring = {
        active: false, state: 'out', x: 0, y: 0, vx: 0, vy: 0, hit: new Set(),
        dist: 0, range: 300, time: 0, pierce: false, angle: 0, trailT: 0
      };
      this.abilities = game.save.abilities;
      this.maxHp = game.save.maxHp;
      this.hp = this.maxHp;
    }

    box() { return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h }; }
    innerBox() { return { x: this.x - this.w / 2 + 4, y: this.y - this.h / 2 + 4, w: this.w - 8, h: this.h - 8 }; }

    place(x, feetY) {
      this.x = x; this.y = feetY - this.h / 2;
      this.vx = 0; this.vy = 0; this.dashTime = 0; this.dashCd = 0; this.attackCd = 0;
      this.onGround = false; this.onOneWay = false; this.coyote = 0; this.jumpBuf = 0;
      this.airDashUsed = false; this.airJumpsLeft = 0;
      this.healing = false; this.healTimer = 0; this.eHold = 0; this.ePrev = false;
      this.burstAnim = 0; this.burstRadius = 0; this.dropTimer = 0;
      this.lastSafe.x = x; this.lastSafe.y = this.y; this.safeTimer = 0;
      this.ring.active = false; this.ring.hit.clear(); this.ring.time = 0;
    }

    resetForSpawn(x, feetY, fullHeal) {
      this.place(x, feetY);
      this.maxHp = this.game.save.maxHp;
      if (fullHeal) { this.hp = this.maxHp; this.res = 0; }
      this.dead = false;
      this.invuln = 1.1;
      this.abilities = this.game.save.abilities;
    }

    syncFromSave() {
      this.abilities = this.game.save.abilities;
      this.maxHp = this.game.save.maxHp;
      this.hp = Math.min(this.hp, this.maxHp);
    }

    addRes(v) {
      const mult = this.game.save.flags.shop.stabilizer ? 1.25 : 1;
      this.res = U.clamp(this.res + v * mult, 0, 100);
      this.game.hudDirty = true;
    }

    update(dt, input, room, game) {
      this.game = game;
      this.abilities = game.save.abilities;
      this.maxHp = game.save.maxHp;
      if (this.hp > this.maxHp) this.hp = this.maxHp;

      if (this.invuln > 0) this.invuln -= dt;
      if (this.hurtTimer > 0) this.hurtTimer -= dt;
      if (this.dashCd > 0) this.dashCd -= dt;
      if (this.attackCd > 0) this.attackCd -= dt;
      if (this.burstCd > 0) this.burstCd -= dt;
      if (this.dropTimer > 0) this.dropTimer -= dt;
      if (this.burstAnim > 0) {
        this.burstAnim -= dt;
        this.burstRadius = 180 * (1 - Math.max(0, this.burstAnim) / 0.28);
      } else {
        this.burstRadius = 0;
      }

      const ab = this.abilities;
      const left = input.isDown('left'), right = input.isDown('right');
      const up = input.isDown('up'), down = input.isDown('down');
      const ix = (right ? 1 : 0) - (left ? 1 : 0);

      // dash start
      if (input.wasPressed('dash') && ab.dash && this.dashCd <= 0 && this.dashTime <= 0 && (this.onGround || !this.airDashUsed)) {
        this.dashDir = ix !== 0 ? ix : this.facing;
        this.facing = this.dashDir;
        this.dashTime = DASH_T;
        this.dashCd = DASH_CD;
        this.startedAirDash = !this.onGround;
        this.healing = false; this.healTimer = 0;
        XRC.Audio.sfx('dash');
        room.burst(this.x - this.dashDir * 8, this.y, '#6fe6ff', 7, {
          speed: 80, life: 0.3, gravity: 0, angle: this.dashDir > 0 ? Math.PI : 0, spread: 0.7
        });
      }

      // jump buffer & coyote
      if (input.wasPressed('jump')) this.jumpBuf = 0.12;
      else if (this.jumpBuf > 0) this.jumpBuf -= dt;
      if (this.onGround) this.coyote = 0.1;
      else if (this.coyote > 0) this.coyote -= dt;

      // drop through one-way platforms
      if (input.wasPressed('jump') && down && this.onGround && this.onOneWay && this.dropTimer <= 0) {
        this.dropTimer = 0.2;
        this.onGround = false;
        this.coyote = 0;
        this.jumpBuf = 0;
        this.y += 2;
      }

      if (this.dashTime > 0) {
        this.dashTime -= dt;
        this.vx = this.dashDir * DASH_V;
        this.vy = 0;
        if (this.dashTime <= 0) {
          this.vx = this.dashDir * RUN * 0.85;
          if (!this.onGround) this.airDashUsed = true;
        }
      } else {
        if (ix !== 0) this.facing = ix;
        const acc = this.onGround ? ACC_G : ACC_A;
        this.vx = U.approach(this.vx, ix * RUN, acc * dt);
        if (ix === 0 && this.onGround) this.vx = U.approach(this.vx, 0, 2800 * dt);
      }

      // jumps
      if (this.jumpBuf > 0) {
        if (this.onGround || this.coyote > 0) {
          this.vy = JUMP_V;
          this.onGround = false;
          this.coyote = 0;
          this.jumpBuf = 0;
          this.airJumpsLeft = ab.doubleJump ? 1 : 0;
          this.dashTime = Math.min(this.dashTime, 0);
          XRC.Audio.sfx('jump');
          room.burst(this.x, this.y + this.h / 2, '#a8bcdc', 4, { speed: 65, life: 0.24, gravity: 70, angle: -Math.PI / 2, spread: 1.0 });
        } else if (this.airJumpsLeft > 0) {
          this.vy = DJUMP_V;
          this.airJumpsLeft--;
          this.jumpBuf = 0;
          XRC.Audio.sfx('doublejump');
          room.burst(this.x, this.y + this.h / 2, '#6fe6ff', 10, { speed: 110, life: 0.34, gravity: 50, angle: Math.PI / 2, spread: 1.15 });
          game.hudDirty = true;
        }
      }

      // gravity & variable jump height
      if (this.dashTime <= 0) {
        if (this.vy < -160 && !input.isDown('jump')) this.vy += 2300 * dt;
        this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      }

      const wasGround = this.onGround;
      XRC.Physics.moveX(this, room, dt);
      if (this.hitWall && this.dashTime > 0) { this.dashTime = 0; this.vx = 0; }
      const resY = XRC.Physics.moveY(this, room, dt, this.dropTimer <= 0);
      if (resY.onGround) {
        if (!wasGround && this.vy === 0) {
          room.burst(this.x, this.y + this.h / 2, '#8ea4c8', 3, { speed: 55, life: 0.2, gravity: 80, angle: -Math.PI / 2, spread: 1.0 });
        }
        this.airJumpsLeft = ab.doubleJump ? 1 : 0;
        this.airDashUsed = false;
        if (this.dashTime > 0) this.dashTime = 0;
      }

      // remember safe ground
      if (this.onGround && room.baseSolidAt(Math.floor(this.x / T), Math.floor((this.y + this.h / 2 + 2) / T))) {
        this.safeTimer += dt;
        if (this.safeTimer >= 0.18) { this.lastSafe.x = this.x; this.lastSafe.y = this.y; this.safeTimer = 0; }
      } else {
        this.safeTimer = 0;
      }

      // hazards
      const ib = this.innerBox();
      for (const hz of room.hazards) {
        if (U.overlap(ib, hz)) { this.onHazard(hz, room, game); break; }
      }
      if (this.dead) return;

      // resonance: hold to heal, tap to burst
      this.updateResonance(dt, input, room, game, ix);

      // attack
      if (input.wasPressed('attack')) this.handleAttack(room, game, up, down, ix);
      this.updateRing(dt, room, game);
    }

    updateResonance(dt, input, room, game, ix) {
      const down = input.isDown('res');
      if (down) {
        if (!this.ePrev) { this.eHold = 0; this.healTimer = 0; }
        this.eHold += dt;
        if (this.eHold >= 0.2 && this.onGround && ix === 0 && this.hp < this.maxHp && this.res >= 33) {
          if (!this.healing) {
            this.healing = true;
            room.burst(this.x, this.y, '#8cf5a8', 4, { speed: 55, life: 0.45, gravity: -80 });
          }
          this.healTimer += dt;
          if (this.healTimer >= 0.65) {
            this.healTimer = 0;
            this.hp = Math.min(this.maxHp, this.hp + 1);
            this.res = Math.max(0, this.res - 33);
            XRC.Audio.sfx('heal');
            game.hudDirty = true;
            room.burst(this.x, this.y, '#8cf5a8', 12, { speed: 95, life: 0.55, gravity: -130 });
          }
        } else {
          this.healing = false;
          this.healTimer = 0;
        }
      } else {
        if (this.ePrev) {
          if (this.eHold < 0.2 && this.abilities.burst && this.res >= 40 && this.burstCd <= 0) this.doBurst(room, game);
          this.eHold = 0; this.healTimer = 0; this.healing = false;
        }
      }
      this.ePrev = down;
    }

    doBurst(room, game) {
      this.res -= 40;
      this.burstCd = 0.65;
      this.burstAnim = 0.28;
      game.hudDirty = true;
      const R = 185;
      for (const e of room.enemies) {
        if (e.dead || e.dormant) continue;
        const d = Math.hypot(e.x - this.x, e.y - this.y);
        if (d <= R + Math.max(e.w, e.h) * 0.5) {
          e.hurt(2, e.x >= this.x ? 1 : -1, 'burst');
        }
      }
      for (const p of room.projectiles) {
        if (!p.dead && p.destructible && p.kind !== 'beam' && Math.hypot(p.x - this.x, p.y - this.y) <= R + 12) {
          p.dead = true;
          room.burst(p.x, p.y, '#ffd37a', 3, { speed: 90, life: 0.25, gravity: 0 });
        }
      }
      if (room.projectiles.length) room.projectiles = room.projectiles.filter(p => !p.dead);
      room.pulseSwitches(this.x, this.y, R);
      const broken = room.breakBarriersNear(this.x, this.y, 170);
      if (broken) this.addRes(6);
      XRC.Audio.sfx('burst');
      game.shake(9);
      room.burst(this.x, this.y, '#ffd37a', 22, { speed: 245, life: 0.5, gravity: 0 });
    }

    handleAttack(room, game, up, down, ix) {
      const r = this.ring;
      if (r.active) {
        if (r.state === 'out') {
          r.state = 'back';
          r.hit.clear();
          r.time = 0;
          XRC.Audio.sfx('recall');
          room.burst(r.x, r.y, '#ffd37a', 4, { speed: 80, life: 0.25, gravity: 0 });
        }
        return;
      }
      if (this.attackCd > 0) return;
      this.healing = false; this.healTimer = 0;

      let dx = this.facing, dy = 0;
      if (up) {
        dy = -1;
        dx = ix !== 0 ? ix : 0;
        if (ix !== 0) this.facing = ix;
      } else if (down && !this.onGround) {
        dy = 1;
        dx = ix !== 0 ? ix : 0;
        if (ix !== 0) this.facing = ix;
      }
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      r.active = true; r.state = 'out'; r.hit.clear(); r.time = 0; r.dist = 0;
      r.x = this.x + dx * 22; r.y = this.y - 4 + dy * 22;
      r.vx = dx * RING_OUT; r.vy = dy * RING_OUT;
      r.range = this.abilities.song ? 380 : 300;
      r.pierce = !!this.abilities.song;
      r.angle = Math.atan2(dy, dx);
      XRC.Audio.sfx('ring');
      game.hudDirty = true;
      room.burst(r.x, r.y, '#ffd37a', 5, { speed: 80, life: 0.25, gravity: 0, angle: r.angle, spread: 0.6 });
    }

    updateRing(dt, room, game) {
      const r = this.ring;
      if (!r.active) return;
      r.time += dt;
      if (r.time > 5.5) { r.active = false; XRC.Audio.sfx('recall'); return; }
      const dmg = this.abilities.song ? 2 : 1;

      if (r.state === 'out') {
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.dist += RING_OUT * dt;
        let back = r.dist >= r.range;
        if (!back && room.isSolidPixel(r.x, r.y)) back = true;
        if (!back) {
          const rbox = { x: r.x - 9, y: r.y - 9, w: 18, h: 18 };
          for (const e of room.enemies) {
            if (e.dead || e.dormant || r.hit.has(e.id)) continue;
            if (Math.abs(e.x - r.x) > e.w / 2 + 16 || Math.abs(e.y - r.y) > e.h / 2 + 16) continue;
            r.hit.add(e.id);
            const dirX = U.sign(r.vx) || this.facing;
            const ok = e.hurt(dmg, dirX, 'ring');
            if (ok) {
              this.addRes(8);
              XRC.Audio.sfx(e.isBoss ? 'hitBoss' : 'hit');
            } else {
              XRC.Audio.sfx('blocked');
            }
            room.burst(r.x, r.y, ok ? '#ffd37a' : '#9fb4d8', 5, { speed: 120, life: 0.28, gravity: 0 });
            if (!r.pierce) { back = true; break; }
          }
          if (!back && room.switches.length) {
            for (const sw of room.switches) {
              if (!sw.latched && U.overlap(rbox, sw.rect)) {
                room.latchSwitch(sw);
                this.addRes(4);
                if (!r.pierce) back = true;
                break;
              }
            }
          }
        }
        if (back) {
          r.state = 'back';
          r.hit.clear();
          room.burst(r.x, r.y, '#ffd37a', 3, { speed: 60, life: 0.2, gravity: 0 });
        } else {
          r.trailT -= dt;
          if (r.trailT <= 0) {
            r.trailT = 0.035;
            room.burst(r.x, r.y, '#ffd37a', 1, { speed: 15, life: 0.22, gravity: 0, size: 3 });
          }
        }
      } else {
        const px = this.x, py = this.y - 4;
        let dx = px - r.x, dy = py - r.y;
        const d = Math.hypot(dx, dy) || 1;
        const step = RING_BACK * dt;
        r.x += (dx / d) * Math.min(step, d);
        r.y += (dy / d) * Math.min(step, d);
        r.vx = (dx / d) * RING_BACK;
        r.vy = (dy / d) * RING_BACK;
        r.angle = Math.atan2(dy, dx);

        for (const e of room.enemies) {
          if (e.dead || e.dormant || r.hit.has(e.id)) continue;
          if (Math.abs(e.x - r.x) > e.w / 2 + 14 || Math.abs(e.y - r.y) > e.h / 2 + 14) continue;
          r.hit.add(e.id);
          const ok = e.hurt(dmg, e.x >= this.x ? 1 : -1, 'ring');
          if (ok) {
            this.addRes(6);
            XRC.Audio.sfx(e.isBoss ? 'hitBoss' : 'hit');
          } else {
            XRC.Audio.sfx('blocked');
          }
          room.burst(r.x, r.y, ok ? '#ffd37a' : '#9fb4d8', 4, { speed: 110, life: 0.25, gravity: 0 });
        }

        if (Math.hypot(px - r.x, py - r.y) < 27) {
          r.active = false;
          r.time = 0;
          this.attackCd = 0.06;
          this.addRes(6);
          XRC.Audio.sfx('catch');
          room.burst(this.x, this.y - 4, '#ffd37a', 7, { speed: 75, life: 0.3, gravity: -50 });
        }
      }
    }

    onHazard(hz, room, game) {
      if (this.dead) return;
      this.hp -= 1;
      game.hudDirty = true;
      XRC.Audio.sfx('hurt');
      game.shake(10);
      game.flashHurt();
      room.burst(this.x, this.y, hz.type === 'acid' ? '#ff9a3d' : '#ff5a68', 10, { speed: 160, life: 0.4 });
      if (this.hp <= 0) {
        this.hp = 0;
        this.dead = true;
        game.killPlayer(hz.type === 'acid' ? 'acid' : 'spike');
        return;
      }
      this.x = this.lastSafe.x;
      this.y = this.lastSafe.y;
      this.vx = 0; this.vy = 0;
      this.dashTime = 0; this.healTimer = 0; this.healing = false;
      this.invuln = Math.max(this.invuln, 1.25);
    }

    hurt(amount, sourceX) {
      if (this.invuln > 0 || this.dead || this.game.mode !== 'play') return false;
      this.hp -= amount;
      this.game.hudDirty = true;
      this.invuln = 1.15;
      this.hurtTimer = 0.25;
      this.dashTime = 0;
      this.healing = false; this.healTimer = 0;
      const dir = (sourceX === undefined || sourceX === null) ? -this.facing : (this.x >= sourceX ? 1 : -1);
      this.vx = dir * 250;
      this.vy = -210;
      this.onGround = false;
      XRC.Audio.sfx('hurt');
      this.game.shake(10);
      this.game.flashHurt();
      if (this.game.room) this.game.room.burst(this.x, this.y, '#ff5a68', 12, { speed: 170, life: 0.45 });
      if (this.hp <= 0) {
        this.hp = 0;
        this.dead = true;
        this.game.killPlayer('hit');
      }
      return true;
    }
  }

  /* =========================================================
     ENEMIES
     ========================================================= */
  let NEXT_ID = 1;
  const ENEMY_CFG = {
    crawler: { w: 24, h: 20, hp: 3, color: '#7ee08c', shards: 3, tag: 'CRW' },
    spitter: { w: 26, h: 26, hp: 3, color: '#e6b24c', shards: 4, tag: 'SPT' },
    hopper: { w: 24, h: 24, hp: 3, color: '#ffb454', shards: 3, tag: 'HOP' },
    drone: { w: 26, h: 18, hp: 3, color: '#6fe6ff', shards: 3, tag: 'DRN', flying: true },
    sentry: { w: 28, h: 28, hp: 4, color: '#ff6bd6', shards: 4, tag: 'SEN', flying: true },
    shadow: { w: 24, h: 30, hp: 3, color: '#ff7c8c', shards: 3, tag: 'SHD' },
    shield: { w: 28, h: 38, hp: 6, color: '#8bb8ff', shards: 5, tag: 'GRD' }
  };

  class Enemy {
    constructor(room, game, x, yFeet, cfg) {
      this.id = NEXT_ID++;
      this.room = room; this.game = game;
      this.w = cfg.w; this.h = cfg.h;
      this.x = x; this.y = yFeet - cfg.h / 2;
      this.vx = 0; this.vy = 0;
      this.hp = cfg.hp; this.maxHp = cfg.hp;
      this.color = cfg.color; this.shards = cfg.shards; this.tag = cfg.tag;
      this.flying = !!cfg.flying;
      this.contactDmg = 1;
      this.dead = false; this.dormant = false;
      this.hitFlash = 0; this.blockFlash = 0;
      this.facing = -1; this.age = 0;
      this.onGround = false; this.hitWall = false; this.touchEnabled = true;
      this.isBoss = false;
    }
    tickCommon(dt) {
      this.age += dt;
      if (this.hitFlash > 0) this.hitFlash -= dt;
      if (this.blockFlash > 0) this.blockFlash -= dt;
    }
    hurt(dmg, dirX, source) {
      if (this.dead || this.dormant) return false;
      this.hp -= dmg;
      this.hitFlash = 0.12;
      if (this.hp <= 0) { this.hp = 0; this.die(source); }
      return true;
    }
    die(source) {
      if (this.dead) return;
      this.dead = true;
      const game = this.game, room = this.room;
      game.save.stats.kills = (game.save.stats.kills || 0) + 1;
      room.burst(this.x, this.y, this.color, 16, { speed: 200, life: 0.55 });
      if (this.shards > 0) room.spawnShards(this.x, this.y, this.shards, 1);
      XRC.Audio.sfx('hit');
    }
  }

  class Crawler extends Enemy {
    constructor(room, game, x, y) {
      super(room, game, x, y, ENEMY_CFG.crawler);
      this.dir = Math.random() < 0.5 ? -1 : 1;
      this.speed = 58;
    }
    update(dt) {
      this.tickCommon(dt);
      const room = this.room;
      this.vx = this.dir * this.speed;
      this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      const moved = XRC.Physics.moveX(this, room, dt);
      if (moved) this.dir *= -1;
      XRC.Physics.moveY(this, room, dt, true);
      if (this.onGround) {
        const aheadX = this.x + this.dir * (this.w / 2 + 6);
        const tx = Math.floor(aheadX / T);
        const ty = Math.floor((this.y + this.h / 2 + 4) / T);
        if (!room.isSolid(tx, ty) && !room.isOneWay(tx, ty)) this.dir *= -1;
      }
      this.facing = this.dir;
    }
  }

  class Spitter extends Enemy {
    constructor(room, game, x, y) {
      super(room, game, x, y, ENEMY_CFG.spitter);
      this.cool = U.rand(0.9, 1.9);
    }
    update(dt) {
      this.tickCommon(dt);
      const room = this.room, p = this.game.player;
      this.vx = 0;
      this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      XRC.Physics.moveY(this, room, dt, true);
      this.facing = p.x < this.x ? -1 : 1;
      this.cool -= dt;
      if (this.cool <= 0) {
        const dx = p.x - this.x, dy = (p.y - 8) - this.y;
        const d = Math.hypot(dx, dy) || 1;
        if (Math.abs(dx) < 540 && Math.abs(dy) < 420 && !p.dead) {
          this.cool = 2.25;
          const sp = 230;
          room.projectiles.push({
            kind: 'bolt', x: this.x + this.facing * 10, y: this.y - 6, w: 14, h: 14,
            vx: (dx / d) * sp, vy: (dy / d) * sp - 35, gravity: 115, life: 3.6,
            color: '#ffb35c', destructible: true, dmg: 1
          });
          XRC.Audio.sfx('telegraph');
          room.burst(this.x + this.facing * 10, this.y - 6, '#ffb35c', 4, { speed: 60, life: 0.25, gravity: 0 });
        } else {
          this.cool = 0.35;
        }
      }
    }
  }

  class Hopper extends Enemy {
    constructor(room, game, x, y) {
      super(room, game, x, y, ENEMY_CFG.hopper);
      this.cool = U.rand(0.7, 1.4);
    }
    update(dt) {
      this.tickCommon(dt);
      const room = this.room, p = this.game.player;
      this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      if (this.onGround) {
        this.vx = U.approach(this.vx, 0, 650 * dt);
        this.cool -= dt;
        if (this.cool <= 0) {
          const dx = p.x - this.x;
          if (Math.abs(dx) < 460 && Math.abs(p.y - this.y) < 260) {
            const dir = U.sign(dx) || 1;
            this.vx = dir * 190;
            this.vy = -430;
            this.onGround = false;
            this.facing = dir;
            this.cool = 1.05;
            room.burst(this.x, this.y + this.h / 2, this.color, 4, { speed: 70, life: 0.25, gravity: 80, angle: -Math.PI / 2, spread: 0.8 });
          } else {
            this.cool = 0.25;
          }
        }
      }
      XRC.Physics.moveX(this, room, dt);
      XRC.Physics.moveY(this, room, dt, true);
    }
  }

  class Drone extends Enemy {
    constructor(room, game, x, y) {
      super(room, game, x, y + ENEMY_CFG.drone.h / 2, ENEMY_CFG.drone);
      this.homeX = x; this.homeY = y;
      this.t = U.rand(0, 6.28);
    }
    update(dt) {
      this.tickCommon(dt);
      this.t += dt;
      const p = this.game.player, room = this.room;
      const dx = p.x - this.x, dy = p.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 390 && !p.dead) {
        this.vx = U.approach(this.vx, (dx / d) * 94, 270 * dt);
        this.vy = U.approach(this.vy, (dy / d) * 86, 250 * dt);
      } else {
        this.vx = U.approach(this.vx, (this.homeX - this.x) * 1.1, 150 * dt);
        this.vy = U.approach(this.vy, (this.homeY - this.y) * 1.1 + Math.sin(this.t * 2.3) * 26, 150 * dt);
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.x = U.clamp(this.x, T + this.w, room.pxW - T - this.w);
      this.y = U.clamp(this.y, T + this.h, room.pxH - T - this.h);
      this.facing = this.vx < -5 ? -1 : (this.vx > 5 ? 1 : this.facing);
    }
  }

  class Sentry extends Enemy {
    constructor(room, game, x, y) {
      super(room, game, x, y + ENEMY_CFG.sentry.h / 2, ENEMY_CFG.sentry);
      this.cool = U.rand(1.0, 2.0);
      this.t = Math.random() * 6.28;
    }
    update(dt) {
      this.tickCommon(dt);
      this.t += dt;
      const room = this.room, p = this.game.player;
      this.cool -= dt;
      this.y += Math.sin(this.t * 1.8) * 10 * dt;
      this.facing = p.x < this.x ? -1 : 1;
      if (this.cool <= 0) {
        const dx = p.x - this.x, dy = (p.y - 6) - this.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 600 && !p.dead) {
          this.cool = 2.55;
          const base = Math.atan2(dy, dx);
          for (const off of [-0.22, 0, 0.22]) {
            const a = base + off;
            room.projectiles.push({
              kind: 'bolt', x: this.x, y: this.y, w: 12, h: 12,
              vx: Math.cos(a) * 198, vy: Math.sin(a) * 198, life: 3.6,
              color: this.color, destructible: true, dmg: 1
            });
          }
          XRC.Audio.sfx('telegraph');
          room.burst(this.x, this.y, this.color, 6, { speed: 80, life: 0.25, gravity: 0 });
        } else {
          this.cool = 0.35;
        }
      }
    }
  }

  class Shadow extends Enemy {
    constructor(room, game, x, y) {
      super(room, game, x, y, ENEMY_CFG.shadow);
      this.state = 'idle';
      this.cool = U.rand(0.4, 1.0);
      this.tele = 0;
      this.lungeT = 0;
      this.dir = 1;
    }
    update(dt) {
      this.tickCommon(dt);
      const room = this.room, p = this.game.player;
      this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      if (this.state === 'idle') {
        this.vx = U.approach(this.vx, 0, 900 * dt);
        this.cool -= dt;
        const dx = p.x - this.x, dy = p.y - this.y;
        if (this.cool <= 0 && Math.abs(dx) < 330 && Math.abs(dy) < 140 && !p.dead) {
          this.state = 'tele';
          this.tele = 0.42;
          this.dir = U.sign(dx) || 1;
          this.facing = this.dir;
          XRC.Audio.sfx('telegraph');
        }
      } else if (this.state === 'tele') {
        this.vx = 0;
        this.tele -= dt;
        if (this.tele <= 0) {
          this.state = 'lunge';
          this.vx = this.dir * 345;
          this.vy = -150;
          this.onGround = false;
          this.lungeT = 0.55;
          XRC.Audio.sfx('dash');
        }
      } else {
        this.lungeT -= dt;
        if (this.lungeT <= 0 || this.hitWall) {
          this.state = 'idle';
          this.cool = 1.15;
        }
      }
      XRC.Physics.moveX(this, room, dt);
      XRC.Physics.moveY(this, room, dt, true);
      if (this.hitWall) this.vx = 0;
    }
  }

  class Shield extends Enemy {
    constructor(room, game, x, y) {
      super(room, game, x, y, ENEMY_CFG.shield);
      this.dir = Math.random() < 0.5 ? -1 : 1;
      this.facing = this.dir;
      this.alert = false;
      this.alertT = 0;
      this.speed = 44;
    }
    hurt(dmg, dirX, source) {
      if (this.dead) return false;
      if (source === 'ring') {
        const fromFront = dirX === -this.facing;
        if (fromFront) {
          this.hitFlash = 0.06;
          this.blockFlash = 0.18;
          return false;
        }
      }
      return super.hurt(dmg, dirX, source);
    }
    update(dt) {
      this.tickCommon(dt);
      const room = this.room, p = this.game.player;
      this.vy = Math.min(this.vy + GRAV * dt, MAX_FALL);
      const dx = p.x - this.x, dy = p.y - this.y;
      if (!this.alert && Math.abs(dx) < 200 && Math.abs(dy) < 96 && !p.dead) {
        this.alert = true;
        this.alertT = 1.5;
      }
      if (this.alert) {
        this.alertT -= dt;
        this.vx = 0;
        this.facing = U.sign(dx) || this.facing;
        if (this.alertT <= 0) { this.alert = false; this.dir = this.facing; }
      } else {
        this.vx = this.dir * this.speed;
        this.facing = this.dir;
        const moved = XRC.Physics.moveX(this, room, dt);
        if (moved) { this.dir *= -1; this.facing = this.dir; }
        if (this.onGround) {
          const tx = Math.floor((this.x + this.dir * (this.w / 2 + 6)) / T);
          const ty = Math.floor((this.y + this.h / 2 + 4) / T);
          if (!room.isSolid(tx, ty) && !room.isOneWay(tx, ty)) { this.dir *= -1; this.facing = this.dir; }
        }
      }
      if (this.alert) XRC.Physics.moveX(this, room, dt);
      else this.vx = 0;
      XRC.Physics.moveY(this, room, dt, true);
    }
  }

  const REG = { crawler: Crawler, spitter: Spitter, hopper: Hopper, drone: Drone, sentry: Sentry, shadow: Shadow, shield: Shield };

  const Enemies = XRC.Enemies = {
    types: REG,
    bossTypes: {},
    cfg: ENEMY_CFG,
    register(name, Ctor, cfg) {
      if (!name || typeof Ctor !== 'function' || !cfg) return false;
      if (REG[name] || !(cfg.w > 0) || !(cfg.h > 0)) return false;
      REG[name] = Ctor;
      ENEMY_CFG[name] = Object.assign({ hp: 3, color: '#ffffff', shards: 3, tag: 'NEW' }, cfg);
      return true;
    },
    registerBoss(type, Ctor) {
      if (!type || typeof Ctor !== 'function' || this.bossTypes[type]) return false;
      this.bossTypes[type] = Ctor;
      return true;
    },
    create(spawn, room, game) {
      const C = REG[spawn.t];
      if (!C) return null;
      const cfg = ENEMY_CFG[spawn.t];
      const x = spawn.x * T;
      let yFeet = spawn.y * T;
      if (cfg.flying) {
        // flying spawns use tile y as center; Enemy base expects feet, constructors account for it
        return new C(room, game, x, spawn.y * T);
      }
      return new C(room, game, x, yFeet);
    },
    createBoss(def, room, game) {
      const C = this.bossTypes[def.type];
      if (!C) return null;
      return new C(room, game, def, def.x * T, def.y * T);
    }
  };

  XRC.Player = Player;
  XRC.PlayerConst = { RUN, GRAV, JUMP_V, DJUMP_V, DASH_V, DASH_T, DASH_CD, RING_OUT, RING_BACK };
  XRC.Enemy = Enemy;
})();
