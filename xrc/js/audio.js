(function () {
  'use strict';
  const XRC = (window.XRC = window.XRC || {});

  let ctx = null;
  let ready = false;
  let masterNode, musicBus, sfxBus, noiseBuf;
  let volume = { master: 0.75, music: 0.55, sfx: 0.75 };
  let paused = false;
  let currentScene = '';
  let pendingScene = 'title';
  let drone = null;
  let seqTimer = null;
  let nextTime = 0;
  let stepIndex = 0;
  const U_CLAMP = (v, a, b) => (v < a ? a : (v > b ? b : v));

  const SCENES = {
    title: { root: 110, step: 0.46, filter: 680, drone: [1, 1.5], droneGain: 0.11, noteGain: 0.085, wave: 'triangle',
      notes: [0, null, 7, null, 12, null, 10, null, 15, null, 12, null, 7, null, 3, null, 0, null, 7, null, 12, 15, 12, null, 10, null, 7, null, 3, 5, 7, null] },
    hub: { root: 98, step: 0.56, filter: 640, drone: [1, 1.5], droneGain: 0.10, noteGain: 0.075, wave: 'triangle',
      notes: [0, null, null, 7, null, 10, null, null, 12, null, 10, null, 7, null, null, 3, 0, null, null, 7, null, 10, null, 12, null, 15, 12, null, 10, 7, null, null] },
    moss: { root: 130.81, step: 0.5, filter: 820, drone: [1, 1.5], droneGain: 0.085, noteGain: 0.075, wave: 'triangle',
      notes: [0, null, 3, null, 7, 10, null, 12, null, 10, 7, null, 3, null, null, 0, null, 7, 10, null, 12, 15, null, 14, 12, null, 7, null, 3, null, 0, null] },
    fungal: { root: 103.83, step: 0.47, filter: 760, drone: [1, 1.335], droneGain: 0.09, noteGain: 0.075, wave: 'triangle',
      notes: [0, 3, null, 5, 7, null, 10, null, 7, 5, 3, null, 0, null, -2, 0, null, 5, 7, null, 10, 12, null, 10, 7, null, 5, 3, null, 0, null, null] },
    crystal: { root: 155.56, step: 0.4, filter: 1250, drone: [2, 3], droneGain: 0.055, noteGain: 0.07, wave: 'sine',
      notes: [12, null, 19, null, 24, null, 22, 19, null, 17, null, 19, 24, null, 27, 24, null, 19, 17, null, 12, null, 19, 22, null, 24, null, 19, 17, null, 12, null] },
    city: { root: 87.31, step: 0.54, filter: 720, drone: [1, 1.5], droneGain: 0.11, noteGain: 0.075, wave: 'triangle',
      notes: [0, null, 3, null, 7, 10, null, 7, 3, null, 0, null, -2, 0, null, 3, null, 7, 10, null, 12, 10, 7, null, 3, null, 0, null, null, 7, null, null] },
    sanctum: { root: 123.47, step: 0.55, filter: 900, drone: [1, 1.5], droneGain: 0.085, noteGain: 0.075, wave: 'sine',
      notes: [0, null, 4, 7, null, 11, 12, null, 11, 7, 4, null, 0, null, 7, null, 12, 14, 16, null, 14, 12, null, 7, 4, null, 0, null, -5, 0, null, null] },
    deep: { root: 73.42, step: 0.62, filter: 480, drone: [1, 1.06], droneGain: 0.12, noteGain: 0.07, wave: 'triangle',
      notes: [0, null, null, -1, null, 3, null, null, 5, null, 3, -1, null, null, 0, null, -5, null, null, -1, 3, null, 5, null, 3, null, -1, null, 0, null, null, null] },
    abyss: { root: 116.54, step: 0.52, filter: 1050, drone: [1, 2], droneGain: 0.075, noteGain: 0.07, wave: 'sine',
      notes: [12, null, null, 19, null, 24, null, null, 22, null, 19, null, 12, null, 7, null, 0, null, 12, null, 19, 24, null, 26, 24, null, 19, null, 12, null, null, null] },
    boss: { root: 98, step: 0.215, filter: 980, drone: [1, 1.5], droneGain: 0.09, noteGain: 0.07, wave: 'sawtooth', kick: true,
      notes: [0, 12, 7, 12, 3, 12, 7, 10, 0, 12, 7, 12, 5, 12, 7, 10, 0, 12, 7, 12, 3, 12, 7, 10, 8, 15, 10, 15, 7, 14, 10, 12] },
    ending: { root: 130.81, step: 0.5, filter: 1100, drone: [1, 1.5], droneGain: 0.08, noteGain: 0.085, wave: 'triangle',
      notes: [0, 4, 7, 12, 16, 12, 7, 4, 0, 7, 12, 16, 19, 16, 12, 7, 5, 9, 12, 14, 17, 14, 12, 9, 7, 11, 14, 19, 14, 11, 7, null] }
  };

  function buildNoise() {
    const len = Math.floor(ctx.sampleRate * 0.35);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }

  function init() {
    if (ready) {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
    } catch (err) { return false; }
    masterNode = ctx.createGain();
    musicBus = ctx.createGain();
    sfxBus = ctx.createGain();
    musicBus.connect(masterNode);
    sfxBus.connect(masterNode);
    masterNode.connect(ctx.destination);
    applyVolumes();
    buildNoise();

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    const dGain = ctx.createGain();
    dGain.gain.value = 0.0001;
    const oscA = ctx.createOscillator();
    oscA.type = 'triangle';
    oscA.frequency.value = 100;
    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = 150;
    oscA.connect(dGain); oscB.connect(dGain); dGain.connect(filter); filter.connect(musicBus);
    oscA.start(); oscB.start();
    drone = { oscA, oscB, filter, gain: dGain };
    ready = true;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (pendingScene) {
      const s = pendingScene;
      currentScene = '';
      pendingScene = '';
      setScene(s);
    }
    if (!seqTimer) seqTimer = window.setInterval(tickSequence, 170);
    return true;
  }

  function applyVolumes() {
    if (!ready) return;
    const t = ctx.currentTime;
    masterNode.gain.setTargetAtTime(volume.master, t, 0.03);
    musicBus.gain.setTargetAtTime(volume.music * 0.8, t, 0.03);
    sfxBus.gain.setTargetAtTime(volume.sfx, t, 0.03);
  }

  function setScene(name) {
    const sc = SCENES[name] || SCENES.title;
    if (!ready) { pendingScene = name; return; }
    if (name === currentScene) return;
    currentScene = name;
    const t = ctx.currentTime;
    drone.oscA.frequency.setTargetAtTime(sc.root * sc.drone[0], t, 0.25);
    drone.oscB.frequency.setTargetAtTime(sc.root * sc.drone[1], t, 0.25);
    drone.filter.frequency.setTargetAtTime(sc.filter, t, 0.25);
    drone.gain.gain.setTargetAtTime(paused ? 0.0001 : sc.droneGain, t, 0.3);
    stepIndex = 0;
    nextTime = t + 0.12;
  }

  function scheduleNote(freq, t, dur, vol, type) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(musicBus);
    osc.start(t); osc.stop(t + dur + 0.04);
  }

  function scheduleKick(t, vol) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.14);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g); g.connect(musicBus);
    osc.start(t); osc.stop(t + 0.19);
  }

  function tickSequence() {
    if (!ready || paused || !currentScene) return;
    const sc = SCENES[currentScene] || SCENES.title;
    if (ctx.state !== 'running') return;
    if (nextTime < ctx.currentTime - 0.2) nextTime = ctx.currentTime + 0.05;
    let guard = 0;
    while (nextTime < ctx.currentTime + 0.42 && guard < 6) {
      const semi = sc.notes[stepIndex % sc.notes.length];
      if (semi !== null && semi !== undefined) {
        const freq = sc.root * Math.pow(2, semi / 12) * 2;
        const dur = Math.min(1.5, sc.step * 2.1);
        scheduleNote(freq, nextTime, dur, sc.noteGain, sc.wave);
        if (sc.kick) scheduleKick(nextTime, 0.085);
        if (currentScene === 'title' || currentScene === 'ending') {
          scheduleNote(freq * 0.5, nextTime + 0.01, dur * 1.3, sc.noteGain * 0.55, 'sine');
        }
      }
      nextTime += sc.step;
      stepIndex++;
      guard++;
    }
  }

  function setPaused(p) {
    paused = !!p;
    if (!ready) return;
    const sc = SCENES[currentScene] || SCENES.title;
    drone.gain.gain.setTargetAtTime(paused ? 0.0001 : sc.droneGain, ctx.currentTime, 0.12);
  }

  function setVolumes(v) {
    volume = {
      master: v.master !== undefined ? v.master : volume.master,
      music: v.music !== undefined ? v.music : volume.music,
      sfx: v.sfx !== undefined ? v.sfx : volume.sfx
    };
    applyVolumes();
  }

  function tone(type, f0, f1, dur, vol, delay, bus) {
    if (!ready) return;
    const t = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, f0), t);
    if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(bus || sfxBus);
    osc.start(t); osc.stop(t + dur + 0.035);
  }

  function noise(dur, vol, delay, freq, q, type) {
    if (!ready) return;
    const t = ctx.currentTime + (delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = type || 'bandpass';
    flt.frequency.setValueAtTime(freq || 900, t);
    flt.Q.value = q || 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(sfxBus);
    src.start(t); src.stop(t + dur + 0.03);
  }

  function arp(freqs, spacing, dur, vol, type, startDelay) {
    for (let i = 0; i < freqs.length; i++) {
      tone(type || 'sine', freqs[i], freqs[i], dur, vol, (startDelay || 0) + i * spacing);
    }
  }

  const SFX = {
    click() { tone('square', 520, 500, 0.045, 0.045); },
    select() { tone('triangle', 660, 880, 0.07, 0.06); },
    open() { tone('triangle', 330, 470, 0.09, 0.065); },
    close() { tone('triangle', 420, 280, 0.08, 0.055); },
    deny() { tone('square', 150, 105, 0.14, 0.065); },
    jump() { tone('triangle', 290, 520, 0.13, 0.11); },
    doublejump() {
      tone('triangle', 460, 800, 0.13, 0.1);
      tone('triangle', 700, 1020, 0.11, 0.06, 0.035);
    },
    dash() {
      noise(0.16, 0.15, 0, 950, 0.9);
      tone('sawtooth', 190, 78, 0.14, 0.055);
    },
    ring() {
      tone('triangle', 720, 450, 0.14, 0.085);
      tone('square', 900, 620, 0.055, 0.025);
    },
    recall() { tone('triangle', 420, 780, 0.12, 0.075); },
    catch() {
      tone('sine', 760, 980, 0.1, 0.09);
      tone('sine', 1180, 1480, 0.11, 0.06, 0.04);
    },
    hit() {
      tone('square', 220, 140, 0.07, 0.07);
      noise(0.06, 0.09, 0, 1400, 1.2);
    },
    hitBoss() {
      tone('square', 155, 92, 0.1, 0.095);
      noise(0.08, 0.1, 0, 600, 1.0);
    },
    blocked() {
      tone('square', 920, 600, 0.065, 0.05);
      noise(0.05, 0.08, 0, 2400, 1.5);
    },
    hurt() {
      tone('sawtooth', 190, 70, 0.27, 0.125);
      noise(0.16, 0.11, 0, 420, 0.9);
    },
    death() {
      tone('sawtooth', 220, 48, 0.85, 0.14);
      tone('triangle', 160, 58, 0.95, 0.095, 0.1);
    },
    heal() {
      arp([440, 554, 659], 0.075, 0.2, 0.085, 'sine');
    },
    burst() {
      noise(0.3, 0.18, 0, 520, 0.7);
      tone('sine', 125, 42, 0.32, 0.17);
    },
    pickup() { tone('sine', 880, 1175, 0.09, 0.065); },
    shard() { tone('sine', 1040, 1420, 0.06, 0.045); },
    note() {
      arp([659, 880, 988, 1318], 0.07, 0.22, 0.075, 'sine');
    },
    unlock() {
      arp([523, 659, 784, 1047, 1319], 0.085, 0.34, 0.085, 'triangle');
      noise(0.35, 0.06, 0, 3200, 1.2, 'highpass');
    },
    save() {
      arp([392, 523, 659, 784], 0.09, 0.36, 0.075, 'sine');
    },
    buy() {
      arp([660, 880, 1320], 0.065, 0.2, 0.075, 'triangle');
    },
    portal() {
      tone('sine', 440, 660, 0.14, 0.055);
      noise(0.14, 0.05, 0, 1800, 0.8);
    },
    seal() {
      tone('sine', 110, 165, 0.7, 0.12);
      arp([330, 440, 660, 880], 0.08, 0.4, 0.075, 'triangle');
      noise(0.5, 0.09, 0, 700, 0.8);
    },
    bossDown() {
      noise(0.55, 0.18, 0, 380, 0.7);
      tone('sawtooth', 260, 52, 0.96, 0.14);
      arp([523, 392, 294, 196], 0.13, 0.4, 0.075, 'triangle', 0.15);
    },
    bossPhase() {
      tone('sawtooth', 110, 220, 0.4, 0.085);
      noise(0.3, 0.1, 0, 800, 0.8);
    },
    telegraph() { tone('square', 880, 880, 0.05, 0.03); },
    switch() {
      arp([520, 780, 1040], 0.055, 0.2, 0.075, 'square');
    },
    warp() {
      tone('sine', 760, 180, 0.2, 0.07);
      noise(0.18, 0.06, 0, 1500, 1.0);
    }
  };

  function registerScene(name, def) {
    if (!name || SCENES[name] || !def || typeof def !== 'object') return false;
    const base = SCENES.title;
    const sc = Object.assign({}, base, def);
    if (!Array.isArray(sc.notes) || !sc.notes.length) sc.notes = base.notes.slice();
    if (!Array.isArray(sc.drone) || sc.drone.length < 2) sc.drone = base.drone.slice();
    sc.root = Number(sc.root) || base.root;
    sc.step = U_CLAMP(Number(sc.step) || base.step, 0.12, 2);
    sc.filter = Number(sc.filter) || base.filter;
    sc.droneGain = Number(sc.droneGain) || base.droneGain;
    sc.noteGain = Number(sc.noteGain) || base.noteGain;
    sc.wave = sc.wave || base.wave;
    delete sc.name;
    SCENES[name] = sc;
    return true;
  }

  XRC.Audio = {
    init,
    isReady() { return ready; },
    registerScene,
    scenes() { return Object.keys(SCENES); },
    setScene,
    setPaused,
    setVolumes,
    getVolume() { return Object.assign({}, volume); },
    sfx(name) {
      if (!ready || !SFX[name]) return;
      try { SFX[name](); } catch (err) { /* ignore audio glitches */ }
    }
  };
})();
