/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const root = document.documentElement, body = document.body, board = $('#board');
const store = {
  get(k, d) { try { const v = localStorage.getItem('lull:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('lull:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem('lull:' + k); } catch (e) {} }
};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const M = 60000;
const pad2 = n => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + pad2(s % 60); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lc = s => (s ? s.charAt(0).toLowerCase() + s.slice(1) : '');
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 4200);
}
/* every element marked data-b="key" shows that value; data-p="key" gets a --p fraction */
function put(k, v) {
  v = v == null ? '' : String(v);
  document.querySelectorAll('[data-b="' + k + '"]').forEach(el => { if (el.textContent !== v) el.textContent = v; });
}
function prog(k, f) {
  const v = clamp(+f || 0, 0, 1).toFixed(4);
  document.querySelectorAll('[data-p="' + k + '"]').forEach(el => el.style.setProperty('--p', v));
}
function press(sel, on) { document.querySelectorAll(sel).forEach(el => el.setAttribute('aria-pressed', String(!!on))); }
function flag(n, on) { body.classList.toggle(n, !!on); }
/* Inside the Lull iPad app the page talks to the app through a message handler; in a browser NAT.on stays false. */
const NAT = { on: false, tiles: [], awake: true, visible: true, max: 4 };
try { NAT.on = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.lull); } catch (e) {}

const IC = {
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
  collapse: '<path d="M20 10h-6V4M4 14h6v6M14 10l6-6M10 14l-6 6"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  looks: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  wind: '<path d="M3 9h11a3 3 0 1 0-3-3"/><path d="M3 15h15a3 3 0 1 1-3 3"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>'
};
const FI = {
  prev: '<path d="M6 5h2v14H6zM20 5v14L9 12z"/>', next: '<path d="M16 5h2v14h-2zM4 5v14l11-7z"/>',
  play: '<path d="M7 4.5v15l13-7.5z"/>', pause: '<path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/>'
};
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${p}</svg>`;

/* ================= looks registry ================= */
const LOOKS = {}, ORDER = ['stillwater', 'ink', 'terminal', 'console', 'horizon'];
let L = null, lookId = root.getAttribute('data-look') || 'stillwater';
function defineLook(id, def) { def.id = id; LOOKS[id] = def; }

/* ================= time ================= */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function is24() { const v = store.get('h24:' + lookId, null); return v == null ? !!(L && L.clock24) : !!v; }
function hm(d, h24) {
  if (h24 == null) h24 = is24();
  const h = d.getHours(), m = pad2(d.getMinutes());
  return h24 ? pad2(h) + ':' + m : (h % 12 || 12) + ':' + m;
}
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 864e5 + 1) / 7);
}
let lastMin = -1;
function renderTime(force) {
  const d = new Date();
  put('t-s', pad2(d.getSeconds()));
  const key = d.getHours() * 60 + d.getMinutes();
  if (key === lastMin && !force) return false;
  lastMin = key;
  const h24 = is24(), h = d.getHours();
  put('t-h', h24 ? pad2(h) : String(h % 12 || 12));
  put('t-m', pad2(d.getMinutes()));
  put('t-ap', h24 ? '' : (h < 12 ? 'AM' : 'PM'));
  const day = DAYS[d.getDay()], mon = MONTHS[d.getMonth()], dd = d.getDate(), y = d.getFullYear(), wk = isoWeek(d);
  const doy = Math.round((Date.UTC(y, d.getMonth(), dd) - Date.UTC(y, 0, 0)) / 864e5);
  put('day', day);
  put('date', `${dd} ${mon} ${y}`);
  put('daydate', `${day}, ${dd} ${mon}`);
  put('wk', `Week ${wk} · Day ${doy}`);
  put('b-date', `${dd} ${mon} · week ${wk}`);
  put('c-date', `${day.slice(0, 3)} ${dd} ${mon.slice(0, 3)} ${y}`.toLowerCase());
  put('c-wk', `week ${wk} · day ${doy}`);
  put('d-date', `${day.slice(0, 3)} ${dd} ${mon.slice(0, 3)} · Wk ${wk}`);
  return true;
}

/* ================= Claude sessions (example data) ================= */
const LABEL = { needs: 'Needs you', working: 'Working', done: 'Done', idle: 'Idle' };
const RANK = { needs: 0, working: 1, done: 2, idle: 3 };
function exampleSessions() {
  const T0 = Date.now();
  return [
    { id: 'lull', title: 'Session tracker for Lull', repo: 'vibe', branch: 'main', status: 'working', start: T0 - 12 * M, last: T0 - 20e3, now: 'Editing standby.html', ctx: 38,
      log: [[T0 - 1 * M, 'Edited standby.html (+142 −36)'], [T0 - 5 * M, 'Read 6 files in src/'], [T0 - 11 * M, 'Planned the panel layout']],
      acts: ['Editing standby.html', 'Reading reader.js', 'Checking the script for errors', 'Tuning the dark palette'] },
    { id: 'checkout', title: 'Fix flaky checkout test', repo: 'storefront', branch: 'fix/checkout-flake', status: 'needs', start: T0 - 27 * M, last: T0 - 3 * M, now: 'Waiting for your approval', ctx: 61,
      ask: { cmd: 'npm run test:e2e' },
      log: [[T0 - 3 * M, 'Asked to run npm run test:e2e'], [T0 - 4 * M, 'Edited 1 file (+6 −2)'], [T0 - 6 * M, 'Patched waitFor() around the total in cart.spec.ts:118'],
        [T0 - 12 * M, 'Found a race: the cart total renders before prices load'], [T0 - 20 * M, 'Ran the e2e suite 5 times: 2 failures in cart.spec.ts']],
      acts: ['Running npm run test:e2e', 'Reading the test output', 'Checking cart.spec.ts again'] },
    { id: 'oauth', title: 'Move auth to OAuth 2.1', repo: 'api-gateway', branch: 'feat/oauth', status: 'working', start: T0 - 41 * M, last: T0 - 50e3, now: 'Running tests · 214 passed', ctx: 72,
      log: [[T0 - 2 * M, 'Edited auth/refresh.ts'], [T0 - 14 * M, 'Added PKCE to the login flow'], [T0 - 33 * M, 'Read the OAuth 2.1 notes']],
      acts: ['Running tests · 214 passed', 'Editing auth/refresh.ts', 'Reading middleware/session.ts', 'Running tests · 221 passed'] },
    { id: 'notes', title: 'Release notes for v2.4', repo: 'docs', branch: 'release/2.4', status: 'done', start: T0 - 52 * M, last: T0 - 18 * M, now: 'Opened pull request #482', ctx: 24,
      log: [[T0 - 18 * M, 'Opened pull request #482'], [T0 - 25 * M, 'Wrote 14 changelog entries'], [T0 - 47 * M, 'Read 31 merged pull requests']] },
    { id: 'pgv', title: 'Compare pgvector index types', repo: 'research', branch: 'main', status: 'idle', start: T0 - 95 * M, last: T0 - 64 * M, now: 'Waiting for your next message', ctx: 45,
      log: [[T0 - 64 * M, 'Summarised HNSW vs IVFFlat'], [T0 - 80 * M, 'Ran 3 benchmark queries'], [T0 - 92 * M, 'Read the pgvector README']] }
  ];
}
let SESS = NAT.on ? [] : exampleSessions();
function dur(ms) {
  const m = Math.round(ms / M);
  if (m < 1) return 'under a min';
  if (m < 60) return m + ' min';
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}
function durS(ms) { const m = Math.max(0, Math.round(ms / M)); return m < 60 ? m + 'm' : Math.round(m / 60) + 'h'; }
function sTime(s, now) {
  if (s.status === 'working') return dur(now - s.start);
  if (s.status === 'needs') return 'waiting ' + dur(now - s.last);
  return now - s.last < M ? 'just now' : dur(now - s.last) + ' ago';
}
function sTimeS(s, now) {
  if (s.status === 'working') return durS(now - s.start);
  if (s.status === 'needs') return durS(now - s.last);
  return durS(now - s.last) + ' ago';
}
function sTimeLcd(s, now) {
  const m = Math.max(0, Math.round((s.status === 'working' ? now - s.start : now - s.last) / M));
  return m < 60 ? pad2(m) + 'm' : Math.round(m / 60) + 'h';
}
const sWhat = s => (s.status === 'needs' && s.ask ? 'Wants to run ' + s.ask.cmd : s.now);
const sessById = id => SESS.find(s => s.id === id);
function sessCounts() { const c = { needs: 0, working: 0, done: 0, idle: 0 }; SESS.forEach(s => { c[s.status]++; }); return c; }
function sessSorted() { return SESS.slice().sort((a, b) => RANK[a.status] - RANK[b.status] || b.last - a.last); }
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
function renderSessions() {
  const now = Date.now(), c = sessCounts(), list = sessSorted();
  flag('has-needs', c.needs > 0);
  if (NAT.on) {
    const n = SESS.length;
    put('s-summary', n ? plural(n, 'session', 'sessions') + ' pinned' : 'Nothing pinned yet');
    put('s-short', n ? n + ' pinned' : ''); put('s-counts', n ? n + ' pinned' : '');
    put('s-c-head', n ? plural(n, 'session', 'sessions') + ' pinned' : 'nothing pinned'); put('s-needs', '');
    if (L && L.sessions) L.sessions(SESS.slice(), c, now);   // pinned order, matching the tiles
    natExtras();
    return;
  }
  const needsTxt = c.needs ? plural(c.needs, 'needs you', 'need you') : '';
  put('s-summary', c.needs
    ? `${plural(c.needs, 'session needs', 'sessions need')} you` + (c.working ? ` · ${c.working} working` : '')
    : c.working ? `${plural(c.working, 'session', 'sessions')} working quietly` : 'All sessions are quiet');
  put('s-short', [needsTxt, c.working && c.working + ' working'].filter(Boolean).join(' · ') || 'All quiet');
  put('s-counts', [needsTxt, c.working && c.working + ' working', c.done && c.done + ' done', c.idle && c.idle + ' idle'].filter(Boolean).join(' · ') || 'No sessions');
  put('s-c-head', plural(SESS.length, 'session', 'sessions') + (c.needs ? ` · ${c.needs} waiting on you` : ''));
  put('s-needs', needsTxt || (c.working ? c.working + ' working' : 'All quiet'));
  if (L && L.sessions) L.sessions(list, c, now);
}
function answer(id, how) {
  const s = sessById(id);
  if (!s || s.status !== 'needs' || !s.ask) return;
  const now = Date.now(), cmd = s.ask.cmd;
  if (how === 'deny') { s.now = 'Looking for another way to check the fix'; s.log.unshift([now, 'You denied ' + cmd]); }
  else { s.now = 'Running ' + cmd; s.log.unshift([now, (how === 'always' ? 'You always allowed ' : 'You allowed ') + cmd]); }
  s.status = 'working'; s.ask = null; s.last = now; s.ai = 0;
  renderSessions();
  toast((how === 'deny' ? 'Denied' : 'Allowed') + ' in the example. Nothing was sent to Claude.');
}
function stepSessions() {
  const now = Date.now();
  SESS.forEach(s => {
    if (s.status !== 'working' || !s.acts) return;
    s.ai = ((s.ai || 0) + 1) % s.acts.length;
    s.now = s.acts[s.ai]; s.last = now;
    s.log.unshift([now, s.now]); s.log.length = Math.min(s.log.length, 6);
  });
}
