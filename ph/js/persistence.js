/*
 * persistence.js - versioned JSON snapshot of the whole simulation.
 *
 * build() turns the live state into a plain JSON-safe object; validate()
 * checks an imported object without touching any live state, so a bad file
 * can be rejected before anything in the lab is changed.
 */
(function (global) {
  "use strict";

  var FORMAT = "mpl-simulation";
  var VERSION = 1;
  var TRAIL_POINT_BUDGET = 60000;
  var MAX_CURVES = 16;
  var MAX_SLIDERS = 128;
  var MAX_OBJECTS = 1000;
  var MAX_EMITTERS = 12;
  var MAX_REGIONS = 4096;

  var OPTION_KEYS = ["fieldLines", "electric", "trails", "velocity", "grid", "axes", "regionFill"];
  var FIELD_COMPONENTS = ["b", "ex", "ey"];
  var EMITTER_MODES = { single: 1, beam: 1, fan: 1, random: 1 };
  var EXTRA_KEYS = ["locked", "len", "angle", "n", "index", "param", "variant", "radius", "angleDeg", "k", "op", "pts"];
  var TRANSFORM_OPS = { reflectLine: 1, reflectPoint: 1, translate: 1, rotate: 1, dilate: 1, invert: 1 };
  var OBJECT_TYPES = {};
  [
    "point", "pointOn", "midpoint", "intersection", "line", "segment", "ray", "circle",
    "polygon", "vectorPolygon", "regularPolygon", "rigidPolygon", "angle", "perpendicular",
    "parallel", "tangent", "bisector", "perpBisector", "distance", "area", "complex",
    "fixedPoint", "regVertex", "root", "extremum", "vector", "equalVector", "polyline",
    "circleRadius", "semicircle", "circle3", "arc", "circArc", "sector", "circSector",
    "ellipse", "parabola", "hyperbola", "conic5", "polar", "fitLine", "slope", "fixedAngle",
    "locus", "list", "tPoint", "tLine", "tPolygon", "tCircle"
  ].forEach(function (t) { OBJECT_TYPES[t] = true; });

  var NAME_RE = /^[A-Za-z][A-Za-z0-9_]*$/;
  var HEX_RE = /^#[0-9a-fA-F]{6}$/;
  var CURVE_ID_RE = /^c\d+$/;
  var OBJECT_ID_RE = /^o\d+$/;

  function isRecord(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }
  function isNum(v) { return typeof v === "number" && isFinite(v); }
  function isInt(v) { return isNum(v) && Math.floor(v) === v; }
  function isStr(v) { return typeof v === "string"; }
  function isBool(v) { return typeof v === "boolean"; }
  function isHex(v) { return isStr(v) && HEX_RE.test(v); }
  function bad(message) { return { ok: false, error: message }; }

  function copyExtra(value) {
    if (!Array.isArray(value)) return value;
    return value.map(function (item) {
      if (!isRecord(item)) return item;
      var out = {};
      Object.keys(item).forEach(function (k) { out[k] = item[k]; });
      return out;
    });
  }

  // ------------------------------------------------------------------
  // Build
  // ------------------------------------------------------------------
  function build(ctx) {
    var s = ctx.state;
    var vp = ctx.viewport;
    var list = ctx.particles || [];
    var perTrail = list.length ? Math.max(1, Math.floor(TRAIL_POINT_BUDGET / list.length)) : 0;

    var selectedIndex = null;
    if (s.selectedParticleId) {
      for (var si = 0; si < list.length; si++) {
        if (list[si].id === s.selectedParticleId) { selectedIndex = si; break; }
      }
    }

    var emitters = s.emitters.map(function (em) {
      return { id: em.id, x: em.x, y: em.y };
    });
    var options = {};
    OPTION_KEYS.forEach(function (key) { options[key] = !!(s.options && s.options[key]); });

    var settings = {
      running: !!s.running,
      timeScale: s.timeScale,
      trailLength: s.trailLength,
      autoResetEnabled: !!s.autoResetEnabled,
      autoResetSeconds: s.autoResetSeconds,
      speed: s.speed,
      angle: s.angle,
      charge: s.charge,
      mass: s.mass,
      gravity: !!s.gravity,
      color: s.color,
      emitterMode: s.emitterMode,
      emitCount: s.emitCount,
      fanSpread: s.fanSpread,
      beamWidth: s.beamWidth,
      speedJitter: s.speedJitter,
      emitInterval: s.emitInterval,
      continuousEmit: !!s.continuousEmit,
      dragGain: s.dragGain,
      emitters: emitters,
      activeEmitterId: s.activeEmitterId,
      nextEmitterId: ctx.nextEmitterId,
      options: options
    };

    var particles = list.map(function (p) {
      var t = p.trail;
      var take = Math.min(t.len, perTrail);
      var trail = new Array(take);
      for (var k = 0; k < take; k++) {
        var idx = (t.head + t.len - take + k) % t.cap;
        trail[k] = [t.xs[idx], t.ys[idx]];
      }
      return {
        x: p.x, y: p.y, vx: p.vx, vy: p.vy,
        q: p.q, m: p.m, color: p.color,
        alive: !!p.alive, age: p.age,
        trail: trail
      };
    });

    var vars = {};
    var gv = ctx.geometry.variables || {};
    Object.keys(gv).forEach(function (k) { vars[k] = gv[k]; });
    var curves = ctx.geometry.curves.map(function (c) {
      return { id: c.id, raw: c.raw, color: c.color, visible: !!c.visible };
    });

    var sliders = ctx.mathSliders.map(function (entry) {
      return { name: entry.name, min: entry.min, max: entry.max, step: entry.step, value: entry.value };
    });

    var objects = ctx.construction.objects.map(function (o) {
      var rec = {
        id: o.id, type: o.type, label: o.label, color: o.color, visible: !!o.visible,
        x: o.x, y: o.y,
        parents: (o.parents || []).map(function (p) { return p.id; })
      };
      EXTRA_KEYS.forEach(function (key) {
        if (o[key] !== undefined) rec[key] = copyExtra(o[key]);
      });
      return rec;
    });
    var counters = {};
    var srcCounters = ctx.construction.counters || {};
    Object.keys(srcCounters).forEach(function (k) { counters[k] = srcCounters[k]; });

    var regions = (ctx.model.regions || []).map(function (r) {
      var cfg = r.field || {};
      var range = ctx.sliderRanges ? ctx.sliderRanges[r.key] : null;
      return {
        code: r.code, lx: r.lx, ly: r.ly, area: r.area, B: r.B,
        fields: {
          bText: cfg.bText || "",
          exText: cfg.exText || "",
          eyText: cfg.eyText || ""
        },
        range: range ? { min: range.min, max: range.max, step: range.step } : null,
        panelOpen: !!(ctx.fieldPanelsOpen && ctx.fieldPanelsOpen[r.key])
      };
    });

    return {
      format: FORMAT,
      version: VERSION,
      savedAt: new Date().toISOString(),
      settings: settings,
      viewport: {
        scale: vp.scale,
        centerX: (vp.w / 2 - vp.cx) / vp.scale,
        centerY: (vp.cy - vp.h / 2) / vp.scale
      },
      time: { value: ctx.simTime, comp: ctx.simTimeComp || 0 },
      selectedParticleIndex: selectedIndex,
      selectedObjectId: ctx.selectedObjectId || null,
      particles: particles,
      geometry: { curves: curves, variables: vars },
      mathSliders: sliders,
      construction: {
        nextId: ctx.construction.nextId,
        counters: counters,
        objects: objects
      },
      regions: regions
    };
  }

  // ------------------------------------------------------------------
  // Parse
  // ------------------------------------------------------------------
  function parse(text) {
    if (!isStr(text)) return bad("存档内容为空");
    if (!text.trim()) return bad("存档文件为空");
    var data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      return bad("文件不是有效的 JSON：" + (err && err.message ? err.message : "解析失败"));
    }
    return { ok: true, snapshot: data };
  }

  // ------------------------------------------------------------------
  // Validate
  // ------------------------------------------------------------------
  function validate(root) {
    if (!isRecord(root)) return bad("存档内容不是对象");
    if (root.format !== FORMAT) return bad("不是本实验室导出的模拟存档");
    if (root.version !== VERSION) return bad("不支持的存档版本");
    if (root.savedAt !== undefined && !isStr(root.savedAt)) return bad("保存时间格式无效");

    var err = validateSettings(root.settings);
    if (err) return bad(err);

    var vp = root.viewport;
    if (!isRecord(vp) || !isNum(vp.scale) || !(vp.scale > 0) ||
        !isNum(vp.centerX) || !isNum(vp.centerY)) {
      return bad("视图参数无效");
    }

    if (!isRecord(root.time) || !isNum(root.time.value) || !isNum(root.time.comp)) {
      return bad("模拟时间无效");
    }

    if (!Array.isArray(root.particles)) {
      return bad("粒子数据无效");
    }
    for (var i = 0; i < root.particles.length; i++) {
      err = validateParticle(root.particles[i], i);
      if (err) return bad(err);
    }
    var sel = root.selectedParticleIndex;
    if (sel !== null && sel !== undefined) {
      if (!isInt(sel) || sel < 0 || sel >= root.particles.length) return bad("选中的粒子编号无效");
    }
    if (root.selectedObjectId !== null && root.selectedObjectId !== undefined && !isStr(root.selectedObjectId)) {
      return bad("选中的几何对象编号无效");
    }

    var geoInfo = validateGeometry(root.geometry, root.mathSliders);
    if (!geoInfo.ok) return bad(geoInfo.error);

    err = validateConstruction(root.construction, geoInfo.curveIds);
    if (err) return bad(err);

    err = validateRegions(root.regions);
    if (err) return bad(err);

    return { ok: true, snapshot: root };
  }

  function validateSettings(st) {
    if (!isRecord(st)) return "缺少模拟设置";
    if (!isBool(st.running) || !isBool(st.autoResetEnabled) || !isBool(st.gravity)) {
      return "模拟设置中的开关无效";
    }
    if (st.continuousEmit !== undefined && !isBool(st.continuousEmit)) {
      return "连续发射开关无效";
    }
    var numeric = [
      ["timeScale", 0, true],
      ["trailLength", 2, false],
      ["autoResetSeconds", 0, true],
      ["speed", null, false],
      ["angle", null, false],
      ["charge", null, false],
      ["mass", 0, true],
      ["emitCount", 1, false],
      ["fanSpread", null, false],
      ["beamWidth", null, false],
      ["speedJitter", null, false],
      ["emitInterval", 0, false],
      ["dragGain", null, false]
    ];
    for (var i = 0; i < numeric.length; i++) {
      var key = numeric[i][0];
      var min = numeric[i][1];
      var strict = numeric[i][2];
      var v = st[key];
      if (!isNum(v)) return "设置 " + key + " 不是有效数值";
      if (min !== null) {
        if (strict ? !(v > min) : !(v >= min)) return "设置 " + key + " 超出允许范围";
      }
    }
    if (!isInt(st.trailLength)) return "设置 trailLength 需要整数";
    if (!isInt(st.emitCount)) return "设置 emitCount 需要正整数";
    if (!isHex(st.color)) return "粒子颜色格式无效";
    if (!EMITTER_MODES[st.emitterMode]) return "发射模式无效";

    if (!isRecord(st.options)) return "缺少图层设置";
    for (var oi = 0; oi < OPTION_KEYS.length; oi++) {
      if (!isBool(st.options[OPTION_KEYS[oi]])) return "图层设置 " + OPTION_KEYS[oi] + " 无效";
    }

    if (!Array.isArray(st.emitters) || !st.emitters.length) return "缺少发射器";
    if (st.emitters.length > MAX_EMITTERS) return "发射器数量超出上限";
    var ids = {};
    for (var ei = 0; ei < st.emitters.length; ei++) {
      var em = st.emitters[ei];
      if (!isRecord(em)) return "第 " + (ei + 1) + " 个发射器无效";
      if (!isInt(em.id) || em.id < 1) return "第 " + (ei + 1) + " 个发射器编号无效";
      if (ids[em.id]) return "发射器编号重复";
      ids[em.id] = true;
      if (!isNum(em.x) || !isNum(em.y)) return "第 " + (ei + 1) + " 个发射器坐标无效";
    }
    if (!isInt(st.activeEmitterId) || !ids[st.activeEmitterId]) return "当前发射器编号无效";
    if (st.nextEmitterId !== undefined && (!isInt(st.nextEmitterId) || st.nextEmitterId < 1)) {
      return "发射器编号计数无效";
    }
    return null;
  }

  function validateParticle(p, index) {
    var prefix = "第 " + (index + 1) + " 个粒子：";
    if (!isRecord(p)) return prefix + "数据无效";
    if (!isNum(p.x) || !isNum(p.y) || !isNum(p.vx) || !isNum(p.vy)) return prefix + "状态无效";
    if (!isNum(p.q) || !isNum(p.m) || !(p.m > 0)) return prefix + "电荷或质量无效";
    if (!isHex(p.color)) return prefix + "颜色无效";
    if (!isBool(p.alive) || !isNum(p.age) || p.age < 0) return prefix + "状态无效";
    if (!Array.isArray(p.trail) || p.trail.length > 2000) return prefix + "轨迹数据无效";
    for (var j = 0; j < p.trail.length; j++) {
      var pt = p.trail[j];
      if (!Array.isArray(pt) || pt.length !== 2 || !isNum(pt[0]) || !isNum(pt[1])) {
        return prefix + "轨迹点无效";
      }
    }
    return null;
  }

  function validateGeometry(geo, mathSliders) {
    if (!isRecord(geo) || !Array.isArray(geo.curves) || !isRecord(geo.variables)) {
      return bad("曲线数据无效");
    }
    if (geo.curves.length > MAX_CURVES) return bad("曲线数量超出上限");
    var curveIds = {};
    for (var i = 0; i < geo.curves.length; i++) {
      var c = geo.curves[i];
      var prefix = "第 " + (i + 1) + " 条曲线：";
      if (!isRecord(c) || !isStr(c.id) || !CURVE_ID_RE.test(c.id)) return bad(prefix + "编号无效");
      if (curveIds[c.id]) return bad(prefix + "编号重复");
      if (!isStr(c.raw) || !c.raw.trim()) return bad(prefix + "表达式为空");
      if (!isHex(c.color)) return bad(prefix + "颜色无效");
      if (!isBool(c.visible)) return bad(prefix + "可见性无效");
      curveIds[c.id] = true;
    }

    var effectiveVars = {};
    var varKeys = Object.keys(geo.variables);
    for (var vi = 0; vi < varKeys.length; vi++) {
      var name = varKeys[vi];
      if (!NAME_RE.test(name) || !isNum(geo.variables[name])) return bad("变量 " + name + " 无效");
      effectiveVars[name] = geo.variables[name];
    }

    if (!Array.isArray(mathSliders) || mathSliders.length > MAX_SLIDERS) {
      return bad("滑动条数据无效");
    }
    var sliderNames = {};
    for (var si = 0; si < mathSliders.length; si++) {
      var s = mathSliders[si];
      var sp = "第 " + (si + 1) + " 个滑动条：";
      if (!isRecord(s) || !isStr(s.name) || !NAME_RE.test(s.name)) return bad(sp + "名称无效");
      if (sliderNames[s.name]) return bad(sp + "名称重复");
      if (!isNum(s.min) || !isNum(s.max) || !isNum(s.step) || !isNum(s.value)) {
        return bad(sp + "范围或数值无效");
      }
      if (!(s.max > s.min)) return bad(sp + "最大值需要大于最小值");
      if (!(s.step > 0)) return bad(sp + "步长必须为正数");
      if (s.value < s.min || s.value > s.max) return bad(sp + "数值超出范围");
      sliderNames[s.name] = true;
      effectiveVars[s.name] = s.value;
    }

    if (typeof GeometryStore !== "undefined") {
      var tempGeo = new GeometryStore();
      var tempVars = {};
      Object.keys(effectiveVars).forEach(function (k) { tempVars[k] = effectiveVars[k]; });
      tempGeo.variables = tempVars;
      for (var ci = 0; ci < geo.curves.length; ci++) {
        var res = tempGeo.add(geo.curves[ci].raw, geo.curves[ci].color);
        if (res.error) return bad("曲线“" + geo.curves[ci].raw + "”无效：" + res.error);
      }
    }

    return { ok: true, curveIds: curveIds, effectiveVars: effectiveVars };
  }

  function validateConstruction(con, curveIds) {
    if (!isRecord(con) || !Array.isArray(con.objects) || !isRecord(con.counters)) {
      return "几何对象数据无效";
    }
    if (con.objects.length > MAX_OBJECTS) return "几何对象数量超出上限";
    if (!isInt(con.nextId) || con.nextId < 1) return "几何对象编号计数无效";
    var counterKeys = Object.keys(con.counters);
    for (var ci = 0; ci < counterKeys.length; ci++) {
      if (!isInt(con.counters[counterKeys[ci]]) || con.counters[counterKeys[ci]] < 0) {
        return "几何对象标签计数无效";
      }
    }

    var objIds = {};
    var byId = {};
    for (var i = 0; i < con.objects.length; i++) {
      var o = con.objects[i];
      var prefix = "第 " + (i + 1) + " 个几何对象：";
      if (!isRecord(o)) return prefix + "数据无效";
      if (!isStr(o.id) || !OBJECT_ID_RE.test(o.id)) return prefix + "编号无效";
      if (objIds[o.id]) return prefix + "编号重复";
      if (!isStr(o.type) || !OBJECT_TYPES[o.type]) return prefix + "类型未知";
      if (!isStr(o.label) || !o.label.trim()) return prefix + "标签无效";
      if (!(o.color === "auto" || isHex(o.color))) return prefix + "颜色无效";
      if (!isBool(o.visible)) return prefix + "可见性无效";
      if (!isNum(o.x) || !isNum(o.y)) return prefix + "坐标无效";
      if (!Array.isArray(o.parents) || o.parents.length > MAX_OBJECTS) return prefix + "父对象无效";
      for (var pi = 0; pi < o.parents.length; pi++) {
        if (!isStr(o.parents[pi]) || !o.parents[pi]) return prefix + "父对象无效";
      }
      if (o.locked !== undefined && !isBool(o.locked)) return prefix + "locked 无效";
      if (o.len !== undefined && (!isNum(o.len) || !(o.len > 0))) return prefix + "len 无效";
      if (o.angle !== undefined && !isNum(o.angle)) return prefix + "angle 无效";
      if (o.angleDeg !== undefined && !isNum(o.angleDeg)) return prefix + "angleDeg 无效";
      if (o.k !== undefined && !isNum(o.k)) return prefix + "k 无效";
      if (o.n !== undefined && (!isInt(o.n) || o.n < 1)) return prefix + "n 无效";
      if (o.index !== undefined && (!isInt(o.index) || o.index < 0)) return prefix + "index 无效";
      if (o.param !== undefined && !isNum(o.param)) return prefix + "param 无效";
      if (o.variant !== undefined && (!isInt(o.variant) || o.variant < 0)) return prefix + "variant 无效";
      if (o.radius !== undefined && (!isNum(o.radius) || !(o.radius > 0))) return prefix + "radius 无效";
      if (o.op !== undefined && !TRANSFORM_OPS[o.op]) return prefix + "op 无效";
      if (o.pts !== undefined) {
        if (!Array.isArray(o.pts) || o.pts.length < 3 || o.pts.length > MAX_OBJECTS) {
          return prefix + "pts 无效";
        }
        for (var qi = 0; qi < o.pts.length; qi++) {
          var q = o.pts[qi];
          if (!isRecord(q) || !isNum(q.x) || !isNum(q.y)) return prefix + "pts 无效";
        }
      }
      objIds[o.id] = true;
      byId[o.id] = o;
    }

    for (var oi = 0; oi < con.objects.length; oi++) {
      var obj = con.objects[oi];
      for (var pj = 0; pj < obj.parents.length; pj++) {
        var pid = obj.parents[pj];
        if (!objIds[pid] && !curveIds[pid]) {
          return "几何对象 " + obj.label + " 引用了不存在的对象 " + pid;
        }
      }
    }

    var marks = {};
    var cyclic = false;
    function visit(id) {
      if (marks[id] === 1) { cyclic = true; return; }
      if (marks[id] === 2) return;
      marks[id] = 1;
      var node = byId[id];
      for (var k = 0; k < node.parents.length; k++) {
        var dep = node.parents[k];
        if (objIds[dep]) visit(dep);
        if (cyclic) return;
      }
      marks[id] = 2;
    }
    for (var vi = 0; vi < con.objects.length; vi++) {
      visit(con.objects[vi].id);
      if (cyclic) return "几何对象存在循环依赖";
    }
    return null;
  }

  function validateRegions(regions) {
    if (!Array.isArray(regions) || regions.length > MAX_REGIONS) return "区域数据无效";
    var probeModel = typeof RegionModel !== "undefined" ? new RegionModel() : null;
    for (var i = 0; i < regions.length; i++) {
      var r = regions[i];
      var prefix = "第 " + (i + 1) + " 个区域：";
      if (!isRecord(r)) return prefix + "数据无效";
      if (!isInt(r.code) || r.code < 0 || r.code > 4294967295) return prefix + "编码无效";
      if (!isNum(r.lx) || !isNum(r.ly) || !isNum(r.area) || r.area < 0 || !isNum(r.B)) {
        return prefix + "数据无效";
      }
      if (!isRecord(r.fields)) return prefix + "场函数数据无效";
      for (var ci = 0; ci < FIELD_COMPONENTS.length; ci++) {
        var comp = FIELD_COMPONENTS[ci];
        var txt = r.fields[comp + "Text"];
        if (txt === undefined || txt === null) txt = "";
        if (!isStr(txt)) return prefix + "场函数无效";
        if (probeModel && txt.trim()) {
          var res = probeModel.setFieldExpression("probe", comp, txt);
          if (!res.ok) return prefix + "场函数无效：" + res.error;
        }
      }
      if (r.range !== undefined && r.range !== null) {
        var range = r.range;
        if (!isRecord(range) || !isNum(range.min) || !isNum(range.max) || !isNum(range.step) ||
            !(range.max > range.min) || !(range.step > 0)) {
          return prefix + "磁场滑块范围无效";
        }
      }
      if (r.panelOpen !== undefined && !isBool(r.panelOpen)) return prefix + "展开状态无效";
    }
    return null;
  }

  global.LabSnapshot = {
    FORMAT: FORMAT,
    VERSION: VERSION,
    TRAIL_POINT_BUDGET: TRAIL_POINT_BUDGET,
    build: build,
    parse: parse,
    validate: validate
  };
})(window);
