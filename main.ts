import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Fastest Top-10 Most Frequent Lines.
// Reads the single case file from the input dir, counts its non-empty
// lines (split on LF only), and writes the 10 most frequent as
// "count line", sorted by count desc, then by line in byte order.
// Lines are handled as latin1: one char per byte, so string order is
// byte order, and writing back as latin1 reproduces the input bytes
// exactly (CR stays part of its line, case and spaces untouched).
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const names = readdirSync(inputDir);
let inFile = '';
for (const n of names) {
  if (n.endsWith('.in')) { inFile = n; break; }
}
if (!inFile) throw new Error('no .in case file in ' + inputDir);
const id = inFile.slice(0, -3);
const text = readFileSync(join(inputDir, inFile), 'latin1');

const counts = new Map();
let start = 0;
for (;;) {
  const nl = text.indexOf('\n', start);
  const end = nl === -1 ? text.length : nl;
  if (end > start) {
    const line = text.slice(start, end);
    counts.set(line, (counts.get(line) || 0) + 1);
  }
  if (nl === -1) break;
  start = nl + 1;
}

const top = [...counts.entries()].sort((a, b) => {
  if (b[1] !== a[1]) return b[1] - a[1];
  if (a[0] < b[0]) return -1;
  if (a[0] > b[0]) return 1;
  return 0;
}).slice(0, 10);

let out = '';
for (const [line, c] of top) out += c + ' ' + line + '\n';
writeFileSync(join(outputDir, id + '.out'), out, 'latin1');
