
/* ================= music ================= */
const MU = { src: ['ambient', 'file', 'spotify'].includes(store.get('src', 'ambient')) ? store.get('src', 'ambient') : 'ambient', files: [], fi: 0, drift: false };
if (MU.src === 'file') MU.src = 'ambient'; /* picked files do not survive a reload */
let ac = null, master = null, analyser = null, freq = null, amb = null, fileEl = null;
function ensureAC() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ac) {
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0.8;
    const comp = ac.createDynamicsCompressor();
    analyser = ac.createAnalyser(); analyser.fftSize = 2048; analyser.smoothingTimeConstant = 0.8;
    freq = new Uint8Array(analyser.frequencyBinCount);
    master.connect(comp); comp.connect(analyser); analyser.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const CHORDS = [[45, 57, 60, 64, 71], [41, 53, 57, 60, 67], [36, 48, 55, 59, 64], [43, 55, 59, 62, 69]];
const BELLS = [69, 72, 74, 76, 79, 81];
function makeAmbient() {
  const bus = ac.createGain(); bus.gain.value = 0; bus.connect(master);
  const padF = ac.createBiquadFilter(); padF.type = 'lowpass'; padF.frequency.value = 760; padF.Q.value = 0.4; padF.connect(bus);
  const lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = 0.045; lfoG.gain.value = 300; lfo.connect(lfoG); lfoG.connect(padF.frequency); lfo.start();
  const dly = ac.createDelay(3), fb = ac.createGain(), dF = ac.createBiquadFilter();
  dly.delayTime.value = 0.75; fb.gain.value = 0.4; dF.type = 'lowpass'; dF.frequency.value = 2000;
  dly.connect(dF); dF.connect(fb); fb.connect(dly); dF.connect(bus);
  const len = ac.sampleRate * 4, nb = ac.createBuffer(1, len, ac.sampleRate), nd = nb.getChannelData(0);
  let lastN = 0;
  for (let i = 0; i < len; i++) { lastN = (lastN + 0.02 * (Math.random() * 2 - 1)) / 1.02; nd[i] = lastN * 3.2; }
  const ns = ac.createBufferSource(), nF = ac.createBiquadFilter(), nG = ac.createGain(), sw = ac.createOscillator(), swG = ac.createGain();
  ns.buffer = nb; ns.loop = true; nF.type = 'lowpass'; nF.frequency.value = 520; nG.gain.value = 0.1; sw.frequency.value = 0.08; swG.gain.value = 0.07;
  sw.connect(swG); swG.connect(nG.gain); ns.connect(nF); nF.connect(nG); nG.connect(bus); ns.start(); sw.start();
  const EIGHTH = 0.5;
  let step = 0, next = 0, timer = null, startedAt = 0, acc = 0;
  function pad(notes, t, d) {
    notes.forEach((m, i) => {
      const g = ac.createGain(), v = i === 0 ? 0.1 : 0.028;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 2.5);
      g.gain.setValueAtTime(v, t + d - 0.5); g.gain.linearRampToValueAtTime(0, t + d + 3);
      g.connect(padF);
      [-6, 6].forEach(det => { const o = ac.createOscillator(); o.type = i === 0 ? 'sine' : 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det; o.connect(g); o.start(t); o.stop(t + d + 3.2); });
    });
  }
  function bell(m, t) {
    const g = ac.createGain(), o = ac.createOscillator(), o2 = ac.createOscillator(), g2 = ac.createGain();
    o.frequency.value = mtof(m); o2.frequency.value = mtof(m) * 2.01; g2.gain.value = 0.22;
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    g.connect(bus); g.connect(dly);
    o.start(t); o2.start(t); o.stop(t + 2.7); o2.stop(t + 2.7);
  }
  function tick() {
    while (next < ac.currentTime + 0.25) {
      if (step % 16 === 0) pad(CHORDS[(step / 16 | 0) % CHORDS.length], next, 16 * EIGHTH);
      if (step > 3 && Math.random() < 0.18) bell(BELLS[Math.random() * BELLS.length | 0], next);
      step++; next += EIGHTH;
    }
  }
  return {
    start() {
      next = ac.currentTime + 0.1; step = 0; startedAt = next;
      bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setValueAtTime(bus.gain.value, ac.currentTime); bus.gain.linearRampToValueAtTime(1, ac.currentTime + 1.5);
      tick(); timer = setInterval(tick, 50);
    },
    stop() {
      if (!timer) return;
      acc += Math.max(0, ac.currentTime - startedAt); clearInterval(timer); timer = null;
      bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setValueAtTime(bus.gain.value, ac.currentTime); bus.gain.linearRampToValueAtTime(0, ac.currentTime + 1.2);
    },
    get running() { return !!timer; },
    elapsed() { return acc + (timer ? Math.max(0, ac.currentTime - startedAt) : 0); },
    cycle: 16 * EIGHTH * CHORDS.length
  };
}
/* a soft two-note chime for timers and reminders */
function chime() {
  if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime + 0.05;
  [[76, 0], [83, 0.45]].forEach(([m, dt]) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = mtof(m); o.connect(g); g.connect(master);
    g.gain.setValueAtTime(0.0001, t + dt); g.gain.exponentialRampToValueAtTime(0.12, t + dt + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 2.2);
    o.start(t + dt); o.stop(t + dt + 2.3);
  });
}
function startAmbient() {
  if (!ensureAC()) { toast('This browser cannot play the built-in ambient sound.'); return false; }
  amb = amb || makeAmbient();
  if (!amb.running) amb.start();
  return true;
}
const audioPick = $('#audioPick');
function pickAudio() { ensureAC(); audioPick.value = ''; audioPick.click(); }
audioPick.addEventListener('change', () => {
  const fs = Array.from(audioPick.files || []);
  if (!fs.length) return;
  MU.files.forEach(f => { try { URL.revokeObjectURL(f.url); } catch (e) {} });
  MU.files = fs.map(f => ({ name: f.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' '), url: URL.createObjectURL(f) }));
  MU.fi = 0;
  setSrc('file');
  playFile(0);
});
function ensureFileEl() {
  if (fileEl || !ensureAC()) return fileEl;
  fileEl = new Audio();
  fileEl.preload = 'auto';
  try { ac.createMediaElementSource(fileEl).connect(master); } catch (e) {}
  ['play', 'pause'].forEach(ev => fileEl.addEventListener(ev, () => { if (MU.src === 'file') renderMusic(); }));
  fileEl.addEventListener('ended', () => { if (MU.files.length > 1) playFile(MU.fi + 1); else renderMusic(); });
  fileEl.addEventListener('loadedmetadata', renderProg);
  return fileEl;
}
function playFile(i) {
  if (!MU.files.length || !ensureFileEl()) return;
  MU.fi = (i + MU.files.length) % MU.files.length;
  fileEl.src = MU.files[MU.fi].url;
  fileEl.play().catch(() => toast('Tap play to start your track.'));
  renderMusic();
}
const musicLive = () => (MU.src === 'ambient' && !!amb && amb.running) || (MU.src === 'file' && !!fileEl && !fileEl.paused);
const isPlaying = () => (MU.src === 'spotify' ? MU.drift : musicLive());
const SRC_NAME = { spotify: 'Spotify', ambient: 'Ambient', file: 'File' };
function renderMusic() {
  let title, artist, note;
  if (MU.src === 'spotify') {
    title = 'Spotify'; artist = 'Plays in the Spotify app';
    note = 'Visuals drift on their own here';
  } else if (MU.src === 'ambient') {
    title = 'Slow Water'; artist = 'Built-in ambient sound';
    note = 'The lake follows the music';
  } else {
    const f = MU.files[MU.fi];
    title = f ? f.name : 'No file chosen';
    artist = f ? (MU.files.length > 1 ? `From this device · ${MU.fi + 1} of ${MU.files.length}` : 'From this device') : 'Choose audio files to play';
    note = 'The lake follows the music';
  }
  put('m-title', title); put('m-artist', artist); put('m-note', note); put('m-src', SRC_NAME[MU.src]);
  const on = isPlaying();
  put('m-state', on ? 'Now playing' : 'Paused');
  $$('[data-act="src"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.src === MU.src)));
  $$('[data-act="play"]').forEach(b => {
    b.setAttribute('aria-label', on ? 'Pause' : 'Play');
    const s = b.querySelector('svg'); if (s) s.innerHTML = on ? FI.pause : FI.play;
  });
  ['spotify', 'ambient', 'file'].forEach(k => flag('src-' + k, MU.src === k));
  flag('is-playing', on); flag('file-none', !MU.files.length);
  renderProg();
  if (L && L.onMusic) L.onMusic(on);
}
function renderProg() {
  let cur = 0, frac = 0, durS2 = null;
  if (MU.src === 'ambient') { cur = amb ? amb.elapsed() : 0; frac = amb ? (cur % amb.cycle) / amb.cycle : 0; }
  else if (MU.src === 'file' && fileEl && MU.files.length) { cur = fileEl.currentTime || 0; if (isFinite(fileEl.duration) && fileEl.duration > 0) { durS2 = fileEl.duration; frac = cur / durS2; } }
  const curTxt = MU.src === 'spotify' ? '–:––' : fmt(cur);
  const durTxt = MU.src === 'ambient' ? 'loop' : (durS2 != null ? fmt(durS2) : '–:––');
  put('m-cur', curTxt); put('m-dur', durTxt);
  put('m-curdur', MU.src === 'spotify' ? 'in its own app' : `${curTxt} / ${durTxt}`);
  const lcd = s => pad2(Math.floor(s / 60) % 100) + ':' + pad2(Math.floor(s % 60));
  put('m-lcd-cur', MU.src === 'spotify' ? '--:--' : lcd(cur));
  put('m-lcd-left', MU.src === 'ambient' ? 'LOOP' : durS2 != null ? '-' + lcd(Math.max(0, durS2 - cur)) : MU.src === 'spotify' ? 'OPEN APP' : '--:--');
  prog('music', frac);
  if (L && L.onProg) L.onProg(frac);
}
function setSrc(src) {
  if (MU.src === 'ambient' && src !== 'ambient' && amb) amb.stop();
  if (MU.src === 'file' && src !== 'file' && fileEl) fileEl.pause();
  if (src !== 'spotify') MU.drift = false;
  MU.src = src; store.set('src', src === 'file' ? 'ambient' : src);
  renderMusic();
}
function chooseSrc(src) {
  if (src === MU.src) { if (src === 'file') pickAudio(); return; }
  if (src === 'file' && !MU.files.length) { pickAudio(); return; }
  setSrc(src);
  if (src === 'ambient') { startAmbient(); renderMusic(); }
  if (src === 'file') playFile(MU.fi);
  if (src === 'spotify') toast('Open Spotify beside Lull in Split View. The visuals here drift on their own.');
}
function togglePlay() {
  if (MU.src === 'spotify') MU.drift = !MU.drift;
  else if (MU.src === 'ambient') { if (amb && amb.running) amb.stop(); else startAmbient(); }
  else {
    if (!MU.files.length) { pickAudio(); return; }
    ensureFileEl();
    if (fileEl.paused) { ensureAC(); if (!fileEl.src) playFile(MU.fi); else fileEl.play().catch(() => {}); } else fileEl.pause();
    return;
  }
  renderMusic();
}
function skipTrack(dir) {
  if (MU.src === 'file' && MU.files.length) {
    if (dir < 0 && fileEl && fileEl.currentTime > 3) { fileEl.currentTime = 0; return; }
    playFile(MU.fi + dir);
  } else if (MU.src === 'file') pickAudio();
  else if (MU.src === 'ambient') toast('The ambient sound is one continuous piece.');
  else toast('Skip tracks in the Spotify app.');
}
function seekAt(el, e) {
  const r = el.getBoundingClientRect(), f = clamp((e.clientX - r.left) / (r.width || 1), 0, 1);
  if (MU.src === 'file' && fileEl && isFinite(fileEl.duration)) { fileEl.currentTime = f * fileEl.duration; renderProg(); }
}

/* band levels for the visuals: live for ambient and files, a gentle drift otherwise */
const B = new Float32Array(5), tg = new Float32Array(5), SPEC = new Float32Array(96);
let E = 0;
const RANGES = [[25, 90], [90, 300], [300, 1500], [1500, 5000], [5000, 12000]], GAIN = [1, 1.1, 1.35, 1.8, 2.4];
function updateBands(dt, t) {
  const live = musicLive() && analyser;
  if (live) {
    analyser.getByteFrequencyData(freq);
    const hz = ac.sampleRate / analyser.fftSize;
    RANGES.forEach(([lo, hi], i) => {
      const a = Math.max(1, Math.floor(lo / hz)), b = Math.min(freq.length - 1, Math.ceil(hi / hz));
      let s = 0; for (let j = a; j <= b; j++) s += freq[j];
      tg[i] = Math.min(1, s / (b - a + 1) / 255 * GAIN[i]);
    });
  } else if (MU.src === 'spotify' && MU.drift) {
    for (let i = 0; i < 5; i++) tg[i] = 0.28 + 0.18 * Math.sin(t * (0.45 + i * 0.27) + i * 1.3) + 0.06 * Math.sin(t * 2.1 + i);
  } else {
    for (let i = 0; i < 5; i++) tg[i] = 0.04 + 0.02 * Math.sin(t * 0.7 + i);
  }
  for (let i = 0; i < 5; i++) B[i] += (tg[i] - B[i]) * Math.min(1, dt * (tg[i] > B[i] ? 7 : 2.5));
  E = (B[0] + B[1] + B[2] + B[3] + B[4]) / 5;
}
/* n levels across the spectrum, low to high (log spaced) */
function spectrum(n, t) {
  n = Math.min(n, SPEC.length);
  if (musicLive() && analyser) {
    const hz = ac.sampleRate / analyser.fftSize;
    for (let i = 0; i < n; i++) {
      const f0 = 40 * Math.pow(300, i / n), f1 = 40 * Math.pow(300, (i + 1) / n);
      const a = Math.max(1, Math.floor(f0 / hz)), b = Math.max(a, Math.min(freq.length - 1, Math.ceil(f1 / hz)));
      let s = 0; for (let j = a; j <= b; j++) s += freq[j];
      const v = Math.min(1, s / (b - a + 1) / 255 * (1.05 + i / n * 1.5));
      SPEC[i] += (v - SPEC[i]) * 0.5;
    }
  } else {
    for (let i = 0; i < n; i++) {
      const u = i / n, band = B[Math.min(4, Math.floor(u * 5))];
      SPEC[i] = clamp(band * (0.75 + 0.35 * Math.sin(t * 1.6 + i * 0.7)) + 0.05 * Math.sin(t * 0.9 + i * 1.3), 0, 1);
    }
  }
  return SPEC;
}
