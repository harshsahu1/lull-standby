
/* ================= B · Ink & Paper ================= */
const INK_G = { needs: '◆', working: '●', done: '✓', idle: '○' };
defineLook('ink', {
  letter: 'B', name: 'Ink & Paper', blurb: 'Grey and black like an e-reader. The book gets most of the screen.',
  clock24: false,
  reader: { base: 20, lh: 1.6, gap: 56, cols: w => (w >= 900 ? 2 : 1) },
  thumb: `<svg viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" fill="#e7e6e1"/><g fill="#1d1d1b"><rect x="10" y="10" width="36" height="2" rx="1" opacity=".55"/><rect x="10" y="20" width="72" height="2.2" rx="1"/><rect x="10" y="26" width="72" height="2.2" rx="1"/><rect x="10" y="32" width="72" height="2.2" rx="1"/><rect x="10" y="38" width="72" height="2.2" rx="1"/><rect x="10" y="44" width="70" height="2.2" rx="1"/><rect x="10" y="50" width="72" height="2.2" rx="1"/><rect x="10" y="56" width="72" height="2.2" rx="1"/><rect x="10" y="62" width="60" height="2.2" rx="1"/><rect x="10" y="68" width="72" height="2.2" rx="1"/><rect x="10" y="74" width="72" height="2.2" rx="1"/></g><rect x="10" y="86" width="72" height="1" fill="#c6c5bf"/><rect x="92" y="8" width="1" height="84" fill="#c6c5bf"/><text x="100" y="27" fill="#1d1d1b" font-size="17" font-family="Georgia,serif">4:47</text><g fill="#c6c5bf"><rect x="100" y="36" width="52" height="1"/><rect x="100" y="66" width="52" height="1"/><rect x="100" y="78" width="52" height="1"/></g><g fill="#1d1d1b"><rect x="100" y="41" width="5" height="5"/><rect x="108" y="42" width="36" height="2.2" rx="1"/><rect x="108" y="49" width="30" height="2.2" rx="1" opacity=".6"/><rect x="108" y="56" width="33" height="2.2" rx="1" opacity=".6"/><rect x="100" y="71" width="30" height="2.4" rx="1"/><rect x="100" y="84" width="20" height="4" rx="1"/></g><rect x="134" y="82" width="18" height="8" rx="1.5" fill="none" stroke="#1d1d1b" stroke-width="1.2"/></svg>`,
  html() {
    return `<div class="ik">
  <section class="ik-read" data-panel="reader" aria-label="Reader">
    <div class="ik-rh"><span class="ik-lab" data-b="rd-title"></span>
      <div><button type="button" class="ik-tb ik-aa" data-act="rd-cycle" aria-label="Change the text size">Aa</button><button type="button" class="ik-tb" data-act="library">Library</button></div>
    </div>
    <div class="ik-ch"><span data-b="rd-ch"></span><span class="ik-tag" data-only="sample">Sample</span></div>
    <div class="ik-view" data-rd-view tabindex="0" role="region" aria-label="Book page. Tap the right side for the next page."><div class="rd-flow ik-flow" data-rd-flow lang="en"></div></div>
    <div class="ik-rf"><button type="button" class="ik-tb" data-act="rd-prev">‹ Previous</button><span data-b="rd-pagebook"></span><button type="button" class="ik-tb" data-act="rd-next">Next ›</button></div>
  </section>
  <div class="ik-div" aria-hidden="true"></div>
  <div class="ik-side">
    <section aria-label="Time">
      <div class="ik-trow">
        <button type="button" class="ik-clock" data-act="clock" aria-label="Switch between 12 and 24 hour time"><span data-b="t-h"></span>:<span data-b="t-m"></span></button>
        <div class="ik-tside">
          <div class="ik-ctl" data-fade><button type="button" class="ik-tb" data-act="awake" aria-pressed="false">Awake</button><button type="button" class="ik-tb" data-act="night" aria-pressed="false">Night</button><button type="button" class="ik-tb" data-act="settings">Settings</button></div>
          <div><div class="ik-day" data-b="day"></div><div class="ik-date" data-b="b-date"></div></div>
        </div>
      </div>
      <button type="button" class="ik-next" data-act="next-edit"><span class="ik-lab">Next</span><span data-b="n-what"></span><span class="ik-mut" data-b="n-in"></span></button>
    </section>
    <hr class="ik-rule">
    <section aria-label="Claude sessions">
      <div class="ik-sh"><h2 class="ik-lab">Claude sessions <span class="ik-ex">· examples</span></h2><span class="ik-mut" style="font-size:13px;white-space:nowrap" data-b="s-short"></span></div>
      <ul class="ik-list" data-list="sessions"></ul>
    </section>
    <hr class="ik-rule">
    <section aria-label="Music">
      <div class="ik-sh"><div class="ik-srcs" role="group" aria-label="Music source"><button type="button" data-act="src" data-src="spotify">Spotify</button><button type="button" data-act="src" data-src="ambient">Ambient</button><button type="button" data-act="src" data-src="file">File</button></div><span class="ik-mut" style="font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap" data-b="m-curdur"></span></div>
      <div class="ik-mrow">
        <div class="ik-mt"><span class="ik-title" data-b="m-title"></span><span class="ik-mut"> · <span data-b="m-artist"></span></span><a class="ik-u" data-only="spotify" href="https://open.spotify.com" target="_blank" rel="noopener noreferrer">Open Spotify</a><button type="button" class="ik-u" data-only="file" data-act="pick-audio">Choose files</button></div>
        <div class="ik-tr"><button type="button" data-act="prev" aria-label="Previous track">${svg(FI.prev)}</button><button type="button" data-act="play" aria-label="Play">${svg(FI.play)}</button><button type="button" data-act="next" aria-label="Next track">${svg(FI.next)}</button></div>
      </div>
      <div class="ik-prog" data-p="music" data-act="seek"><i></i></div>
    </section>
    <hr class="ik-rule">
    <section class="ik-focus" aria-label="Focus timer">
      <div>
        <h2 class="ik-lab">Focus</h2>
        <div class="ik-frow"><span class="ik-ft" data-b="f-time"></span><button type="button" class="ik-fi" data-act="intent" data-b="f-phrase"></button></div>
        <div class="ik-blocks" data-list="blocks" data-suffix="blocks today"></div>
      </div>
      <div class="ik-fb"><button type="button" class="ik-btn" data-act="focus-go" data-b="f-go">Start</button><button type="button" class="ik-tb" data-act="focus-reset" data-only="frun">Reset</button><button type="button" class="ik-tb" data-act="breathe" data-only="fidle">Breathe</button></div>
    </section>
  </div>
</div>`;
  },
  sessions(list, c, now) {
    const ul = $('[data-list="sessions"]', board);
    if (!ul) return;
    ul.innerHTML = list.map(s => `<li class="st-${s.status}"><button type="button" class="ik-srow" data-act="sess" data-sid="${s.id}"><span class="ik-g" aria-hidden="true">${INK_G[s.status]}</span><span class="ik-sx"><span class="ik-st">${esc(s.title)}</span><span class="ik-ss">${esc(s.repo)} · ${esc(lc(sWhat(s)))}</span></span>${s.status === 'needs' ? '<span class="ik-tag">Needs you</span>' : `<span class="ik-stime">${esc(s.status === 'working' ? dur(now - s.start) : sTime(s, now))}</span>`}</button></li>`).join('');
  }
});
