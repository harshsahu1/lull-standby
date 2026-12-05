
/* ================= E · Horizon ================= */
/* sky by hour: 5 sky stops, far hills, near hills, lake top, lake bottom, shore, sun colour, glow, stars */
const HZK = [
  [0, ['#070a14', '#0b1122', '#121a30', '#19213a', '#1e2640'], '#1b2034', '#141829', '#171c2e', '#0b0e18', '#0d101b', '#e9ecf4', 0.12, 1],
  [4.6, ['#090d1b', '#10172b', '#1a2138', '#2a2c46', '#33314b'], '#1e2337', '#161a2c', '#1a1f32', '#0c0f1a', '#0f121e', '#e9ecf4', 0.12, 0.9],
  [6.2, ['#1d2541', '#3e4466', '#8b7792', '#d79a86', '#efbf9b'], '#545a7a', '#393f5c', '#343a56', '#191d2e', '#1c2031', '#f7c9a6', 0.55, 0.15],
  [8.2, ['#4f78ab', '#79a0cb', '#a9c3dc', '#d5e0e6', '#ece6da'], '#6f87a3', '#506682', '#4e6a8c', '#22324a', '#263247', '#fff2da', 0.42, 0],
  [12.5, ['#3d6ea8', '#6797c9', '#9fc0df', '#cfe0eb', '#e4ebea'], '#6c87a6', '#4d6787', '#4b6c92', '#20324d', '#24324a', '#fff6e4', 0.38, 0],
  [15.8, ['#40598a', '#6e83ab', '#ad9fb1', '#e0b89b', '#efcda6'], '#69708f', '#4a506f', '#434a6b', '#1c2133', '#1f2335', '#fbe3c4', 0.5, 0],
  [17.4, ['#232c45', '#454b6b', '#8a7690', '#d2a28a', '#e7bc98'], '#5d6382', '#3e4462', '#363b58', '#1a1e2f', '#1d2132', '#f6dcbf', 0.5, 0.05],
  [18.9, ['#141a2f', '#262c47', '#4a4664', '#7c5e70', '#94707a'], '#363a55', '#272b43', '#262b43', '#121524', '#151827', '#f1c2a8', 0.3, 0.4],
  [20.4, ['#0a0e1c', '#10172b', '#1a2138', '#252a42', '#2c3047'], '#1f2438', '#171b2d', '#1a1f32', '#0c0f1a', '#0e111d', '#e9ecf4', 0.12, 0.9],
  [24, ['#070a14', '#0b1122', '#121a30', '#19213a', '#1e2640'], '#1b2034', '#141829', '#171c2e', '#0b0e18', '#0d101b', '#e9ecf4', 0.12, 1]
];
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function lerpHex(a, b, f) { const x = hexRgb(a), y = hexRgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * f).toString(16).padStart(2, '0')).join(''); }
const HZ_REFL = [64, 44, 28, 16, 8];
function hzStars() {
  let seed = 7, out = '';
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 46; i++) {
    const x = (rnd() * 1180).toFixed(0), y = (rnd() * 400).toFixed(0), r = (0.6 + rnd() * 1.1).toFixed(2), d = (rnd() * 5).toFixed(2);
    out += `<circle class="tw" cx="${x}" cy="${y}" r="${r}" style="fill:var(--text);animation-delay:-${d}s"/>`;
  }
  return out;
}
/* ripples across the lake: base y, amplitude, stroke width, opacity, phase, speed */
const HZ_WAVES = [[622, 4, 1, 0.18, 2.1, 0.7], [647, 6, 1, 0.26, 1.3, 0.8], [673, 9, 1.1, 0.4, 0.6, 0.9], [701, 16, 1.6, 0.8, 0, 1], [705, 11, 1, 0.35, 1.7, 0.8], [737, 10, 1.1, 0.3, 2.6, 0.9], [773, 8, 1, 0.2, 3.4, 0.75]];
function hzWave(t, off, amp, base) {
  const x0 = 0, x1 = 1180;
  let d = '';
  for (let x = x0, i = 0; x <= x1; x += 12, i++) {
    const u = (x - x0) / (x1 - x0), env = Math.min(1, x / 90);
    const y = base + env * amp * (
      Math.sin(u * 9 + t * 0.9 + off) * (0.2 + B[1] * 0.75) +
      Math.sin(u * 21 - t * 1.3 + off * 2) * B[2] * 0.45 +
      Math.sin(u * 43 + t * 2) * B[3] * 0.25);
    d += (i ? 'L' : 'M') + x + ' ' + y.toFixed(1);
  }
  return d;
}
defineLook('horizon', {
  letter: 'E', name: 'Horizon', blurb: 'A landscape that follows the time of day. The lake moves with the music.',
  clock24: false,
  reader: { base: 19, lh: 1.58, gap: 56, cols: w => (w >= 900 ? 2 : 1) },
  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true"><defs><linearGradient id="thzSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232c45"/><stop offset=".32" stop-color="#454b6b"/><stop offset=".5" stop-color="#8a7690"/><stop offset=".62" stop-color="#d2a28a"/><stop offset=".68" stop-color="#e7bc98"/></linearGradient></defs><rect width="160" height="100" fill="url(#thzSky)"/><circle cx="92" cy="58" r="6" fill="#f6dcbf"/><path d="M0 62 C 30 56 60 60 90 60 C 120 59 140 57 160 60 L160 100 L0 100 Z" fill="#5d6382"/><path d="M0 69 C 40 65 80 68 110 68 C 130 68 150 70 160 69 L160 100 L0 100 Z" fill="#3e4462"/><rect y="73" width="160" height="27" fill="#2a2f48"/><path d="M64 86 C 72 84 78 88 86 86 S 100 84 108 86 S 124 88 160 86" stroke="#f4d7b8" stroke-width="1" fill="none"/><text x="8" y="24" fill="#f6f1ec" font-size="20" font-family="Futura,Avenir,sans-serif" font-weight="300">4:47</text><g fill="rgba(16,18,30,.66)"><rect x="112" y="6" width="42" height="36" rx="5"/><rect x="112" y="45" width="42" height="18" rx="5"/><rect x="112" y="66" width="42" height="18" rx="5"/><rect x="6" y="74" width="70" height="20" rx="5"/></g><g fill="#c8c2cc"><rect x="117" y="13" width="28" height="2" rx="1"/><rect x="117" y="20" width="32" height="2" rx="1"/><rect x="117" y="27" width="25" height="2" rx="1"/><rect x="11" y="80" width="56" height="2" rx="1"/><rect x="11" y="86" width="50" height="2" rx="1"/></g><circle cx="118" cy="14" r="1.6" fill="#f0c27a"/></svg>`,
  html() {
    const refl = HZ_REFL.map((w, i) => `<line x1="${700 - w / 2}" y1="${610 + i * 12}" x2="${700 + w / 2}" y2="${610 + i * 12}" stroke-width="${(3 - i * 0.45).toFixed(2)}"/>`).join('');
    return `<div class="hz">
  <svg class="hz-scene" viewBox="0 0 1180 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="hzSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" data-sk/><stop offset=".32" data-sk/><stop offset=".5" data-sk/><stop offset=".6" data-sk/><stop offset=".66" data-sk/></linearGradient>
      <radialGradient id="hzGlow" cx=".5" cy=".5" r=".5"><stop offset="0" data-gl stop-opacity=".55"/><stop offset="1" data-gl stop-opacity="0"/></radialGradient>
      <linearGradient id="hzLake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" data-lk/><stop offset="1" data-lk/></linearGradient>
    </defs>
    <rect width="1180" height="820" fill="url(#hzSky)"/>
    <g data-stars opacity="0">${hzStars()}</g>
    <circle data-glow cx="700" cy="470" r="210" fill="url(#hzGlow)"/>
    <circle data-sun cx="700" cy="470" r="46"/>
    <path data-h1 d="M0 505 C 110 472 210 480 320 496 C 430 512 520 474 640 482 C 700 486 760 500 820 498 C 900 495 960 470 1040 476 C 1110 481 1150 490 1180 492 L1180 820 L0 820 Z"/>
    <path data-h2 d="M0 562 C 130 536 250 548 370 562 C 500 577 600 548 730 556 C 860 564 960 590 1080 574 C 1130 567 1160 565 1180 566 L1180 820 L0 820 Z"/>
    <rect x="0" y="598" width="1180" height="222" fill="url(#hzLake)"/>
    <g data-refl stroke-linecap="round" style="stroke:var(--acc)">${refl}</g>
    <g fill="none" stroke-linejoin="round" style="stroke:var(--acc)">${HZ_WAVES.map(w => `<path data-w stroke-width="${w[2]}" opacity="${w[3]}"/>`).join('')}</g>
    <path data-shore d="M0 640 C 100 618 190 624 280 642 C 360 658 420 688 470 720 L470 820 L0 820 Z"/>
  </svg>
  <div class="hz-ui">
    <section class="hz-time" data-panel="time" aria-label="Time">
      <button type="button" class="hz-clock" data-act="clock" aria-label="Switch between 12 and 24 hour time"><span data-b="t-h"></span>:<span data-b="t-m"></span><small data-b="t-ap"></small></button>
      <div class="hz-date" data-b="daydate"></div>
      <div class="hz-pill"><i></i><span data-b="s-summary"></span></div>
      <div class="hz-rb" data-fade>
        <button type="button" class="hz-ib" data-act="night" aria-pressed="false" aria-label="Night dim" title="Night dim">${svg(IC.moon)}</button>
        <button type="button" class="hz-ib" data-act="awake" aria-pressed="false" aria-label="Keep the screen awake" title="Keep awake">${svg(IC.eye)}</button>
        <button type="button" class="hz-ib" data-act="full" aria-label="Fullscreen" title="Fullscreen">${svg(IC.full)}</button>
        <button type="button" class="hz-ib" data-act="breathe" aria-label="Breathe" title="Breathe">${svg(IC.wind)}</button>
        <button type="button" class="hz-ib" data-act="settings" aria-label="Looks and settings" title="Looks and settings">${svg(IC.looks)}</button>
      </div>
    </section>
    <div class="hz-cards">
      <section class="hz-card hz-sess" data-panel="sessions" aria-label="Claude sessions">
        <div class="hz-ch"><h2>Claude sessions <span class="hz-ex">· examples</span></h2><span class="hz-attn" data-b="s-needs"></span></div>
        <ul class="hz-list" data-list="sessions"></ul>
      </section>
      <section class="hz-card hz-mus" data-panel="music" aria-label="Music">
        <div class="hz-ch"><div class="hz-srcs" role="group" aria-label="Music source"><button type="button" data-act="src" data-src="spotify">Spotify</button><button type="button" data-act="src" data-src="ambient">Ambient</button><button type="button" data-act="src" data-src="file">File</button></div><span data-b="m-curdur"></span></div>
        <div><div class="hz-mt" data-b="m-title"></div><div class="hz-ma"><span data-b="m-artist"></span><a data-only="spotify" href="https://open.spotify.com" target="_blank" rel="noopener noreferrer">Open Spotify</a><button type="button" data-only="file" data-act="pick-audio">Choose files</button></div></div>
        <div class="hz-prog" data-p="music" data-act="seek"><i></i></div>
        <div class="hz-tr"><button type="button" class="hz-ib fill" data-act="prev" aria-label="Previous track">${svg(FI.prev)}</button><button type="button" class="hz-ib fill hz-play" data-act="play" aria-label="Play">${svg(FI.play)}</button><button type="button" class="hz-ib fill" data-act="next" aria-label="Next track">${svg(FI.next)}</button><span class="hz-note" data-b="m-note"></span></div>
      </section>
      <section class="hz-card hz-focus" data-panel="focus" aria-label="Focus timer and next reminder">
        <div class="hz-ch"><h2>Focus</h2><span data-b="f-blocks"></span></div>
        <div class="hz-frow">
          <div class="hz-ring"><svg viewBox="0 0 72 72" aria-hidden="true"><circle class="trk" cx="36" cy="36" r="32"/><circle class="val" data-ring cx="36" cy="36" r="32"/></svg><span data-b="f-time"></span></div>
          <div class="hz-fi"><button type="button" data-act="intent" data-b="f-intent"></button><div><span data-b="eye-s"></span> <button type="button" class="hz-u" data-act="eye-done" data-only="due">Done</button></div></div>
          <button type="button" class="hz-btn" data-act="focus-go" data-b="f-go">Start</button>
        </div>
        <div class="hz-sep" aria-hidden="true"></div>
        <button type="button" class="hz-next" data-act="next-edit"><span><span class="hz-lab">Next</span><span data-b="n-what"></span></span><span data-b="n-in"></span></button>
      </section>
    </div>
    <section class="hz-card hz-read" data-panel="reader" aria-label="Reader">
      <div class="hz-ch"><h2><span data-b="rd-title"></span> · <span data-b="rd-ch"></span></h2>
        <div class="hz-racts"><span data-b="rd-pagepct"></span>
          <button type="button" class="hz-ib" data-act="rd-prev" aria-label="Previous page">${svg(IC.left)}</button>
          <button type="button" class="hz-ib" data-act="rd-next" aria-label="Next page">${svg(IC.right)}</button>
          <button type="button" class="hz-ib" data-act="library" aria-label="Books and contents" title="Books and contents">${svg(IC.book)}</button>
          <button type="button" class="hz-ib" data-act="zoom" data-z="reader" data-zname="the reader" aria-label="Expand the reader" title="Expand">${svg(IC.expand)}</button>
        </div>
      </div>
      <div class="hz-view" data-rd-view tabindex="0" role="region" aria-label="Book page. Tap the right side for the next page."><div class="rd-flow hz-flow" data-rd-flow lang="en"></div></div>
    </section>
  </div>
</div>`;
  },
  sessions(list, c, now) {
    const ul = $('[data-list="sessions"]', board);
    if (!ul) return;
    const t = s => (s.tile ? sTime(s, now) : s.status === 'working' ? dur(now - s.start) : s.status === 'needs' ? dur(now - s.last) : s.status);
    ul.innerHTML = list.map(s => `<li class="st-${s.status}"><button type="button" class="hz-row" data-act="sess" data-sid="${s.id}"><span class="hz-dot" aria-hidden="true"></span><span class="hz-st">${esc(s.title)}</span><span class="hz-stime">${esc(t(s))}</span><span class="hz-ss">${esc(s.repo)} · ${esc(s.status === 'needs' ? s.branch : lc(s.now))}</span>${s.status === 'needs' ? `<span class="hz-sask">${esc(sWhat(s))}</span>` : ''}</button></li>`).join('');
  },
  onFocus(frac) { const r = $('[data-ring]', board); if (r) r.style.strokeDashoffset = (201.06 * (1 - frac)).toFixed(2); },
  mount() {
    const q = s => $(s, board);
    this.el = { sk: $$('[data-sk]', board), gl: $$('[data-gl]', board), lk: $$('[data-lk]', board), stars: q('[data-stars]'), glow: q('[data-glow]'), sun: q('[data-sun]'), h1: q('[data-h1]'), h2: q('[data-h2]'), shore: q('[data-shore]'), refl: q('[data-refl]'), rl: $$('[data-refl] line', board), ws: $$('[data-w]', board) };
    this.glowBase = 0.5; this.reflBase = 0; this.acc = 0;
    this.onResize = () => this.onMinute(new Date());
    addEventListener('resize', this.onResize);
  },
  unmount() { if (this.onResize) removeEventListener('resize', this.onResize); this.onResize = null; },
  onMinute(d) {
    const e = this.el; if (!e) return;
    const h = d.getHours() + d.getMinutes() / 60;
    let i = 0;
    while (i < HZK.length - 2 && HZK[i + 1][0] <= h) i++;
    const a = HZK[i], b = HZK[i + 1], f = clamp((h - a[0]) / ((b[0] - a[0]) || 1), 0, 1), mix = (x, y) => lerpHex(x, y, f);
    e.sk.forEach((st, k) => st.setAttribute('stop-color', mix(a[1][k], b[1][k])));
    e.h1.setAttribute('fill', mix(a[2], b[2])); e.h2.setAttribute('fill', mix(a[3], b[3]));
    e.lk[0].setAttribute('stop-color', mix(a[4], b[4])); e.lk[1].setAttribute('stop-color', mix(a[5], b[5]));
    e.shore.setAttribute('fill', mix(a[6], b[6]));
    const col = mix(a[7], b[7]);
    e.gl.forEach(st => st.setAttribute('stop-color', col));
    e.stars.setAttribute('opacity', (a[9] + (b[9] - a[9]) * f).toFixed(2));
    const isSun = h >= 6 && h < 18.6;
    const p = isSun ? (h - 6) / 12.6 : (((h - 18.6) + 24) % 24) / 11.4;
    // On a tall screen the scene is cropped at the sides, so a high arc would put the sun behind the clock.
    const tall = innerHeight > innerWidth;
    const x = 150 + p * 640, y = 505 - Math.sin(p * Math.PI) * (isSun ? (tall ? 230 : 400) : (tall ? 210 : 360)), r = isSun ? 46 : 26;
    e.sun.setAttribute('cx', x.toFixed(1)); e.sun.setAttribute('cy', y.toFixed(1)); e.sun.setAttribute('r', r); e.sun.setAttribute('fill', col);
    e.glow.setAttribute('cx', x.toFixed(1)); e.glow.setAttribute('cy', y.toFixed(1)); e.glow.setAttribute('r', isSun ? 210 : 120);
    this.glowBase = isSun ? a[8] + (b[8] - a[8]) * f : 0.35;
    this.reflBase = clamp((y - 300) / 180, 0, 1) * (isSun ? 0.55 : 0.3);
    e.rl.forEach((ln, k) => { const w = HZ_REFL[k] * (isSun ? 1 : 0.6); ln.setAttribute('x1', (x - w / 2).toFixed(1)); ln.setAttribute('x2', (x + w / 2).toFixed(1)); });
    this.frame(0, 1, performance.now() / 1000, true);
  },
  frame(t, dt, now, force) {
    const e = this.el; if (!e) return;
    this.acc += dt;
    if (!force && this.acc < 1 / 30) return;
    this.acc = 0;
    e.ws.forEach((p, k) => { const w = HZ_WAVES[k]; p.setAttribute('d', hzWave(t * w[5], w[4], w[1], w[0])); });
    e.glow.setAttribute('opacity', clamp(this.glowBase / 0.5 * (0.8 + E * 0.6), 0, 1).toFixed(3));
    e.refl.setAttribute('opacity', this.reflBase.toFixed(3));
    if (!reduce) e.rl.forEach((ln, k) => ln.setAttribute('opacity', (0.55 + 0.45 * Math.sin(now * 1.3 + k * 1.1)).toFixed(2)));
  }
});
