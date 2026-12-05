
/* ================= loops and start ================= */
let ticks = 0;
setInterval(() => {
  ticks++;
  const minute = renderTime(false);
  if (minute) { renderNext(); autoCheck(); if (L && L.onMinute) L.onMinute(new Date()); }
  renderProg(); renderFocus(); renderEye();
  if (ticks % 30 === 0) stepSessions();
  if (ticks % 15 === 0 || minute) renderSessions();
}, 1000);
let lastF = performance.now(), wt = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden || !NAT.visible) { lastF = now; return; }
  const dt = (now - lastF) / 1000;
  if (dt < 1 / 32) return;
  lastF = now;
  const d = Math.min(dt, 0.1);
  updateBands(d, now / 1000);
  wt += d * (reduce ? 0.3 : 1) * (0.5 + E * 0.8);
  if (L && L.frame) L.frame(wt, d, now / 1000);
}
setLook(lookId, { hash: false });
autoCheck();
if (wantWL) reqWL(true);
wake();
requestAnimationFrame(frame);
nat('ready');
})();
</script>
