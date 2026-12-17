/*
 * slider.js - range slider with a typed value box and editable range/step.
 *
 * The box beside the slider takes plain numbers and expressions (pi, e,
 * sqrt(2), 2*pi/3, ...); the gear button opens the minimum, maximum and step
 * fields, which accept the same kind of input. A value that was typed is kept
 * as typed, so "pi" stays "pi" instead of turning into 3.14159.
 */
(function (global) {
  "use strict";

  var GEAR =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/>' +
    '<circle cx="15" cy="7" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="17" cy="17" r="1.8"/></svg>';

  // Anything the expression engine can evaluate without x and y.
  function parse(text) {
    var t = String(text).trim();
    if (!t) return { ok: false, error: "请输入数值" };
    var res = Expr.compile(t);
    if (!res.ok) return { ok: false, error: res.error };
    if (res.uses.x || res.uses.y) return { ok: false, error: "数值中不能含有变量 x、y" };
    var v = res.fn(0, 0);
    if (!isFinite(v)) return { ok: false, error: "结果不是有限数值" };
    return { ok: true, value: v };
  }

  function format(v) {
    return String(v);
  }

  function Slider(input, options) {
    options = options || {};
    var self = this;
    this.input = input;
    this.onInput = options.onInput || function () {};
    this.onRange = options.onRange || function () {};
    this.quantize = options.quantize || function (v) { return v; };
    this.limits = options.limits || null;
    this.label = options.label || input.getAttribute("aria-label") || "数值";
    this.unit = options.unit !== undefined ? options.unit : (input.getAttribute("data-unit") || "");
    this.value = this.quantize(parseFloat(input.value));
    this.text = format(this.value);
    this.build();

    input.addEventListener("input", function () {
      self.value = self.quantize(parseFloat(input.value));
      self.text = format(self.value);
      self.box.value = self.text;
      self.onInput(self.value);
    });

    this.box.addEventListener("change", function () { self.commit(); });
    this.box.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        self.commit();
      } else if (e.key === "Escape") {
        self.box.value = self.text;
        self.box.blur();
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        self.setValue(self.value + (e.key === "ArrowUp" ? 1 : -1) * self.step(), true);
      }
    });

    this.gear.addEventListener("click", function () {
      var open = self.settings.hidden;
      self.settings.hidden = !open;
      self.gear.setAttribute("aria-expanded", open ? "true" : "false");
    });

    Object.keys(this.fields).forEach(function (role) {
      var field = self.fields[role];
      field.addEventListener("change", function () { self.commitRange(); });
      field.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          self.commitRange();
        } else if (e.key === "Escape") {
          self.syncFields();
          field.blur();
        }
      });
    });
  }

  Slider.prototype.build = function () {
    var input = this.input;
    var row = document.createElement("div");
    row.className = "mi-slider-row";
    input.parentNode.insertBefore(row, input);
    row.appendChild(input);

    this.box = document.createElement("input");
    this.box.type = "text";
    this.box.className = "mi-input mi-input--number";
    this.box.value = this.text;
    this.box.autocomplete = "off";
    this.box.spellcheck = false;
    this.box.setAttribute("aria-label", this.label);
    row.appendChild(this.box);

    if (this.unit) {
      var unit = document.createElement("span");
      unit.className = "mi-unit";
      unit.textContent = this.unit;
      row.appendChild(unit);
    }

    this.gear = document.createElement("button");
    this.gear.type = "button";
    this.gear.className = "mi-icon-btn";
    this.gear.innerHTML = GEAR;
    this.gear.title = "范围与步长";
    this.gear.setAttribute("aria-label", this.label + "：范围与步长");
    this.gear.setAttribute("aria-expanded", "false");
    row.appendChild(this.gear);

    this.settings = document.createElement("div");
    this.settings.className = "mi-slider-settings";
    this.settings.hidden = true;
    this.fields = {};
    [["min", "最小"], ["max", "最大"], ["step", "步长"]].forEach(function (pair) {
      var label = document.createElement("label");
      label.textContent = pair[1];
      var field = document.createElement("input");
      field.type = "text";
      field.className = "mi-input";
      field.autocomplete = "off";
      field.spellcheck = false;
      field.setAttribute("aria-label", this.label + " " + pair[1]);
      label.appendChild(field);
      this.settings.appendChild(label);
      this.fields[pair[0]] = field;
    }, this);
    row.parentNode.insertBefore(this.settings, row.nextSibling);
    this.syncFields();
  };

  Slider.prototype.min = function () { return parseFloat(this.input.min); };
  Slider.prototype.max = function () { return parseFloat(this.input.max); };
  Slider.prototype.step = function () {
    var s = parseFloat(this.input.step);
    return s > 0 ? s : 1;
  };
  Slider.prototype.setEnabled = function (enabled) {
    this.input.disabled = !enabled;
    this.box.disabled = !enabled;
    this.gear.disabled = !enabled;
    if (!enabled) {
      this.settings.hidden = true;
      this.gear.setAttribute("aria-expanded", "false");
    }
  };

  Slider.prototype.syncFields = function () {
    this.fields.min.value = format(this.min());
    this.fields.max.value = format(this.max());
    this.fields.step.value = format(this.step());
  };

  // The value box: keep the typed expression when it is accepted.
  Slider.prototype.commit = function () {
    var typed = this.box.value.trim();
    var res = parse(typed);
    if (!res.ok) {
      Miuix.toast(res.error, "error");
      this.box.value = this.text;
      return;
    }
    var v = this.quantize(res.value);
    var min = this.min();
    var max = this.max();
    if (v < min || v > max) {
      Miuix.toast("已限制在 " + format(min) + " 到 " + format(max) +
        " 之间，可点右侧按钮修改范围", "error");
      v = Math.max(min, Math.min(max, v));
      this.text = format(v);
    } else {
      this.text = v === res.value ? typed : format(v);
    }
    this.apply(v, true);
  };

  Slider.prototype.commitRange = function () {
    var min = parse(this.fields.min.value);
    var max = parse(this.fields.max.value);
    var step = parse(this.fields.step.value);
    var error = !min.ok ? min.error
      : !max.ok ? max.error
      : !step.ok ? step.error
      : !(min.value < max.value) ? "最小值必须小于最大值"
      : !(step.value > 0) ? "步长必须为正数"
      : null;
    if (error) {
      Miuix.toast(error, "error");
      this.syncFields();
      return;
    }
    this.setRange(min.value, max.value, step.value, true);
  };

  Slider.prototype.setRange = function (min, max, step, notify) {
    if (this.limits) {
      var lo = Math.max(min, this.limits.min);
      var hi = Math.min(max, this.limits.max);
      if (lo !== min || hi !== max) {
        Miuix.toast("范围已限制在 " + format(this.limits.min) + " 到 " +
          format(this.limits.max) + " 之间", "error");
        if (lo < hi) {
          min = lo;
          max = hi;
        } else {
          min = this.limits.min;
          max = this.limits.max;
        }
      }
    }
    this.input.min = String(min);
    this.input.max = String(max);
    this.input.step = String(step);
    this.syncFields();
    var v = this.value;
    if (v < min) v = min; else if (v > max) v = max;
    this.text = format(v);
    this.apply(v, notify && v !== this.value);
    this.onRange(min, max, step);
  };

  Slider.prototype.apply = function (v, notify) {
    this.value = v;
    this.input.value = String(v);
    this.box.value = this.text;
    if (notify) this.onInput(v);
  };

  // Programmatic update (the view zoomed, a preset was loaded, ...).
  Slider.prototype.setValue = function (v, notify) {
    v = this.quantize(v);
    var min = this.min();
    var max = this.max();
    if (v < min) v = min; else if (v > max) v = max;
    this.text = format(v);
    this.apply(v, notify);
    return v;
  };

  Slider.attach = function (input, options) {
    return new Slider(input, options);
  };

  global.Slider = Slider;
  global.Slider.parse = parse;
  global.Slider.format = format;
})(window);
