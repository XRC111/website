(function () {
  'use strict';
  const XRC = window.XRC;
  const U = XRC.util;
  const T = XRC.TILE;
  const STEP = XRC.STEP;
  const WD = XRC.WorldData;

  class Game {
    constructor() {
      this.canvas = document.getElementById('game');
      this.stage = document.getElementById('stage');
      this.settings = XRC.Storage.loadSettings();
      XRC.settings = this.settings;
      XRC.Input.setBindings(this.settings.keys);
      XRC.Quality.configure(this.settings);
      XRC.Icons.buildSprite();
      XRC.Input.bind(this.canvas);

      this.save = XRC.Storage.defaultSave();
      this.memSave = null;
      this.hasActiveSave = false;
      this.mode = 'title';
      this.room = null;
      this.player = new XRC.Player(this);
      this.cam = { x: 0, y: 0 };
      this.renderer = new XRC.Renderer(this.canvas);

      this.interact = null;
      this.hudDirty = true;
      this.shakeVal = 0;
      this.time = 0;
      this.lastTs = 0;
      this.acc = 0;
      this.deadAuto = 0;
      this.pendingEnding = 0;
      this.portalLock = 0;
      this.blockPortalId = null;
      this.perf = { n: 0, total: 0, skip: 90, cool: 0 };
      this._audioStarted = false;
      this._hfTimer = null;

      XRC.UI.init(this, this.renderer);
      XRC.Audio.setVolumes(this.settings);
      XRC.Audio.setScene('title');
      XRC.UI.showTitle(this.loadGameSave());
      this.fitStage();

      window.addEventListener('resize', () => this.fitStage());
      window.addEventListener('pointerdown', () => this.initAudio(), true);
      window.addEventListener('keydown', () => this.initAudio(), true);
      document.addEventListener('visibilitychange', () => { this.lastTs = 0; });
    }

    start() {
      this.lastTs = 0;
      window.requestAnimationFrame((ts) => this.loop(ts));
    }

    /* =========================================================
       MAIN LOOP
       ========================================================= */
    loop(ts) {
      window.requestAnimationFrame((t) => this.loop(t));
      if (!this.lastTs) this.lastTs = ts;
      let elapsed = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      if (elapsed < 0) elapsed = 0;
      if (elapsed > 0.25) elapsed = 0.25;

      this.samplePerf(elapsed);

      this.acc += elapsed;
      let steps = 0;
      while (this.acc >= STEP && steps < 5) {
        this.step(STEP);
        this.acc -= STEP;
        steps++;
        XRC.Input.clearPressed();
      }
      if (steps >= 5) this.acc = 0;

      const fdt = Math.min(elapsed, 0.05);
      this.time += fdt;
      this.renderer.render(this, fdt);
      XRC.UI.tick(this, elapsed);
    }

    samplePerf(elapsed) {
      const pf = this.perf;
      if (elapsed <= 0 || elapsed > 0.2) return;
      if (pf.skip > 0) { pf.skip--; return; }
      if (pf.cool > 0) { pf.cool--; return; }
      pf.n++;
      pf.total += elapsed * 1000;
      if (pf.n >= 90) {
        const avg = pf.total / pf.n;
        pf.n = 0; pf.total = 0;
        if (XRC.Quality.evaluate(avg)) {
          this.renderer.applyQuality();
          if (this.room) this.room.cache = null;
          XRC.UI.syncSettings(this.settings);
          pf.cool = 30;
        }
      }
    }

    step(dt) {
      if (this.mode === 'title') return;
      if (this.shakeVal > 0) this.shakeVal = Math.max(0, this.shakeVal - dt * 42);

      if (this.mode === 'play') {
        const p = this.player, room = this.room;
        if (!room) return;
        this.save.playtime = (this.save.playtime || 0) + dt;
        p.update(dt, XRC.Input, room, this);
        if (this.mode === 'play') room.update(dt);
        if (this.mode === 'play') {
          this.updateCamera(dt);
          this.updateInteract();
          this.checkPortals(dt);
        }
        if (this.pendingEnding > 0) {
          this.pendingEnding -= dt;
          if (this.pendingEnding <= 0 && this.mode === 'play') this.showEndingNow();
        }
      } else if (this.mode === 'dead') {
        this.deadAuto -= dt;
        if (this.deadAuto <= 0) this.respawn();
      }
    }

    /* =========================================================
       STAGE / AUDIO / SETTINGS
       ========================================================= */
    fitStage() {
      const w = window.innerWidth || XRC.VIEW_W;
      const h = window.innerHeight || XRC.VIEW_H;
      const s = Math.min(w / XRC.VIEW_W, h / XRC.VIEW_H);
      this.scale = Math.max(0.25, s || 1);
      if (this.stage) this.stage.style.transform = 'translate(-50%, -50%) scale(' + this.scale + ')';
    }

    initAudio() {
      if (this._audioStarted) return;
      this._audioStarted = true;
      XRC.Audio.init();
      XRC.Audio.setVolumes(this.settings);
      let scene = 'title';
      if (this.mode === 'title') scene = 'title';
      else if (this.mode === 'ending' || this.pendingEnding > 0) scene = 'ending';
      else if (this.room) scene = this.room.bossActive ? 'boss' : this.room.def.music;
      XRC.Audio.setScene(scene);
      XRC.Audio.setPaused(this.mode === 'pause' || this.mode === 'dead');
    }

    applySettings(kind, value) {
      XRC.settings = this.settings;
      if (kind === 'quality') {
        if (value) this.settings.quality = value;
        XRC.Quality.configure(this.settings);
        this.renderer.applyQuality();
        if (this.room) this.room.cache = null;
        this.perf = { n: 0, total: 0, skip: 45, cool: 0 };
      } else if (kind === 'audio') {
        XRC.Audio.setVolumes(this.settings);
      } else if (kind === 'visual') {
        // toggles are read live from XRC.settings
      } else if (kind === 'keys') {
        this.settings.keys = XRC.Input.sanitizeKeys(this.settings.keys);
        XRC.Input.setBindings(this.settings.keys);
        XRC.Input.releaseAll();
        XRC.UI.refreshKeyLabels();
      } else {
        XRC.Input.setBindings(this.settings.keys);
        XRC.Audio.setVolumes(this.settings);
        XRC.Quality.configure(this.settings);
        this.renderer.applyQuality();
        if (this.room) this.room.cache = null;
        this.perf = { n: 0, total: 0, skip: 45, cool: 0 };
      }
      XRC.Storage.saveSettings(this.settings);
      XRC.UI.syncSettings(this.settings);
    }

    rebindKey(action, code) {
      if (!XRC.Input.defaults[action] || action === 'confirm') return false;
      this.settings.keys = XRC.Input.rebindKeys(this.settings.keys, action, code);
      this.applySettings('keys');
      XRC.Audio.sfx('select');
      return true;
    }

    resetKeys() {
      this.settings.keys = XRC.Input.resetKeys();
      this.applySettings('keys');
      XRC.Audio.sfx('select');
    }

    /* =========================================================
       SAVE / TITLE
       ========================================================= */
    loadGameSave() {
      return XRC.Storage.loadSave() || this.memSave || null;
    }

    hasSave() {
      return !!this.loadGameSave();
    }

    saveGame() {
      if (!this.save || !this.hasActiveSave) return;
      this.save.stats.playtime = this.save.playtime || 0;
      XRC.Storage.writeSave(this.save);
      this.memSave = this.save;
    }

    eraseSave() {
      XRC.Storage.clearSave();
      this.memSave = null;
      this.hasActiveSave = false;
      if (this.mode === 'title') {
        this.save = XRC.Storage.defaultSave();
        XRC.UI.showTitle(null);
      }
    }

    validCheckpoint() {
      const cp = this.save.checkpoint;
      if (cp && WD.ROOMS[cp.room] && isFinite(cp.x) && isFinite(cp.y)) return cp;
      this.save.checkpoint = { room: 'hub', x: 9.5, y: 20 };
      return this.save.checkpoint;
    }

    newGame() {
      XRC.Storage.clearSave();
      this.save = XRC.Storage.defaultSave();
      this.memSave = this.save;
      this.hasActiveSave = true;
      this.pendingEnding = 0;
      this.deadAuto = 0;
      this.player.dead = false;
      this.mode = 'play';
      XRC.UI.hideTitle();
      XRC.UI.showHUD();
      XRC.Audio.setPaused(false);
      this.enterRoom('hub', { reset: true, fullHeal: true, useCheckpoint: true });
      this.saveGame();
      XRC.UI.toast('向西是苔语回廊，向东是锈菌窖；先和站里的守灯人聊聊。', 'spark', '#f0b85a');
      XRC.DLC.callHook('onNewGame', this);
      XRC.Input.clearPressed();
    }

    continueGame() {
      const data = this.loadGameSave();
      if (!data) return;
      this.save = data;
      this.memSave = data;
      this.hasActiveSave = true;
      this.pendingEnding = 0;
      this.deadAuto = 0;
      this.player.dead = false;
      const cp = this.validCheckpoint();
      this.mode = 'play';
      XRC.UI.hideTitle();
      XRC.UI.showHUD();
      XRC.Audio.setPaused(false);
      this.enterRoom(cp.room, { reset: true, fullHeal: true, useCheckpoint: true });
      XRC.Input.clearPressed();
    }

    toTitle() {
      if (this.hasActiveSave) this.saveGame();
      this.mode = 'title';
      this.room = null;
      this.player.ring.active = false;
      this.interact = null;
      this.shakeVal = 0;
      this.pendingEnding = 0;
      XRC.Audio.setPaused(false);
      XRC.Audio.setScene('title');
      XRC.UI.showTitle(this.loadGameSave());
      XRC.Input.clearPressed();
    }

    /* =========================================================
       ROOMS & CAMERA
       ========================================================= */
    camTarget() {
      const room = this.room, p = this.player;
      const vw = XRC.VIEW_W, vh = XRC.VIEW_H;
      let tx, ty;
      if (room.pxW <= vw) tx = (room.pxW - vw) / 2;
      else tx = U.clamp(p.x - vw / 2, 0, room.pxW - vw);
      if (room.pxH <= vh) ty = (room.pxH - vh) / 2;
      else ty = U.clamp(p.y - vh / 2 - 24, 0, room.pxH - vh);
      return { x: tx, y: ty };
    }

    updateCamera(dt) {
      const t = this.camTarget();
      const k = 1 - Math.exp(-8.5 * dt);
      this.cam.x += (t.x - this.cam.x) * k;
      this.cam.y += (t.y - this.cam.y) * k;
    }

    enterRoom(id, opts) {
      opts = opts || {};
      const def = WD.ROOMS[id];
      if (!def) return;
      const p = this.player;
      const room = new XRC.Room(this, def);
      this.room = room;
      this.save.room = id;
      this.save.flags.visited[id] = true;
      this.blockPortalId = null;
      this.interact = null;

      let placed = false;
      if (opts.portalId) {
        const portal = room.portals.find((q) => q.id === opts.portalId);
        if (portal) {
          const px = (portal.x + portal.w / 2) * T;
          const feetY = (portal.y + portal.h) * T;
          if (opts.reset) p.resetForSpawn(px, feetY, !!opts.fullHeal);
          else p.place(px, feetY);
          p.facing = (portal.x + portal.w / 2) < def.w / 2 ? 1 : -1;
          placed = true;
        }
      }
      if (!placed) {
        let cp = null;
        if (opts.useCheckpoint && this.save.checkpoint && this.save.checkpoint.room === id) cp = this.save.checkpoint;
        if (!cp && def.spawn) cp = { x: def.spawn.x, y: def.spawn.y };
        if (!cp) cp = { x: 4, y: 19 };
        const px = cp.x * T, feetY = cp.y * T;
        if (opts.reset) p.resetForSpawn(px, feetY, !!opts.fullHeal);
        else p.place(px, feetY);
      }
      // never bounce straight back through a portal the player spawns on
      const pb = p.box();
      for (const q of room.portals) {
        const r = { x: q.x * T + 6, y: q.y * T + 6, w: q.w * T - 12, h: q.h * T - 12 };
        if (U.overlap(pb, r)) { this.blockPortalId = q.id; break; }
      }

      this.pendingEnding = 0;
      this.portalLock = 0.25;
      const ct = this.camTarget();
      this.cam.x = ct.x; this.cam.y = ct.y;
      this.hudDirty = true;
      XRC.UI.resetHudCache();
      XRC.Audio.setPaused(false);
      XRC.Audio.setScene(room.def.music);
      if (!opts.silentBanner) XRC.UI.areaBanner(def.name, def.sub);
      if (typeof def.onEnter === 'function') {
        try { def.onEnter(this, room); } catch (err) { console.error('[room onEnter] ' + id, err); }
      }
      XRC.DLC.callHook('onRoomEnter', this, room);
      this.saveGame();
    }

    usePortal(portal) {
      if (!WD.ROOMS[portal.to]) return;
      XRC.Audio.sfx('portal');
      const fade = XRC.UI.el.fade;
      if (fade) {
        fade.style.transition = 'none';
        fade.style.opacity = '1';
      }
      this.enterRoom(portal.to, { portalId: portal.t });
      if (fade) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            fade.style.transition = 'opacity 0.3s ease';
            fade.style.opacity = '0';
          });
        });
      }
    }

    checkPortals(dt) {
      if (this.pendingEnding > 0) return;
      if (this.portalLock > 0) this.portalLock -= dt;
      const room = this.room, p = this.player;
      if (!room || room.bossActive) return;
      const pb = p.box();
      let touchingBlocked = false;
      for (const portal of room.portals) {
        const r = { x: portal.x * T + 6, y: portal.y * T + 6, w: portal.w * T - 12, h: portal.h * T - 12 };
        if (!U.overlap(pb, r)) continue;
        if (portal.id === this.blockPortalId) { touchingBlocked = true; continue; }
        if (this.portalLock <= 0 && p.onGround) {
          this.usePortal(portal);
          return;
        }
      }
      if (!touchingBlocked) this.blockPortalId = null;
    }

    /* =========================================================
       INTERACTION
       ========================================================= */
    updateInteract() {
      const room = this.room, p = this.player;
      this.interact = room.nearestInteraction(p);
      if (this.interact && XRC.Input.wasPressed('interact')) {
        this.handleInteract(this.interact);
      }
    }

    handleInteract(it) {
      const room = this.room, save = this.save, flags = save.flags;
      if (!it) return;
      switch (it.kind) {
        case 'bench':
          this.restBench(it.obj);
          break;
        case 'board':
          XRC.UI.openMap('play');
          break;
        case 'seal': {
          if (this.coreCount() >= 3) {
            room.openSeal();
            this.saveGame();
          } else {
            const missing = ['moss', 'fungal', 'crystal'].filter((k) => !save.cores[k]).map((k) => WD.CORE_NAMES[k]).join('、');
            XRC.UI.openDialog({
              name: '三芯封印', color: '#e8eeff', icon: 'seal',
              lines: [
                '石门上并列着三处凹槽，石面微微发亮。',
                '尚缺：' + missing + '。三枚钟芯齐聚，封印才会回应。'
              ]
            });
          }
          break;
        }
        case 'npc:merchant':
          this.talkMerchant();
          break;
        case 'npc:keeper':
          this.talkKeeper();
          break;
        case 'npc:scribe':
          this.talkScribe();
          break;
        default:
          if (it.kind && it.kind.indexOf('tablet:') === 0) {
            const tid = it.kind.slice(7);
            const info = WD.TABLETS[tid];
            if (info) {
              if (!flags.tablets[tid]) { flags.tablets[tid] = true; this.saveGame(); }
              XRC.UI.openDialog({ name: info.name + ' · 石碑', lines: info.lines.slice(), color: info.color || '#ffd37a', icon: 'note' });
            }
          } else if (it.kind && it.kind.indexOf('npc:') === 0) {
            const npc = room.npcs && room.npcs[it.obj.id];
            if (npc) {
              if (typeof npc.talk === 'function') {
                try { npc.talk(this, npc, room); } catch (err) { console.error('[npc talk] ' + npc.id, err); }
              } else if (npc.dialog) {
                const dlg = npc.dialog;
                const lines = Array.isArray(dlg.lines) ? dlg.lines.slice() : [String(dlg.lines || '……')];
                XRC.UI.openDialog({
                  name: npc.name, color: npc.color, icon: dlg.icon || 'spark',
                  lines, hint: dlg.hint || undefined
                });
              }
            }
          }
          break;
      }
    }

    restBench(b) {
      const p = this.player, save = this.save;
      p.syncFromSave();
      p.hp = p.maxHp;
      p.res = 100;
      save.checkpoint = { room: this.room.id, x: b.x / T, y: b.y / T };
      this.hudDirty = true;
      XRC.Audio.sfx('save');
      this.room.burst(b.x, b.y - 24, '#ffd37a', 14, { speed: 90, life: 0.6, gravity: -60 });
      XRC.UI.toast('已在余烬碑休整 · 生命与振频回满', 'bench', '#ffd37a');
      this.saveGame();
    }

    talkMerchant() {
      const first = !this.save.flags.npc.merchant;
      this.save.flags.npc.merchant = true;
      const lines = first
        ? ['「凡有回响之处，皆有价码。」', '她把旧物一字排开：引音磁芯、遗图拓片、稳频环，还有一只厚鸣腔。', '「看看吧，拾音者。碎片留在墟壤里，不如留在我这儿。」']
        : ['「又有新碎片了？拿来看看。」', '「旧物不多了，挑你用得上的。」'];
      XRC.UI.openDialog({
        name: '调律师·算', color: '#e6b24c', icon: 'shop', lines,
        onClose: () => { if (this.mode === 'play') XRC.UI.openShop(); }
      });
    }

    talkKeeper() {
      const save = this.save, flags = save.flags;
      const lines = [];
      if (!flags.npc.keeper) {
        flags.npc.keeper = true;
        this.saveGame();
        lines.push('「哟，醒着的拾音者。这年头还肯回墟壤的人不多了。」');
        lines.push('「西边是苔语回廊，苔甲卫·蘅守着苔芯；东边锈菌窖的霉冠母占着菌芯；琉璃矿脉的峰顶，晶棱守卫抱着晶芯。」');
        lines.push('「掷出鸣环后，再按一次召回——别让它在半空发呆。站在地上不动，长按 ' + XRC.Input.keyLabel(XRC.Input.actionKeys('res')[0]) + ' 能用振频把伤补回来。」');
        lines.push('「三枚钟芯凑齐，无光基座的封印才认你。去吧，灯还亮着，我就守在这儿。」');
      } else {
        const cores = this.coreCount();
        if (flags.bosses.boss_final) {
          lines.push('「钟声……方才停了一瞬。你听见了吗？墟壤的节拍又回来了。」');
          lines.push('「剩下的路随你走。灯还亮着。」');
        } else if (save.ending) {
          lines.push('「钟声停了，灯却更亮了。坐一会儿吧，拾音者。」');
        } else if (cores >= 3 && !flags.seal_abyss_a) {
          lines.push('「三芯都齐了？那就去基座。先到沉钟城钟楼，往下有路直通无光基座。封印后面……是寂钟。」');
          lines.push('「记着：它越安静，越要留心脚下的影子。」');
        } else if (cores >= 3) {
          lines.push('「封印已开。寂钟会模仿你的节拍，别让它等太久。」');
        } else {
          lines.push('「已找到 ' + cores + ' / 3 枚钟芯。剩下的路，得靠新本事去走。」');
          if (!save.abilities.dash) {
            lines.push('「苔语回廊深处，苔甲卫·蘅守着苔芯。带回它，你就学会回风冲刺了。」');
          } else if (!save.abilities.doubleJump) {
            lines.push('「锈菌窖·腹 里栖着霉冠母。击落它，登云二段跃就归你了。」');
          } else if (!save.abilities.burst) {
            lines.push('「琉璃矿脉·峰 的晶棱守卫抱着晶芯。用二段跃攀上去，带回裂音。」');
          } else {
            lines.push('「沉钟城钟楼里的钟卫·铎守着长鸣；深壤之下还有位织母，不算钟芯，但会给你一颗心。」');
          }
          lines.push('「余烬碑会记住你走过的路。倒下也别怕，灯还亮着。」');
        }
      }
      XRC.UI.openDialog({ name: '守灯人·砾', color: '#f0b85a', icon: 'spark', lines });
    }

    talkScribe() {
      const flags = this.save.flags;
      const baseIds = Object.keys(WD.BASE_NOTE_IDS || {});
      const totalBase = baseIds.length || 12;
      const n = baseIds.length ? baseIds.filter((id) => !!flags.notes[id]).length : Object.keys(flags.notes).length;
      const lines = [];
      flags.npc.scribe = true;
      if (n >= totalBase) {
        if (!flags.npc.scribeReward) {
          flags.npc.scribeReward = true;
          this.save.shards += 120;
          this.hudDirty = true;
          XRC.Audio.sfx('unlock');
          XRC.UI.toast('记谱人·弦 · 赠予 120 碎片', 'note', '#c197ff');
          this.saveGame();
          lines.push('「十二枚……一枚不少。你把缺席的音节都带回来了。」');
          lines.push('「这些碎片于我无用，于你有用。收下吧。」');
          lines.push('「去无光基座吧。让那口钟听见自己的声音。」');
        } else {
          lines.push('「十二枚残页都在这里了。寂钟的余韵，终于完整。」');
          lines.push('「去无光基座吧。让那口钟听见自己的声音。」');
        }
      } else {
        lines.push('「残页是未能唱出的音节，一共十二枚，散落在墟壤各处。」');
        lines.push('「你已带回 ' + n + ' / ' + totalBase + ' 枚。缺页的地方，多抬头看看高处的平台，或低头瞧瞧角落。」');
        lines.push('「集齐之后再来找我——我会给你一份配得上这段旅程的谢礼。」');
      }
      XRC.UI.openDialog({ name: '记谱人·弦', color: '#c197ff', icon: 'note', lines });
    }

    /* =========================================================
       ITEMS / SHARDS / SHOP
       ========================================================= */
    coreCount() {
      const c = this.save.cores;
      return (c.moss ? 1 : 0) + (c.fungal ? 1 : 0) + (c.crystal ? 1 : 0);
    }

    magnetRadius() {
      return this.save.flags.shop.magnet ? 132 : 70;
    }

    addShards(v) {
      if (!v) return;
      this.save.shards += v;
      this.hudDirty = true;
      if (this.mode === 'shop') XRC.UI.refreshShop();
    }

    collectItem(it) {
      const save = this.save, flags = save.flags, p = this.player, room = this.room;
      if (it.kind === 'note') {
        flags.notes[it.id] = true;
        XRC.Audio.sfx('note');
        const n = Object.keys(flags.notes).length;
        const total = (WD.TOTALS && WD.TOTALS.notes) || 12;
        const baseIds = Object.keys(WD.BASE_NOTE_IDS || {});
        const baseGot = baseIds.filter((id) => !!flags.notes[id]).length;
        XRC.UI.toast('拾得残页 · 第 ' + n + ' / ' + total + ' 枚', 'note', '#ffd37a');
        if (baseIds.length && baseGot >= baseIds.length) XRC.UI.toast('十二枚残页已集齐 · 去找回声圣所的记谱人', 'note', '#ffd37a');
        else if (n >= total) XRC.UI.toast('所有残页已集齐', 'note', '#ffd37a');
      } else if (it.kind === 'heart') {
        flags.hearts[it.id] = true;
        save.maxHp = Math.min(12, save.maxHp + 1);
        p.syncFromSave();
        p.hp = p.maxHp;
        XRC.Audio.sfx('unlock');
        room.burst(it.x, it.y, '#ff6b8a', 18, { speed: 150, life: 0.7, gravity: -40 });
        XRC.UI.showUnlock({
          kicker: '拾得心核', title: '生命上限 +1',
          desc: '生命上限提升至 ' + save.maxHp + '，并已回满。', icon: 'heart', color: '#ff6b8a'
        });
      }
      this.hudDirty = true;
      this.saveGame();
    }

    buyShopItem(id) {
      const item = WD.SHOP_ITEMS.find((q) => q.id === id);
      if (!item) return;
      const flags = this.save.flags, p = this.player;
      if (flags.shop[id]) {
        XRC.Audio.sfx('deny');
        return;
      }
      if (this.save.shards < item.cost) {
        XRC.Audio.sfx('deny');
        XRC.UI.toast('碎片不足 · 还差 ' + (item.cost - this.save.shards), 'shard', '#ff6b8a');
        return;
      }
      this.save.shards -= item.cost;
      flags.shop[id] = true;
      if (id === 'chamber') {
        this.save.maxHp = Math.min(12, this.save.maxHp + 1);
        p.syncFromSave();
        p.hp = Math.min(p.maxHp, p.hp + 1);
      } else if (typeof item.onBuy === 'function') {
        try { item.onBuy(this, item); } catch (err) { console.error('[shop onBuy] ' + id, err); }
      } else if (item.effect) {
        this.applyShopEffect(item.effect);
      }
      this.hudDirty = true;
      XRC.Audio.sfx('buy');
      XRC.UI.toast('购入 · ' + item.name, item.icon, '#ffd37a');
      XRC.UI.refreshShop();
      this.saveGame();
    }

    applyShopEffect(effect) {
      if (!effect) return;
      const save = this.save, p = this.player;
      if (effect.maxHp) {
        save.maxHp = Math.min(12, save.maxHp + effect.maxHp);
        p.syncFromSave();
        p.hp = Math.min(p.maxHp, p.hp + effect.maxHp);
      }
      if (effect.shards) save.shards = Math.max(0, save.shards + effect.shards);
      if (effect.heal) p.hp = p.maxHp;
      if (effect.res) p.res = 100;
      if (Array.isArray(effect.flags)) {
        for (const f of effect.flags) if (typeof f === 'string' && f) save.flags[f] = true;
      }
    }

    /* =========================================================
       BOSSES / ENDING
       ========================================================= */
    startBoss(room) {
      if (!room.boss || room.bossActive || room.bossDefeated) return;
      room.bossActive = true;
      room.boss.activate();
      room.setBossGates(true);
      this.blockPortalId = null;
      XRC.Audio.setScene('boss');
      XRC.UI.toast(room.boss.name + ' 苏醒', 'spark', room.boss.color);
    }

    grantReward(opts) {
      XRC.UI.showUnlock(opts);
      XRC.Audio.sfx('unlock');
      const p = this.player;
      p.syncFromSave();
      if (p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + 1);
      this.hudDirty = true;
    }

    onBossDefeated(boss) {
      const room = this.room, save = this.save, flags = save.flags;
      const t = boss.bossType;
      flags.bosses[t] = true;
      room.bossActive = false;
      room.bossDefeated = true;
      room.setBossGates(false);
      this.shakeVal = Math.max(this.shakeVal, 12);
      if (boss.shards > 0) room.spawnShards(boss.x, boss.y, boss.shards, 1);

      if (t === 'boss_moss') {
        save.abilities.dash = true; save.cores.moss = true;
        this.grantReward({
          kicker: '获得能力 · 钟芯归位', title: '回风 · 苔芯',
          desc: XRC.Input.keyLabel(XRC.Input.actionKeys('dash')[0]) + ' 向前冲刺，空中可用一次。苔芯已归位（' + this.coreCount() + ' / 3）。',
          icon: 'dash', color: '#7ee08c'
        });
      } else if (t === 'boss_fungal') {
        save.abilities.doubleJump = true; save.cores.fungal = true;
        this.grantReward({
          kicker: '获得能力 · 钟芯归位', title: '登云 · 菌芯',
          desc: '在空中再次起跳。菌芯已归位（' + this.coreCount() + ' / 3）。',
          icon: 'doublejump', color: '#e6b24c'
        });
      } else if (t === 'boss_crystal') {
        save.abilities.burst = true; save.cores.crystal = true;
        this.grantReward({
          kicker: '获得能力 · 钟芯归位', title: '裂音 · 晶芯',
          desc: '轻按 ' + XRC.Input.keyLabel(XRC.Input.actionKeys('res')[0]) + ' 消耗 40 振频释放震荡，可震碎琉璃壁与弹幕。晶芯已归位（' + this.coreCount() + ' / 3）。',
          icon: 'burst', color: '#6fe6ff'
        });
      } else if (t === 'boss_city') {
        save.abilities.song = true;
        this.grantReward({
          kicker: '获得能力', title: '长鸣',
          desc: '鸣环可以穿透敌人，射程提升至 380，伤害提升。',
          icon: 'song', color: '#8bb8ff'
        });
      } else if (t === 'boss_deep') {
        save.maxHp = Math.min(12, save.maxHp + 1);
        this.grantReward({
          kicker: '心核共鸣', title: '生命上限 +1',
          desc: '深壤织母的丝巢化作一枚心核。生命上限提升至 ' + save.maxHp + '。',
          icon: 'heart', color: '#ff7c8c'
        });
      } else if (t === 'boss_final') {
        save.ending = true;
        this.hudDirty = true;
        XRC.Audio.setScene('ending');
        this.pendingEnding = 1.6;
        this.saveGame();
        return;
      } else if (boss.def && boss.def.reward) {
        this.applyBossReward(boss.def.reward, boss);
      }
      const bdef = room.def && room.def.boss;
      if (bdef && typeof bdef.onDefeated === 'function') {
        try { bdef.onDefeated(this, boss); } catch (err) { console.error('[boss onDefeated] ' + t, err); }
      }
      XRC.DLC.callHook('onBossDefeated', this, boss, room);
      XRC.Audio.setScene(room.def.music);
      this.saveGame();
    }

    applyBossReward(spec, boss) {
      if (!spec) return;
      const save = this.save, p = this.player;
      let touchedHp = false;
      if (spec.maxHp) {
        save.maxHp = Math.min(12, save.maxHp + spec.maxHp);
        touchedHp = true;
      }
      if (spec.shards) save.shards = Math.max(0, (save.shards || 0) + spec.shards);
      if (spec.flag) save.flags[spec.flag] = true;
      if (spec.flags) {
        for (const k of Object.keys(spec.flags)) save.flags[k] = spec.flags[k];
      }
      if (touchedHp) p.syncFromSave();
      if (spec.heal) { p.hp = p.maxHp; p.res = 100; }
      let desc = spec.desc || '';
      if (typeof spec.desc === 'function') {
        try { desc = spec.desc(this, boss, save); } catch (err) { desc = ''; }
      }
      this.grantReward({
        kicker: spec.kicker || '首领已平息',
        title: spec.title || (boss && boss.name) || '胜利',
        desc: String(desc || ''),
        icon: spec.icon || 'spark',
        color: spec.color || (boss && boss.color) || '#6fe6ff'
      });
      if (typeof spec.onGrant === 'function') {
        try { spec.onGrant(this, boss); } catch (err) { console.error('[boss reward] onGrant', err); }
      }
    }

    showEndingNow() {
      this.pendingEnding = 0;
      const save = this.save, flags = save.flags;
      const notes = Object.keys(flags.notes).length;
      const hearts = Object.keys(flags.hearts).length;
      const cores = this.coreCount();
      const bosses = Object.keys(flags.bosses).length;
      const abil = ['dash', 'doubleJump', 'burst', 'song'].filter((k) => save.abilities[k]).length;
      const totals = WD.TOTALS || { notes: 12, hearts: 3, bosses: 6, cores: 3, abilities: 4 };
      const denom = Math.max(1, totals.notes + totals.hearts + totals.bosses + totals.cores + totals.abilities);
      const pct = Math.min(100, Math.round(((notes + hearts + cores + bosses + abil) / denom) * 100));
      this.mode = 'ending';
      XRC.Audio.setScene('ending');
      XRC.UI.showEnding({
        playtime: save.playtime || 0, shards: save.shards || 0,
        notes, hearts, cores, bosses,
        deaths: save.stats.deaths || 0, kills: save.stats.kills || 0, pct
      });
      this.saveGame();
      XRC.Input.clearPressed();
    }

    endingContinue() {
      if (this.mode !== 'ending') return;
      XRC.UI.hideEnding();
      this.mode = 'play';
      this.save.checkpoint = { room: 'abyss_a', x: 10.5, y: 19 };
      this.save.room = 'abyss_a';
      this.enterRoom('abyss_a', { reset: true, fullHeal: true, useCheckpoint: true });
      this.saveGame();
      XRC.Input.clearPressed();
    }

    /* =========================================================
       DEATH / RESPAWN / PAUSE / FEEDBACK
       ========================================================= */
    killPlayer(cause) {
      if (this.mode !== 'play') return;
      const p = this.player, save = this.save, room = this.room;
      p.dead = true;
      const lost = Math.floor((save.shards || 0) * 0.15);
      save.shards -= lost;
      save.stats.deaths = (save.stats.deaths || 0) + 1;
      this.mode = 'dead';
      this.deadAuto = 2.2;
      if (room) {
        room.burst(p.x, p.y, '#ff5a68', 22, { speed: 230, life: 0.75 });
        room.projectiles.length = 0;
      }
      XRC.Audio.sfx('death');
      XRC.Audio.setPaused(true);
      XRC.UI.showDead({ roomName: room ? room.def.name : '墟壤', lost });
      XRC.Input.clearPressed();
    }

    respawn() {
      if (this.mode !== 'dead') return;
      XRC.UI.hideDead();
      XRC.Audio.setPaused(false);
      const cp = this.validCheckpoint();
      this.mode = 'play';
      this.pendingEnding = 0;
      this.enterRoom(cp.room, { reset: true, fullHeal: true, useCheckpoint: true });
      this.saveGame();
      XRC.Input.clearPressed();
    }

    openPause() {
      if (this.mode !== 'play') return;
      this.mode = 'pause';
      XRC.Audio.setPaused(true);
      XRC.Audio.sfx('open');
      XRC.UI.showPause();
      XRC.Input.clearPressed();
    }

    resumeFromPause() {
      if (this.mode !== 'pause') return;
      if (XRC.UI.anyOverlayOpen()) return;
      XRC.UI.hidePause();
      this.mode = 'play';
      XRC.Audio.setPaused(false);
      XRC.Audio.sfx('close');
      XRC.Input.clearPressed();
    }

    shake(n) {
      this.shakeVal = Math.max(this.shakeVal, n || 4);
    }

    flashHurt() {
      if (XRC.settings && XRC.settings.flash === false) return;
      const f = XRC.UI.el.hurtFlash;
      if (!f) return;
      f.classList.remove('on');
      void f.offsetWidth;
      f.classList.add('on');
      if (this._hfTimer) window.clearTimeout(this._hfTimer);
      this._hfTimer = window.setTimeout(() => { f.classList.remove('on'); this._hfTimer = null; }, 70);
    }
  }

  XRC.Game = Game;

  function boot() {
    const start = () => {
      if (XRC.DLC) XRC.DLC.finalize();
      const game = new Game();
      window.XRC.game = game;
      game.start();
    };
    if (XRC.DLC && XRC.DLC.ready) XRC.DLC.ready().then(start);
    else start();
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
