/* ==========================================================
   audio.js — all sound: UI effects and background music.
   Everything is synthesized with the Web Audio API, so there
   are no audio files. Exposes window.Sound.

   To use your own music file instead of the synth loop,
   put it in audio/ and set CUSTOM_MUSIC below.
   ========================================================== */

window.Sound = (function () {
  const CUSTOM_MUSIC = ''; // e.g. 'audio/menu-music.mp3'

  let ctx, master, sfxBus, musicBus, noiseBuf, customEl;
  const state = { music: true, sfx: true };
  try {
    state.music = localStorage.getItem('wm-music') !== '0';
    state.sfx = localStorage.getItem('wm-sfx') !== '0';
  } catch (e) {}

  /* ---------- Setup ---------- */
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = .55; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0;

    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400;
    musicBus.connect(lp); lp.connect(master);

    // Small room reverb on the music
    const len = ctx.sampleRate * 1.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = .22;
    lp.connect(verb); verb.connect(wet); wet.connect(master);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }

  /* ---------- Building blocks ---------- */
  function tone(f, t, d, type = 'sine', v = .2, dest = sfxBus, a = .004) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .05);
    return o;
  }
  function noise(t, d, v, f1, f2, type = 'bandpass', dest = sfxBus) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.Q.value = 1.2;
    fl.frequency.setValueAtTime(f1, t);
    fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + .01);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(dest); s.start(t); s.stop(t + d + .05);
  }

  /* ---------- UI sound effects ---------- */
  const SFX = {
    hover(t)  { tone(2093, t, .06, 'sine', .10); tone(3136, t + .012, .05, 'sine', .04); },
    select(t) { tone(1318.5, t, .2, 'triangle', .18); tone(1975.5, t + .06, .28, 'triangle', .14); },
    open(t)   { noise(t, .45, .12, 400, 3200); [784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + .05 + i * .055, .35, 'sine', .09)); },
    start(t)  { [1047, 1319, 1568].forEach(f => tone(f, t, .5, 'triangle', .08)); tone(2093, t + .08, .6, 'sine', .08); noise(t, .3, .06, 1200, 5000, 'highpass'); },
    back(t)   { tone(1568, t, .12, 'triangle', .15); tone(1047, t + .07, .2, 'triangle', .13); noise(t, .3, .07, 3000, 500); },
    toggle(t) { tone(880, t, .07, 'sine', .14); tone(1320, t + .05, .09, 'sine', .1); }
  };
  function play(name) {
    if (!state.sfx || !ctx || !SFX[name]) return;
    SFX[name](ctx.currentTime + .005);
  }

  /* ---------- Background music: original lounge loop ---------- */
  const BPM = 96, E8 = 60 / BPM / 2; // length of one eighth note in seconds
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // 8 bars. b = bass note, v = chord voicing (MIDI numbers)
  const CHORDS = [
    { b: 41, v: [57, 60, 64, 67] }, { b: 40, v: [55, 59, 62, 64] },
    { b: 38, v: [53, 57, 60, 64] }, { b: 43, v: [53, 57, 59, 64] },
    { b: 46, v: [57, 62, 65, 69] }, { b: 45, v: [55, 60, 64, 67] },
    { b: 43, v: [53, 58, 62, 65] }, { b: 36, v: [55, 58, 62, 65] }
  ];
  // Melody per bar: [eighth-note position, MIDI note, length in eighths]
  const MEL = [
    [[0, 72, 2], [2, 74, 1], [3, 77, 3], [6, 76, 2]],
    [[0, 74, 2], [2, 71, 2], [4, 67, 4]],
    [[1, 69, 1], [2, 72, 2], [4, 77, 2], [6, 76, 1], [7, 74, 1]],
    [[0, 71, 3], [4, 74, 2], [6, 76, 2]],
    [[0, 77, 2], [2, 81, 2], [4, 79, 1], [5, 77, 1], [6, 74, 2]],
    [[0, 76, 3], [3, 72, 1], [4, 67, 4]],
    [[0, 70, 1], [1, 74, 1], [2, 77, 2], [4, 74, 2], [6, 72, 2]],
    [[0, 70, 4], [4, 67, 2], [6, 65, 2]]
  ];
  const COMP = [0, 3, 6]; // where the piano chords land in each bar

  function epiano(m, t, d, v) {
    const f = mtof(m);
    tone(f, t, d, 'sine', v, musicBus, .012);
    tone(f * 2, t, d * .5, 'sine', v * .25, musicBus, .006);
    tone(f * 3.01, t, .12, 'sine', v * .12, musicBus, .002);
  }
  function bell(m, t, d, v) {
    const f = mtof(m);
    tone(f, t, d, 'sine', v, musicBus, .004);
    tone(f * 4, t, .18, 'sine', v * .18, musicBus, .002);
    tone(f * 2, t, d * .6, 'triangle', v * .15, musicBus, .004);
  }
  function bass(m, t, d) {
    const f = mtof(m);
    tone(f, t, d, 'triangle', .24, musicBus, .01);
    tone(f, t, d * .8, 'sine', .18, musicBus, .01);
  }

  let step = 0, nextT = 0, timer = null, pass = 0;
  function scheduleStep(s, t) {
    const bar = Math.floor(s / 8) % 8, pos = s % 8;
    if (pos % 2) t += E8 * .16; // gentle swing
    const ch = CHORDS[bar], nx = CHORDS[(bar + 1) % 8];

    if (COMP.includes(pos)) ch.v.forEach((m, i) => epiano(m, t + i * .008, pos === 0 ? 1.5 : .8, pos === 0 ? .045 : .03));
    if (pos === 0) bass(ch.b, t, E8 * 3);
    if (pos === 4) bass(ch.b + 7, t, E8 * 1.8);
    if (pos === 7) bass(nx.b + (nx.b > ch.b ? -1 : 1), t, E8 * .9);

    noise(t, .05, pos % 2 ? .035 : .018, 7000, 9000, 'highpass', musicBus); // shaker
    if (pos === 0 || pos === 5) { // soft kick
      const o = tone(120, t, .18, 'sine', .22, musicBus, .003);
      o.frequency.exponentialRampToValueAtTime(45, t + .15);
    }
    if (pos === 2 || pos === 6) noise(t, .09, .03, 1800, 1200, 'bandpass', musicBus); // brush

    const vary = pass % 2 === 1; // every other loop: melody an octave down, a few notes dropped
    MEL[bar].forEach(([p, m, d], i) => {
      if (p !== pos || (vary && i % 3 === 2)) return;
      bell(vary ? m - 12 : m, t, Math.max(.35, d * E8 * 1.3), vary ? .07 : .06);
    });
  }
  function scheduler() {
    while (nextT < ctx.currentTime + .2) {
      scheduleStep(step, nextT);
      nextT += E8; step++;
      if (step % 64 === 0) pass++;
    }
  }

  function startMusic() {
    if (!ctx) return;
    if (CUSTOM_MUSIC) {
      if (!customEl) { customEl = new Audio(CUSTOM_MUSIC); customEl.loop = true; customEl.volume = .45; }
      customEl.play().catch(() => {});
      return;
    }
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setTargetAtTime(1, ctx.currentTime, .4);
    if (!timer) { nextT = ctx.currentTime + .1; timer = setInterval(scheduler, 25); }
  }
  function stopMusic() {
    if (customEl) customEl.pause();
    if (!ctx) return;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setTargetAtTime(0, ctx.currentTime, .25);
    const id = timer; timer = null;
    setTimeout(() => { if (!timer) clearInterval(id); }, 900);
  }

  /* ---------- Settings ---------- */
  function setMusic(on) {
    state.music = on;
    try { localStorage.setItem('wm-music', on ? '1' : '0'); } catch (e) {}
    on ? startMusic() : stopMusic();
  }
  function setSfx(on) {
    state.sfx = on;
    try { localStorage.setItem('wm-sfx', on ? '1' : '0'); } catch (e) {}
  }

  return {
    init, play, startMusic, stopMusic, setMusic, setSfx,
    get musicOn() { return state.music; },
    get sfxOn() { return state.sfx; },
    get ready() { return !!ctx; },
    resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); }
  };
})();
