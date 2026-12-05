
/* ================= D · Console ================= */
const CN_C = 2 * Math.PI * 27;
const cnSub = s => (s.status === 'needs' && s.ask ? 'asks to run ' + s.ask.cmd.replace(/^npm run /, '') : lc(s.now));
defineLook('console', {
  letter: 'D', name: 'Console', blurb: 'A hardware panel: status lights, small LCD screens and a dial timer.',
  clock24: true,
  reader: { base: 18, lh: 1.56, gap: 48 },
  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" fill="#d3d1cb"/><g fill="#dcdad4" stroke="#c3c0b8"><rect x="5.5" y="5.5" width="56" height="34" rx="4"/><rect x="65.5" y="5.5" width="89" height="34" rx="4"/><rect x="5.5" y="43.5" width="62" height="51" rx="4"/><rect x="71.5" y="43.5" width="83" height="24" rx="4"/><rect x="71.5" y="70.5" width="40" height="24" rx="4"/><rect x="114.5" y="70.5" width="40" height="24" rx="4"/></g><rect x="10" y="10" width="47" height="18" rx="2" fill="#b8c0a6"/><text x="14" y="24" fill="#1f241a" font-size="13" font-family="Courier New,monospace" font-weight="700">16:47</text><g fill="#b8c0a6"><rect x="76" y="48" width="50" height="11" rx="2"/><rect x="117" y="75" width="33" height="9" rx="2"/></g><rect x="10" y="48" width="53" height="36" rx="2" fill="#edece7"/><g fill="#55534d"><rect x="14" y="53" width="44" height="1.8"/><rect x="14" y="58" width="44" height="1.8"/><rect x="14" y="63" width="40" height="1.8"/><rect x="14" y="68" width="44" height="1.8"/><rect x="14" y="73" width="36" height="1.8"/></g><circle cx="72" cy="13" r="2.4" fill="#e5602a"/><g fill="#4f9a58"><circle cx="72" cy="21" r="2.4"/><circle cx="72" cy="29" r="2.4"/><rect x="76" y="62" width="3" height="2"/><rect x="80" y="62" width="3" height="2"/><rect x="84" y="62" width="3" height="2"/><rect x="88" y="62" width="3" height="2"/></g><g fill="#2b2a27" opacity=".7"><rect x="77" y="12" width="40" height="2.4" rx="1"/><rect x="77" y="20" width="34" height="2.4" rx="1"/><rect x="77" y="28" width="38" height="2.4" rx="1"/></g><circle cx="86" cy="82" r="9" fill="#e9e7e2" stroke="#bdbab2"/><path d="M86 82 L86 73 A9 9 0 0 1 94.6 84.6 Z" fill="#e5602a"/><circle cx="141" cy="58" r="5" fill="#e5602a"/></svg>`,
  html() {
    return `<div class="cn">
  <div class="cn-r1">
    <section class="cn-m cn-time" data-panel="time" aria-label="Time">
      <div class="cn-h"><h2>Time</h2><span data-b="d-date"></span></div>
      <button type="button" class="cn-lcd cn-clock" data-act="clock" aria-label="Switch between 12 and 24 hour time"><span class="cn-digits"><span class="cn-ghost" aria-hidden="true">88:88</span><span><span data-b="t-h"></span>:<span data-b="t-m"></span></span></span><span class="cn-ap" data-b="t-ap"></span></button>
      <div class="cn-keys"><button type="button" class="cn-key" data-act="awake" aria-pressed="false"><i class="cn-led"></i>Keep awake</button><button type="button" class="cn-key" data-act="night" aria-pressed="false"><i class="cn-led"></i>Night</button><button type="button" class="cn-key" data-act="full">Fullscreen</button><button type="button" class="cn-key" data-act="settings">Look</button></div>
    </section>
    <section class="cn-m cn-sess" data-panel="sessions" aria-label="Claude sessions">
      <div class="cn-h"><h2>Claude sessions <span class="cn-ex">· examples</span></h2><span data-b="s-counts"></span></div>
      <ul class="cn-list" data-list="sessions"></ul>
    </section>
  </div>
  <div class="cn-r2">
    <section class="cn-m cn-read" data-panel="reader" aria-label="Reader">
      <div class="cn-h"><h2>Reader</h2><span><span data-b="rd-title"></span> · <span data-b="rd-author-short"></span></span></div>
      <div class="cn-paper"><div class="cn-view" data-rd-view tabindex="0" role="region" aria-label="Book page. Tap the right side for the next page."><div class="rd-flow" data-rd-flow lang="en"></div></div></div>
      <div class="cn-keys"><button type="button" class="cn-key cn-grow" data-act="rd-prev">◀ Prev</button><span class="cn-lcd cn-chip" data-b="rd-lcd"></span><button type="button" class="cn-key cn-grow" data-act="rd-next">Next ▶</button><button type="button" class="cn-key" data-act="library">Library</button></div>
    </section>
    <div class="cn-col">
      <section class="cn-m cn-mus" data-panel="music" aria-label="Music">
        <div class="cn-h"><h2>Music</h2><span data-b="m-state"></span></div>
        <div class="cn-lcd cn-mlcd"><div class="cn-ml"><span class="cn-big" data-b="m-title"></span><span data-b="m-artist"></span></div><div class="cn-mr"><span class="cn-big" data-b="m-lcd-cur"></span><span data-b="m-lcd-left"></span></div></div>
        <div class="cn-meter" data-meter aria-hidden="true"></div>
        <div class="cn-mrow">
          <div class="cn-tr"><button type="button" class="cn-rk" data-act="prev" aria-label="Previous track">${svg(FI.prev)}</button><button type="button" class="cn-rk cn-play" data-act="play" aria-label="Play">${svg(FI.play)}</button><button type="button" class="cn-rk" data-act="next" aria-label="Next track">${svg(FI.next)}</button></div>
          <div class="cn-srcs" role="group" aria-label="Music source"><button type="button" class="cn-key" data-act="src" data-src="spotify"><i class="cn-led"></i>Spotify</button><button type="button" class="cn-key" data-act="src" data-src="ambient"><i class="cn-led"></i>Ambient</button><button type="button" class="cn-key" data-act="src" data-src="file"><i class="cn-led"></i>File</button><a class="cn-key" data-only="spotify" href="https://open.spotify.com" target="_blank" rel="noopener noreferrer">Open ↗</a><button type="button" class="cn-key" data-only="file" data-act="pick-audio">Choose</button></div>
        </div>
      </section>
      <div class="cn-r3">
        <section class="cn-m cn-focus" data-panel="focus" aria-label="Focus timer">
          <div class="cn-h"><h2>Focus</h2><span data-b="f-blocks-d"></span></div>
          <div class="cn-fb">
            <svg class="cn-dial" viewBox="0 0 150 150" role="img" aria-label="Dial timer">
              <circle cx="75" cy="75" r="72" style="fill:var(--dial);stroke:var(--dial-edge)" stroke-width="1"/>
              <circle class="sec" data-dial-sec cx="75" cy="75" r="27" fill="none" style="stroke:var(--acc);stroke-dasharray:0 ${CN_C.toFixed(2)}" stroke-width="54" transform="rotate(-90 75 75)"/>
              <circle cx="75" cy="75" r="64" fill="none" style="stroke:var(--tick)" stroke-width="5" stroke-dasharray="1 5.702" transform="rotate(-90 75 75)"/>
              <circle cx="75" cy="75" r="64" fill="none" style="stroke:var(--text)" stroke-width="9" stroke-dasharray="1.6 31.91" transform="rotate(-90.7 75 75)"/>
              <line data-dial-hand x1="75" y1="75" x2="75" y2="19" style="stroke:var(--text)" stroke-width="3" stroke-linecap="round"/>
              <circle cx="75" cy="75" r="9" style="fill:var(--bg);stroke:var(--hub)" stroke-width="1"/>
            </svg>
            <div class="cn-fside">
              <span class="cn-lcd cn-ft" data-b="f-time"></span>
              <button type="button" class="cn-intent" data-act="intent" data-b="f-intent"></button>
              <div class="cn-keys"><button type="button" class="cn-key cn-orange cn-grow" data-act="focus-go" data-b="f-go">Start</button><button type="button" class="cn-key cn-grow" data-act="focus-reset">Reset</button></div>
            </div>
          </div>
        </section>
        <section class="cn-m cn-next" data-panel="next" aria-label="Next up and breathing">
          <div class="cn-h"><h2>Next up</h2><span>Reminder</span></div>
          <button type="button" class="cn-lcd cn-nlcd" data-act="next-edit" aria-label="Set the next reminder"><span class="cn-big" data-b="n-time"></span><span data-b="n-in-s"></span></button>
          <div><div class="cn-nt" data-b="n-title"></div><div class="cn-ns" data-b="n-note"></div></div>
          <div class="cn-sep" aria-hidden="true"></div>
          <div class="cn-brow"><div><div class="cn-hl">Breathe</div><div class="cn-ns" data-b="eye-s"></div></div><button type="button" class="cn-key" data-act="breathe" data-b="br-key" data-only="notdue"></button><button type="button" class="cn-key cn-orange" data-act="eye-done" data-only="due">Done</button></div>
        </section>
      </div>
    </div>
  </div>
</div>`;
  },
  sessions(list, c, now) {
    const ul = $('[data-list="sessions"]', board);
    if (!ul) return;
    ul.innerHTML = list.map(s => `<li class="st-${s.status}"><button type="button" class="cn-row" data-act="sess" data-sid="${s.id}"><span class="cn-sled" aria-hidden="true"></span><span class="cn-stx"><span class="cn-st">${esc(s.title)}</span><span class="cn-ss">${esc(s.repo)} · ${esc(cnSub(s))}</span></span><span class="cn-chip cn-lcd">${esc(sTimeLcd(s, now))}</span><span class="cn-lab">${LABEL[s.status]}</span></button></li>`).join('');
  },
  onFocus(frac, left) {
    const f = clamp(left / 3600, 0, 1);
    const sec = $('[data-dial-sec]', board), hand = $('[data-dial-hand]', board), dial = $('.cn-dial', board);
    if (sec) sec.style.strokeDasharray = `${(f * CN_C).toFixed(2)} ${CN_C.toFixed(2)}`;
    if (hand) { const a = (f * 360 - 90) * Math.PI / 180; hand.setAttribute('x2', (75 + 56 * Math.cos(a)).toFixed(1)); hand.setAttribute('y2', (75 + 56 * Math.sin(a)).toFixed(1)); }
    if (dial) dial.setAttribute('aria-label', `Dial timer: ${fmt(Math.ceil(left))} left`);
  },
  mount() {
    const m = $('[data-meter]', board);
    m.innerHTML = Array.from({ length: 31 }, () => '<i></i>').join('');
    this.segs = Array.from(m.children); this.lit = -1;
  },
  frame() {
    if (!this.segs) return;
    const lit = isPlaying() ? Math.round(clamp(E * 1.7, 0, 1) * 31) : 0;
    if (lit === this.lit) return;
    this.lit = lit;
    this.segs.forEach((s, i) => { s.className = i < lit ? (i < 20 ? 'g' : i < 26 ? 'a' : 'r') : ''; });
  }
});
