#!/usr/bin/env node
// probe-layout.mjs — headless-Chrome layout probe for dock.html (zero dependencies; Node 22+ for global WebSocket).
// Usage: node scripts/probe-layout.mjs [path/to/dock.html]     env CHROME=/path/to/chrome to override the browser,
//        PROBE_ONLY="1440 右上角 closed" to run only the scenes matching every word.
//
// For 1440×900 and 1280×720 × layout 居中 / 右上角 × left drawer closed / open, it runs:
//   open search (focus in the box) → Alt+2 (card) → Alt+1 (pill) → Alt+2 (card)
// sampling every frame, and asserts:
//   col    the file preview's left/right edges = the card column ±2px from its first visible frame, never changing
//   order  settled after each step: cards → pill → preview, top to bottom, gaps ≥ 6px; no overlaps on any frame
//   search the search panel never overlaps the preview or the open drawer
//   pill   the pill never overlaps an island
//   errors zero console errors / uncaught exceptions
// Exit 0 = all PASS, 1 = any FAIL.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const T0 = Date.now();
const here = dirname(fileURLToPath(import.meta.url));
const FILE = resolve(process.argv[2] || join(here, '..', 'dock.html'));
const CHROME = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(existsSync);
if (!CHROME) { console.error('probe-layout: Chrome not found (set CHROME=...)'); process.exit(2); }

const port = 9300 + Math.floor(Math.random() * 500);
const prof = mkdtempSync(join(tmpdir(), 'probe-layout-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, '--window-size=1440,900', '--force-device-scale-factor=1',
  `--user-data-dir=${prof}`, '--no-first-run', '--allow-file-access-from-files', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const finish = (code) => { try { chrome.kill(); } catch {} setTimeout(() => { try { rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(code); }, 300); };

let targets;
for (let i = 0; i < 60 && !targets; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(200); } }
if (!targets) { console.error('probe-layout: could not reach headless Chrome'); finish(2); }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map(); let errors = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result?.result?.value;
};
const altKey = async (digit) => { // Alt+<digit>, by physical key (what the page listens for)
  const p = { key: String(digit), code: `Digit${digit}`, modifiers: 1, windowsVirtualKeyCode: 48 + digit };
  await send('Input.dispatchKeyEvent', { type: 'keyDown', ...p });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
};
await send('Runtime.enable');
await send('Page.enable');

// In-page helpers: a per-frame sampler that records every violation it sees.
const HELPERS = String.raw`
window.__W = (ms) => new Promise((r) => setTimeout(r, ms));
window.__btn = (t) => [...document.querySelectorAll('#demoCard button')].find((b) => b.textContent.trim().startsWith(t));
const R = (r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });
const vis = (el, min = 0.05) => { if (!el) return null; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < min) return null; if (el.getAttribute('aria-hidden') === 'true' || el.classList.contains('is-shell-hidden')) return null; const r = el.getBoundingClientRect(); return r.width >= 4 && r.height >= 4 ? R(r) : null; };
const depth = (a, b) => (a && b ? Math.min(Math.min(a.r, b.r) - Math.max(a.l, b.l), Math.min(a.b, b.b) - Math.max(a.t, b.t)) : 0);
const hit = (a, b) => depth(a, b) > 1;
window.__frame = () => {
  const dk = document.getElementById('ntDeck');
  const vw = document.documentElement.clientWidth;
  const sh = parseFloat(dk.style.getPropertyValue('--nt-shift')) || 0;
  const colR = vw - 16 + sh; const colL = colR - dk.offsetWidth;
  const pvEl = document.getElementById('evPreview');
  let pv = vis(pvEl);
  if (pv) { // strip the preview's entrance transform (2.6vw slide-in + 0.985 scale): keep its placement (the translate property)
    const m = new DOMMatrixReadOnly(getComputedStyle(pvEl).transform === 'none' ? undefined : getComputedStyle(pvEl).transform);
    const [ox, oy] = getComputedStyle(pvEl).transformOrigin.split(' ').map(parseFloat);
    const l = pv.l - ox * (1 - m.a) - m.e; const t = pv.t - oy * (1 - m.d) - m.f;
    pv = { l, t, r: l + pvEl.offsetWidth, b: t + pvEl.offsetHeight };
  }
  const cards = [...document.querySelectorAll('#ntDeck .nt-slot:not(.is-leaving) .nt-card')].map((c) => vis(c, 0.3)).filter(Boolean);
  const hud = document.getElementById('unifiedHudIsland');
  const pill = hud.classList.contains('show') ? vis(hud, 0.3) : null;
  const search = vis(document.getElementById('evSearch'), 0.3);
  const drawer = vis(document.getElementById('leftDrawer'), 0.3);
  const islands = [...document.querySelectorAll('.morph-island')].filter((el) => el !== hud && !hud.contains(el)).map((el) => [el.id || el.className.split(' ')[0], vis(el, 0.3)]).filter((x) => x[1]);
  return { colL, colR, pv, cards, pill, search, drawer, islands };
};
window.__sample = () => {
  const st = { frames: 0, pvFrames: 0, col: [], overlap: [], search: [], pill: [], edges: null };
  let go = true;
  const note = (arr, msg) => { if (arr.length < 3 && !arr.includes(msg)) arr.push(msg); };
  const hits = {}; // name -> {arr, n, max, first}
  const ov = (arr, name, a, b) => { const d = depth(a, b); if (d <= 1) return; /* sub-pixel grazes are rounding, not a visible overlap */ const h = hits[name] || (hits[name] = { arr, n: 0, max: 0, first: st.frames }); h.n++; h.max = Math.max(h.max, d); };
  (function f() {
    if (!go) return;
    st.frames++;
    const s = __frame();
    if (s.pv) {
      st.pvFrames++;
      const dl = s.pv.l - s.colL; const dr = s.pv.r - s.colR;
      if (Math.abs(dl) > 2 || Math.abs(dr) > 2) note(st.col, 'frame ' + st.frames + ': preview L/R off column by ' + dl.toFixed(1) + '/' + dr.toFixed(1) + 'px');
      if (!st.edges) st.edges = [s.pv.l, s.pv.r];
      else if (Math.abs(s.pv.l - st.edges[0]) > 0.5 || Math.abs(s.pv.r - st.edges[1]) > 0.5) note(st.col, 'frame ' + st.frames + ': preview edges moved ' + st.edges.map(Math.round) + ' → ' + [s.pv.l, s.pv.r].map(Math.round));
      s.cards.forEach((c, i) => ov(st.overlap, 'card ' + i + ' overlaps preview', c, s.pv));
      ov(st.overlap, 'pill overlaps preview', s.pill, s.pv);
      ov(st.search, 'search overlaps preview', s.search, s.pv);
    }
    s.cards.forEach((c, i) => ov(st.overlap, 'pill overlaps card ' + i, c, s.pill));
    ov(st.search, 'search overlaps drawer', s.search, s.drawer);
    for (const [n, r] of s.islands) ov(st.pill, 'pill overlaps island ' + n, s.pill, r);
    requestAnimationFrame(f);
  })();
  return () => { go = false; for (const [k, h] of Object.entries(hits)) h.arr.push(k + ': ' + h.n + ' frame(s) from frame ' + h.first + ', up to ' + h.max.toFixed(1) + 'px'); return st; };
};
// Settled check: cards → pill → preview, gaps ≥ 6 (only for the pieces that sit in the column).
window.__order = (step) => {
  const s = __frame(); const out = [];
  if (!s.pv) return [step + ': preview not visible'];
  const inCol = (r) => r && r.r > s.colL + 2 && r.l < s.colR - 2;
  const cardsB = s.cards.length ? Math.max(...s.cards.map((c) => c.b)) : null;
  if (s.pill && inCol(s.pill) && cardsB != null && s.pill.t - cardsB < 6) out.push(step + ': pill→cards gap ' + (s.pill.t - cardsB).toFixed(1) + 'px');
  if (s.pill && inCol(s.pill) && s.pv.t - s.pill.b < 6) out.push(step + ': preview→pill gap ' + (s.pv.t - s.pill.b).toFixed(1) + 'px');
  if (cardsB != null && s.pv.t - cardsB < 6) out.push(step + ': preview→cards gap ' + (s.pv.t - cardsB).toFixed(1) + 'px');
  return out;
};
window.__reset = async () => {
  document.querySelectorAll('#ntDeck .nt-slot:not(.is-leaving) .nt-x').forEach((x) => x.click());
  window.__hud?.hide?.();
  if (window.EverythingSearch?.isOpen()) window.EverythingSearch.close();
  await __W(1100);
};
`;

const SIZES = [[1440, 900], [1280, 720]];
const rows = [];
for (const [w, h] of SIZES) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: pathToFileURL(FILE).href });
  for (let i = 0; i < 40; i++) { await sleep(150); if (await ev(`return document.readyState==='complete' && !!window.EverythingSearch && !!document.getElementById('ntDeck')`).catch(() => false)) break; }
  await sleep(1200);
  await ev(HELPERS);
  for (const layout of ['居中', '右上角']) {
    if (layout === '右上角') await ev(`__btn('位置').click(); await __W(1600);`);
    for (const drawer of [false, true]) {
      if (process.env.PROBE_ONLY && !process.env.PROBE_ONLY.split(' ').every((k) => `${w} ${layout} ${drawer ? 'open' : 'closed'}`.includes(k))) continue;
      const errBefore = errors.length;
      await ev(`await __reset();` + (drawer ? `window.LeftDrawerAPI.open(); await __W(800);` : ''));
      // open search with focus in the box, sampling from the first frame
      await ev(`window.__stop = __sample(); window.EverythingSearch.open(); document.getElementById('evInput').focus(); await __W(900);`);
      const order = [];
      order.push(...await ev(`return __order('search open')`));
      await altKey(2); await sleep(850); order.push(...await ev(`return __order('Alt+2 card')`));
      await altKey(1); await sleep(850); order.push(...await ev(`return __order('Alt+1 pill')`));
      await altKey(2); await sleep(850); order.push(...await ev(`return __order('Alt+2 card')`));
      const st = await ev(`return window.__stop()`);
      await ev(`await __reset();` + (drawer ? `window.LeftDrawerAPI.close(); await __W(700);` : ''));
      const errs = errors.slice(errBefore);
      if (!st.pvFrames) st.col.push('preview never visible');
      rows.push({ scene: `${w}×${h} ${layout} drawer ${drawer ? 'open' : 'closed'}`, frames: st.frames,
        col: st.col, order: [...order, ...st.overlap], search: st.search, pill: st.pill, errors: errs.slice(0, 3) });
    }
  }
}

// ---------- report ----------
const COLS = ['col', 'order', 'search', 'pill', 'errors'];
const pad = (s, n) => s + ' '.repeat(Math.max(0, n - [...s].length - [...s].filter((c) => c > '\u2e80').length));
console.log(`probe-layout: ${FILE}`);
console.log(pad('scene', 34) + COLS.map((c) => pad(c, 7)).join('') + 'frames');
let fails = 0;
for (const r of rows) {
  const cells = COLS.map((c) => (r[c].length ? 'FAIL' : 'PASS'));
  fails += cells.filter((c) => c === 'FAIL').length;
  console.log(pad(r.scene, 34) + cells.map((c) => pad(c, 7)).join('') + r.frames);
}
for (const r of rows) for (const c of COLS) for (const m of r[c]) console.log(`  ${r.scene} · ${c}: ${String(m).split('\n')[0].slice(0, 160)}`);
console.log(`${fails ? 'FAIL' : 'PASS'} — ${rows.length} scenes, ${fails} failing check(s), ${((Date.now() - T0) / 1000).toFixed(1)}s`);
ws.close();
finish(fails ? 1 : 0);
