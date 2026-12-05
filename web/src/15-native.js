
/* ================= Lull iPad app: pinned sessions and the app bridge =================
   Everything here only runs inside the app (NAT.on). The app sends the pinned tiles with
   window.lullNative.update({tiles, awake, max, visible}); the page answers through nat(). */
function nat(type, data) {
  if (!NAT.on) return;
  try { window.webkit.messageHandlers.lull.postMessage(Object.assign({ type }, data || {})); } catch (e) {}
}
function tileSess(t, i) {
  const pinned = +t.pinnedAt || Date.now(), seen = +t.lastViewed || pinned;
  return { id: String(t.id), title: t.title || t.host || 'Pinned page', repo: t.host || 'web', branch: 'tile ' + (i + 1),
    status: 'idle', start: pinned, last: seen, now: 'Tap to open', ctx: 0, log: [[pinned, 'Pinned to the board']], tile: true };
}
/* the app colours its own screens from the current look */
function natTheme() {
  nat('theme', { bg: cssVar('--bg'), panel: cssVar('--panel'), text: cssVar('--text'), muted: cssVar('--muted'),
    line: cssVar('--line'), acc: cssVar('--acc'), look: lookId });
}
/* a board-level Fullscreen key becomes a way into the tiles */
function natMount() {
  $$('[data-act="full"]', board).forEach(b => { b.dataset.act = 'tiles'; b.textContent = 'Tiles'; b.setAttribute('aria-label', 'Open the session tiles'); });
}
/* under the list: a hint when nothing is pinned, and a way to pin another */
function natExtras() {
  const el = $('[data-list="sessions"]', board);
  if (!el) return;
  const n = SESS.length, room = n < NAT.max;
  const msg = n ? '' : '<span class="nat-msg">Pin a Claude session and it shows up here. Tap it to open the live page.</span>';
  const btn = room ? `<button type="button" class="nat-add" data-act="tile-add" data-preset="claude">${n ? '+ Pin another' : 'Pin a Claude session'}</button>` : '';
  if (!msg && !btn) return;
  if (el.tagName === 'TABLE') el.insertAdjacentHTML('beforeend', `<tbody class="nat-x"><tr><td></td><td colspan="3">${msg ? '└ ' + msg + ' ' : ''}${btn}</td></tr></tbody>`);
  else el.insertAdjacentHTML('beforeend', `<li class="nat-x">${msg}${btn}</li>`);
}
if (NAT.on) {
  flag('native', true);
  LABEL.idle = 'Pinned';
  window.lullNative = {
    update(st) {
      if (!st) return;
      if (st.max) NAT.max = +st.max || NAT.max;
      if (typeof st.awake === 'boolean') NAT.awake = st.awake;
      if (typeof st.visible === 'boolean') NAT.visible = st.visible;
      if (Array.isArray(st.tiles)) { NAT.tiles = st.tiles; SESS = st.tiles.map(tileSess); }
      renderSessions(); syncToggles();
      if (sheetMode === 'settings') refreshSheet();
    }
  };
  Object.assign(ACT, {
    sess: b => nat('openTile', { id: b.dataset.sid }),
    tiles: () => { closeSheet(); nat('openTiles'); },
    'tile-add': b => { closeSheet(); nat('addTile', { preset: b.dataset.preset || 'claude' }); },
    awake: () => {
      NAT.awake = !NAT.awake; nat('awake', { on: NAT.awake }); syncToggles();
      toast(NAT.awake ? 'The screen stays on while Lull is open.' : 'The screen can sleep as usual now.');
    }
  });
}
