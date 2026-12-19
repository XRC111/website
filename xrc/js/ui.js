(function () {
  'use strict';
  const XRC = window.XRC;
  const WD = XRC.WorldData;
  const U = XRC.util;

  function totals() {
    const t = WD.TOTALS;
    return {
      notes: (t && t.notes) || 12,
      hearts: (t && t.hearts) || 3,
      bosses: (t && t.bosses) || 6,
      cores: (t && t.cores) || 3
    };
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const KEYBIND_ROWS = [
    ['left', '向左移动'],
    ['right', '向右移动'],
    ['up', '向上瞄准'],
    ['down', '下落 / 向下投掷'],
    ['jump', '跳跃（长按更高）'],
    ['attack', '掷出 / 召回鸣环（鼠标左键固定）'],
    ['dash', '回风冲刺（获得后可用）'],
    ['res', '长按回响治疗 · 轻按裂音'],
    ['interact', '交谈 · 休整 · 阅读'],
    ['map', '打开墟壤图志'],
    ['pause', '暂停']
  ];

  const UI = {
    game: null,
    renderer: null,
    el: {},
    _hc: {},
    dialog: { active: false, lines: [], idx: 0, shown: 0, acc: 0, speed: 34, name: '', color: '#6fe6ff', onClose: null },
    toasts: [],
    areaT: 0,
    unlockT: 0,
    confirmOpen: false,
    settingsOpen: false,
    controlsOpen: false,
    dlcOpen: false,
    dlcDirty: false,
    capture: null,
    mapReturn: 'play',
    _confirm: null,
    _fpsN: 0,
    _fpsT: 0,

    /* =========================================================
       INIT
       ========================================================= */
    init(game, renderer) {
      this.game = game;
      this.renderer = renderer;
      document.querySelectorAll('[data-icon]').forEach((node) => {
        node.innerHTML = XRC.icon(node.dataset.icon);
      });
      const $ = (id) => document.getElementById(id);
      const el = this.el = {
        hud: $('hud'), vitals: $('hud-vitals'), resBar: document.querySelector('.res-bar'),
        resFill: $('hud-res-fill'), resVal: $('hud-res-val'), cores: $('hud-cores'),
        shardsVal: $('hud-shards-val'), notesVal: $('hud-notes-val'), abils: $('hud-abils'),
        bossBar: $('boss-bar'), bossName: $('boss-name'), bossPhase: $('boss-phase'),
        bossFill: $('boss-fill'), bossTrack: document.querySelector('.boss-track'),
        areaBanner: $('area-banner'), areaName: $('area-name'), areaSub: $('area-sub'),
        toasts: $('toasts'),
        unlock: $('unlock-banner'), unlockIco: $('unlock-ico'), unlockKicker: $('unlock-kicker'),
        unlockTitle: $('unlock-title'), unlockDesc: $('unlock-desc'),
        prompt: $('prompt'), promptText: $('prompt-text'), promptKey: $('prompt-key'),
        dialog: $('dialog'), dialogPortrait: $('dialog-portrait'), dialogIco: $('dialog-ico'),
        dialogName: $('dialog-name'), dialogText: $('dialog-text'),
        dialogHint: $('dialog-hint'), dialogCount: $('dialog-count'),
        hurtFlash: $('hurt-flash'), hudFps: $('hud-fps'),
        title: $('screen-title'), btnContinue: $('btn-continue'), continueMeta: $('continue-meta'),
        btnNew: $('btn-new'), btnTitleSettings: $('btn-title-settings'),
        btnTitleControls: $('btn-title-controls'), btnErase: $('btn-erase'),
        btnTitleDlc: $('btn-title-dlc'), dlcCount: $('dlc-count'), titleFoot: $('title-foot'),
        titleKeyAttack: $('title-key-attack'), titleKeyRes: $('title-key-res'), titleKeyInteract: $('title-key-interact'),
        pause: $('screen-pause'), pauseSub: $('pause-sub'), pauseStats: $('pause-stats'),
        pauseHint: $('pause-hint'),
        btnResume: $('btn-resume'), btnPauseMap: $('btn-pause-map'),
        btnPauseSettings: $('btn-pause-settings'), btnPauseControls: $('btn-pause-controls'),
        btnPauseTitle: $('btn-pause-title'),
        map: $('screen-map'), mapSub: $('map-sub'), btnMapClose: $('btn-map-close'),
        mapLines: $('map-lines'), mapNodes: $('map-nodes'), mapCurrent: $('map-current'),
        mapLegend: $('map-legend'), mapStats: $('map-stats'), mapNote: $('map-note'),
        mapHint: $('map-hint'),
        shop: $('screen-shop'), shopWallet: $('shop-wallet-val'), shopList: $('shop-list'),
        shopHint: $('shop-hint'),
        settings: $('screen-settings'), btnSettingsClose: $('btn-settings-close'),
        setMaster: $('set-master'), setMasterVal: $('set-master-val'),
        setMusic: $('set-music'), setMusicVal: $('set-music-val'),
        setSfx: $('set-sfx'), setSfxVal: $('set-sfx-val'),
        qualitySeg: $('set-quality'), setQualityNote: $('set-quality-note'),
        btnFullscreen: $('btn-fullscreen'),
        controls: $('screen-controls'), btnControlsClose: $('btn-controls-close'),
        keybindList: $('keybind-list'), btnKeysReset: $('btn-keys-reset'), controlsTips: $('controls-tips'),
        controlsHint: $('controls-hint'),
        dlc: $('screen-dlc'), dlcList: $('dlc-list'), dlcErrors: $('dlc-errors'),
        dlcImportMsg: $('dlc-import-msg'), dlcFile: $('dlc-file'),
        btnDlcImport: $('btn-dlc-import'), btnDlcReload: $('btn-dlc-reload'), btnDlcClose: $('btn-dlc-close'),
        confirm: $('screen-confirm'), confirmTitle: $('confirm-title'), confirmText: $('confirm-text'),
        btnConfirmYes: $('btn-confirm-yes'), btnConfirmNo: $('btn-confirm-no'), confirmYesLabel: $('confirm-yes-label'),
        dead: $('dead-overlay'), deadInfo: $('dead-info'), deadTimer: $('dead-timer'),
        btnRespawn: $('btn-respawn'), btnDeadTitle: $('btn-dead-title'),
        ending: $('ending-overlay'), endingSub: $('ending-sub'), endingStats: $('ending-stats'),
        btnEndingContinue: $('btn-ending-continue'), btnEndingTitle: $('btn-ending-title'),
        fade: $('fade')
      };
      this.bindEvents();
      this.refreshKeyLabels();
      this.resetHudCache();
    },

    bindEvents() {
      const el = this.el;
      const g = () => this.game;
      const click = (node, fn) => {
        if (!node) return;
        node.addEventListener('click', (e) => {
          e.preventDefault();
          fn(e);
        });
      };

      /* ---- title ---- */
      click(el.btnContinue, () => g().continueGame());
      click(el.btnNew, () => {
        if (g().hasSave()) {
          this.openConfirm({
            title: '新的旅程',
            text: '将从余烬站重新开始，并覆盖当前的余烬碑记录。旧的能力、钟芯与收集都会消失。',
            yesLabel: '覆盖并开始',
            onYes: () => g().newGame()
          });
        } else {
          g().newGame();
        }
      });
      click(el.btnTitleSettings, () => { XRC.Audio.sfx('open'); this.openSettings('title'); });
      click(el.btnTitleControls, () => { XRC.Audio.sfx('open'); this.openControls(); });
      click(el.btnTitleDlc, () => { XRC.Audio.sfx('open'); this.openDlc(); });
      click(el.btnErase, () => {
        if (!g().hasSave()) {
          XRC.Audio.sfx('deny');
          this.toast('没有可清除的存档', 'close', '#8ea4c8');
          return;
        }
        this.openConfirm({
          title: '清除存档',
          text: '将永久删除本地余烬碑记录，无法恢复。',
          yesLabel: '清除记录',
          onYes: () => g().eraseSave()
        });
      });

      /* ---- pause ---- */
      click(el.btnResume, () => g().resumeFromPause());
      click(el.btnPauseMap, () => this.openMap('pause'));
      click(el.btnPauseSettings, () => { XRC.Audio.sfx('open'); this.openSettings('pause'); });
      click(el.btnPauseControls, () => { XRC.Audio.sfx('open'); this.openControls(); });
      click(el.btnPauseTitle, () => g().toTitle());

      /* ---- map ---- */
      click(el.btnMapClose, () => this.closeMap());

      /* ---- settings ---- */
      click(el.btnSettingsClose, () => this.closeSettings());
      const bindRange = (input, valEl, key) => {
        if (!input) return;
        input.addEventListener('input', () => {
          const v = U.clamp(Number(input.value) || 0, 0, 100);
          g().settings[key] = v / 100;
          if (valEl) valEl.textContent = String(v);
          g().applySettings('audio');
        });
      };
      bindRange(el.setMaster, el.setMasterVal, 'master');
      bindRange(el.setMusic, el.setMusicVal, 'music');
      bindRange(el.setSfx, el.setSfxVal, 'sfx');
      if (el.qualitySeg) {
        el.qualitySeg.querySelectorAll('button').forEach((btn) => {
          btn.addEventListener('click', () => {
            const q = btn.dataset.q;
            if (!q) return;
            XRC.Audio.sfx('click');
            g().applySettings('quality', q);
          });
        });
      }
      if (el.settings) {
        el.settings.querySelectorAll('[data-toggle]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const key = btn.dataset.toggle;
            if (!key) return;
            XRC.Audio.sfx('click');
            g().settings[key] = !g().settings[key];
            g().applySettings('visual');
          });
        });
      }

      /* ---- controls ---- */
      click(el.btnControlsClose, () => this.closeControls());
      click(el.btnKeysReset, () => {
        if (this.capture) { this.capture = null; }
        this.game.resetKeys();
        this.refreshKeyLabels();
        this.resetHudCache();
        this.toast('已恢复默认键位', 'reload', '#6fe6ff');
      });
      click(el.btnFullscreen, () => this.toggleFullscreen());
      if (el.keybindList) {
        el.keybindList.addEventListener('click', (e) => {
          const btn = e.target.closest('button[data-action]');
          if (!btn) return;
          e.preventDefault();
          this.startCapture(btn.dataset.action);
        });
      }
      if (el.controls) {
        el.controls.addEventListener('click', (e) => {
          if (this.capture && e.target === el.controls) { this.capture = null; this.refreshKeyLabels(); }
        });
      }

      /* ---- dlc manager ---- */
      click(el.btnDlcClose, () => this.closeDlc());
      click(el.btnDlcImport, () => { if (el.dlcFile) el.dlcFile.click(); });
      click(el.btnDlcReload, () => {
        XRC.Audio.sfx('select');
        try { window.location.reload(); } catch (err) { /* ignore */ }
      });
      if (el.dlcFile) {
        el.dlcFile.addEventListener('change', () => {
          this.handleDlcFiles(el.dlcFile.files);
        });
      }
      if (el.dlcList) {
        el.dlcList.addEventListener('click', (e) => {
          const btn = e.target.closest('button[data-act]');
          if (!btn) return;
          e.preventDefault();
          if (btn.dataset.act === 'toggle') this.toggleDlc(btn.dataset.id);
          else if (btn.dataset.act === 'remove') this.askRemoveDlc(btn.dataset.id);
        });
      }
      if (el.dlc) {
        el.dlc.addEventListener('dragover', (e) => { e.preventDefault(); el.dlc.classList.add('drag'); });
        el.dlc.addEventListener('dragleave', (e) => { if (e.target === el.dlc) el.dlc.classList.remove('drag'); });
        el.dlc.addEventListener('drop', (e) => {
          e.preventDefault();
          el.dlc.classList.remove('drag');
          const files = e.dataTransfer && e.dataTransfer.files;
          if (files && files.length) this.handleDlcFiles(files);
        });
      }
      document.addEventListener('fullscreenchange', () => { if (this.game && this.game.fitStage) this.game.fitStage(); });
      document.addEventListener('webkitfullscreenchange', () => { if (this.game && this.game.fitStage) this.game.fitStage(); });

      /* ---- confirm ---- */
      click(el.btnConfirmYes, () => this.confirmYes());
      click(el.btnConfirmNo, () => this.confirmNo());

      /* ---- dead / ending ---- */
      click(el.btnRespawn, () => g().respawn());
      click(el.btnDeadTitle, () => g().toTitle());
      click(el.btnEndingContinue, () => g().endingContinue());
      click(el.btnEndingTitle, () => g().toTitle());

      /* ---- dialog ---- */
      if (el.dialog) {
        el.dialog.addEventListener('click', () => this.advanceDialog());
      }

      window.addEventListener('keydown', (e) => this.onKeyDown(e));
      window.addEventListener('keydown', (e) => this.onCaptureKey(e), true);
    },

    /* =========================================================
       KEYBOARD
       ========================================================= */
    onCaptureKey(e) {
      if (!this.capture) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const action = this.capture;
      this.capture = null;
      const code = e.code || '';
      if (!code || code === 'Escape' || e.repeat) {
        this.refreshKeyLabels();
        return;
      }
      this.game.rebindKey(action, code);
      this.refreshKeyLabels();
      this.resetHudCache();
      const row = KEYBIND_ROWS.find((r) => r[0] === action);
      this.toast('已绑定「' + (row ? row[1] : action) + '」→ ' + XRC.Input.keyLabel(code), 'controls', '#6fe6ff');
    },

    startCapture(action) {
      if (!this.game || !XRC.Input.defaults || !XRC.Input.defaults[action] || action === 'confirm') return;
      this.capture = (this.capture === action) ? null : action;
      XRC.Audio.sfx('click');
      XRC.Input.releaseAll();
      this.refreshKeyLabels();
    },

    onKeyDown(e) {
      const game = this.game;
      if (!game || e.repeat || this.capture) return;
      const code = e.code;
      const act = XRC.Input.actionFor ? XRC.Input.actionFor(code) : '';
      const tag = e.target && e.target.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (this.confirmOpen) {
        if (inInput) return;
        if (code === 'Enter' || code === 'KeyY') { e.preventDefault(); this.confirmYes(); }
        else if (code === 'Escape' || code === 'KeyN') { e.preventDefault(); this.confirmNo(); }
        return;
      }
      if (this.dlcOpen) {
        if (code === 'Escape') { e.preventDefault(); this.closeDlc(); }
        return;
      }
      if (this.settingsOpen) {
        if (code === 'Escape') { e.preventDefault(); this.closeSettings(); }
        return;
      }
      if (this.controlsOpen) {
        if (code === 'Escape' || code === 'Enter' || code === 'Space') { e.preventDefault(); this.closeControls(); }
        return;
      }
      if (inInput) return;

      switch (game.mode) {
        case 'dialog':
          if (code === 'KeyF' || code === 'Enter' || code === 'Space' || act === 'interact' || act === 'jump' || act === 'confirm') {
            e.preventDefault();
            this.advanceDialog();
          } else if (code === 'Escape') {
            e.preventDefault();
            this.closeDialog(true);
          }
          break;
        case 'shop':
          if (code === 'Escape' || code === 'KeyF' || act === 'interact') { e.preventDefault(); this.closeShop(); }
          else if (/^(Digit|Numpad)[1-9]$/.test(code)) {
            e.preventDefault();
            const idx = Number(code.replace(/^(Digit|Numpad)/, '')) - 1;
            const item = WD.SHOP_ITEMS[idx];
            if (item) game.buyShopItem(item.id);
          }
          break;
        case 'map':
          if (code === 'Escape' || code === 'Tab' || code === 'KeyM' || code === 'KeyF' || code === 'Enter' ||
              act === 'map' || act === 'interact' || act === 'confirm') {
            e.preventDefault();
            this.closeMap();
          }
          break;
        case 'pause':
          if (code === 'Escape' || code === 'KeyP' || act === 'pause') { e.preventDefault(); game.resumeFromPause(); }
          break;
        case 'dead':
          if (code === 'Enter' || code === 'Space' || code === 'KeyF' || act === 'confirm' || act === 'jump' || act === 'interact') {
            e.preventDefault();
            game.respawn();
          }
          break;
        case 'play':
          if (code === 'Escape' || code === 'KeyP' || act === 'pause') { e.preventDefault(); game.openPause(); }
          else if (code === 'Tab' || code === 'KeyM' || act === 'map') { e.preventDefault(); this.openMap('play'); }
          break;
        default:
          break;
      }
    },

    anyOverlayOpen() {
      return this.confirmOpen || this.settingsOpen || this.controlsOpen || this.dlcOpen;
    },

    /* =========================================================
       TOAST / BANNERS
       ========================================================= */
    toast(text, icon, color) {
      const box = this.el.toasts;
      if (!box) return;
      const div = document.createElement('div');
      div.className = 'toast';
      div.innerHTML = '<span class="ico-slot">' + XRC.icon(icon || 'spark') + '</span><span></span>';
      const slot = div.firstChild;
      const txt = div.lastChild;
      txt.textContent = String(text);
      if (color) {
        div.style.borderLeftColor = color;
        slot.style.color = color;
      }
      box.appendChild(div);
      while (box.children.length > 4) box.removeChild(box.firstChild);
      this.toasts.push({ el: div, t: 2.9, out: false });
    },

    clearToasts() {
      for (const t of this.toasts) { if (t.el.parentNode) t.el.parentNode.removeChild(t.el); }
      this.toasts.length = 0;
      if (this.el.toasts) this.el.toasts.innerHTML = '';
    },

    areaBanner(name, sub) {
      const el = this.el;
      if (!el.areaBanner) return;
      el.areaName.textContent = name || '';
      el.areaSub.textContent = sub || '';
      this.areaT = 3.0;
      el.areaBanner.classList.add('show');
    },

    showUnlock(opts) {
      const el = this.el;
      if (!el.unlock) return;
      opts = opts || {};
      const color = opts.color || '#6fe6ff';
      el.unlockKicker.textContent = opts.kicker || '获得能力';
      el.unlockTitle.textContent = opts.title || '';
      el.unlockDesc.textContent = opts.desc || '';
      el.unlockIco.innerHTML = '<span class="ico-slot">' + XRC.icon(opts.icon || 'spark') + '</span>';
      el.unlockIco.style.borderColor = color;
      el.unlockIco.style.color = color;
      el.unlockIco.style.background = U.hexA(color, 0.12);
      el.unlock.classList.remove('hidden');
      el.unlock.style.animation = 'none';
      void el.unlock.offsetWidth;
      el.unlock.style.animation = '';
      this.unlockT = 3.6;
    },

    hideUnlock() {
      this.unlockT = 0;
      if (this.el.unlock) this.el.unlock.classList.add('hidden');
    },

    /* =========================================================
       DIALOG
       ========================================================= */
    openDialog(opts) {
      const d = this.dialog, el = this.el, game = this.game;
      opts = opts || {};
      d.active = true;
      d.lines = (opts.lines && opts.lines.length) ? opts.lines.slice() : ['……'];
      d.idx = 0; d.shown = 0; d.acc = 0;
      d.speed = opts.speed || 34;
      d.name = opts.name || '';
      d.color = opts.color || '#6fe6ff';
      d.onClose = opts.onClose || null;
      el.dialogName.textContent = d.name;
      el.dialogName.style.color = d.color;
      el.dialogIco.innerHTML = XRC.icon(opts.icon || 'spark', '', 30);
      el.dialogPortrait.style.borderColor = d.color;
      el.dialogPortrait.style.color = d.color;
      el.dialogPortrait.style.background = U.hexA(d.color, 0.12);
      el.dialogHint.textContent = opts.hint || this.dialogHintText();
      this._refreshDialogLine();
      el.dialog.classList.remove('hidden');
      el.prompt.classList.add('hidden');
      game.mode = 'dialog';
      XRC.Audio.sfx('open');
      XRC.Input.clearPressed();
    },

    _refreshDialogLine() {
      const d = this.dialog, el = this.el;
      d.shown = 0; d.acc = 0;
      el.dialogText.textContent = '';
      el.dialogCount.textContent = (d.idx + 1) + ' / ' + d.lines.length;
    },

    advanceDialog() {
      const d = this.dialog, el = this.el;
      if (!d.active) return;
      const line = d.lines[d.idx] || '';
      if (d.shown < line.length) {
        d.shown = line.length;
        el.dialogText.textContent = line;
        return;
      }
      if (d.idx < d.lines.length - 1) {
        d.idx++;
        this._refreshDialogLine();
        XRC.Audio.sfx('select');
        return;
      }
      this.closeDialog(false);
    },

    closeDialog(silent) {
      const d = this.dialog, el = this.el;
      if (!d.active) return;
      d.active = false;
      el.dialog.classList.add('hidden');
      const cb = d.onClose;
      d.onClose = null;
      if (this.game.mode === 'dialog') this.game.mode = 'play';
      XRC.Input.clearPressed();
      if (!silent) XRC.Audio.sfx('close');
      if (cb) cb();
    },

    /* =========================================================
       SHOP
       ========================================================= */
    openShop() {
      this.refreshShop();
      this.el.shop.classList.remove('hidden');
      this.game.mode = 'shop';
      XRC.Audio.sfx('open');
      XRC.Input.clearPressed();
    },

    closeShop() {
      this.el.shop.classList.add('hidden');
      if (this.game.mode === 'shop') this.game.mode = 'play';
      XRC.Audio.sfx('close');
      XRC.Input.clearPressed();
    },

    refreshShop() {
      const el = this.el, game = this.game;
      if (!el.shopList) return;
      const save = game.save;
      el.shopWallet.textContent = String(save.shards);
      let html = '';
      for (let i = 0; i < WD.SHOP_ITEMS.length; i++) {
        const it = WD.SHOP_ITEMS[i];
        const owned = !!save.flags.shop[it.id];
        const can = !owned && save.shards >= it.cost;
        html += '<div class="shop-item' + (owned ? ' owned' : '') + '">' +
          '<div class="s-ico"><span class="ico-slot">' + XRC.icon(it.icon) + '</span></div>' +
          '<div class="s-info"><b>' + it.name + '</b><small>' + it.desc + '</small></div>' +
          '<button class="s-buy ' + (owned ? 'owned' : (can ? '' : 'cant')) + '" type="button" data-id="' + it.id + '">' +
          (owned
            ? '<span class="ico-slot">' + XRC.icon('check') + '</span>已拥有'
            : '<span class="s-key">' + (i + 1) + '</span><span class="ico-slot">' + XRC.icon('shard') + '</span>' + it.cost) +
          '</button></div>';
      }
      el.shopList.innerHTML = html;
      el.shopList.querySelectorAll('.s-buy').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          if (btn.classList.contains('owned')) return;
          const item = WD.SHOP_ITEMS.find((q) => q.id === btn.dataset.id);
          if (item) game.buyShopItem(item.id);
        });
      });
    },

    /* =========================================================
       MAP
       ========================================================= */
    openMap(from) {
      const game = this.game;
      if (!game.room) return;
      this.mapReturn = from || 'play';
      this.buildMap();
      this.el.map.classList.remove('hidden');
      game.mode = 'map';
      XRC.Audio.sfx('open');
      XRC.Input.clearPressed();
    },

    closeMap() {
      const el = this.el;
      if (el.map) el.map.classList.add('hidden');
      const game = this.game;
      if (game.mode === 'map') game.mode = (this.mapReturn === 'pause') ? 'pause' : 'play';
      XRC.Audio.sfx('close');
      XRC.Input.clearPressed();
    },

    buildMap() {
      const game = this.game, el = this.el;
      const save = game.save, flags = save.flags;
      const atlas = !!flags.shop.atlas;
      const known = (id) => !!flags.visited[id] || atlas;
      const T = totals();

      let minC = 0, minR = 0, maxC = Math.max(0, (WD.MAP_COLS || 6) - 1), maxR = Math.max(0, (WD.MAP_ROWS || 5) - 1);
      for (const id of WD.ROOM_ORDER) {
        const def = WD.ROOMS[id];
        if (!def || !Array.isArray(def.map)) continue;
        minC = Math.min(minC, def.map[0]); maxC = Math.max(maxC, def.map[0]);
        minR = Math.min(minR, def.map[1]); maxR = Math.max(maxR, def.map[1]);
      }
      const cols = maxC - minC + 1, rows = maxR - minR + 1;
      const CW = 900 / cols, RH = 430 / rows;
      const nodeW = Math.min(126, Math.floor(CW - 8));
      const nodeH = Math.min(58, Math.floor(RH - 6));
      const padX = (CW - nodeW) / 2, padY = (RH - nodeH) / 2;
      const compact = nodeW < 116;
      const rx = (v) => Math.round(v * 10) / 10;
      const cellX = (def) => (def.map[0] - minC) * CW;
      const cellY = (def) => (def.map[1] - minR) * RH;
      const cx = (def) => rx(cellX(def) + CW / 2);
      const cy = (def) => rx(cellY(def) + RH / 2);

      let svg = '';
      const drawn = new Set();
      for (const id of WD.ROOM_ORDER) {
        if (!known(id)) continue;
        const a = WD.ROOMS[id];
        if (!a) continue;
        for (const p of a.portals) {
          const b = WD.ROOMS[p.to];
          if (!b || !known(p.to)) continue;
          const key = id < p.to ? (id + '|' + p.to) : (p.to + '|' + id);
          if (drawn.has(key)) continue;
          drawn.add(key);
          const lit = !!flags.visited[id] && !!flags.visited[p.to];
          svg += '<line class="map-line ' + (lit ? 'lit' : 'dim') + '" x1="' + cx(a) + '" y1="' + cy(a) + '" x2="' + cx(b) + '" y2="' + cy(b) + '"/>';
        }
      }
      el.mapLines.innerHTML = svg;

      let html = '';
      for (const id of WD.ROOM_ORDER) {
        const def = WD.ROOMS[id];
        if (!def) continue;
        const isKnown = known(id);
        const isVisited = !!flags.visited[id];
        const reg = WD.REGIONS[def.region] || { color: '#31486e' };
        const left = rx(cellX(def) + padX);
        const top = rx(cellY(def) + padY);
        const cls = 'map-node' + (compact ? ' compact' : '') + (isKnown ? '' : ' unknown') + (isVisited ? ' visited' : '') +
          (game.room && id === game.room.id ? ' current' : '');
        let small = '';
        if (!isKnown) {
          small = '<span>未探明</span>';
        } else {
          if (game.room && id === game.room.id) small += '<span class="m-here">当前位置</span>';
          if (def.boss) {
            const done = !!flags.bosses[def.boss.type];
            const bn = def.boss.mapName || '守钟者';
            const bd = def.boss.mapDone || (bn + '已安息');
            small += '<span class="' + (done ? 'm-done' : 'm-boss') + '">' + esc(done ? bd : bn) + '</span>';
          } else if (id === 'abyss_a') {
            small += flags.seal_abyss_a ? '<span class="m-done">封印已开</span>' : '<span class="m-boss">三芯封印</span>';
          } else if (id === 'hub') {
            small += '<span>驿站</span>';
          } else if (id === 'moss_c') {
            small += '<span>根窖</span>';
          } else if (def.region === 'sanctum') {
            small += '<span>圣所</span>';
          } else if (def.region === 'deep') {
            small += '<span>深壤</span>';
          } else if (def.mapTag) {
            small += '<span>' + esc(def.mapTag) + '</span>';
          }
        }
        html += '<div class="' + cls + '" title="' + esc(isKnown ? def.name : '未探明') + '" style="left:' + left + 'px;top:' + top + 'px;width:' + nodeW + 'px;height:' + nodeH + 'px;--nc:' + (isKnown ? reg.color : '#31486e') + '">' +
          '<b>' + esc(isKnown ? def.short : '？？？') + '</b><small>' + small + '</small></div>';
      }
      el.mapNodes.innerHTML = html;

      const cur = game.room.def;
      const curReg = WD.REGIONS[cur.region] || { color: '#6fe6ff' };
      el.mapCurrent.innerHTML = '<h3 style="color:' + curReg.color + '">' + esc(cur.name) + '</h3><p>' + esc(cur.sub || '') + '</p>';

      el.mapLegend.innerHTML = Object.keys(WD.REGIONS).map((k) =>
        '<span><i style="background:' + WD.REGIONS[k].color + '"></i>' + esc(WD.REGIONS[k].name) + '</span>').join('');

      const visitedN = WD.ROOM_ORDER.filter((id) => flags.visited[id]).length;
      const notesN = Object.keys(flags.notes).length;
      const heartsN = Object.keys(flags.hearts).length;
      const bossesN = Object.keys(flags.bosses).length;
      const coresN = game.coreCount();
      el.mapStats.innerHTML =
        '<div><span>已探明房间</span><b>' + visitedN + ' / ' + WD.ROOM_ORDER.length + '</b></div>' +
        '<div><span>守钟者</span><b>' + bossesN + ' / ' + T.bosses + '</b></div>' +
        '<div><span>钟芯</span><b>' + coresN + ' / ' + T.cores + '</b></div>' +
        '<div><span>残页</span><b>' + notesN + ' / ' + T.notes + '</b></div>' +
        '<div><span>心核</span><b>' + heartsN + ' / ' + T.hearts + '</b></div>' +
        '<div><span>持有碎片</span><b>' + save.shards + '</b></div>';
      el.mapSub.textContent = atlas ? '遗图拓片 · 全图轮廓已揭示' : ('已探明 ' + visitedN + ' / ' + WD.ROOM_ORDER.length);
      el.mapNote.textContent = atlas
        ? '遗图拓片已生效：所有房间轮廓均已标注，虚线为尚未双向通行的连接。'
        : '未探明的房间以「？？？」显示；在余烬站向调律师购买「遗图拓片」可揭示全部轮廓。';
    },

    /* =========================================================
       PAUSE
       ========================================================= */
    showPause() {
      const game = this.game, el = this.el, save = game.save;
      const flags = save.flags;
      const roomDef = game.room ? game.room.def : null;
      el.pauseSub.textContent = roomDef ? roomDef.name : '';
      const bossesN = Object.keys(flags.bosses).length;
      const visitedN = WD.ROOM_ORDER.filter((id) => flags.visited[id]).length;
      const T = totals();
      const items = [
        ['区域', roomDef ? roomDef.name : '—'],
        ['旅程时间', U.formatTime(save.playtime || 0)],
        ['碎片', String(save.shards)],
        ['残页', Object.keys(flags.notes).length + ' / ' + T.notes],
        ['钟芯', game.coreCount() + ' / ' + T.cores],
        ['守钟者', bossesN + ' / ' + T.bosses],
        ['已探明', visitedN + ' / ' + WD.ROOM_ORDER.length],
        ['倒下次数', String(save.stats.deaths || 0)]
      ];
      el.pauseStats.innerHTML = items.map((it) =>
        '<div class="pstat"><span>' + it[0] + '</span><b>' + it[1] + '</b></div>').join('');
      el.pause.classList.remove('hidden');
    },

    hidePause() {
      if (this.el.pause) this.el.pause.classList.add('hidden');
    },

    /* =========================================================
       SETTINGS
       ========================================================= */
    syncSettings(settings) {
      const el = this.el;
      if (!el.settings) return;
      const setRange = (input, valEl, v) => {
        const p = Math.round(U.clamp(v, 0, 1) * 100);
        if (input) input.value = String(p);
        if (valEl) valEl.textContent = String(p);
      };
      setRange(el.setMaster, el.setMasterVal, settings.master);
      setRange(el.setMusic, el.setMusicVal, settings.music);
      setRange(el.setSfx, el.setSfxVal, settings.sfx);
      for (const btn of el.qualitySeg.querySelectorAll('button')) {
        btn.classList.toggle('active', btn.dataset.q === settings.quality);
      }
      for (const btn of el.settings.querySelectorAll('[data-toggle]')) {
        btn.classList.toggle('on', !!settings[btn.dataset.toggle]);
      }
      this.refreshQuality();
    },

    refreshQuality() {
      const el = this.el;
      if (!el.qualitySeg || !this.game) return;
      const q = XRC.Quality, s = this.game.settings;
      for (const btn of el.qualitySeg.querySelectorAll('button')) {
        btn.classList.toggle('active', btn.dataset.q === (s.quality || 'auto'));
      }
      for (const btn of el.settings.querySelectorAll('[data-toggle]')) {
        btn.classList.toggle('on', !!s[btn.dataset.toggle]);
      }
      const p = q.preset;
      let text;
      if (q.auto) {
        text = '自动模式 · 当前档位「' + p.label + '」' +
          (q.downgraded
            ? '（检测到帧率偏低，已自动降档）'
            : '（渲染 ' + Math.round(p.dpr * 100) + '%，缓存 ' + Math.round(p.cacheScale * 100) + '%）');
      } else {
        text = '手动档位「' + p.label + '」· 渲染分辨率 ' + Math.round(p.dpr * 100) + '% · 地形缓存 ' +
          Math.round(p.cacheScale * 100) + '% · 粒子 ' + Math.round(p.particles * 100) + '%';
      }
      if (el.setQualityNote) el.setQualityNote.textContent = text;
    },

    openSettings(from) {
      this.settingsOpen = true;
      this._settingsFrom = from || 'title';
      this.syncSettings(this.game.settings);
      this.el.settings.classList.remove('hidden');
      XRC.Input.clearPressed();
    },

    closeSettings() {
      if (!this.settingsOpen) return;
      this.settingsOpen = false;
      this.el.settings.classList.add('hidden');
      XRC.Audio.sfx('close');
      XRC.Input.clearPressed();
    },

    /* =========================================================
       CONTROLS / KEY BINDINGS
       ========================================================= */
    openControls() {
      this.controlsOpen = true;
      this.capture = null;
      this.refreshKeyLabels();
      this.el.controls.classList.remove('hidden');
      XRC.Input.clearPressed();
    },

    closeControls() {
      this.capture = null;
      if (!this.controlsOpen) return;
      this.controlsOpen = false;
      this.el.controls.classList.add('hidden');
      XRC.Audio.sfx('close');
      XRC.Input.clearPressed();
    },

    dialogHintText() {
      const key = (a) => XRC.Input.keyLabel(XRC.Input.actionKeys(a)[0]);
      return key('interact') + ' / ' + key('jump') + ' 继续 · Esc 跳过';
    },

    pauseHintText() {
      const labels = [];
      for (const c of XRC.Input.actionKeys('pause')) {
        const l = XRC.Input.keyLabel(c);
        if (labels.indexOf(l) === -1) labels.push(l);
      }
      return (labels.indexOf('Esc') === -1 ? 'Esc / ' : '') + labels.join(' / ') + ' 继续';
    },

    mapHintText() {
      const labels = [];
      for (const c of XRC.Input.actionKeys('map')) {
        const l = XRC.Input.keyLabel(c);
        if (labels.indexOf(l) === -1) labels.push(l);
      }
      return labels.join(' / ') + ' / Esc 关闭';
    },

    refreshKeyLabels() {
      const el = this.el, Input = XRC.Input;
      if (!el || !Input) return;
      const caps = (action) => Input.actionKeys(action).map((c) => '<span class="keycap">' + esc(Input.keyLabel(c)) + '</span>').join('');
      const key = (action) => Input.keyLabel(Input.actionKeys(action)[0]);

      if (el.promptKey) el.promptKey.textContent = key('interact');
      if (el.titleKeyAttack) el.titleKeyAttack.textContent = key('attack');
      if (el.titleKeyRes) el.titleKeyRes.textContent = key('res');
      if (el.titleKeyInteract) el.titleKeyInteract.textContent = key('interact');
      if (el.pauseHint) el.pauseHint.textContent = this.pauseHintText();
      if (el.mapHint) el.mapHint.textContent = this.mapHintText();
      if (el.shopHint) el.shopHint.textContent = '1 - ' + WD.SHOP_ITEMS.length + ' 购买 · ' + key('interact') + ' / Esc 离开';
      if (el.controlsHint) el.controlsHint.textContent = '点击「改键」再按下新按键 · Esc 取消捕获 · 鼠标左键固定掷环 · Esc 始终可关闭界面';

      if (el.keybindList) {
        let html = '';
        for (const row of KEYBIND_ROWS) {
          const action = row[0], label = row[1];
          const cap = this.capture === action;
          html += '<div class="kb-row' + (cap ? ' capturing' : '') + '">' +
            '<span class="kb-name">' + label + '</span>' +
            '<span class="kb-keys">' + caps(action) + '</span>' +
            '<button type="button" class="kb-edit' + (cap ? ' capturing' : '') + '" data-action="' + action + '">' +
            (cap ? '请按键…' : '改键') + '</button></div>';
        }
        el.keybindList.innerHTML = html;
      }

      if (el.controlsTips) {
        el.controlsTips.innerHTML =
          '<div class="set-title">鸣环与振频</div>' +
          '<ul class="tips">' +
            '<li>鸣环命中敌人、鸣晶或接回时积累「振频」。掷出后再次按下 <span class="keycap">' + esc(key('attack')) + '</span> 可提前召回；返程同样造成伤害。鼠标左键固定为掷出 / 召回。</li>' +
            '<li>站在地面不动，长按 <span class="keycap">' + esc(key('res')) + '</span> 约 0.65 秒：消耗 33 振频恢复 1 点生命。</li>' +
            '<li>获得「裂音」后，轻按 <span class="keycap">' + esc(key('res')) + '</span>：消耗 40 振频释放环形震波，可震碎琉璃壁、激活鸣晶、清除弹幕，并无视正面格挡。</li>' +
            '<li>获得「回风」后按 <span class="keycap">' + esc(key('dash')) + '</span> 冲刺：向前突进并短暂无视接触伤害，空中可用一次，落地或攀壁后恢复。</li>' +
          '</ul>' +
          '<div class="set-title">探索提示</div>' +
          '<ul class="tips">' +
            '<li>余烬碑会记录进度并回满生命与振频；倒下后将从最近的余烬碑重新点亮，并遗失部分碎片。</li>' +
            '<li>按 <span class="keycap">' + esc(key('up')) + '</span> 抬头瞄准，按 <span class="keycap">' + esc(key('down')) + '</span> 穿过单向平台下落或在空中向下投掷。</li>' +
            '<li>苔语回廊、锈菌窖与琉璃矿脉各藏有一枚钟芯；三芯齐聚方可开启无光基座前的封印。</li>' +
            '<li>键位会立即写入浏览器本地设置；扩展内容可在标题界面的「扩展内容」中管理或导入。</li>' +
          '</ul>';
      }
      this.resetHudCache();
    },

    toggleFullscreen() {
      const doc = document;
      const root = doc.documentElement;
      try {
        const fsEl = doc.fullscreenElement || doc.webkitFullscreenElement;
        if (fsEl) {
          const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
          if (exit) {
            const p = exit.call(doc);
            if (p && p.catch) p.catch(() => {});
          }
          return;
        }
        const req = root.requestFullscreen || root.webkitRequestFullscreen;
        if (!req) {
          this.toast('当前环境不支持全屏', 'close', '#ff8a9a');
          return;
        }
        const p = req.call(root);
        if (p && p.catch) p.catch(() => this.toast('当前环境不允许进入全屏', 'close', '#ff8a9a'));
      } catch (err) {
        this.toast('当前环境不允许进入全屏', 'close', '#ff8a9a');
      }
    },

    /* =========================================================
       DLC MANAGER
       ========================================================= */
    openDlc() {
      this.dlcOpen = true;
      this.el.dlc.classList.remove('hidden');
      if (this.el.dlcImportMsg) { this.el.dlcImportMsg.textContent = ''; this.el.dlcImportMsg.classList.remove('bad'); }
      this.refreshDlc();
      XRC.Input.releaseAll();
    },

    closeDlc() {
      if (!this.dlcOpen) return;
      this.dlcOpen = false;
      this.el.dlc.classList.add('hidden');
      this.el.dlc.classList.remove('drag');
      XRC.Audio.sfx('close');
      XRC.Input.clearPressed();
    },

    refreshDlc() {
      const DLC = XRC.DLC, el = this.el;
      if (!DLC || !el.dlcList) return;
      const total = DLC.order.length;
      let active = 0;
      for (const id of DLC.order) if (DLC.packs[id] && DLC.isEnabled(id)) active++;
      const dirty = DLC.isDirty ? DLC.isDirty() : !!this.dlcDirty;
      this.dlcDirty = dirty;
      if (el.dlcCount) {
        el.dlcCount.textContent = total ? ('已启用 ' + active + ' / ' + total + ' 个扩展') : '管理或导入玩家扩展内容';
      }
      let html = '';
      for (const id of DLC.order) {
        const p = DLC.packs[id];
        if (!p) continue;
        const on = DLC.isEnabled(id);
        const color = /^#[0-9a-fA-F]{3,8}$/.test(p.color) ? p.color : '#6fe6ff';
        const st = p.stats || {};
        const meta = [];
        if (st.rooms) meta.push('房间 ' + st.rooms);
        if (st.regions) meta.push('区域 ' + st.regions);
        if (st.bosses) meta.push('首领 ' + st.bosses);
        if (st.notes) meta.push('残页 ' + st.notes);
        if (st.hearts) meta.push('心核 ' + st.hearts);
        if (st.tablets) meta.push('石碑 ' + st.tablets);
        if (st.npcs) meta.push('人物 ' + st.npcs);
        if (st.enemies) meta.push('新敌人 ' + st.enemies);
        if (st.music) meta.push('乐曲 ' + st.music);
        const origin = p.origin === 'import' ? ('导入 · ' + (p.filename || '本地脚本')) : 'dlc 文件夹';
        html += '<div class="dlc-card' + (on ? '' : ' off') + '" style="--dc:' + color + '">' +
          '<div class="dlc-ico">' + XRC.icon(p.icon || 'dlc', '', 30) + '</div>' +
          '<div class="dlc-info">' +
            '<div class="dlc-name"><b>' + esc(p.name) + '</b><span class="dlc-ver">v' + esc(p.version) + '</span>' +
              '<span class="dlc-badge ' + (on ? 'on' : 'off') + '">' + (on ? '已启用' : '已停用') + '</span>' +
              '<span class="dlc-badge src">' + esc(origin) + '</span></div>' +
            '<div class="dlc-by">' + esc(p.author) + ' · id: ' + esc(p.id) + '</div>' +
            (p.description ? '<div class="dlc-desc">' + esc(p.description) + '</div>' : '') +
            '<div class="dlc-meta">' + esc(meta.join(' · ') || '无新增内容') + '</div>' +
          '</div>' +
          '<div class="dlc-acts">' +
            '<button type="button" class="dlc-btn' + (on ? ' on' : '') + '" data-act="toggle" data-id="' + esc(id) + '">' + (on ? '停用' : '启用') + '</button>' +
            (p.origin === 'import' ? '<button type="button" class="dlc-btn danger" data-act="remove" data-id="' + esc(id) + '">移除</button>' : '') +
          '</div>' +
        '</div>';
      }
      if (!html) {
        html = '<div class="dlc-empty">尚未安装任何扩展内容。<br>把 DLC 脚本放进 <b>dlc/</b> 目录并登记到 <b>dlc/index.js</b>；' +
          '或点击下方「导入 DLC 脚本」选择一个 .js 文件（也可以直接把文件拖进这个窗口）。</div>';
      }
      el.dlcList.innerHTML = html;

      if (el.dlcErrors) {
        const errs = DLC.errors || [];
        if (errs.length) {
          el.dlcErrors.innerHTML = '<div class="dlc-err-title">加载提示（' + errs.length + '）</div>' +
            errs.map((m) => '<div class="dlc-err">' + esc(m) + '</div>').join('');
          el.dlcErrors.classList.remove('hidden');
        } else {
          el.dlcErrors.innerHTML = '';
          el.dlcErrors.classList.add('hidden');
        }
      }
      if (el.btnDlcReload) {
        el.btnDlcReload.classList.toggle('highlight', dirty);
        el.btnDlcReload.innerHTML = '<span class="ico-slot">' + XRC.icon('reload', '', 18) + '</span>' +
          (dirty ? '重载页面以生效（有改动）' : '重载页面');
      }
    },

    toggleDlc(id) {
      const DLC = XRC.DLC;
      const p = DLC && DLC.packs[id];
      if (!p) return;
      const next = !DLC.isEnabled(id);
      const ok = DLC.setEnabled(id, next);
      if (!ok) {
        this.toast('无法写入浏览器本地存储', 'close', '#ff5a68');
        return;
      }
      this.dlcDirty = true;
      XRC.Audio.sfx(next ? 'select' : 'click');
      this.refreshDlc();
      this.toast('《' + p.name + '》' + (next ? '已启用' : '已停用') + ' · 重载页面后生效', p.icon || 'dlc', p.color || '#6fe6ff');
    },

    askRemoveDlc(id) {
      const DLC = XRC.DLC;
      const p = DLC && DLC.packs[id];
      if (!p || p.origin !== 'import') return;
      this.openConfirm({
        title: '移除导入的 DLC',
        text: '将从浏览器本地存储中删除导入的《' + p.name + '》（' + p.id + '）及其内容，重载页面后生效。若存档位于它的房间里，重载后「继续」会被送回余烬站。',
        yesLabel: '移除',
        onYes: () => {
          const res = DLC.removeImport(id);
          if (!res.ok) {
            this.toast(res.error || '移除失败', 'close', '#ff5a68');
            return;
          }
          this.dlcDirty = true;
          this.toast('已移除《' + p.name + '》 · 重载页面后生效', 'close', '#ff8a9a');
          this.refreshDlc();
        },
        onNo: () => { this.refreshDlc(); }
      });
    },

    handleDlcFiles(files) {
      const DLC = XRC.DLC;
      const list = Array.prototype.slice.call(files || []);
      if (!DLC || !list.length) return;
      const msgs = [];
      let okCount = 0;
      const msgBox = this.el.dlcImportMsg;
      if (msgBox) { msgBox.textContent = '正在读取…'; msgBox.classList.remove('bad'); }
      let chain = Promise.resolve();
      for (const file of list) {
        chain = chain.then(() => new Promise((resolve) => {
          if (!file) { resolve(); return; }
          if (file.size > 1024 * 1024) {
            msgs.push('「' + file.name + '」过大（上限 1MB）');
            resolve();
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            let res;
            try {
              res = DLC.importSource(String(reader.result || ''), file.name);
            } catch (err) {
              res = { ok: false, error: String(err && err.message ? err.message : err) };
            }
            if (res && res.ok) {
              okCount++;
              msgs.push('已导入《' + res.pack.name + '》' + (res.replaced ? '（已更新）' : ''));
            } else {
              msgs.push('「' + file.name + '」导入失败：' + ((res && res.error) || '未知错误'));
            }
            resolve();
          };
          reader.onerror = () => {
            msgs.push('「' + file.name + '」读取失败');
            resolve();
          };
          try { reader.readAsText(file); } catch (err) { msgs.push('「' + file.name + '」读取失败'); resolve(); }
        }));
      }
      chain.then(() => {
        if (okCount > 0) {
          this.dlcDirty = true;
          XRC.Audio.sfx('unlock');
        } else {
          XRC.Audio.sfx('deny');
        }
        if (msgBox) {
          msgBox.textContent = msgs.join('；');
          msgBox.classList.toggle('bad', okCount === 0);
        }
        for (const m of msgs) this.toast(m, okCount > 0 ? 'dlc' : 'close', okCount > 0 ? '#6fe6ff' : '#ff5a68');
        if (this.el.dlcFile) { try { this.el.dlcFile.value = ''; } catch (err) { /* ignore */ } }
        this.refreshDlc();
      });
    },

    /* =========================================================
       CONFIRM
       ========================================================= */
    openConfirm(opts) {
      opts = opts || {};
      this.confirmOpen = true;
      this._confirm = { onYes: opts.onYes || null, onNo: opts.onNo || null };
      this.el.confirmTitle.textContent = opts.title || '确认';
      this.el.confirmText.textContent = opts.text || '';
      this.el.confirmYesLabel.textContent = opts.yesLabel || '确认';
      this.el.confirm.classList.remove('hidden');
      XRC.Audio.sfx('open');
      XRC.Input.clearPressed();
    },

    closeConfirm() {
      this.confirmOpen = false;
      this.el.confirm.classList.add('hidden');
      XRC.Input.clearPressed();
    },

    confirmYes() {
      if (!this.confirmOpen) return;
      const cb = this._confirm && this._confirm.onYes;
      this._confirm = null;
      this.closeConfirm();
      XRC.Audio.sfx('select');
      if (cb) cb();
    },

    confirmNo() {
      if (!this.confirmOpen) return;
      const cb = this._confirm && this._confirm.onNo;
      this._confirm = null;
      this.closeConfirm();
      XRC.Audio.sfx('close');
      if (cb) cb();
    },

    /* =========================================================
       TITLE / HUD / DEAD / ENDING
       ========================================================= */
    showTitle(saveData) {
      const el = this.el, game = this.game;
      this.hidePause();
      if (el.map) el.map.classList.add('hidden');
      if (el.shop) el.shop.classList.add('hidden');
      if (el.settings) el.settings.classList.add('hidden');
      if (el.controls) el.controls.classList.add('hidden');
      if (el.dlc) el.dlc.classList.add('hidden');
      if (el.confirm) el.confirm.classList.add('hidden');
      if (el.dead) el.dead.classList.add('hidden');
      if (el.ending) el.ending.classList.add('hidden');
      if (el.dialog) el.dialog.classList.add('hidden');
      this.confirmOpen = false; this.settingsOpen = false; this.controlsOpen = false;
      this.dlcOpen = false; this.capture = null;
      this.dialog.active = false; this.dialog.onClose = null;
      this.hideUnlock();
      this.clearToasts();
      if (el.hurtFlash) el.hurtFlash.classList.remove('on');
      if (el.fade) { el.fade.style.transition = 'none'; el.fade.style.opacity = '0'; }
      el.hud.classList.add('hidden');
      el.title.classList.remove('hidden');
      this.areaT = 0;
      if (el.areaBanner) el.areaBanner.classList.remove('show');
      if (el.bossBar) el.bossBar.classList.add('hidden');
      if (el.prompt) el.prompt.classList.add('hidden');

      if (saveData) {
        el.btnContinue.disabled = false;
        const cpRoom = (saveData.checkpoint && WD.ROOMS[saveData.checkpoint.room]) || WD.ROOMS.hub;
        el.continueMeta.textContent = '余烬碑 · ' + cpRoom.short + ' · ' + U.formatTime(saveData.playtime || 0) +
          ' · ' + (saveData.shards || 0) + ' 碎片' + (saveData.ending ? ' · 终幕之后' : '');
      } else {
        el.btnContinue.disabled = true;
        el.continueMeta.textContent = '尚无余烬碑记录';
      }
      if (el.titleFoot) {
        const act = (XRC.DLC && XRC.DLC.activeIds) ? XRC.DLC.activeIds.length : 0;
        el.titleFoot.textContent = 'v' + (XRC.VERSION || '1.1.0') + ' · 本地离线 · 纯碰撞箱渲染' + (act ? ' · 扩展 ×' + act : '');
      }
      if (el.dlcCount && XRC.DLC) {
        const total = XRC.DLC.order.length;
        let active = 0;
        for (const id of XRC.DLC.order) if (XRC.DLC.packs[id] && XRC.DLC.isEnabled(id)) active++;
        el.dlcCount.textContent = total ? ('已启用 ' + active + ' / ' + total + ' 个扩展') : '管理或导入玩家扩展内容';
      }
      if (el.dialogHint) el.dialogHint.textContent = this.dialogHintText();
      if (el.promptKey) el.promptKey.textContent = XRC.Input.keyLabel(XRC.Input.actionKeys('interact')[0]);
      this.resetHudCache();
    },

    hideTitle() {
      this.el.title.classList.add('hidden');
      if (document.activeElement && document.activeElement.blur) {
        try { document.activeElement.blur(); } catch (err) { /* ignore */ }
      }
    },

    showHUD() {
      this.el.hud.classList.remove('hidden');
      this.resetHudCache();
    },

    resetHudCache() {
      this._hc = {};
    },

    showDead(opts) {
      opts = opts || {};
      const el = this.el;
      let text = '你在「' + (opts.roomName || '墟壤') + '」倒下了。';
      if (opts.lost > 0) text += '散落了 ' + opts.lost + ' 枚碎片。';
      else text += '没有遗失碎片。';
      el.deadInfo.textContent = text;
      el.deadTimer.textContent = '自动重新点亮…';
      el.dead.classList.remove('hidden');
      if (el.prompt) el.prompt.classList.add('hidden');
      if (el.bossBar) el.bossBar.classList.add('hidden');
    },

    hideDead() {
      if (this.el.dead) this.el.dead.classList.add('hidden');
    },

    showEnding(stats) {
      const el = this.el;
      const T = totals();
      el.endingSub.textContent = '寂钟吞下的回声尽数归还。晨光第一次落进无光基座，墟壤的节拍重新开始流动。';
      const rows = [
        ['旅程时间', U.formatTime(stats.playtime || 0)],
        ['持有碎片', String(stats.shards || 0)],
        ['残页', (stats.notes || 0) + ' / ' + T.notes],
        ['心核', (stats.hearts || 0) + ' / ' + T.hearts],
        ['钟芯', (stats.cores || 0) + ' / ' + T.cores],
        ['守钟者', (stats.bosses || 0) + ' / ' + T.bosses],
        ['倒下次数', String(stats.deaths || 0)],
        ['击破敌人', String(stats.kills || 0)],
        ['完成度', (stats.pct || 0) + '%']
      ];
      el.endingStats.innerHTML = rows.map((r) =>
        '<div class="estat"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('');
      el.ending.classList.remove('hidden');
      if (el.prompt) el.prompt.classList.add('hidden');
      if (el.bossBar) el.bossBar.classList.add('hidden');
    },

    hideEnding() {
      if (this.el.ending) this.el.ending.classList.add('hidden');
    },

    /* =========================================================
       PER-FRAME TICK
       ========================================================= */
    tick(game, dt) {
      if (!this.el.hud) return;
      const rawDt = dt || 0;
      dt = Math.min(rawDt, 0.1);

      // fps meter
      if (this.el.hudFps) {
        const show = !!game.settings.fps && game.mode !== 'title';
        if (this._fpsShow !== show) {
          this._fpsShow = show;
          this.el.hudFps.classList.toggle('hidden', !show);
        }
        if (show) {
          if (rawDt > 0 && rawDt <= 0.25) { this._fpsN++; this._fpsT += rawDt; }
          if (this._fpsT >= 0.35) {
            const n = Math.max(1, this._fpsN);
            this.el.hudFps.textContent = Math.round(n / this._fpsT) + ' FPS · ' + (this._fpsT / n * 1000).toFixed(1) + ' ms · ' +
              (XRC.Quality && XRC.Quality.current ? XRC.Quality.current : 'mid');
            this._fpsN = 0; this._fpsT = 0;
          }
        }
      }

      // dialog typewriter
      const d = this.dialog;
      if (d.active) {
        const line = d.lines[d.idx] || '';
        if (d.shown < line.length) {
          d.acc += dt * d.speed;
          let changed = false;
          while (d.acc >= 1 && d.shown < line.length) { d.shown++; d.acc -= 1; changed = true; }
          if (changed) this.el.dialogText.textContent = line.slice(0, d.shown);
        }
      }

      // toasts
      for (let i = this.toasts.length - 1; i >= 0; i--) {
        const t = this.toasts[i];
        t.t -= dt;
        if (!t.out && t.t <= 0) {
          t.out = true; t.t = 0.42;
          t.el.classList.add('out');
        } else if (t.out && t.t <= 0) {
          if (t.el.parentNode) t.el.parentNode.removeChild(t.el);
          this.toasts.splice(i, 1);
        }
      }

      // area banner
      if (this.areaT > 0) {
        this.areaT -= dt;
        if (this.areaT <= 0 && this.el.areaBanner) this.el.areaBanner.classList.remove('show');
      }
      // unlock banner (timer uses real seconds; freeze while paused not needed)
      if (this.unlockT > 0) {
        this.unlockT -= dt;
        if (this.unlockT <= 0) this.hideUnlock();
      }

      // dead timer
      if (game.mode === 'dead' && this.el.deadTimer) {
        const s = Math.max(0, game.deadAuto || 0);
        this.el.deadTimer.textContent = '自动重新点亮：' + s.toFixed(1) + 's';
      }

      if (game.mode === 'title' || !game.room) return;
      this.syncHud(game);
    },

    abilityKey(k) {
      const Input = XRC.Input;
      if (!Input || !Input.actionKeys) {
        return (WD.ABILITIES[k] && WD.ABILITIES[k].key) || '';
      }
      if (k === 'dash') return Input.keyLabel(Input.actionKeys('dash')[0]);
      if (k === 'doubleJump') return Input.keyLabel(Input.actionKeys('jump')[0]) + ' x2';
      if (k === 'burst') return Input.keyLabel(Input.actionKeys('res')[0]) + ' 轻按';
      if (k === 'song') return Input.keyLabel(Input.actionKeys('attack')[0]);
      return (WD.ABILITIES[k] && WD.ABILITIES[k].key) || '';
    },

    syncHud(game) {
      const el = this.el, hc = this._hc;
      const save = game.save, p = game.player, room = game.room;
      if (!save || !p || !room) return;
      const flags = save.flags;

      // vitals
      const vKey = p.maxHp + ':' + p.hp;
      if (hc.vitals !== vKey) {
        hc.vitals = vKey;
        let s = '';
        for (let i = 0; i < p.maxHp; i++) {
          const on = i < p.hp;
          s += '<i class="vital ' + (on ? 'on' : 'off') + (on && p.hp === 1 ? ' low' : '') + '"></i>';
        }
        el.vitals.innerHTML = s;
      }

      // resonance
      const rv = Math.round(p.res * 10) / 10;
      if (hc.res !== rv) {
        hc.res = rv;
        el.resFill.style.width = U.clamp(rv, 0, 100) + '%';
        el.resVal.textContent = String(Math.floor(rv + 0.001));
        el.resVal.style.color = (p.abilities.burst && rv >= 40) ? '#ffd37a' : '#9fe6ff';
      }
      const ready = rv >= 33, canBurst = !!p.abilities.burst && rv >= 40;
      const rc = (ready ? 1 : 0) + '' + (canBurst ? 1 : 0);
      if (hc.resCls !== rc) {
        hc.resCls = rc;
        el.resBar.classList.toggle('ready', ready);
        el.resBar.classList.toggle('canburst', canBurst);
      }

      // cores
      const c = save.cores;
      const cKey = (c.moss ? '1' : '0') + (c.fungal ? '1' : '0') + (c.crystal ? '1' : '0');
      if (hc.cores !== cKey) {
        hc.cores = cKey;
        let s = '<span class="cores-label">钟芯</span>';
        for (const k of ['moss', 'fungal', 'crystal']) {
          s += '<i class="core' + (c[k] ? ' on' : '') + '" data-core="' + k + '" title="' + WD.CORE_NAMES[k] + '"></i>';
        }
        el.cores.innerHTML = s;
      }

      // counters
      const T = totals();
      const notesN = Object.keys(flags.notes).length;
      if (hc.shards !== save.shards) { hc.shards = save.shards; el.shardsVal.textContent = String(save.shards); }
      if (hc.notes !== notesN || hc.notesTotal !== T.notes) {
        hc.notes = notesN;
        hc.notesTotal = T.notes;
        el.notesVal.textContent = notesN + '/' + T.notes;
      }

      // abilities
      const ab = save.abilities;
      const keySig = ['dash', 'doubleJump', 'burst', 'song'].map((k) => this.abilityKey(k)).join('|');
      const aKey = (ab.dash ? '1' : '0') + (ab.doubleJump ? '1' : '0') + (ab.burst ? '1' : '0') + (ab.song ? '1' : '0') + '#' + keySig;
      if (hc.abils !== aKey) {
        hc.abils = aKey;
        let s = '';
        for (const k of ['dash', 'doubleJump', 'burst', 'song']) {
          const meta = WD.ABILITIES[k];
          s += '<div class="abil ' + (ab[k] ? 'owned' : 'locked') + '" title="' + meta.desc + '">' +
            '<span class="ico-slot">' + XRC.icon(meta.icon) + '</span><span>' + meta.name + '</span>' +
            '<span class="akey">' + this.abilityKey(k) + '</span></div>';
        }
        el.abils.innerHTML = s;
      }

      // prompt
      let promptText = '';
      if (game.mode === 'play' && game.interact && !this.dialog.active) promptText = game.interact.label || '';
      if (hc.prompt !== promptText) {
        hc.prompt = promptText;
        if (promptText) {
          el.promptText.textContent = promptText;
          el.prompt.classList.remove('hidden');
        } else {
          el.prompt.classList.add('hidden');
        }
      }

      // boss bar
      const boss = room.boss;
      const showBoss = !!(boss && room.bossActive && !boss.dead && game.mode !== 'dead' && game.mode !== 'ending' && game.mode !== 'title');
      if (hc.bossShow !== showBoss) {
        hc.bossShow = showBoss;
        el.bossBar.classList.toggle('hidden', !showBoss);
      }
      if (showBoss) {
        const maxPhase = Math.max(1, (boss.def && boss.def.phases) || boss.maxPhases || (boss.bossType === 'boss_final' ? 3 : 2));
        const pct = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));
        const bKey = boss.name + '|' + boss.phase + '|' + maxPhase + '|' + Math.round(pct);
        if (hc.boss !== bKey) {
          hc.boss = bKey;
          el.bossName.textContent = boss.name;
          el.bossPhase.textContent = '阶段 ' + boss.phase + ' / ' + maxPhase;
          el.bossFill.style.width = pct.toFixed(1) + '%';
          el.bossTrack.classList.toggle('multi', maxPhase > 2);
        }
      }
    }
  };

  XRC.UI = UI;
})();
