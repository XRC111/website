(function () {
  'use strict';
  const XRC = window.XRC = window.XRC || {};
  const WD = XRC.WorldData;
  if (!WD) return;

  const STATE_KEY = 'xrc_dlc_state_v1';
  const IMPORTS_KEY = 'xrc_dlc_imports_v1';
  const ID_RE = /^[a-z0-9][a-z0-9_-]{1,31}$/i;
  const MAX_SOURCE = 1024 * 1024;
  const MAX_IMPORTS = 24;

  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

  function readJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const v = JSON.parse(raw);
      return isObj(v) ? v : fallback;
    } catch (err) { return fallback; }
  }
  function writeJSON(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (err) { return false; }
  }
  function str(v, max) { return typeof v === 'string' ? v.slice(0, max || 400) : ''; }

  function computeTotals() {
    let notes = 0, hearts = 0, bosses = 0;
    const noteIds = [];
    for (const id of WD.ROOM_ORDER) {
      const def = WD.ROOMS[id];
      if (!def) continue;
      for (const it of (def.items || [])) {
        if (!it) continue;
        if (it.t === 'note') { notes++; noteIds.push(it.id); }
        else if (it.t === 'heart') hearts++;
      }
      if (def.boss) bosses++;
    }
    return { notes, hearts, bosses, noteIds };
  }

  function computeStats(def) {
    const rooms = isObj(def.rooms) ? def.rooms : {};
    const roomIds = Object.keys(rooms);
    let bosses = 0, notes = 0, hearts = 0, tablets = 0, npcs = 0, doorways = 0;
    for (const rid of roomIds) {
      const r = rooms[rid];
      if (!isObj(r)) continue;
      if (isObj(r.boss)) bosses++;
      for (const it of (Array.isArray(r.items) ? r.items : [])) {
        if (!it) continue;
        if (it.t === 'note') notes++;
        else if (it.t === 'heart') hearts++;
      }
      for (const sp of (Array.isArray(r.spawns) ? r.spawns : [])) {
        if (!sp) continue;
        if (sp.t === 'tablet') tablets++;
        else if (sp.t === 'npc') npcs++;
      }
      doorways += Array.isArray(r.portals) ? r.portals.length : 0;
    }
    return {
      rooms: roomIds.length,
      bosses,
      notes,
      hearts,
      tablets,
      npcs,
      doorways,
      regions: isObj(def.regions) ? Object.keys(def.regions).length : 0,
      enemies: isObj(def.enemies) ? Object.keys(def.enemies).length : 0,
      icons: isObj(def.icons) ? Object.keys(def.icons).length : 0,
      music: isObj(def.music) ? Object.keys(def.music).length : 0
    };
  }

  function normalizeIcon(ic) {
    if (Array.isArray(ic)) return { vb: Number(ic[0]) || 24, body: typeof ic[1] === 'string' ? ic[1] : '' };
    if (isObj(ic)) return { vb: Number(ic.vb) || 24, body: typeof ic.body === 'string' ? ic.body : '' };
    if (typeof ic === 'string') return { vb: 24, body: ic };
    return null;
  }

  const DLC = XRC.DLC = {
    version: '1.0.0',
    packs: {},
    order: [],
    activeIds: [],
    activePacks: [],
    errors: [],
    loadedFiles: [],
    _origin: 'folder',
    _booted: false,
    _doneLoading: false,
    _finalized: false,
    _resolvers: [],
    _draftMode: false,
    _draft: null,
    _lastError: '',

    /* =========================================================
       STATE STORAGE
       ========================================================= */
    stateKey: STATE_KEY,
    importsKey: IMPORTS_KEY,

    readState() {
      const s = readJSON(STATE_KEY, {});
      if (!isObj(s.disabled)) s.disabled = {};
      return s;
    },
    isEnabled(id) {
      const s = this.readState();
      return !s.disabled[id];
    },
    setEnabled(id, enabled) {
      const s = this.readState();
      if (enabled) delete s.disabled[id];
      else s.disabled[id] = true;
      return writeJSON(STATE_KEY, s);
    },
    // 当前开关/导入状态与本次页面实际加载的结果是否不一致（决定是否提示重载）
    isDirty() {
      const enabled = this.order.filter((id) => this.packs[id] && this.isEnabled(id));
      if (enabled.length !== this.activeIds.length) return true;
      for (const id of enabled) if (this.activeIds.indexOf(id) === -1) return true;
      return false;
    },
    readImports() {
      return readJSON(IMPORTS_KEY, {});
    },
    listImports() {
      const im = this.readImports();
      const out = [];
      for (const k of Object.keys(im)) {
        const e = im[k];
        if (isObj(e) && typeof e.source === 'string' && e.id) out.push(e);
      }
      out.sort((a, b) => (a.importedAt || 0) - (b.importedAt || 0));
      return out;
    },

    /* =========================================================
       REGISTRATION (called by DLC scripts)
       ========================================================= */
    register(def) {
      this._lastError = '';
      const res = this._normalize(def, this._origin);
      if (!res.ok) {
        this._lastError = res.error;
        const label = (def && (def.name || def.id)) || '未命名';
        this.errors.push('DLC「' + label + '」：' + res.error);
        return null;
      }
      const pack = res.pack;
      if (this._draftMode) {
        this._draft = pack;
        return pack;
      }
      if (this.packs[pack.id]) {
        this._lastError = '重复的 DLC ID：' + pack.id;
        this.errors.push('DLC「' + pack.name + '」：' + this._lastError);
        return null;
      }
      this.packs[pack.id] = pack;
      this.order.push(pack.id);
      return pack;
    },

    _normalize(def, origin) {
      if (!isObj(def)) return { ok: false, error: 'XRC.DLC.register 需要一个配置对象' };
      const id = str(def.id, 32).trim();
      if (!ID_RE.test(id)) return { ok: false, error: 'id 无效（需为 2-32 位字母、数字、短横线或下划线）' };
      const name = str(def.name, 48).trim();
      if (!name) return { ok: false, error: '缺少 name（DLC 名称）' };
      const rooms = isObj(def.rooms) ? def.rooms : {};
      const roomOrder = (Array.isArray(def.roomOrder) ? def.roomOrder : Object.keys(rooms)).filter((k) => typeof k === 'string' && rooms[k]);
      for (const k of Object.keys(rooms)) if (roomOrder.indexOf(k) === -1) roomOrder.push(k);
      const pack = {
        id,
        name,
        author: str(def.author, 40).trim() || '佚名',
        version: str(def.version, 20).trim() || '1.0.0',
        game: str(def.game, 20).trim(),
        description: str(def.description, 400).trim(),
        icon: str(def.icon, 24).trim() || 'dlc',
        color: str(def.color, 16).trim() || '#6fe6ff',
        origin: origin === 'import' ? 'import' : 'folder',
        regions: isObj(def.regions) ? def.regions : {},
        biomes: isObj(def.biomes) ? def.biomes : {},
        rooms,
        roomOrder,
        tablets: isObj(def.tablets) ? def.tablets : {},
        music: isObj(def.music) ? def.music : {},
        icons: isObj(def.icons) ? def.icons : {},
        enemies: isObj(def.enemies) ? def.enemies : {},
        bossTypes: isObj(def.bossTypes) ? def.bossTypes : {},
        injectPortals: isObj(def.injectPortals) ? def.injectPortals : {},
        shopItems: Array.isArray(def.shopItems) ? def.shopItems : [],
        hooks: isObj(def.hooks) ? def.hooks : {},
        disabled: false,
        stats: computeStats(Object.assign({}, def, { rooms, roomOrder }))
      };
      return { ok: true, pack };
    },

    /* =========================================================
       BOOT / LOADING
       ========================================================= */
    boot() {
      if (this._booted) return;
      this._booted = true;
      const files = Array.isArray(window.XRC_DLC_FILES) ? window.XRC_DLC_FILES.slice() : [];
      const queue = files.filter((f) => typeof f === 'string' && f.trim());
      this._origin = 'folder';
      const next = () => {
        if (!queue.length) { this._loadImports(); return; }
        const rel = queue.shift().trim().replace(/\\/g, '/').replace(/^\.?\//, '');
        if (!rel || rel.indexOf('..') !== -1) {
          this.errors.push('无效的 DLC 脚本路径：' + rel);
          next();
          return;
        }
        const s = document.createElement('script');
        s.src = 'dlc/' + rel;
        s.async = false;
        s.onload = () => { this.loadedFiles.push(rel); next(); };
        s.onerror = () => {
          this.errors.push('无法读取 dlc/' + rel + '（请检查 dlc/index.js 中的文件清单）');
          next();
        };
        document.head.appendChild(s);
      };
      window.setTimeout(next, 0);
    },

    _loadImports() {
      this._origin = 'import';
      const imports = this.listImports();
      for (const entry of imports) {
        try {
          // eslint-disable-next-line no-new-func
          new Function(entry.source)();
          const pk = this.packs[entry.id];
          if (pk && pk.origin === 'import') pk.filename = entry.filename || (entry.id + '.js');
        } catch (err) {
          this.errors.push('导入的 DLC「' + (entry.name || entry.id) + '」执行出错：' + (err && err.message ? err.message : err));
        }
      }
      this._origin = 'folder';
      this._finish();
    },

    _finish() {
      if (this._doneLoading) return;
      this._doneLoading = true;
      const list = this._resolvers;
      this._resolvers = [];
      for (const fn of list) {
        try { fn(); } catch (err) { console.error(err); }
      }
    },

    ready() {
      if (this._doneLoading) return Promise.resolve();
      return new Promise((resolve) => this._resolvers.push(resolve));
    },

    /* =========================================================
       IMPORT / VALIDATE
       ========================================================= */
    validateSource(source) {
      const prevOrigin = this._origin, prevDraft = this._draftMode, prev = this._draft, prevErr = this._lastError;
      this._origin = 'import';
      this._draftMode = true;
      this._draft = null;
      this._lastError = '';
      let thrown = '';
      try {
        // eslint-disable-next-line no-new-func
        new Function(String(source))();
      } catch (err) {
        thrown = String(err && err.message ? err.message : err);
      }
      const pack = this._draft;
      const err = this._lastError;
      this._origin = prevOrigin;
      this._draftMode = prevDraft;
      this._draft = prev;
      this._lastError = prevErr;
      if (thrown) return { ok: false, error: '脚本执行出错：' + thrown };
      if (!pack) return { ok: false, error: err || '脚本没有调用 XRC.DLC.register(...) 注册 DLC' };
      return { ok: true, pack };
    },

    importSource(source, filename) {
      const src = typeof source === 'string' ? source : '';
      if (!src.trim()) return { ok: false, error: '文件内容为空' };
      if (src.length > MAX_SOURCE) return { ok: false, error: '脚本过大（上限 1MB）' };
      const v = this.validateSource(src);
      if (!v.ok) return v;
      const pack = v.pack;
      const existing = this.packs[pack.id];
      if (existing && existing.origin === 'folder') {
        return { ok: false, error: '已存在同 ID 的文件夹 DLC「' + existing.name + '」（' + pack.id + '）' };
      }
      const imports = this.readImports();
      if (!existing && Object.keys(imports).length >= MAX_IMPORTS) {
        return { ok: false, error: '导入的 DLC 数量已达上限（' + MAX_IMPORTS + ' 个）' };
      }
      imports[pack.id] = {
        id: pack.id,
        name: pack.name,
        filename: str(filename, 160) || (pack.id + '.js'),
        source: src,
        importedAt: Date.now()
      };
      if (!writeJSON(IMPORTS_KEY, imports)) return { ok: false, error: '无法写入浏览器本地存储（空间不足或被禁用）' };
      const st = this.readState();
      delete st.disabled[pack.id];
      writeJSON(STATE_KEY, st);
      pack.disabled = false;
      pack.filename = imports[pack.id].filename;
      if (existing) {
        this.packs[pack.id] = pack;
      } else {
        this.packs[pack.id] = pack;
        this.order.push(pack.id);
      }
      return { ok: true, pack, replaced: !!existing };
    },

    removeImport(id) {
      const pack = this.packs[id];
      if (!pack) return { ok: false, error: '未找到该 DLC' };
      if (pack.origin !== 'import') return { ok: false, error: '只能移除通过「导入」添加的 DLC' };
      const imports = this.readImports();
      delete imports[id];
      writeJSON(IMPORTS_KEY, imports);
      delete this.packs[id];
      this.order = this.order.filter((x) => x !== id);
      const st = this.readState();
      delete st.disabled[id];
      writeJSON(STATE_KEY, st);
      return { ok: true };
    },

    /* =========================================================
       FINALIZE — merge enabled packs into the base world
       ========================================================= */
    finalize() {
      if (this._finalized) return true;
      this._finalized = true;
      const base = computeTotals();
      WD.BASE_TOTALS = { notes: base.notes, hearts: base.hearts, bosses: base.bosses };
      const baseNotes = {};
      for (const nid of base.noteIds) baseNotes[nid] = true;
      WD.BASE_NOTE_IDS = baseNotes;

      const state = this.readState();
      const hubBiome = WD.BIOMES.hub;
      const usedItemIds = new Set();
      const occupiedCells = new Set();
      for (const id of WD.ROOM_ORDER) {
        const d = WD.ROOMS[id];
        if (!d) continue;
        if (Array.isArray(d.map)) occupiedCells.add(d.map[0] + ',' + d.map[1]);
        for (const it of (d.items || [])) if (it && it.id) usedItemIds.add(it.id);
      }
      const pendingPortals = [];
      const newRooms = [];
      const activePacks = [];
      const activeIds = [];

      for (const pid of this.order.slice()) {
        const pack = this.packs[pid];
        if (!pack) continue;
        const enabled = !state.disabled[pid];
        pack.disabled = !enabled;
        if (!enabled) continue;
        const fail = (msg) => { this.errors.push('DLC「' + pack.name + '」：' + msg); };

        /* icons */
        for (const nm of Object.keys(pack.icons)) {
          const ic = normalizeIcon(pack.icons[nm]);
          if (!ic || !ic.body) { fail('图标 ' + nm + ' 缺少路径内容'); continue; }
          if (nm.indexOf('i-') === 0) { fail('图标名不能以 i- 开头：' + nm); continue; }
          if (!XRC.Icons.register(nm, ic.vb, ic.body)) fail('图标名已存在，已跳过：' + nm);
        }

        /* music */
        const sceneNames = XRC.Audio.scenes ? XRC.Audio.scenes() : [];
        for (const nm of Object.keys(pack.music)) {
          if (sceneNames.indexOf(nm) !== -1 || !XRC.Audio.registerScene(nm, pack.music[nm])) {
            fail('音乐场景名已存在或无效，已跳过：' + nm);
          }
        }

        /* regions + biomes */
        const regionKeys = [];
        for (const key of Object.keys(pack.regions)) {
          const r = isObj(pack.regions[key]) ? pack.regions[key] : {};
          if (WD.REGIONS[key]) { fail('区域键与已有区域冲突：' + key); continue; }
          WD.REGIONS[key] = { name: str(r.name, 24) || key, color: str(r.color, 16) || pack.color };
          const palette = Object.assign({}, hubBiome, isObj(r.palette) ? r.palette : {}, isObj(pack.biomes[key]) ? pack.biomes[key] : {}, { name: WD.REGIONS[key].name });
          WD.BIOMES[key] = palette;
          regionKeys.push(key);
        }
        for (const key of Object.keys(pack.biomes)) {
          if (WD.BIOMES[key]) continue;
          WD.BIOMES[key] = Object.assign({}, hubBiome, isObj(pack.biomes[key]) ? pack.biomes[key] : {});
        }

        /* enemies */
        for (const nm of Object.keys(pack.enemies)) {
          const ed = pack.enemies[nm];
          if (!isObj(ed) || typeof ed.ctor !== 'function') { fail('敌人 ' + nm + ' 定义无效（需要 { ctor, cfg }）'); continue; }
          if (!XRC.Enemies.register(nm, ed.ctor, Object.assign({ tag: 'NEW' }, isObj(ed.cfg) ? ed.cfg : {}))) {
            fail('敌人类型注册失败或重名：' + nm);
          }
        }

        /* boss types */
        for (const nm of Object.keys(pack.bossTypes)) {
          const Ctor = pack.bossTypes[nm];
          if (typeof Ctor !== 'function') { fail('首领类型 ' + nm + ' 不是构造函数'); continue; }
          if (XRC.Enemies.bossTypes[nm]) { fail('首领类型重名，已跳过：' + nm); continue; }
          XRC.Enemies.bossTypes[nm] = Ctor;
        }

        /* tablets */
        for (const key of Object.keys(pack.tablets)) {
          const tb = pack.tablets[key];
          if (!isObj(tb)) continue;
          if (WD.TABLETS[key]) { fail('石碑 ID 冲突，已跳过：' + key); continue; }
          WD.TABLETS[key] = {
            name: str(tb.name, 32) || '无名石碑',
            color: str(tb.color, 16) || pack.color || '#ffd37a',
            lines: Array.isArray(tb.lines) ? tb.lines.filter((l) => typeof l === 'string').map((l) => l.slice(0, 300)).slice(0, 8) : ['……']
          };
        }

        /* rooms */
        for (const rid of pack.roomOrder) {
          const raw = pack.rooms[rid];
          if (!isObj(raw)) { fail('房间 ' + rid + ' 定义无效'); continue; }
          if (WD.ROOMS[rid]) { fail('房间 ID 与已有房间冲突，已跳过：' + rid); continue; }
          const def = Object.assign({}, raw);
          def.id = rid;
          def.dlc = pack.id;
          let region = def.region;
          if (!region || !WD.REGIONS[region]) {
            if (region) fail('房间 ' + rid + ' 的区域未定义：' + region + '，已回退');
            region = regionKeys[0] || 'hub';
            def.region = region;
          }
          const knownScenes = XRC.Audio.scenes ? XRC.Audio.scenes() : [];
          def.music = str(def.music, 32) || (knownScenes.indexOf(region) !== -1 ? region : 'hub');
          if (knownScenes.indexOf(def.music) === -1) {
            fail('房间 ' + rid + ' 的音乐场景不存在：' + def.music + '，已改用 hub');
            def.music = 'hub';
          }
          def.name = str(def.name, 40) || rid;
          def.short = str(def.short, 12) || def.name.slice(0, 6);
          def.sub = str(def.sub, 60) || '';
          def.w = Math.max(20, Math.min(120, Math.round(Number(def.w) || 44)));
          def.h = Math.max(14, Math.min(60, Math.round(Number(def.h) || 24)));
          def.paint = Array.isArray(def.paint) ? def.paint.filter((op) => Array.isArray(op) && typeof op[0] === 'string' && op.length >= 5) : [];
          def.spawns = Array.isArray(def.spawns) ? def.spawns : [];
          def.items = Array.isArray(def.items) ? def.items : [];
          def.portals = Array.isArray(def.portals) ? def.portals.filter((p) => isObj(p) && typeof p.to === 'string') : [];

          /* spawns validation */
          const spawns = [];
          for (const s of def.spawns) {
            if (!isObj(s) || typeof s.t !== 'string') continue;
            const x = Number(s.x), y = Number(s.y);
            if (!isFinite(x) || !isFinite(y)) { fail('房间 ' + rid + ' 中有位置无效的生成点'); continue; }
            if (s.t === 'npc' || s.t === 'board') { spawns.push(Object.assign({}, s)); continue; }
            if (s.t === 'tablet') {
              if (!WD.TABLETS[s.id]) { fail('房间 ' + rid + ' 引用了不存在的石碑：' + s.id); continue; }
              spawns.push(Object.assign({}, s));
              continue;
            }
            if (!XRC.Enemies.types[s.t]) { fail('房间 ' + rid + ' 引用了未注册的敌人类型：' + s.t); continue; }
            spawns.push(Object.assign({}, s));
          }
          def.spawns = spawns;

          /* items validation */
          const items = [];
          for (const it of def.items) {
            if (!isObj(it) || (it.t !== 'note' && it.t !== 'heart')) continue;
            if (typeof it.id !== 'string' || !it.id || usedItemIds.has(it.id)) {
              fail('房间 ' + rid + ' 的收集物 ID 无效或重复：' + (it && it.id));
              continue;
            }
            if (!isFinite(Number(it.x)) || !isFinite(Number(it.y))) { fail('房间 ' + rid + ' 的收集物位置无效：' + it.id); continue; }
            usedItemIds.add(it.id);
            items.push({ t: it.t, id: it.id, x: Number(it.x), y: Number(it.y) });
          }
          def.items = items;

          /* boss validation & defaults */
          if (def.boss) {
            const b = isObj(def.boss) ? Object.assign({}, def.boss) : null;
            if (!b || !XRC.Enemies.bossTypes[b.type]) {
              fail('房间 ' + rid + ' 的首领类型未注册：' + (b && b.type));
              def.boss = null;
            } else {
              const floor = Math.round(Number(b.arena && b.arena.floor) || (def.h - 4));
              const arena = {
                x1: Math.round(Number(b.arena && b.arena.x1) || 2),
                x2: Math.round(Number(b.arena && b.arena.x2) || (def.w - 2)),
                floor
              };
              b.arena = arena;
              b.x = Number.isFinite(Number(b.x)) ? Number(b.x) : Math.round((arena.x1 + arena.x2) / 2);
              b.y = Number.isFinite(Number(b.y)) ? Number(b.y) : floor - 1;
              b.name = str(b.name, 32) || '无名首领';
              b.color = str(b.color, 16) || pack.color;
              b.trigger = isObj(b.trigger) ? b.trigger : { x: arena.x1 + 1, y: 1, w: Math.max(2, arena.x2 - arena.x1 - 2), h: Math.max(2, floor - 1) };
              b.gates = Array.isArray(b.gates) ? b.gates.filter((g) => isObj(g)) : [{ x: Math.max(1, arena.x1 - 1), y: 1, w: 1, h: Math.max(1, floor - 1) }];
              def.boss = b;
            }
          }

          /* map coordinates */
          if (!Array.isArray(def.map) || def.map.length !== 2 || !isFinite(def.map[0]) || !isFinite(def.map[1])) {
            let placed = false;
            for (let c = 0; c < 64 && !placed; c++) {
              for (let r = 0; r < 32 && !placed; r++) {
                const k = c + ',' + r;
                if (!occupiedCells.has(k)) { def.map = [c, r]; occupiedCells.add(k); placed = true; }
              }
            }
            if (!placed) def.map = [0, 0];
            fail('房间 ' + rid + ' 未提供 map 坐标，已自动排布至 [' + def.map[0] + ', ' + def.map[1] + ']');
          } else {
            def.map = [Math.round(def.map[0]), Math.round(def.map[1])];
            occupiedCells.add(def.map[0] + ',' + def.map[1]);
          }

          /* spawn point fallback */
          if (!isObj(def.spawn) || !isFinite(def.spawn.x) || !isFinite(def.spawn.y)) {
            def.spawn = { x: 4, y: Math.max(3, def.h - 5) };
          }

          WD.ROOMS[rid] = def;
          WD.ROOM_ORDER.push(rid);
          newRooms.push(def);
          for (const p of def.portals) pendingPortals.push({ roomId: rid, portal: p, packId: pack.id });
        }

        /* injected portals into existing base/DLC rooms */
        for (const roomKey of Object.keys(pack.injectPortals)) {
          const target = WD.ROOMS[roomKey];
          const list = pack.injectPortals[roomKey];
          if (!target) { fail('injectPortals 指向不存在的房间：' + roomKey); continue; }
          if (!Array.isArray(list)) continue;
          let n = 0;
          for (const p of list) {
            if (!isObj(p) || typeof p.to !== 'string') continue;
            const pp = {
              id: str(p.id, 24) || ('dlc_' + pack.id + '_' + (n++)),
              x: Number(p.x) || 2,
              y: Number(p.y) || 18,
              w: Number(p.w) || 2,
              h: Number(p.h) || 2,
              to: p.to,
              t: str(p.t, 16) || 'w',
              label: str(p.label, 24) || pack.name
            };
            target.portals = (target.portals || []).concat([pp]);
            pendingPortals.push({ roomId: roomKey, portal: pp, packId: pack.id });
          }
        }

        /* shop items */
        for (const it of pack.shopItems) {
          if (!isObj(it) || typeof it.id !== 'string' || !it.id) continue;
          if (WD.SHOP_ITEMS.some((q) => q.id === it.id)) { fail('商店物品 ID 冲突，已跳过：' + it.id); continue; }
          WD.SHOP_ITEMS.push({
            id: it.id,
            icon: str(it.icon, 24) || pack.icon || 'shard',
            name: str(it.name, 24) || it.id,
            cost: Math.max(1, Math.round(Number(it.cost) || 30)),
            desc: str(it.desc, 120) || '',
            dlc: pack.id,
            onBuy: typeof it.onBuy === 'function' ? it.onBuy : null,
            effect: isObj(it.effect) ? it.effect : null
          });
        }

        activePacks.push(pack);
        activeIds.push(pack.id);
      }

      /* portals must point at existing rooms and ids must resolve */
      for (const item of pendingPortals) {
        const src = WD.ROOMS[item.roomId];
        const p = item.portal;
        if (!src) continue;
        if (!WD.ROOMS[p.to]) {
          src.portals = src.portals.filter((q) => q !== p);
          const owner = this.packs[item.packId] || this.packs[src.dlc];
          this.errors.push('DLC「' + ((owner && owner.name) || '未知') + '」：房间 ' + item.roomId + ' 的入口指向不存在的房间 ' + p.to + '，已移除');
          continue;
        }
        if (!p.w || !p.h) { p.w = 2; p.h = 2; }
        if (!isFinite(p.y)) p.y = 18;
        if (!isFinite(p.x)) p.x = 2;
      }

      const total = computeTotals();
      WD.TOTALS = { notes: total.notes, hearts: total.hearts, bosses: total.bosses, cores: 3, abilities: 4 };
      this.activeIds = activeIds;
      this.activePacks = activePacks;
      return true;
    },

    callHook(name, a, b, c) {
      for (const pack of this.activePacks) {
        const fn = pack.hooks && pack.hooks[name];
        if (typeof fn !== 'function') continue;
        try { fn(a, b, c); } catch (err) { console.error('[DLC ' + pack.id + '] hook ' + name, err); }
      }
    }
  };

  DLC.boot();
})();
