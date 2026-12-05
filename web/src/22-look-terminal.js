
/* ================= C · Terminal Garden ================= */
const TM_G = { needs: '▲', working: '●', done: '✓', idle: '○' };
const TM_BLK = '▁▂▃▄▅▆▇█';
const TM = { sel: null };
function tmCurrent(list) {
  const s = TM.sel && sessById(TM.sel);
  return s || list.find(x => x.status === 'needs') || list[0] || null;
}
defineLook('terminal', {
  letter: 'C', name: 'Terminal Garden', blurb: 'Split panes in one monospace font. Answer a waiting session with y, a or n.',
  clock24: true,
  reader: { base: 13.5, lh: 1.63, gap: 48 },
  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" fill="#16140f"/><g fill="none" stroke="#3b362c"><rect x="5.5" y="5.5" width="149" height="80"/><path d="M95.5 5.5v80M5.5 52.5h90M95.5 28.5h59M95.5 64.5h59"/></g><g fill="#dcae62"><rect x="10" y="12" width="4" height="4"/><rect x="18" y="12" width="40" height="3" rx="1"/></g><g fill="#98b38c"><circle cx="12" cy="24" r="2"/><circle cx="12" cy="34" r="2"/></g><g fill="#a39a87"><rect x="18" y="23" width="44" height="2.4" rx="1"/><rect x="18" y="33" width="38" height="2.4" rx="1"/><rect x="18" y="43" width="30" height="2.4" rx="1"/><rect x="10" y="58" width="60" height="2.4" rx="1"/><rect x="10" y="64" width="52" height="2.4" rx="1"/></g><rect x="10" y="71" width="16" height="8" fill="#dcae62"/><rect x="29" y="71" width="16" height="8" fill="none" stroke="#dcae62"/><text x="100" y="22" fill="#ddd4c2" font-size="12" font-family="Menlo,monospace">16:47</text><g fill="#ddd4c2" opacity=".75"><rect x="100" y="34" width="48" height="2" rx="1"/><rect x="100" y="40" width="50" height="2" rx="1"/><rect x="100" y="46" width="44" height="2" rx="1"/><rect x="100" y="52" width="48" height="2" rx="1"/></g><path d="M100 78v-3M103 78v-6M106 78v-8M109 78v-5M112 78v-9M115 78v-6M118 78v-3M121 78v-7M124 78v-5" stroke="#98b38c" stroke-width="2"/><rect x="5" y="89" width="14" height="8" fill="#98b38c"/><rect x="21" y="89" width="22" height="8" fill="#2a2620"/></svg>`,
  html() {
    const win = (z, label, name) => `<button type="button" data-act="zoom" data-z="${z}" aria-pressed="false"${name ? ` aria-label="Show ${name} full screen"` : ' aria-label="Show the whole board"'}>${label}</button>`;
    return `<div class="tm">
  <div class="tm-panes">
    <div class="tm-col tm-colL">
      <section class="tm-pane tm-sess" data-panel="sessions" aria-label="Claude sessions">
        <div class="tm-h"><span><span class="tm-g">claude</span> ▸ sessions <span class="tm-dim">· examples</span></span><span data-b="s-c-head"></span></div>
        <div class="tm-tw"><table class="tm-t" data-list="sessions"></table></div>
      </section>
      <section class="tm-pane tm-wait" data-panel="detail" aria-label="Selected session"><div class="tm-detail" data-list="detail"></div></section>
    </div>
    <div class="tm-col tm-colR">
      <section class="tm-pane tm-time" data-panel="time" aria-label="Time">
        <div class="tm-h"><span>time</span><span data-b="c-date"></span></div>
        <button type="button" class="tm-clock" data-act="clock" aria-label="Switch between 12 and 24 hour time"><span data-b="t-h"></span>:<span data-b="t-m"></span><span class="tm-sec">:<span data-b="t-s"></span> <span class="tm-lc" data-b="t-ap"></span></span></button>
        <div class="tm-h"><span data-b="c-wk"></span><button type="button" class="tm-next tm-lc" data-act="next-edit">next <span class="tm-hi" data-b="n-what"></span> · <span data-b="n-in-s"></span></button></div>
      </section>
      <section class="tm-pane tm-read" data-panel="reader" aria-label="Reader">
        <div class="tm-h"><button type="button" class="tm-link" data-act="library" aria-label="Books and contents">less ~/books/<span data-b="rd-file"></span></button><span class="tm-lc" data-b="rd-ch"></span></div>
        <div class="tm-view" data-rd-view tabindex="0" role="region" aria-label="Book page. Tap the right side for the next page."><div class="rd-flow tm-flow" data-rd-flow lang="en"></div></div>
        <div class="tm-rf"><button type="button" class="tm-b" data-act="rd-prev">‹ prev</button><span class="tm-status" data-b="rd-status"></span><button type="button" class="tm-b" data-act="rd-next">next ›</button></div>
      </section>
      <section class="tm-pane tm-mus" data-panel="music" aria-label="Music and focus">
        <div class="tm-h"><span class="tm-srcs" role="group" aria-label="Music source">♪ <button type="button" data-act="src" data-src="spotify">spotify</button><button type="button" data-act="src" data-src="ambient">ambient</button><button type="button" data-act="src" data-src="file">file</button></span><span data-b="m-curdur"></span></div>
        <div class="tm-np"><span data-b="m-title"></span><span class="tm-dim"> — <span data-b="m-artist"></span></span><a data-only="spotify" href="https://open.spotify.com" target="_blank" rel="noopener noreferrer">open spotify</a><button type="button" data-only="file" data-act="pick-audio">choose files</button></div>
        <div class="tm-spec" data-spec aria-hidden="true"></div>
        <div class="tm-tr"><button type="button" class="tm-ib" data-act="prev" aria-label="Previous track">${svg(FI.prev)}</button><button type="button" class="tm-ib tm-play" data-act="play" aria-label="Play">${svg(FI.play)}</button><button type="button" class="tm-ib" data-act="next" aria-label="Next track">${svg(FI.next)}</button><span class="tm-mbar" data-mbar data-act="seek" aria-hidden="true"></span></div>
        <div class="tm-frow"><span>focus <span class="tm-bar" data-fbar aria-hidden="true"></span> <span data-b="f-time"></span></span><span class="tm-dim" data-b="f-blocks"></span></div>
        <div class="tm-irow"><button type="button" data-act="intent">└ <span data-b="f-intent"></span></button><span class="tm-fb"><button type="button" class="tm-b tm-lc" data-act="focus-go" data-b="f-go">Start</button><button type="button" class="tm-b" data-act="focus-reset" data-only="frun">reset</button></span></div>
      </section>
    </div>
  </div>
  <nav class="tm-bottom" aria-label="Windows">
    <div class="tm-wins"><span class="tm-badge">lull</span>${win('', '0:board')}${win('sessions', '1:sessions', 'Claude sessions')}${win('reader', '2:reader', 'the reader')}${win('music', '3:music', 'music')}<button type="button" data-act="breathe">4:breathe</button><button type="button" data-act="settings">5:settings</button></div>
    <div class="tm-stat" data-list="tmstat"></div>
  </nav>
</div>`;
  },
  sessions(list, c, now) {
    const cur = tmCurrent(list);
    const t = $('[data-list="sessions"]', board);
    if (t) {
      t.innerHTML = '<thead><tr><th scope="col">st</th><th scope="col">session</th><th scope="col" class="tm-hide-s">repo:branch</th><th scope="col" class="r">time</th></tr></thead>' + list.map(s => {
        const sub = s.status === 'needs' && s.ask ? `waiting for you: run ${s.ask.cmd}?` : lc(s.now);
        return `<tbody class="st-${s.status}${cur && s.id === cur.id ? ' sel' : ''}" data-act="sess" data-sid="${s.id}"><tr class="top"><td class="g" aria-label="${LABEL[s.status]}">${TM_G[s.status]}</td><td><button type="button" class="tm-sb" data-act="sess" data-sid="${s.id}">${esc(s.title)}</button></td><td class="tm-dim tm-hide-s">${esc(s.repo)}:${esc(s.branch)}</td><td class="r">${esc(sTimeS(s, now))}</td></tr><tr class="sub"><td></td><td colspan="3">└ ${esc(sub)}</td></tr></tbody>`;
      }).join('');
    }
    const d = $('[data-list="detail"]', board);
    if (d) {
      const s = cur;
      if (!s) { d.innerHTML = `<div class="tm-h"><span>no sessions</span></div><p class="tm-quiet">└ ${NAT.on ? 'nothing pinned yet' : 'nothing running'}</p>`; }
      else {
        const head = `<div class="tm-h"><span><span class="tm-hi">${esc(s.repo)}</span> ▸ ${esc(s.branch)}</span><span class="${s.status === 'needs' ? 'tm-attn' : ''}">${s.status === 'needs' ? 'waiting ' + esc(sTimeS(s, now)) : esc(LABEL[s.status].toLowerCase() + ' · ' + sTimeS(s, now))}</span></div>`;
        const lines = s.log.slice(0, 5).reverse().map(([, x]) => `<div><b>›</b> ${esc(lc(x))}</div>`).join('');
        const live = s.status === 'working' ? `<div><b>›</b> ${esc(lc(s.now))}<span class="tm-cursor" aria-hidden="true"></span></div>` : '';
        const tail = s.status === 'needs' && s.ask
          ? `<div class="tm-prompt" role="group" aria-label="Approve a command"><div class="tm-attn">? Claude wants to run a command</div><div class="tm-cmd">$ ${esc(s.ask.cmd)}</div><div class="tm-btns"><button type="button" class="tm-b tm-y" data-act="ans" data-sid="${s.id}" data-ans="once">y · allow once</button><button type="button" class="tm-b tm-a" data-act="ans" data-sid="${s.id}" data-ans="always">a · always allow</button><button type="button" class="tm-b tm-n" data-act="ans" data-sid="${s.id}" data-ans="deny">n · deny</button></div></div>`
          : s.status === 'working' ? '' : `<p class="tm-quiet">└ ${s.tile ? 'tap the session to open the live page' : s.status === 'done' ? 'finished · nothing waiting' : 'waiting for your next message'}</p>`;
        d.innerHTML = head + `<div class="tm-log">${lines}${live}</div>` + tail;
      }
    }
    const st = $('[data-list="tmstat"]', board);
    if (st) st.innerHTML = [c.needs && `<span class="n">▲ ${c.needs} ${c.needs === 1 ? 'needs' : 'need'} you</span>`, c.working && `<span class="w">● ${c.working} working</span>`, c.done && `<span class="d">✓ ${c.done} done</span>`, c.idle && `<span>○ ${c.idle} ${LABEL.idle.toLowerCase()}</span>`].filter(Boolean).join('');
  },
  onSessionTap(id) { TM.sel = id; renderSessions(); },
  onKey(e) {
    const s = tmCurrent(sessSorted());
    const k = e.key.toLowerCase(), how = { y: 'once', a: 'always', n: 'deny' }[k];
    if (how && s && s.status === 'needs') { e.preventDefault(); answer(s.id, how); }
  },
  mount() {
    this.spec = $('[data-spec]', board); this.mbar = $('[data-mbar]', board); this.fbar = $('[data-fbar]', board);
    this.last = { spec: '', mbar: '', fbar: '' };
    this.measure = () => {
      const w = el => { if (!el) return 0; const fs = parseFloat(getComputedStyle(el).fontSize) || 13; return Math.max(4, Math.floor(el.clientWidth / (fs * 0.6))); };
      this.nSpec = Math.min(96, w(this.spec)); this.nBar = w(this.mbar);
      this.last.mbar = ''; renderProg();
    };
    if (window.ResizeObserver) { this.ro = new ResizeObserver(this.measure); [this.spec, this.mbar].forEach(el => el && this.ro.observe(el)); }
    this.measure();
  },
  unmount() { if (this.ro) this.ro.disconnect(); this.ro = null; },
  onProg(frac) {
    if (!this.mbar) return;
    const n = this.nBar || 24, k = Math.round(clamp(frac, 0, 1) * n);
    const s = `<b>${'━'.repeat(k)}</b><span>${'─'.repeat(Math.max(0, n - k))}</span>`;
    if (s !== this.last.mbar) { this.last.mbar = s; this.mbar.innerHTML = s; }
  },
  onFocus(frac) {
    if (!this.fbar) return;
    const n = 20, k = Math.round(clamp(frac, 0, 1) * n);
    const s = `<b>${'█'.repeat(k)}</b><span>${'░'.repeat(n - k)}</span>`;
    if (s !== this.last.fbar) { this.last.fbar = s; this.fbar.innerHTML = s; }
  },
  frame(t, dt, now) {
    if (!this.spec) return;
    this.acc = (this.acc || 0) + dt;
    if (this.acc < 0.085) return;
    this.acc = 0;
    const n = this.nSpec || 40, on = isPlaying(), lv = spectrum(n, now);
    let s = '';
    for (let i = 0; i < n; i++) s += on ? TM_BLK[Math.min(7, Math.floor(lv[i] * 8.5))] : '▁';
    if (s !== this.last.spec) { this.last.spec = s; this.spec.textContent = s; }
  }
});
