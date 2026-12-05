
/* ================= reader ================= */
const SAMPLE = {
  sample: true, title: 'Meditations', author: 'Marcus Aurelius · tr. George Long', file: 'meditations.txt',
  chapters: [
    { title: 'Book IV · 3', blocks: [
      ['h', 'Book IV · 3'],
      ['p', 'Men seek retreats for themselves, houses in the country, sea-shores, and mountains; and thou too art wont to desire such things very much. But this is altogether a mark of the most common sort of men, for it is in thy power whenever thou shalt choose to retire into thyself. For nowhere either with more quiet or more freedom from trouble does a man retire than into his own soul, particularly when he has within him such thoughts that by looking into them he is immediately in perfect tranquillity; and I affirm that tranquillity is nothing else than the good ordering of the mind. Constantly then give to thyself this retreat, and renew thyself; and let thy principles be brief and fundamental, which, as soon as thou shalt recur to them, will be sufficient to cleanse the soul completely, and to send thee back free from all discontent with the things to which thou returnest.'],
      ['p', 'For with what art thou discontented? With the badness of men? Recall to thy mind this conclusion, that rational animals exist for one another, and that to endure is a part of justice, and that men do wrong involuntarily; and consider how many already, after mutual enmity, suspicion, hatred, and fighting, have been stretched dead, reduced to ashes; and be quiet at last.'],
      ['p', 'But perhaps the desire of the thing called fame will torment thee. See how soon everything is forgotten, and look at the chaos of infinite time on each side of the present, and the emptiness of applause, and the changeableness and want of judgement in those who pretend to give praise, and the narrowness of the space within which it is circumscribed, and be quiet at last. For the whole earth is a point, and how small a nook in it is this thy dwelling, and how few are there in it, and what kind of people are they who will praise thee.'],
      ['p', 'This then remains: Remember to retire into this little territory of thy own, and above all do not distract or strain thyself, but be free, and look at things as a man, as a human being, as a citizen, as a mortal. But among the things readiest to thy hand to which thou shalt turn, let there be these, which are two. One is that things do not touch the soul, for they are external and remain immovable; but our perturbations come only from the opinion which is within. The other is that all these things, which thou seest, change immediately and will no longer be; and constantly bear in mind how many of these changes thou hast already witnessed. The universe is transformation: life is opinion.']
    ] },
    { title: 'Book IV · 17–18', blocks: [
      ['h', 'Book IV · 17–18'],
      ['p', 'Do not act as if thou wert going to live ten thousand years. Death hangs over thee. While thou livest, while it is in thy power, be good.'],
      ['p', 'How much trouble he avoids who does not look to see what his neighbour says or does or thinks, but only to what he does himself, that it may be just and pure; or as Agathon says, look not round at the depraved morals of others, but run straight along the line without deviating from it.']
    ] },
    { title: 'Book IV · 24', blocks: [
      ['h', 'Book IV · 24'],
      ['p', 'Occupy thyself with few things, says the philosopher, if thou wouldst be tranquil. But consider if it would not be better to say, Do what is necessary, and whatever the reason of the animal which is naturally social requires, and as it requires. For this brings not only the tranquillity which comes from doing well, but also that which comes from doing few things.'],
      ['p', 'For the greatest part of what we say and do being unnecessary, if a man takes this away, he will have more leisure and less uneasiness. Accordingly on every occasion a man should ask himself, Is this one of the unnecessary things? Now a man should take away not only unnecessary acts, but also unnecessary thoughts, for thus superfluous acts will not follow after.']
    ] },
    { title: 'Book IV · 49', blocks: [
      ['h', 'Book IV · 49'],
      ['p', 'Be like the promontory against which the waves continually break, but it stands firm and tames the fury of the water around it.'],
      ['p', 'Unhappy am I, because this has happened to me. Not so, but happy am I, though this has happened to me, because I continue free from pain, neither crushed by the present nor fearing the future. For such a thing as this might have happened to every man; but every man would not have continued free from pain on such an occasion.']
    ] }
  ]
};
let book = SAMPLE;
{ const b = store.get('book', null); if (b && Array.isArray(b.chapters) && b.chapters.length) book = b; }
const R = { ch: 0, page: 0, pages: 1, step: 1, delta: clamp(+store.get('rdDelta', 0) || 0, -4, 6) };
let wantFrac = 0, chLen = [], chTotal = 1, rdView = null, rdFlow = null, rdRO = null, rdRaf = 0;
{ const p = store.get('bookpos', null); if (p && p.title === book.title) { R.ch = clamp(p.ch | 0, 0, book.chapters.length - 1); wantFrac = +p.frac || 0; } }
function bookStats() {
  chLen = book.chapters.map(c => c.blocks.reduce((n, b) => n + b[1].length, 0));
  chTotal = chLen.reduce((a, b) => a + b, 0) || 1;
}
bookStats();
function renderChapter() {
  if (!rdFlow) return;
  rdFlow.innerHTML = book.chapters[R.ch].blocks.map(([k, x], i) => k === 'h' ? `<h3${i === 0 ? ' class="ch-first"' : ''}>${esc(x)}</h3>` : `<p>${esc(x)}</p>`).join('');
}
function attachReader() {
  if (rdRO) { rdRO.disconnect(); rdRO = null; }
  rdView = $('[data-rd-view]', board);
  rdFlow = rdView ? $('[data-rd-flow]', rdView) : null;
  readerMeta();
  if (!rdView || !rdFlow) return;
  renderChapter();
  if (window.ResizeObserver) { rdRO = new ResizeObserver(relayout); rdRO.observe(rdView); }
  bindReaderGestures(rdView);
  if (paginate(wantFrac != null ? wantFrac : curFrac())) show(false); else relayout();
}
function readerConf() { return (L && L.reader) || {}; }
function paginate(frac) {
  if (!rdView || !rdFlow) return false;
  const cs = getComputedStyle(rdView);
  const pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
  const conf = readerConf();
  const fs = (conf.base || 17) + R.delta;
  const lh = Math.round(fs * (conf.lh || 1.6));
  const vw = rdView.clientWidth, avail = rdView.clientHeight - pt - pb;
  if (!vw || avail < lh * 2) { wantFrac = frac; return false; }
  const vh = Math.floor(avail / lh) * lh;
  const cols = conf.cols ? conf.cols(vw) : (vw >= 720 ? 2 : 1);
  const G = cols === 2 ? (conf.gap || 56) : 32;
  const st = rdFlow.style;
  const colW = (vw - (cols - 1) * G) / cols;
  /* column-width rather than column-count: WebKit makes no columns at all for column-count 1 */
  st.width = vw + 'px'; st.height = vh + 'px'; st.columnCount = 'auto'; st.columnWidth = Math.floor(colW) + 'px'; st.columnGap = G + 'px';
  st.fontSize = fs + 'px'; st.lineHeight = lh + 'px'; st.setProperty('--lh', lh + 'px');
  const K = Math.max(1, usedColumns(colW, G), Math.round((rdFlow.scrollWidth + G) / (colW + G)));
  R.pages = Math.max(1, Math.ceil(K / cols));
  R.step = vw + G;
  R.page = clamp(Math.floor(frac * R.pages + 1e-6), 0, R.pages - 1);
  wantFrac = null;
  return true;
}
/* how many columns the chapter fills, from where its last lines sit */
function usedColumns(colW, G) {
  const last = rdFlow.lastElementChild;
  if (!last) return 1;
  const rg = document.createRange();
  rg.selectNodeContents(last);
  const rects = rg.getClientRects(), left0 = rdFlow.getBoundingClientRect().left;
  let far = 0;
  for (let i = 0; i < rects.length; i++) far = Math.max(far, rects[i].left - left0);
  return Math.floor((far + 2) / (colW + G)) + 1;
}
const curFrac = () => (R.pages > 1 ? R.page / R.pages : 0);
function relayout() {
  clearTimeout(rdRaf);
  rdRaf = setTimeout(() => { if (paginate(wantFrac != null ? wantFrac : curFrac())) show(false); }, 40);
}
function show(anim) {
  if (!rdFlow) return;
  const instant = !anim || reduce;
  if (instant) rdFlow.style.transition = 'none';
  rdFlow.style.transform = `translateX(${-R.page * R.step}px)`;
  if (instant) { void rdFlow.offsetWidth; rdFlow.style.transition = ''; }
  readerMeta();
  store.set('bookpos', { title: book.title, ch: R.ch, frac: curFrac() });
}
const fileSlug = b => b.file || ((String(b.title || 'book').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'book') + '.txt');
function readerMeta() {
  const before = chLen.slice(0, R.ch).reduce((a, b) => a + b, 0);
  const pct = clamp(Math.round((before + chLen[R.ch] * (R.page + 1) / R.pages) / chTotal * 100), 0, 100);
  const ch = book.chapters[R.ch], nCh = book.chapters.length, p = R.page + 1, P = R.pages, f = fileSlug(book);
  put('rd-title', book.title);
  put('rd-author', book.author || 'From this device');
  put('rd-author-short', (book.author || 'Your book').split(' · ')[0]);
  put('rd-ch', ch.title);
  put('rd-pos', `Ch. ${R.ch + 1} of ${nCh} · p. ${p} of ${P}`);
  put('rd-pct', pct + '%');
  put('rd-pagepct', `p. ${p} of ${P} · ${pct}%`);
  put('rd-pagebook', `Page ${p} of ${P} · ${pct}% of the book`);
  put('rd-file', f);
  put('rd-status', `${f} · ${R.ch + 1}/${nCh} · p${p}/${P} · ${pct}%`);
  put('rd-lcd', `P${p}/${P} ${pct}%`);
  prog('read', pct / 100);
  flag('book-sample', !!book.sample);
}
function fade() { if (!rdFlow) return; rdFlow.classList.remove('fade'); void rdFlow.offsetWidth; rdFlow.classList.add('fade'); }
function gotoChapter(i, frac) {
  R.ch = clamp(i, 0, book.chapters.length - 1);
  renderChapter();
  if (paginate(frac || 0)) show(false); else readerMeta();
  fade();
}
function rdNext() {
  if (R.page < R.pages - 1) { R.page++; show(true); }
  else if (R.ch < book.chapters.length - 1) gotoChapter(R.ch + 1, 0);
  else toast('That is the end of this book.');
}
function rdPrev() {
  if (R.page > 0) { R.page--; show(true); }
  else if (R.ch > 0) gotoChapter(R.ch - 1, 1);
}
function setDelta(d) {
  R.delta = clamp(R.delta + d, -4, 6); store.set('rdDelta', R.delta);
  wantFrac = curFrac(); relayout();
  toast(`Text size ${(readerConf().base || 17) + R.delta} px`);
}
function cycleSize() { const steps = [-2, -1, 0, 1, 2, 3, 4], i = steps.indexOf(R.delta); setDelta((i < 0 || i === steps.length - 1 ? steps[0] : steps[i + 1]) - R.delta); }
function bindReaderGestures(v) {
  let px = null, py = 0;
  v.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; });
  v.addEventListener('pointercancel', () => { px = null; });
  v.addEventListener('pointerup', e => {
    if (px === null) return;
    const dx = e.clientX - px, dy = e.clientY - py; px = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) rdNext(); else rdPrev(); return; }
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { const r = v.getBoundingClientRect(); if (e.clientX - r.left < r.width * 0.3) rdPrev(); else rdNext(); }
  });
  v.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); rdNext(); }
  });
}
if (document.fonts) {
  if (document.fonts.ready) document.fonts.ready.then(relayout);
  if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { wantFrac = wantFrac != null ? wantFrac : curFrac(); relayout(); });
}

/* opening books: EPUB without DRM, or plain text */
const bookPick = $('#bookPick');
let zipP = null;
function loadZip() {
  if (window.JSZip) return Promise.resolve(window.JSZip);
  if (!zipP) zipP = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload = () => (window.JSZip ? res(window.JSZip) : rej(new Error('EPUB support did not load. Open a .txt file instead.')));
    s.onerror = () => { zipP = null; rej(new Error('EPUB support could not load. Check the connection, or open a .txt file instead.')); };
    document.head.appendChild(s);
  });
  return zipP;
}
bookPick.addEventListener('change', async () => {
  const f = bookPick.files && bookPick.files[0];
  if (!f) return;
  try {
    const isEpub = /\.epub$/i.test(f.name) || f.type === 'application/epub+zip';
    const b = isEpub ? await parseEpub(f) : parseTxt(await f.text(), f.name);
    if (!b.chapters.length) throw new Error('No readable text was found in this file.');
    book = b; R.ch = 0; R.page = 0; wantFrac = 0; bookStats();
    let kept = true;
    try { localStorage.setItem('lull:book', JSON.stringify(b)); } catch (e) { kept = false; store.del('book'); }
    if (rdFlow) { renderChapter(); relayout(); fade(); } else readerMeta();
    if (sheetMode === 'book') openSheet('book');
    toast(kept ? `Opened ${b.title}.` : `Opened ${b.title}. It is too large to keep on this device, so open it again next time.`);
  } catch (err) { toast(err && err.message ? err.message : 'This file could not be opened.'); }
});
function useSample() {
  book = SAMPLE; store.del('book'); R.ch = 0; R.page = 0; wantFrac = 0; bookStats();
  if (rdFlow) { renderChapter(); relayout(); fade(); } else readerMeta();
}
function normPath(p) { const out = []; p.split('/').forEach(s => { if (s === '..') out.pop(); else if (s && s !== '.') out.push(s); }); return out.join('/'); }
function extractBlocks(doc) {
  const out = [], SEL = 'h1,h2,h3,h4,h5,h6,p,blockquote,li,pre,dt,dd';
  if (!doc.body) return out;
  doc.body.querySelectorAll(SEL).forEach(el => {
    if (el.querySelector(SEL)) return;
    const t = el.textContent.replace(/\s+/g, ' ').trim();
    if (t) out.push([/^H\d$/.test(el.tagName) ? 'h' : 'p', t]);
  });
  if (!out.length) (doc.body.textContent || '').split(/\n\s*\n/).forEach(s => { const t = s.replace(/\s+/g, ' ').trim(); if (t) out.push(['p', t]); });
  return out;
}
async function parseEpub(file) {
  const JSZip = await loadZip();
  const zip = await JSZip.loadAsync(file);
  const read = async p => { const f = zip.file(p) || zip.file(decodeURIComponent(p)); return f ? f.async('string') : null; };
  const enc = await read('META-INF/encryption.xml');
  if (enc && /URI="[^"]*\.x?html?"/i.test(enc)) throw new Error('This book is DRM-protected, so it cannot be opened here.');
  const xml = s => new DOMParser().parseFromString(s, 'application/xml');
  const container = await read('META-INF/container.xml');
  if (!container) throw new Error('This file is not a readable EPUB.');
  const rf = xml(container).getElementsByTagName('rootfile')[0];
  const opfPath = rf && rf.getAttribute('full-path');
  const opfSrc = opfPath ? await read(opfPath) : null;
  if (!opfSrc) throw new Error('This EPUB is missing its contents file.');
  const opf = xml(opfSrc);
  const dir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
  const first = tag => { const el = opf.getElementsByTagNameNS('*', tag)[0]; return el ? el.textContent.trim() : ''; };
  const manifest = {};
  Array.from(opf.getElementsByTagNameNS('*', 'item')).forEach(it => { manifest[it.getAttribute('id')] = it.getAttribute('href'); });
  const chapters = [];
  for (const ref of Array.from(opf.getElementsByTagNameNS('*', 'itemref'))) {
    const href = manifest[ref.getAttribute('idref')];
    if (!href) continue;
    const src = await read(normPath(dir + href.split('#')[0]));
    if (!src) continue;
    const blocks = extractBlocks(new DOMParser().parseFromString(src, 'text/html'));
    if (!blocks.length) continue;
    const h = blocks.find(b => b[0] === 'h');
    chapters.push({ title: ((h ? h[1] : '') || 'Section ' + (chapters.length + 1)).slice(0, 90), blocks });
  }
  return { title: first('title') || file.name.replace(/\.[^.]+$/, ''), author: first('creator'), file: file.name.toLowerCase(), chapters };
}
function parseTxt(text, fname) {
  const paras = text.replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(s => s.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
  const isHead = s => s.length < 80 && /^(chapter|book|part|section|prologue|epilogue|introduction|preface)\b/i.test(s);
  const chapters = []; let cur = null;
  paras.forEach(p => {
    const head = isHead(p);
    if (head || !cur || cur.blocks.length >= 80) { cur = { title: head ? p : 'Part ' + (chapters.length + 1), blocks: [] }; chapters.push(cur); }
    cur.blocks.push([head ? 'h' : 'p', p]);
  });
  return { title: fname.replace(/\.[^.]+$/, ''), author: '', file: fname.toLowerCase(), chapters };
}
