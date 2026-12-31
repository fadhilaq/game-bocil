// Memperbarui daftar berkas di sw.js. Jalankan: node tools/build-sw.mjs
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const SKIP = /^(\.|node_modules|test|tools|questions|brand|README|CLAUDE|sw\.js|package)|\.(md|txt)$/;

function filesIn(dir = '') {
  return readdirSync(root + dir, { withFileTypes: true }).filter(f => !SKIP.test(f.name))
    .flatMap(f => (f.isDirectory() ? filesIn(`${dir}${f.name}/`) : [`${dir}${f.name}`])).sort();
}

export function buildSw() {
  const files = Object.fromEntries(filesIn().map(path => [path, `sha256-${createHash('sha256').update(readFileSync(root + path)).digest('base64')}`]));
  return readFileSync(`${root}sw.js`, 'utf8').replace(/^const FILES = .*$/m, () => `const FILES = ${JSON.stringify(files)};`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(`${root}sw.js`, buildSw());
