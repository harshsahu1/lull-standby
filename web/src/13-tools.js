
/* ================= focus timer ================= */
const LENS = [15, 25, 50, 90], GOAL = 4;
const F = { len: (LENS.includes(store.get('flen', 25)) ? store.get('flen', 25) : 25) * 60, left: 0, run: false, end: 0 };
F.left = F.len;
const dayKey = () => new Date().toDateString();
const blocksToday = () => { const b = store.get('blocks', null); return b && b.day === dayKey() ? b.n : 0; };
const intent = () => String(store.get('intent', '') || '');
const focusLeft = () => (F.run ? Math.max(0, (F.end - Date.now()) / 1000) : F.left);
function renderFocus() {
  let left = focusLeft();
  if (F.run && left <= 0) {
    F.run = false; F.left = F.len; left = F.len;
    store.set('blocks', { day: dayKey(), n: blocksToday() + 1 });
    chime(); toast('Focus block done. Look away from the screen for a minute.');
  }
  const paused = !F.run && F.left < F.len;
  put('f-time', fmt(Math.ceil(left)));
  put('f-state', F.run ? 'In focus' : paused ? 'Paused' : 'Ready');
  put('f-go', F.run ? 'Pause' : paused ? 'Resume' : 'Start');
  put('f-len', F.len / 60 + ' min');
  const n = blocksToday(), it = intent();
  put('f-blocks', `${n} of ${GOAL} today`);
  put('f-blocks-d', `${n} of ${GOAL} blocks`);
  put('f-intent', it || 'Set what you are working on');
  put('f-phrase', it ? (F.run || paused ? 'left on ' + it : 'for ' + it) : (F.run || paused ? 'left in this block' : 'set what you are working on'));
  prog('focus', left / F.len);
  flag('focus-run', F.run); flag('focus-idle', !F.run && !paused);
  $$('[data-list="blocks"]').forEach(el => {
    const key = n + '/' + GOAL;
    if (el.dataset.k === key) return;
    el.dataset.k = key;
    el.innerHTML = Array.from({ length: Math.max(GOAL, n) }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('') + `<span>${n} of ${GOAL} ${esc(el.dataset.suffix || 'today')}</span>`;
    el.setAttribute('aria-label', `${n} of ${GOAL} focus blocks done today`);
  });
  $$('[data-intent]').forEach(inp => { if (document.activeElement !== inp && inp.value !== it) inp.value = it; });
  if (L && L.onFocus) L.onFocus(left / F.len, left);
}
function focusGo() {
  ensureAC();
  if (F.run) { F.left = Math.max(0, (F.end - Date.now()) / 1000); F.run = false; }
  else { F.end = Date.now() + F.left * 1000; F.run = true; }
  renderFocus();
}
function focusReset() { F.run = false; F.left = F.len; renderFocus(); }
function setLen(min) {
  if (!LENS.includes(min)) return;
  F.len = min * 60; F.left = F.len; F.run = false; store.set('flen', min);
  renderFocus();
}
function cycleLen() { setLen(LENS[(LENS.indexOf(F.len / 60) + 1) % LENS.length]); }
document.addEventListener('input', e => { if (e.target.matches && e.target.matches('[data-intent]')) { store.set('intent', e.target.value.slice(0, 64)); renderFocus(); } });

/* ================= breathing ================= */
const PATS = {
  box: { name: 'Box breathing', hint: 'In 4 · hold 4 · out 4 · hold 4', key: 'Box 4·4·4·4', seq: [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 4, 0.55], ['Hold', 4, 0.55]] },
  478: { name: '4-7-8 breathing', hint: 'In 4 · hold 7 · out 8', key: '4·7·8', seq: [['Breathe in', 4, 1], ['Hold', 7, 1], ['Breathe out', 8, 0.55]] },
  even: { name: 'Even breathing', hint: 'In 5 · out 5', key: 'Even 5·5', seq: [['Breathe in', 5, 1], ['Breathe out', 5, 0.55]] }
};
const BR = { on: false, pat: PATS[store.get('breath', 'box')] ? store.get('breath', 'box') : 'box', i: 0, left: 0, t: null, rounds: 0 };
const breathEl = $('#breath');
function brIdle() {
  $$('[data-orb]').forEach(o => { o.style.transitionDuration = '1.2s'; o.style.transform = 'scale(.55)'; o.classList.remove('full'); });
  put('br-phase', PATS[BR.pat].name); put('br-hint', PATS[BR.pat].hint); put('br-n', ''); put('br-go', 'Start'); put('br-key', PATS[BR.pat].key);
  $$('[data-act="br-pat"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pat === BR.pat)));
}
function brPhase() {
  const [label, secs, scale] = PATS[BR.pat].seq[BR.i];
  $$('[data-orb]').forEach(o => { o.style.transitionDuration = (reduce ? 0.01 : secs) + 's'; o.style.transform = `scale(${scale})`; o.classList.toggle('full', scale === 1); });
  put('br-phase', label); BR.left = secs; put('br-n', String(secs));
}
function brTick() {
  BR.left--;
  if (BR.left > 0) { put('br-n', String(BR.left)); return; }
  BR.i = (BR.i + 1) % PATS[BR.pat].seq.length;
  if (BR.i === 0) { BR.rounds++; put('br-hint', plural(BR.rounds, 'round', 'rounds') + ' done'); }
  brPhase();
}
function brStart() { BR.on = true; BR.i = 0; BR.rounds = 0; put('br-go', 'Stop'); put('br-hint', PATS[BR.pat].hint); brPhase(); clearInterval(BR.t); BR.t = setInterval(brTick, 1000); }
function brStop() { BR.on = false; clearInterval(BR.t); BR.t = null; brIdle(); }
function brToggle() { if (BR.on) brStop(); else brStart(); }
function setPat(p) { if (!PATS[p]) return; const was = BR.on; BR.pat = p; store.set('breath', p); brStop(); if (was) brStart(); }
let brReturn = null;
function openBreath() { brReturn = document.activeElement; breathEl.hidden = false; brStart(); const b = $('[data-act="br-close"]', breathEl); if (b) b.focus({ preventScroll: true }); }
function closeBreath() { brStop(); breathEl.hidden = true; if (brReturn && brReturn.focus) brReturn.focus({ preventScroll: true }); }

/* ================= eye breaks (20-20-20) ================= */
let eyeDue = Date.now() + 20 * M;
function renderEye() {
  const left = eyeDue - Date.now(), due = left <= 0, mins = Math.ceil(left / M);
  flag('eye-due', due);
  put('eye', due ? 'Eye break: look at something 6 m away for 20 seconds' : `Next eye break in ${mins} min`);
  put('eye-s', due ? 'Eye break now: look 6 m away' : `Eye break in ${mins} min`);
}
function eyeDone() { eyeDue = Date.now() + 20 * M; renderEye(); }

/* ================= next up: one reminder kept on this device ================= */
let NX = store.get('next', null);
if (!NX || typeof NX.at !== 'number') NX = null;
function renderNext() {
  const now = Date.now();
  if (NX && now - NX.at > 15 * M) { NX = null; store.del('next'); }
  flag('has-next', !!NX);
  if (!NX) {
    put('n-time', '--:--'); put('n-title', 'Nothing scheduled'); put('n-what', 'Nothing scheduled'); put('n-in', 'Tap to set'); put('n-in-s', 'SET'); put('n-note', 'Tap the screen above to set a reminder');
    return;
  }
  const d = new Date(NX.at), diff = NX.at - now, mins = Math.ceil(diff / M), t = hm(d), title = NX.title || 'Reminder';
  put('n-time', t); put('n-title', title); put('n-what', `${t} ${title}`);
  put('n-in', diff <= 0 ? 'now' : mins < 60 ? `in ${mins} min` : `in ${Math.floor(mins / 60)} h${mins % 60 ? ' ' + (mins % 60) + ' min' : ''}`);
  put('n-in-s', diff <= 0 ? 'NOW' : mins < 60 ? `in ${mins}m` : `in ${Math.floor(mins / 60)}h${pad2(mins % 60)}`);
  put('n-note', 'Reminder on this device');
  if (diff <= 0 && !NX.rung) { NX.rung = true; store.set('next', NX); chime(); toast(title + ' is starting now.'); }
}
function saveNext(tv, title) {
  const m = /^(\d{1,2}):(\d{2})/.exec(tv || '');
  if (!m) { toast('Choose a time for the reminder.'); return false; }
  const d = new Date(); d.setHours(+m[1], +m[2], 0, 0);
  if (d.getTime() < Date.now() - M) d.setDate(d.getDate() + 1);
  NX = { at: d.getTime(), title: String(title || '').trim().slice(0, 60) || 'Reminder' };
  store.set('next', NX); renderNext();
  return true;
}

/* ================= screen: wake lock, night dim, fullscreen ================= */
let wl = null, wantWL = !!store.get('awake', false), night = !!store.get('night', false), autoNight = !!store.get('autonight', false), lastAuto = null;
const awakeOn = () => (NAT.on ? NAT.awake : !!wl);
async function reqWL(quiet) {
  if (NAT.on) return;
  try {
    if (!navigator.wakeLock) throw new Error('none');
    wl = await navigator.wakeLock.request('screen');
    wl.addEventListener('release', () => { wl = null; syncToggles(); });
    if (!quiet) toast('The screen stays on while Lull is open.');
  } catch (e) {
    wl = null;
    if (!quiet) { wantWL = false; store.set('awake', false); toast('Keep-awake is not available here. On iPad, set Auto-Lock to Never in Settings › Display & Brightness.'); }
  }
  syncToggles();
}
function toggleAwake() {
  if (wl) { wantWL = false; store.set('awake', false); wl.release().catch(() => {}); wl = null; syncToggles(); }
  else { wantWL = true; store.set('awake', true); reqWL(false); }
}
document.addEventListener('visibilitychange', () => { if (wantWL && document.visibilityState === 'visible' && !wl) reqWL(true); });
function setNight(on) { night = !!on; store.set('night', night); syncToggles(); }
function autoCheck() {
  if (!autoNight) return;
  const h = new Date().getHours(), want = h >= 22 || h < 7;
  if (want !== lastAuto) { lastAuto = want; setNight(want); }
}
function toggleFull() {
  const d = document;
  if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
  const fn = root.requestFullscreen || root.webkitRequestFullscreen;
  const fail = () => toast('Fullscreen is not available here. On iPad, add Lull to the Home Screen for a full-screen view.');
  if (!fn) { fail(); return; }
  try { const p = fn.call(root); if (p && p.catch) p.catch(fail); } catch (e) { fail(); }
}
function syncToggles() {
  press('[data-act="awake"]', awakeOn()); press('[data-act="night"]', night); press('[data-act="autonight"]', autoNight);
  press('.sh-tog[data-act="clock"]', is24());
  flag('awake', awakeOn()); flag('night', night);
}

/* ================= zoom: one panel fills the screen ================= */
let zoomed = null;
function setZoom(name) {
  $$('.is-zoomed', board).forEach(p => p.classList.remove('is-zoomed'));
  const p = name ? $(`[data-panel="${name}"]`, board) : null;
  zoomed = p ? name : null;
  if (p) p.classList.add('is-zoomed');
  flag('zoomed', !!zoomed);
  zoomUI();
  wantFrac = curFrac(); relayout();
  if (L && L.onZoom) L.onZoom(zoomed);
}
function zoomUI() {
  $$('[data-act="zoom"]', board).forEach(b => {
    const z = b.dataset.z || '';
    if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(z ? z === zoomed : !zoomed));
    const s = b.querySelector('svg');
    if (s && z) s.innerHTML = z === zoomed ? IC.collapse : IC.expand;
    if (z && b.dataset.zname) b.setAttribute('aria-label', (z === zoomed ? 'Shrink ' : 'Expand ') + b.dataset.zname);
  });
}
