#!/usr/bin/env node
// Writes every icon picture of dock.html (window.GLYPHS) as its own white SVG file, for the native build.
//   node scripts/export-glyphs.mjs <folder> [file]      (default file: ../dock.html relative to this script)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , out, file] = process.argv;
if (!out) { console.error('usage: node scripts/export-glyphs.mjs <folder> [dock.html]'); process.exit(1); }
const src = readFileSync(resolve(file || join(dirname(fileURLToPath(import.meta.url)), '..', 'dock.html')), 'utf8').replace(/\r\n/g, '\n');
const start = src.indexOf('(() => {', src.indexOf('window.GLYPHS = '));
const end = src.indexOf('\n  })();', start);
if (start < 0 || end < 0) { console.error('window.GLYPHS not found'); process.exit(1); }
const glyphs = new Function(`return ${src.slice(start, end)}\n})()`)();
mkdirSync(out, { recursive: true });
for (const [name, body] of Object.entries(glyphs)) {
  writeFileSync(join(out, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#fff">${body.replaceAll('currentColor', '#fff')}</svg>\n`);
}
console.log(`${Object.keys(glyphs).length} pictures -> ${resolve(out)}`);
