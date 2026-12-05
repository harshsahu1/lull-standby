
/* ================= A · Stillwater ================= */
function drawWave(g, W, H, t, cA, cF) {
  if (!g || !W || !H) return;
  g.clearRect(0, 0, W, H);
  const mid = H / 2;
  for (let L2 = 1; L2 >= 0; L2--) {
    g.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const u = x / W, env = Math.sin(Math.PI * u);
      const y = mid + env * H * 0.42 * (L2 ? 0.55 : 1) * (
        Math.sin(u * 7 + t * 0.9 + L2) * (0.15 + B[1] * 0.55) +
        Math.sin(u * 17 - t * 1.3 + L2 * 2) * B[2] * 0.3 +
        Math.sin(u * 37 + t * 1.9) * B[3] * 0.18);
      if (x) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.strokeStyle = L2 ? cF : cA; g.lineWidth = L2 ? 1 : 1.6; g.globalAlpha = L2 ? 0.55 : 1;
    g.stroke();
  }
  g.globalAlpha = 1;
}
const SW = { open: new Set(), shut: new Set() };
const swOpen = s => (s.status === 'needs' ? !SW.shut.has(s.id) : SW.open.has(s.id));
function swDetail(s) {
  if (s.status === 'needs' && s.ask) {
    return `<div class="sw-sdet"><div class="sw-ask"><button type="button" class="sw-btn sw-pri" data-act="ans" data-sid="${s.id}" data-ans="once">Allow once</button><button type="button" class="sw-btn" data-act="ans" data-sid="${s.id}" data-ans="always">Always</button><button type="button" class="sw-btn" data-act="ans" data-sid="${s.id}" data-ans="deny">Deny</button></div></div>`;
  }
  return `<div class="sw-sdet"><ol class="sw-log">${s.log.slice(0, 3).map(([t, x]) => `<li><time>${hm(new Date(t))}</time>${esc(x)}</li>`).join('')}</ol>
    <div class="sw-ctx"><span>Context</span><div class="sw-meter"><i style="width:${s.ctx}%"></i></div><span>${s.ctx}%</span></div></div>`;
}
defineLook('stillwater', {
  letter: 'A', name: 'Stillwater', blurb: 'Quiet matte panels in three columns. Follows light and dark mode.',
  clock24: false,
  reader: { base: 17, lh: 1.59, gap: 56 },
  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" fill="#101315"/><g fill="#171b1e"><rect x="6" y="6" width="42" height="27" rx="4"/><rect x="6" y="37" width="42" height="28" rx="4"/><rect x="6" y="69" width="42" height="25" rx="4"/><rect x="52" y="6" width="55" height="59" rx="4"/><rect x="52" y="69" width="55" height="25" rx="4"/></g><rect x="111" y="6" width="43" height="88" rx="4" fill="#1a1e21"/><text x="11" y="25" fill="#d9e0dc" font-size="13" font-family="Georgia,serif">4:47</text><circle cx="59" cy="15" r="2.2" fill="#d4ab69"/><g fill="#8cb39b"><circle cx="59" cy="27" r="2.2"/><circle cx="59" cy="39" r="2.2"/><circle cx="27" cy="51" r="9" fill="none" stroke="#8cb39b" stroke-width="2"/></g><g fill="#38403b"><rect x="64" y="14" width="30" height="2.4" rx="1"/><rect x="64" y="26" width="34" height="2.4" rx="1"/><rect x="64" y="38" width="26" height="2.4" rx="1"/></g><path d="M58 82 C 66 76 72 88 80 82 S 94 76 101 82" stroke="#8cb39b" stroke-width="1.4" fill="none"/><g fill="#4a534e"><rect x="117" y="18" width="31" height="2" rx="1"/><rect x="117" y="24" width="29" height="2" rx="1"/><rect x="117" y="30" width="31" height="2" rx="1"/><rect x="117" y="36" width="25" height="2" rx="1"/><rect x="117" y="42" width="31" height="2" rx="1"/><rect x="117" y="48" width="28" height="2" rx="1"/></g></svg>`,
  html() {
    return `<div class="sw">
  <section class="sw-p sw-time" data-panel="time" aria-label="Time">
    <div class="sw-ph"><h2 data-b="day"></h2>
      <div class="sw-acts" data-fade>
        <button type="button" class="sw-ib" data-act="night" aria-pressed="false" aria-label="Night dim" title="Night dim">${svg(IC.moon)}</button>
        <button type="button" class="sw-ib" data-act="awake" aria-pressed="false" aria-label="Keep the screen awake" title="Keep awake">${svg(IC.eye)}</button>
        <button type="button" class="sw-ib" data-act="full" aria-label="Fullscreen" title="Fullscreen">${svg(IC.full)}</button>
        <button type="button" class="sw-ib" data-act="settings" aria-label="Looks and settings" title="Looks and settings">${svg(IC.looks)}</button>
      </div>
    </div>
    <button type="button" class="sw-clock" data-act="clock" aria-label="Switch between 12 and 24 hour time"><span data-b="t-h"></span><span class="sw-colon">:</span><span data-b="t-m"></span><small data-b="t-ap"></small></button>
    <div class="sw-date"><span data-b="date"></span><span class="sw-mono" data-b="wk"></span></div>
    <p class="sw-sum"><i></i><span data-b="s-summary"></span></p>
  </section>

  <section class="sw-p sw-focus" data-panel="focus" aria-label="Focus timer">
    <div class="sw-ph"><h2>Focus</h2><span class="sw-state" data-b="f-state" data-only="frun"></span><button type="button" class="sw-chip" data-act="focus-len" data-only="fidle" aria-label="Change block length"><span data-b="f-len"></span></button></div>
    <div class="sw-fbody">
      <div class="sw-ring"><svg viewBox="0 0 96 96" aria-hidden="true"><circle class="trk" cx="48" cy="48" r="42"/><circle class="val" data-ring cx="48" cy="48" r="42"/></svg><output data-b="f-time"></output></div>
      <div class="sw-fside">
        <label class="sw-lab" for="swIntent">Working on</label>
        <input id="swIntent" type="text" class="sw-intent" data-intent maxlength="64" autocomplete="off" placeholder="Name this block">
        <div class="sw-row"><button type="button" class="sw-btn" data-act="focus-go" data-b="f-go">Start</button><button type="button" class="sw-ib" data-act="focus-reset" aria-label="Reset timer" title="Reset">${svg(IC.reset)}</button></div>
        <div class="sw-blocks" data-list="blocks"></div>
      </div>
    </div>
  </section>

  <section class="sw-p sw-breathe" data-panel="breathe" aria-label="Breathing guide">
    <div class="sw-ph"><h2>Breathe</h2><div class="sw-seg" role="group" aria-label="Breathing pattern"><button type="button" data-act="br-pat" data-pat="box">Box</button><button type="button" data-act="br-pat" data-pat="478">4-7-8</button><button type="button" data-act="br-pat" data-pat="even">Even</button></div></div>
    <div class="sw-bbody">
      <div class="sw-orbw"><div class="sw-orb" data-orb></div><span class="sw-orbn" data-b="br-n" aria-hidden="true"></span></div>
      <div class="sw-btxt"><b data-b="br-phase"></b><span data-b="br-hint"></span><button type="button" class="sw-btn sw-pri" data-act="br-go" data-inline data-b="br-go">Start</button></div>
    </div>
    <div class="sw-eye"><span data-b="eye"></span><button type="button" class="sw-btn" data-act="eye-done" data-only="due">Done</button></div>
  </section>

  <section class="sw-p sw-sess" data-panel="sessions" aria-label="Claude sessions">
    <div class="sw-ph"><h2>Claude sessions</h2><div class="sw-acts" data-fade><span class="sw-tag">Examples</span><button type="button" class="sw-ib" data-act="zoom" data-z="sessions" data-zname="Claude sessions" aria-label="Expand Claude sessions" title="Expand">${svg(IC.expand)}</button></div></div>
    <div class="sw-pills" data-list="pills"></div>
    <ul class="sw-list" data-list="sessions"></ul>
  </section>

  <section class="sw-p sw-music" data-panel="music" aria-label="Music">
    <div class="sw-ph"><h2>Music</h2><div class="sw-seg" role="group" aria-label="Music source"><button type="button" data-act="src" data-src="spotify">Spotify</button><button type="button" data-act="src" data-src="ambient">Ambient</button><button type="button" data-act="src" data-src="file">File</button></div></div>
    <div class="sw-np"><div class="sw-art" aria-hidden="true"></div><div style="min-width:0"><div class="sw-npt" data-b="m-title"></div><div class="sw-npa"><span data-b="m-artist"></span><a data-only="spotify" href="https://open.spotify.com" target="_blank" rel="noopener noreferrer">Open Spotify</a><button type="button" data-only="file" data-act="pick-audio">Choose files</button></div></div></div>
    <canvas class="sw-wave" data-wave aria-hidden="true"></canvas>
    <div class="sw-ctl"><span data-b="m-cur"></span><div class="sw-prog" data-p="music" data-act="seek"><i></i></div><span data-b="m-dur"></span>
      <div class="sw-tr"><button type="button" class="sw-ib fill" data-act="prev" aria-label="Previous track">${svg(FI.prev)}</button><button type="button" class="sw-ib fill sw-play" data-act="play" aria-label="Play">${svg(FI.play)}</button><button type="button" class="sw-ib fill" data-act="next" aria-label="Next track">${svg(FI.next)}</button></div>
    </div>
  </section>

  <section class="sw-p sw-read" data-panel="reader" aria-label="Reader">
    <div class="sw-ph"><h2>Reader</h2><div class="sw-acts" data-fade>
      <button type="button" class="sw-ib" data-act="rd-size" data-d="-1" aria-label="Smaller text" title="Smaller text">A−</button>
      <button type="button" class="sw-ib" data-act="rd-size" data-d="1" aria-label="Larger text" title="Larger text">A+</button>
      <button type="button" class="sw-ib" data-act="library" aria-label="Books and contents" title="Books and contents">${svg(IC.book)}</button>
      <button type="button" class="sw-ib" data-act="zoom" data-z="reader" data-zname="the reader" aria-label="Expand the reader" title="Expand">${svg(IC.expand)}</button>
    </div></div>
    <div class="sw-rhead"><div class="sw-rtitle"><span data-b="rd-title"></span><span class="sw-tag" data-only="sample">Sample</span></div><div class="sw-rsub" data-b="rd-author"></div></div>
    <div class="sw-rview" data-rd-view tabindex="0" role="region" aria-label="Book page. Tap the right side for the next page."><div class="rd-flow" data-rd-flow lang="en"></div></div>
    <div class="sw-rfoot"><button type="button" class="sw-ib" data-act="rd-prev" aria-label="Previous page">${svg(IC.left)}</button><span data-b="rd-pos"></span><div class="sw-rbar" data-p="read"><i></i></div><span data-b="rd-pct"></span><button type="button" class="sw-ib" data-act="rd-next" aria-label="Next page">${svg(IC.right)}</button></div>
  </section>
</div>`;
  },
  sessions(list, c, now) {
    const pills = $('[data-list="pills"]', board);
    if (pills) pills.innerHTML = ['needs', 'working', 'done', 'idle'].filter(k => c[k]).map(k => `<span class="sw-pill p-${k}"><i></i>${c[k]} ${k === 'needs' ? (c[k] === 1 ? 'needs you' : 'need you') : LABEL[k].toLowerCase()}</span>`).join('');
    const ul = $('[data-list="sessions"]', board);
    if (!ul) return;
    const foc = document.activeElement && ul.contains(document.activeElement) ? document.activeElement.dataset.sid : null;
    ul.innerHTML = list.map(s => {
      const open = swOpen(s), showNow = s.status === 'working' || s.status === 'needs';
      return `<li class="sw-srow st-${s.status}"><button type="button" class="sw-sbtn" data-act="sess" data-sid="${s.id}" aria-expanded="${open}"><span class="sw-dot" aria-hidden="true"></span><span class="sw-stt">${esc(s.title)}</span><span class="sw-sst">${LABEL[s.status]}</span><span class="sw-smeta">${esc(s.repo)} · ${esc(s.branch)}</span><span class="sw-stime">${esc(sTime(s, now))}</span>${showNow ? `<span class="sw-snow">${esc(sWhat(s))}</span>` : ''}</button>${open ? swDetail(s) : ''}</li>`;
    }).join('');
    if (foc) { const b = $(`[data-act="sess"][data-sid="${foc}"]`, ul); if (b) b.focus({ preventScroll: true }); }
  },
  onSessionTap(id) {
    const s = sessById(id); if (!s) return;
    if (swOpen(s)) { SW.open.delete(id); SW.shut.add(id); } else { SW.shut.delete(id); SW.open.add(id); }
    renderSessions();
  },
  onFocus(frac) { const r = $('[data-ring]', board); if (r) r.style.strokeDashoffset = (263.89 * (1 - frac)).toFixed(2); },
  mount() {
    this.cv = $('[data-wave]', board); this.g = this.cv.getContext('2d');
    this.size = () => { const cv = this.cv, dpr = Math.min(window.devicePixelRatio || 1, 2); this.W = cv.clientWidth; this.H = cv.clientHeight; cv.width = Math.max(1, Math.round(this.W * dpr)); cv.height = Math.max(1, Math.round(this.H * dpr)); this.g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    if (window.ResizeObserver) { this.ro = new ResizeObserver(this.size); this.ro.observe(this.cv); }
    this.size(); this.onScheme();
  },
  unmount() { if (this.ro) this.ro.disconnect(); this.ro = null; },
  onScheme() { this.cA = cssVar('--acc') || '#8cb39b'; this.cF = cssVar('--faint') || '#8a958f'; },
  frame(t) { drawWave(this.g, this.W, this.H, t, this.cA, this.cF); }
});
