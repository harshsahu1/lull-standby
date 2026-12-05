
/* ================= sheets ================= */
const sheet = $('#sheet');
let sheetMode = null, sheetReturn = null;
const xBtn = '<button type="button" class="sh-x" data-act="sheet-close" aria-label="Close">' + svg(IC.close) + '</button>';
const SHEETS = {
  settings() {
    const looks = ORDER.map(id => { const l = LOOKS[id]; return `<button type="button" class="sh-look" data-act="look" data-look="${id}" aria-pressed="${id === lookId}">${l.thumb}<b>${l.letter} · ${l.name}</b><span>${l.blurb}</span></button>`; }).join('');
    const srcs = ['ambient', 'file', 'spotify'].map(k => `<button type="button" data-act="src" data-src="${k}" aria-pressed="${MU.src === k}">${k === 'file' ? 'My files' : SRC_NAME[k]}</button>`).join('');
    const lens = LENS.map(m => `<button type="button" data-act="flen" data-min="${m}" aria-pressed="${F.len === m * 60}">${m} min</button>`).join('');
    return `<div class="sh-top"><h2>Looks and settings</h2>${xBtn}</div>
<section class="sh-sec"><h3>Look</h3><div class="sh-looks">${looks}</div></section>
<section class="sh-sec"><h3>Screen</h3><div class="sh-rows">
  <button type="button" class="sh-row sh-tog" data-act="awake" aria-pressed="${awakeOn()}"><span>Keep the screen awake</span><i></i></button>
  <button type="button" class="sh-row sh-tog" data-act="night" aria-pressed="${night}"><span>Night dim</span><i></i></button>
  <button type="button" class="sh-row sh-tog" data-act="autonight" aria-pressed="${autoNight}"><span>Dim by itself from 10 pm to 7 am</span><i></i></button>
  <button type="button" class="sh-row sh-tog" data-act="clock" aria-pressed="${is24()}"><span>24-hour clock in this look</span><i></i></button>
  ${NAT.on ? '' : '<div class="sh-row"><span>Fullscreen</span><button type="button" class="sh-btn" data-act="full">Enter</button></div>'}
</div></section>
<section class="sh-sec"><h3>Music</h3><div class="sh-seg" role="group" aria-label="Music source">${srcs}</div>
  <p class="sh-note">${NAT.on
    ? 'Ambient sound and your own audio files play here, and the visuals react to them live. On iPad, Spotify only plays in the Spotify app: open it, then use the iPad’s window controls to keep it beside Lull. Lull can’t hear other apps, so with Spotify the visuals drift on their own.'
    : 'Ambient sound and your own audio files play here, and the visuals react to them live. Spotify plays in its own app: open it in Split View beside Lull. This page cannot hear other apps, so with Spotify the visuals drift on their own.'}</p>
  <div class="sh-btns"><a class="sh-btn" href="https://open.spotify.com" target="_blank" rel="noopener noreferrer">${NAT.on ? 'Open the Spotify app' : 'Open Spotify'}</a><button type="button" class="sh-btn" data-act="pick-audio">Choose audio files</button></div></section>
<section class="sh-sec"><h3>Reader</h3><div class="sh-rows">
  <div class="sh-row"><span>Text size</span><span class="sh-seg"><button type="button" data-act="rd-size" data-d="-1" aria-label="Smaller text">A−</button><button type="button" data-act="rd-size" data-d="1" aria-label="Larger text">A+</button></span></div>
  <div class="sh-row"><span>${esc(book.title)}</span><button type="button" class="sh-btn" data-act="library">Books</button></div>
</div></section>
<section class="sh-sec"><h3>Focus block</h3><div class="sh-seg" role="group" aria-label="Focus block length">${lens}</div></section>
${NAT.on ? `<section class="sh-sec"><h3>Claude sessions</h3>
  <p class="sh-note">Pinned sessions open as live tiles: the real Claude pages, where you can read, reply and approve. Sessions from your Mac’s terminal show up on claude.ai when you start them with <code>claude --remote-control</code>.</p>
  <div class="sh-btns">${NAT.tiles.length ? '<button type="button" class="sh-btn" data-act="tiles">Open the tiles</button>' : ''}${NAT.tiles.length < NAT.max ? '<button type="button" class="sh-btn" data-act="tile-add" data-preset="claude">Pin a session</button>' : `<span class="sh-note">${NAT.max} of ${NAT.max} pinned</span>`}</div></section>`
  : `<section class="sh-sec"><h3>Claude sessions</h3>
  <p class="sh-note">The sessions on the board are examples, so you can see how it behaves. Showing your real sessions, and answering their prompts from here, needs a small bridge on your Mac that Claude Code's hooks report to.</p>
  <div class="sh-btns"><button type="button" class="sh-btn" data-act="sess-reset">Reset the examples</button></div></section>`}
<section class="sh-sec"><h3>Keyboard</h3><div class="sh-kbd">
  <kbd>1</kbd><span>to <kbd>5</kbd> switch looks</span><kbd>← →</kbd><span>Turn pages</span><kbd>Space</kbd><span>Play or pause music</span>
  <kbd>B</kbd><span>Breathe</span><kbd>,</kbd><span>Open these settings</span><kbd>Esc</kbd><span>Close, or leave a full-screen panel</span>
</div></section>`;
  },
  book() {
    const toc = book.chapters.map((c, i) => `<li><button type="button" data-act="book-ch" data-ch="${i}" aria-current="${i === R.ch}"><span>${esc(c.title)}</span><small>${i + 1}</small></button></li>`).join('');
    return `<div class="sh-top"><h2>${esc(book.title)}</h2>${xBtn}</div>
<p class="sh-note">${esc(book.author || 'From this device')}${book.sample ? ' · sample book' : ''}</p>
<section class="sh-sec"><h3>Text size</h3><span class="sh-seg"><button type="button" data-act="rd-size" data-d="-1" aria-label="Smaller text">A−</button><button type="button" data-act="rd-size" data-d="1" aria-label="Larger text">A+</button></span></section>
<section class="sh-sec"><h3>Contents</h3><ol class="sh-toc">${toc}</ol></section>
<section class="sh-sec"><h3>Your books</h3>
  <p class="sh-note">Open an EPUB without DRM, or a plain text file. The book stays on this device, and Lull remembers your page.</p>
  <div class="sh-btns"><button type="button" class="sh-btn sh-pri" data-act="book-open">Open a book</button>${book.sample ? '' : '<button type="button" class="sh-btn" data-act="book-sample">Back to the sample</button>'}</div></section>`;
  },
  session(id) {
    const s = sessById(id);
    if (!s) return `<div class="sh-top"><h2>Session</h2>${xBtn}</div><p class="sh-note">This session is no longer on the board.</p>`;
    const now = Date.now();
    const ask = s.status === 'needs' && s.ask
      ? `<section class="sh-sec"><h3>Claude wants to run a command</h3><code class="sh-cmd">$ ${esc(s.ask.cmd)}</code>
  <div class="sh-btns"><button type="button" class="sh-btn sh-pri" data-act="ans" data-sid="${s.id}" data-ans="once">Allow once</button><button type="button" class="sh-btn" data-act="ans" data-sid="${s.id}" data-ans="always">Always allow</button><button type="button" class="sh-btn" data-act="ans" data-sid="${s.id}" data-ans="deny">Deny</button></div></section>`
      : `<p class="sh-note">${esc(s.now)}</p>`;
    return `<div class="sh-top"><h2>${esc(s.title)}</h2>${xBtn}</div>
<p class="sh-note sh-mono">${esc(s.repo)} · ${esc(s.branch)}</p>
<div class="sh-stat st-${s.status}"><i></i><b>${LABEL[s.status]}</b><span>${esc(sTime(s, now))}</span></div>
${ask}
<section class="sh-sec"><h3>Recent</h3><ol class="sh-log">${s.log.slice(0, 6).map(([t, x]) => `<li><time>${hm(new Date(t))}</time><span>${esc(x)}</span></li>`).join('')}</ol></section>
<section class="sh-sec"><h3>Context used</h3><div class="sh-meter"><i style="width:${s.ctx}%"></i></div><p class="sh-note">${s.ctx}% of the context window</p></section>
${s.status === 'done' ? `<div class="sh-btns"><button type="button" class="sh-btn" data-act="sess-clear" data-sid="${s.id}">Remove from the board</button></div>` : ''}
<p class="sh-note">Example session. Nothing here reaches Claude yet.</p>`;
  },
  intent() {
    const lens = LENS.map(m => `<button type="button" data-act="flen" data-min="${m}" aria-pressed="${F.len === m * 60}">${m} min</button>`).join('');
    return `<div class="sh-top"><h2>Focus</h2>${xBtn}</div>
<form class="sh-sec" data-form="intent">
  <label class="sh-lab" for="shIntent">What are you working on?</label>
  <input id="shIntent" class="sh-in" maxlength="64" autocomplete="off" value="${esc(intent())}" placeholder="For example: Session tracker UI">
  <span class="sh-lab">Block length</span><div class="sh-seg" role="group" aria-label="Focus block length">${lens}</div>
  <div class="sh-btns"><button type="submit" class="sh-btn sh-pri">Save</button>${F.run ? '' : '<button type="submit" class="sh-btn" data-start>Save and start</button>'}</div>
</form>`;
  },
  next() {
    const base = NX ? new Date(NX.at) : new Date(Math.ceil((Date.now() + 30 * M) / (5 * M)) * 5 * M);
    return `<div class="sh-top"><h2>Next up</h2>${xBtn}</div>
<form class="sh-sec" data-form="next">
  <label class="sh-lab" for="shNextT">Time</label>
  <input id="shNextT" class="sh-in" type="time" value="${pad2(base.getHours())}:${pad2(base.getMinutes())}" required>
  <label class="sh-lab" for="shNextN">What is it?</label>
  <input id="shNextN" class="sh-in" maxlength="60" autocomplete="off" value="${esc(NX ? NX.title : '')}" placeholder="For example: Design sync">
  <p class="sh-note">Lull counts down to it and plays a soft chime when it starts. The reminder stays on this device.</p>
  <div class="sh-btns"><button type="submit" class="sh-btn sh-pri">Save</button>${NX ? '<button type="button" class="sh-btn" data-act="next-clear">Clear</button>' : ''}</div>
</form>`;
  }
};
const SHEET_LABEL = { settings: 'Looks and settings', book: 'Books', session: 'Claude session', intent: 'Focus', next: 'Next up' };
function openSheet(mode, arg) {
  if (!SHEETS[mode]) return;
  const keepScroll = sheetMode === mode && sheet.firstElementChild ? sheet.firstElementChild.scrollTop : 0;
  if (!sheet.open) sheetReturn = document.activeElement;
  sheetMode = mode; sheet.dataset.arg = arg || '';
  sheet.setAttribute('aria-label', SHEET_LABEL[mode]);
  sheet.innerHTML = `<div class="sh">${SHEETS[mode](arg)}</div>`;
  if (!sheet.open) { try { sheet.showModal(); } catch (e) { sheet.setAttribute('open', ''); } }
  if (keepScroll) sheet.firstElementChild.scrollTop = keepScroll;
  const first = sheet.querySelector('input:not([type="hidden"])') || sheet.querySelector('[data-act="sheet-close"]');
  if (first && !keepScroll) first.focus({ preventScroll: true });
  brIdleIfNeeded();
}
function brIdleIfNeeded() { if (!BR.on) brIdle(); }
function closeSheet() {
  if (sheet.open) { try { sheet.close(); } catch (e) { sheet.removeAttribute('open'); } }
  sheetMode = null;
  if (sheetReturn && sheetReturn.focus && document.contains(sheetReturn)) sheetReturn.focus({ preventScroll: true });
}
const refreshSheet = () => { if (sheetMode) openSheet(sheetMode, sheet.dataset.arg); };
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
sheet.addEventListener('close', () => { sheetMode = null; });
sheet.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (f.dataset.form === 'intent') {
    store.set('intent', ($('#shIntent').value || '').trim().slice(0, 64));
    closeSheet(); renderFocus();
    if (e.submitter && e.submitter.hasAttribute('data-start') && !F.run) focusGo();
  } else if (f.dataset.form === 'next') {
    if (saveNext($('#shNextT').value, $('#shNextN').value)) closeSheet();
  }
});

/* ================= switching looks ================= */
function loadFonts(id) {
  if (document.querySelector(`link[data-font="${id}"]`)) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.media = 'print'; l.onload = () => { l.media = 'all'; };
  l.href = 'https://fonts.googleapis.com/css2?' + window.__lullFonts[id] + '&display=swap'; l.setAttribute('data-font', id);
  document.head.appendChild(l);
}
function setLook(id, opts) {
  if (!LOOKS[id]) id = 'stillwater';
  if (rdView) wantFrac = curFrac();
  if (zoomed) setZoom(null);
  if (L && L.unmount) L.unmount();
  lookId = id; L = LOOKS[id];
  root.setAttribute('data-look', id); store.set('look', id);
  loadFonts(id);
  board.innerHTML = L.html();
  if (NAT.on) natMount();
  if (L.mount) L.mount();
  zoomUI();
  lastMin = -1;
  renderAll();
  attachReader();
  if (!opts || opts.hash !== false) { try { history.replaceState(null, '', '#' + id); } catch (e) {} }
  if (NAT.on) natTheme();
}
function renderAll() {
  renderTime(true); renderSessions(); renderMusic(); renderFocus(); renderEye(); renderNext(); syncToggles();
  if (BR.on) { put('br-go', 'Stop'); brPhase(); } else brIdle();
  if (L && L.onMinute) L.onMinute(new Date());
}
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (LOOKS[h] && h !== lookId) setLook(h, { hash: false }); });
const mqDark = matchMedia('(prefers-color-scheme: dark)');
const schemeChanged = () => { if (L && L.onScheme) L.onScheme(); if (NAT.on) natTheme(); };
if (mqDark.addEventListener) mqDark.addEventListener('change', schemeChanged); else if (mqDark.addListener) mqDark.addListener(schemeChanged);
new MutationObserver(schemeChanged).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
const cssVar = n => getComputedStyle(root).getPropertyValue(n).trim();

/* ================= actions ================= */
const ACT = {
  settings: () => openSheet('settings'),
  'sheet-close': closeSheet,
  look: b => { setLook(b.dataset.look); if (sheetMode === 'settings') refreshSheet(); },
  clock: () => { store.set('h24:' + lookId, !is24()); renderTime(true); renderNext(); renderSessions(); syncToggles(); },
  night: () => setNight(!night),
  autonight: () => { autoNight = !autoNight; store.set('autonight', autoNight); lastAuto = null; autoCheck(); syncToggles(); },
  awake: toggleAwake,
  full: toggleFull,
  zoom: b => { const z = b.dataset.z || null; setZoom(z && z !== zoomed ? z : null); },
  sess: b => { if (L && L.onSessionTap) L.onSessionTap(b.dataset.sid); else openSheet('session', b.dataset.sid); },
  ans: b => { answer(b.dataset.sid, b.dataset.ans); if (sheetMode === 'session') refreshSheet(); },
  'sess-clear': b => { SESS = SESS.filter(s => s.id !== b.dataset.sid); renderSessions(); closeSheet(); },
  'sess-reset': () => { SESS = exampleSessions(); renderSessions(); toast('The example sessions are back.'); },
  'rd-prev': rdPrev, 'rd-next': rdNext,
  'rd-size': b => setDelta(+b.dataset.d || 0), 'rd-cycle': cycleSize,
  library: () => openSheet('book'),
  'book-open': () => { bookPick.value = ''; bookPick.click(); },
  'book-sample': () => { useSample(); refreshSheet(); toast('Back to Meditations.'); },
  'book-ch': b => { gotoChapter(+b.dataset.ch || 0, 0); closeSheet(); },
  play: togglePlay, prev: () => skipTrack(-1), next: () => skipTrack(1),
  src: b => { chooseSrc(b.dataset.src); if (sheetMode === 'settings') refreshSheet(); },
  'pick-audio': pickAudio,
  seek: (b, e) => seekAt(b, e),
  'focus-go': focusGo, 'focus-reset': focusReset, 'focus-len': cycleLen,
  flen: b => { setLen(+b.dataset.min); $$('[data-act="flen"]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.min * 60 === F.len))); },
  intent: () => openSheet('intent'),
  breathe: openBreath,
  'br-go': b => { if (b.hasAttribute('data-inline')) brToggle(); else openBreath(); },
  'br-pat': b => setPat(b.dataset.pat),
  'br-close': closeBreath,
  'eye-done': eyeDone,
  'next-edit': () => openSheet('next'),
  'next-clear': () => { NX = null; store.del('next'); renderNext(); closeSheet(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act]');
  if (!b || b.tagName === 'A') return;
  const f = ACT[b.dataset.act];
  if (!f) return;
  if (b.type !== 'submit') e.preventDefault();
  f(b, e);
});

/* ================= keyboard, idle, burn-in care ================= */
let idleT;
function wake() { flag('idle', false); clearTimeout(idleT); idleT = setTimeout(() => flag('idle', true), 30000); }
['pointerdown', 'pointermove'].forEach(ev => document.addEventListener(ev, wake, { passive: true }));
document.addEventListener('keydown', e => {
  wake();
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (!breathEl.hidden) { if (e.key === 'Escape') { e.preventDefault(); closeBreath(); } return; }
  if (sheet.open) return;
  if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"]')) return;
  if (e.key === 'Escape' && zoomed) { setZoom(null); return; }
  const n = '12345'.indexOf(e.key);
  if (n >= 0) { setLook(ORDER[n]); toast(`${LOOKS[ORDER[n]].letter} · ${LOOKS[ORDER[n]].name}`); return; }
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); rdNext(); }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); rdPrev(); }
  else if (e.key === ' ' && !(e.target.closest && e.target.closest('button,a,[data-rd-view]'))) { e.preventDefault(); togglePlay(); }
  else if (e.key === ',') openSheet('settings');
  else if (e.key === 'b' || e.key === 'B') openBreath();
  else if (L && L.onKey) L.onKey(e);
});
setInterval(() => {
  if (reduce) return;
  const r = a => ((Math.random() * 2 - 1) * a).toFixed(1) + 'px';
  board.style.setProperty('--sx', r(3)); board.style.setProperty('--sy', r(3));
}, 120000);
