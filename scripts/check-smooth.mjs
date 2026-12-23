#!/usr/bin/env node
// Static smoothness check for dock.html (zero dependencies).
//   node scripts/check-smooth.mjs [file]      (default: ../dock.html relative to this script)
// Rules
//   (a) motion only via transform / opacity: CSS transitions, @keyframes and WAAPI .animate() keyframes
//       must not animate layout properties (width, height, top, left, right, bottom, margin*, padding*, inset).
//   (b) no animated blur: transitions / keyframes / .animate() must not animate filter or backdrop-filter.
//   (c) no layout reads in frame code: no offsetWidth/offsetHeight/getBoundingClientRect/getComputedStyle/
//       client*/scroll* reads directly inside a requestAnimationFrame callback or a UnifiedHost spring stepper.
// Reviewed exceptions live in ALLOW below (matched on the offending line's text, so moving lines doesn't
// break them) or inline as a `smooth-ok: <reason>` comment on the same line. Exit 0 = PASS, 1 = FAIL.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const FILE = resolve(process.argv[2] || join(here, '..', 'dock.html'));
const src = readFileSync(FILE, 'utf8');
const LINES = src.split('\n');
const starts = [0];
for (let i = 0; i < src.length; i++) if (src[i] === '\n') starts.push(i + 1);
const lineOf = (idx) => { let lo = 0; let hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= idx) lo = mid; else hi = mid - 1; } return lo + 1; };

// ---- reviewed exceptions: [rule, substring of the offending line, reason] ----
const ALLOW = [
  ['b', 'transition: opacity 0.55s ease, filter 0.55s ease, border-color 0.35s ease;', 'idle dimming of collapsed bar islands: filter is saturate(), not blur, on 40px islands'],
  ['b', 'filter 0.28s ease 0.08s', 'terminal island header text fade (small inner element)'],
  ['b', '        filter 0.32s ease,', 'demo console collapse: blur only while it shrinks into its pill (demo tool, not a product panel)'],
  ['b', '        filter 0.30s ease,', 'demo console collapse (same as above)'],
  ['a', '        top calc(0.34s * var(--spring-dur-scale)) var(--spring-ease),', 'HUD pill top/left: re-placed while hidden (hud-snap); visible moves use translate'],
  ['a', '        left calc(0.38s * var(--spring-dur-scale)) var(--smooth-ease),', 'HUD pill top/left (same as above)'],
  ['a', 'transition: width 0.6s var(--smooth-ease);', 'battery gauge fill in the control centre (a few px tall)'],
  ['a', 'transition: left calc(0.45s * var(--spring-dur-scale)) var(--smooth-ease), transform', 'KNOWN DEBT: centre islands glide on `left` when the 居中/右上角 layout is toggled (rare, user-triggered)'],
  ['c', 'const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);', 'a glide started from code (back to top, keyboard selection) reads the list extent each frame; the wheel itself is left to the browser since Round 62'],
  ['c', 'const rect = island.getBoundingClientRect();', 'pointer halo: one read per pointer move, skipped while any spring is running'],
  ['c', 'const overflow = el.scrollWidth - vp.clientWidth;', 'one-shot measure after a lyric change (not a frame loop)'],
];

// Rules (a) and (b) are about panels — large surfaces where a layout or blur animation costs a full re-layout /
// re-blur per frame. Small widgets (digits, lyric lines, chips, icons) may use them.
const PANEL_CSS = /(morph-island|left-drawer|#leftDrawer|#evSearch|#evPreview|\.ev-panel|#rightDockShell|right-dock-shell|#paneControl|\.nt-deck|\.nt-card|\.nt-slot|#ntToast|#unifiedHudIsland|hud-island|sfx-surface|#demoCard|term-desktop-window|#terminalIsland|#midFusedIsland|#termLeftFusedIsland|#rightFusedIsland|#fusedIsland|#islandAnchor|fused-island|\.cc-|panel)/i;
const PANEL_JS = /(panel|drawer|evPreview|evSearch|\bpv\b|shell|island|nt-?card|\bcard\b|deck|\bhud|surf|toastEl|demoCard|termWin|window)/i;
const LAYOUT = /^(width|height|min-width|min-height|max-width|max-height|top|left|right|bottom|inset|margin(-\w+)?|padding(-\w+)?)$/;
const BLUR = /^(filter|backdrop-filter|-webkit-backdrop-filter)$/;
const READS = /\b(offsetWidth|offsetHeight|offsetTop|offsetLeft|clientWidth|clientHeight|scrollHeight|scrollWidth|getBoundingClientRect|getComputedStyle)\b/g;

const findings = [];
function report(rule, idx, msg) {
  const ln = lineOf(idx);
  const text = LINES[ln - 1] || '';
  if (/smooth-ok:/.test(text)) return;
  const a = ALLOW.find(([r, sub]) => r === rule && text.includes(sub));
  findings.push({ rule, ln, msg, allowed: a ? a[2] : null });
}

// ---------- CSS ----------
for (const m of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
  const css = m[1];
  const base = m.index + m[0].indexOf(css);
  const selectorAt = (i) => { const open = css.lastIndexOf('{', i); const prev = Math.max(css.lastIndexOf('}', open - 1), css.lastIndexOf('{', open - 1), css.lastIndexOf(';', open - 1)); return css.slice(prev + 1, open).trim(); };
  const panelAnims = new Set();
  for (const a of css.matchAll(/(?<![\w-])animation(-name)?\s*:\s*([^;}]+)/g)) {
    if (!PANEL_CSS.test(selectorAt(a.index))) continue;
    a[2].split(',').forEach((part) => part.trim().split(/\s+/).forEach((w) => panelAnims.add(w)));
  }
  for (const t of css.matchAll(/(?<![\w-])transition(-property)?\s*:\s*([^;}]+)/g)) {
    if (!PANEL_CSS.test(selectorAt(t.index))) continue;
    const val = t[2].replace(/!important/g, '');
    if (/^\s*(none|inherit|initial|unset)\s*$/.test(val)) continue;
    const props = t[1]
      ? val.split(',').map((p) => p.trim())
      : val.split(/,(?![^(]*\))/).map((p) => p.trim().split(/\s+/)[0]);
    const valStart = t.index + t[0].indexOf(t[2]);
    let from = 0;
    for (const prop of props) {
      const off = t[2].indexOf(prop, from); if (off >= 0) from = off + prop.length;
      const at = base + (off < 0 ? t.index : valStart + off); // report the line that holds this property
      if (prop === 'all') { report('a', at, 'transition: all (may animate layout or blur)'); continue; }
      if (LAYOUT.test(prop)) report('a', at, `transition animates layout property "${prop}"`);
      if (BLUR.test(prop)) report('b', at, `transition animates "${prop}" (blur)`);
    }
  }
  for (const k of css.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    if (!panelAnims.has(k[1])) continue;
    let depth = 1; let i = k.index + k[0].length;
    while (i < css.length && depth) { if (css[i] === '{') depth++; else if (css[i] === '}') depth--; i++; }
    const body = css.slice(k.index + k[0].length, i);
    for (const p of body.matchAll(/([\w-]+)\s*:(?!:)/g)) {
      if (LAYOUT.test(p[1])) report('a', base + k.index + k[0].length + p.index, `@keyframes ${k[1]} animates layout property "${p[1]}"`);
      if (BLUR.test(p[1])) report('b', base + k.index + k[0].length + p.index, `@keyframes ${k[1]} animates "${p[1]}" (blur)`);
    }
  }
}

// ---------- JS ----------
function blockEnd(code, open) { // index after the '}' matching code[open] === '{' (strings / comments skipped roughly)
  let depth = 0; let q = null;
  for (let j = open; j < code.length; j++) {
    const c = code[j];
    if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; }
    if (c === '/' && code[j + 1] === '/') { const n = code.indexOf('\n', j); if (n < 0) return code.length; j = n; continue; }
    if (c === '/' && code[j + 1] === '*') { const n = code.indexOf('*/', j + 2); if (n < 0) return code.length; j = n + 1; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (!depth) return j + 1; }
  }
  return code.length;
}
function fnBody(code, name) {
  const re = new RegExp(`(?:function\\s+${name}\\s*\\([^)]*\\)\\s*|(?:const|let|var)\\s+${name}\\s*=\\s*(?:async\\s*)?(?:function\\s*)?\\([^)]*\\)\\s*(?:=>\\s*)?)\\{`);
  const m = re.exec(code);
  if (!m) return null;
  const open = m.index + m[0].length - 1;
  return { start: open, end: blockEnd(code, open) };
}
function frameCallbacks(code) {
  const out = [];
  const add = (argStart, label) => {
    const rest = code.slice(argStart, argStart + 160);
    const id = rest.match(/^\s*([A-Za-z_$][\w$]*)\s*[,)}\n]/);
    if (id && !/^(function|async)$/.test(id[1])) { const b = fnBody(code, id[1]); if (b) out.push({ ...b, label: `${label} ${id[1]}()` }); return; }
    const head = rest.match(/^\s*(?:async\s*)?(?:function\s*\w*\s*)?\([^)]*\)\s*(?:=>\s*)?\{|^\s*\w+\s*=>\s*\{/);
    if (head) { const open = argStart + head[0].length - 1; out.push({ start: open, end: blockEnd(code, open), label: `${label} (inline)` }); }
  };
  for (const m of code.matchAll(/requestAnimationFrame\s*\(/g)) add(m.index + m[0].length, 'rAF');
  for (const m of code.matchAll(/registerPhysicsStepper\s*\([^,()]+,/g)) add(m.index + m[0].length, 'spring stepper');
  for (const m of code.matchAll(/stepPhysics\s*:/g)) add(m.index + m[0].length, 'spring stepper');
  return out;
}
for (const m of src.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
  const code = m[1];
  const base = m.index + m[0].indexOf(code);
  for (const a of code.matchAll(/\.animate\(\s*\[/g)) {
    const recv = code.slice(Math.max(0, a.index - 60), a.index).split(/[;\n]/).pop();
    if (!PANEL_JS.test(recv)) continue;
    const kf = code.slice(a.index, blockEndArr(code, a.index + a[0].length - 1));
    for (const p of kf.matchAll(/[{,]\s*['"]?([a-zA-Z]+)['"]?\s*:/g)) {
      const prop = p[1].replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      if (prop === 'offset' || prop === 'easing' || prop === 'composite') continue;
      if (LAYOUT.test(prop)) report('a', base + a.index, `.animate() keyframes animate layout property "${prop}"`);
      if (BLUR.test(prop)) report('b', base + a.index, `.animate() keyframes animate "${prop}" (blur)`);
    }
  }
  const seen = new Set();
  for (const cb of frameCallbacks(code)) {
    if (seen.has(cb.start)) continue;
    seen.add(cb.start);
    const body = code.slice(cb.start, cb.end);
    for (const r of body.matchAll(READS)) report('c', base + cb.start + r.index, `layout read "${r[1]}" inside ${cb.label}`);
  }
}
function blockEndArr(code, open) { let d = 0; for (let j = open; j < code.length; j++) { if (code[j] === '[') d++; else if (code[j] === ']') { d--; if (!d) return j + 1; } } return code.length; }

// ---------- output ----------
const bad = findings.filter((f) => !f.allowed);
const ok = findings.filter((f) => f.allowed);
const NAMES = { a: 'motion via transform/opacity only', b: 'no animated blur', c: 'no layout reads in rAF / spring steps' };
console.log(`check-smooth: ${FILE}`);
for (const r of ['a', 'b', 'c']) {
  const n = bad.filter((f) => f.rule === r);
  console.log(`  ${n.length ? 'FAIL' : 'PASS'}  (${r}) ${NAMES[r]}${n.length ? ` — ${n.length} issue(s)` : ''}`);
  n.forEach((f) => console.log(`        line ${f.ln}: ${f.msg}`));
}
if (ok.length) {
  const groups = new Map();
  ok.forEach((f) => { const k = `${f.rule}\u0000${f.allowed}`; groups.set(k, [...(groups.get(k) || []), f.ln]); });
  console.log(`  allowlisted: ${ok.length}`);
  groups.forEach((lns, k) => { const [r, why] = k.split('\u0000'); console.log(`        (${r}) line ${[...new Set(lns)].join(', ')} — ${why}`); });
}
console.log(bad.length ? `FAIL — ${bad.length} new violation(s)` : 'PASS');
process.exit(bad.length ? 1 : 0);
