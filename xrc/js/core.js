(function () {
  'use strict';
  const XRC = (window.XRC = window.XRC || {});

  XRC.VERSION = '1.1.0';
  XRC.TILE = 32;
  XRC.VIEW_W = 1280;
  XRC.VIEW_H = 720;
  XRC.STEP = 1 / 60;

  const U = XRC.util = {
    clamp(v, a, b) { return v < a ? a : (v > b ? b : v); },
    lerp(a, b, t) { return a + (b - a) * t; },
    approach(v, target, delta) {
      if (v < target) return Math.min(v + delta, target);
      if (v > target) return Math.max(v - delta, target);
      return v;
    },
    sign(v) { return v < 0 ? -1 : (v > 0 ? 1 : 0); },
    overlap(a, b) {
      return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    },
    overlapBox(x, y, w, h, b) {
      return x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y;
    },
    roundRect(x, y, w, h, r) {
      const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
      return { x: x - rr, y: y - rr, w: w + rr * 2, h: h + rr * 2 };
    },
    rand(a, b) { return a + Math.random() * (b - a); },
    randInt(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); },
    pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    formatTime(sec) {
      sec = Math.max(0, Math.floor(sec));
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      const mm = String(m).padStart(2, '0');
      const ss = String(s).padStart(2, '0');
      return h > 0 ? h + ':' + mm + ':' + ss : mm + ':' + ss;
    },
    hexA(hex, alpha) {
      if (!hex || hex[0] !== '#' || hex.length !== 7) return hex;
      const n = parseInt(hex.slice(1), 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
    }
  };

  /* ---------------- Input ---------------- */
  const KEYS_DEFAULT = {
    left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
    up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
    jump: ['Space'],
    attack: ['KeyJ', 'KeyZ'],
    dash: ['ShiftLeft', 'ShiftRight', 'KeyK'],
    res: ['KeyE'],
    interact: ['KeyF'],
    confirm: ['Enter'],
    map: ['Tab', 'KeyM'],
    pause: ['Escape', 'KeyP']
  };
  const KEY_ACTIONS = Object.keys(KEYS_DEFAULT);
  const KEY_NAMES = {
    Space: '空格', ShiftLeft: '左Shift', ShiftRight: '右Shift', ControlLeft: '左Ctrl', ControlRight: '右Ctrl',
    AltLeft: '左Alt', AltRight: '右Alt', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
    Escape: 'Esc', Enter: 'Enter', Tab: 'Tab', Backspace: '退格', Delete: 'Del', Insert: 'Ins',
    Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn', CapsLock: 'Caps',
    Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\',
    BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`',
    NumpadEnter: '小键盘Enter', NumpadAdd: '小键盘+', NumpadSubtract: '小键盘-', NumpadMultiply: '小键盘*', NumpadDivide: '小键盘/'
  };
  function keyLabel(code) {
    if (!code) return '—';
    if (KEY_NAMES[code]) return KEY_NAMES[code];
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit[0-9]$/.test(code)) return code.slice(5);
    if (/^Numpad[0-9]$/.test(code)) return '小键盘' + code.slice(6);
    if (/^F\d{1,2}$/.test(code)) return code;
    return code;
  }
  const BLOCK_FIXED = ['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'];

  const Input = XRC.Input = {
    down: Object.create(null),
    pressed: Object.create(null),
    anyKeyFlag: false,
    _bound: false,
    keymap: Object.create(null),
    blockSet: new Set(BLOCK_FIXED),
    defaults: KEYS_DEFAULT,
    actions: KEY_ACTIONS,
    keyLabel,
    actionKeys(action) {
      const list = this.keys && this.keys[action];
      return (list && list.length ? list : (KEYS_DEFAULT[action] || [])).slice();
    },
    sanitizeKeys(raw) {
      const out = {};
      const used = new Set();
      for (const a of KEY_ACTIONS) {
        const d = KEYS_DEFAULT[a];
        let list = raw && Array.isArray(raw[a]) ? raw[a] : d;
        const seen = new Set();
        const cleaned = [];
        for (const c of list) {
          if (typeof c !== 'string' || !c || c.length > 24 || seen.has(c) || used.has(c)) continue;
          seen.add(c);
          cleaned.push(c);
        }
        const final = cleaned.length ? cleaned : d.slice();
        for (const c of final) used.add(c);
        out[a] = final;
      }
      return out;
    },
    rebindKeys(keys, action, code) {
      if (!KEYS_DEFAULT[action] || action === 'confirm' || typeof code !== 'string' || !code) return this.sanitizeKeys(keys);
      const cur = this.sanitizeKeys(keys);
      const old = cur[action][0] || KEYS_DEFAULT[action][0];
      const next = {};
      for (const a of KEY_ACTIONS) {
        if (a === action) { next[a] = [code]; continue; }
        const hadCode = cur[a].includes(code);
        let list = cur[a].filter((c) => c !== code);
        if (hadCode && !list.length) list = [old];
        if (!list.length) list = cur[a].slice();
        next[a] = list;
      }
      return this.sanitizeKeys(next);
    },
    resetKeys() {
      const out = {};
      for (const a of KEY_ACTIONS) out[a] = KEYS_DEFAULT[a].slice();
      return out;
    },
    setBindings(keys) {
      this.keys = this.sanitizeKeys(keys);
      const map = Object.create(null);
      for (const a of KEY_ACTIONS) {
        for (const code of this.keys[a]) map[code] = a;
      }
      this.keymap = map;
      this.blockSet = new Set(BLOCK_FIXED.concat(Object.keys(map)));
    },
    actionFor(code) {
      return this.keymap[code] || null;
    },
    bind(canvas) {
      if (this._bound) return;
      this._bound = true;
      this.setBindings(this.keys);
      window.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
        if (this.blockSet.has(e.code)) e.preventDefault();
        const a = this.keymap[e.code];
        if (!a) return;
        if (!e.repeat) {
          this.pressed[a] = true;
          this.anyKeyFlag = true;
        }
        this.down[a] = true;
      });
      window.addEventListener('keyup', (e) => {
        const a = this.keymap[e.code];
        if (a) this.down[a] = false;
      });
      window.addEventListener('blur', () => this.releaseAll());
      if (canvas) {
        canvas.addEventListener('mousedown', (e) => {
          if (e.button === 0) {
            this.down.attack = true;
            this.pressed.attack = true;
          }
          e.preventDefault();
        });
        window.addEventListener('mouseup', (e) => {
          if (e.button === 0) this.down.attack = false;
        });
        canvas.addEventListener('contextmenu', (e) => e.preventDefault());
      }
    },
    isDown(a) { return !!this.down[a]; },
    wasPressed(a) { return !!this.pressed[a]; },
    clearPressed() { this.pressed = Object.create(null); },
    releaseAll() {
      this.down = Object.create(null);
      this.pressed = Object.create(null);
    }
  };

  /* ---------------- Storage ---------------- */
  const SAVE_KEY = 'xrc_save_v1';
  const SETTINGS_KEY = 'xrc_settings_v1';

  const Storage = XRC.Storage = {
    saveKey: SAVE_KEY,
    settingsKey: SETTINGS_KEY,
    available: true,
    defaultSettings() {
      return {
        master: 0.75, music: 0.55, sfx: 0.75,
        quality: 'auto', shake: true, labels: true, particles: true,
        flash: true, fps: false,
        keys: Input.resetKeys()
      };
    },
    defaultSave() {
      return {
        ver: 1,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        playtime: 0,
        room: 'hub',
        checkpoint: { room: 'hub', x: 9.5, y: 20 },
        shards: 0,
        maxHp: 5,
        abilities: { dash: false, doubleJump: false, burst: false, song: false },
        cores: { moss: false, fungal: false, crystal: false },
        flags: {
          visited: {}, bosses: {}, switches: {}, notes: {}, hearts: {}, tablets: {},
          shop: {}, npc: {}, seal_abyss_a: false
        },
        stats: { deaths: 0, kills: 0, playtime: 0 },
        ending: false
      };
    },
    _read(key) {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return null;
        return JSON.parse(raw);
      } catch (err) {
        this.available = false;
        return null;
      }
    },
    _write(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (err) {
        this.available = false;
        return false;
      }
    },
    loadSettings() {
      const def = this.defaultSettings();
      const data = this._read(SETTINGS_KEY);
      if (!data || typeof data !== 'object') return def;
      for (const k of Object.keys(def)) {
        if (k === 'keys') continue;
        if (typeof data[k] === typeof def[k]) def[k] = data[k];
      }
      def.keys = Input.sanitizeKeys(data.keys);
      def.master = U.clamp(def.master, 0, 1);
      def.music = U.clamp(def.music, 0, 1);
      def.sfx = U.clamp(def.sfx, 0, 1);
      if (!['auto', 'low', 'mid', 'high'].includes(def.quality)) def.quality = 'auto';
      return def;
    },
    saveSettings(settings) { return this._write(SETTINGS_KEY, settings); },
    loadSave() {
      const data = this._read(SAVE_KEY);
      if (!data || typeof data !== 'object' || data.ver !== 1) return null;
      const def = this.defaultSave();
      const out = Object.assign(def, data);
      for (const k of Object.keys(def)) {
        if (data[k] === undefined) out[k] = def[k];
      }
      out.abilities = Object.assign({}, def.abilities, data.abilities || {});
      out.cores = Object.assign({}, def.cores, data.cores || {});
      out.flags = Object.assign({}, def.flags, data.flags || {});
      for (const k of ['visited', 'bosses', 'switches', 'notes', 'hearts', 'tablets', 'shop', 'npc']) {
        if (!out.flags[k] || typeof out.flags[k] !== 'object') out.flags[k] = {};
      }
      out.stats = Object.assign({}, def.stats, data.stats || {});
      if (!out.checkpoint || typeof out.checkpoint.room !== 'string') out.checkpoint = def.checkpoint;
      out.shards = Math.max(0, Number(out.shards) || 0);
      out.maxHp = U.clamp(Number(out.maxHp) || 5, 3, 12);
      return out;
    },
    writeSave(save) {
      save.updatedAt = Date.now();
      return this._write(SAVE_KEY, save);
    },
    clearSave() {
      try { window.localStorage.removeItem(SAVE_KEY); return true; } catch (err) { return false; }
    }
  };
  // keep save API symmetrical
  Storage.saveSave = Storage.writeSave;

  /* ---------------- Quality ---------------- */
  const PRESETS = {
    low: { name: 'low', label: '流畅', dpr: 0.75, cacheScale: 0.8, particles: 0.3, parallax: 0, decor: 0, bgGrid: 0 },
    mid: { name: 'mid', label: '均衡', dpr: 1, cacheScale: 1, particles: 0.65, parallax: 1, decor: 1, bgGrid: 1 },
    high: { name: 'high', label: '精致', dpr: 1.25, cacheScale: 1.25, particles: 1, parallax: 2, decor: 1.6, bgGrid: 1 }
  };

  const Quality = XRC.Quality = {
    presets: PRESETS,
    current: 'mid',
    preset: PRESETS.mid,
    auto: false,
    downgraded: false,
    lowEnd() {
      const cores = navigator.hardwareConcurrency || 4;
      const mem = navigator.deviceMemory || 4;
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return cores <= 4 || mem <= 4 || reduce;
    },
    configure(settings) {
      this.auto = settings.quality === 'auto';
      this.downgraded = false;
      let name = settings.quality;
      if (name === 'auto') name = this.lowEnd() ? 'low' : 'mid';
      if (!PRESETS[name]) name = 'low';
      this.current = name;
      this.preset = PRESETS[name];
      return this.preset;
    },
    // returns true if the preset changed (auto downgrade)
    evaluate(avgMs) {
      if (!this.auto || this.downgraded) return false;
      if (avgMs > 24 && this.current !== 'low') {
        this.current = 'low';
        this.preset = PRESETS.low;
        this.downgraded = true;
        return true;
      }
      return false;
    }
  };
})();
