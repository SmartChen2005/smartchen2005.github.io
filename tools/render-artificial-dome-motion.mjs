import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const hover = process.argv.includes('--hover');
const edition = hover ? '2026-12-06-artificial-dome-hover' : '2026-12-06-artificial-dome-motion';
const entry = hover ? 'dome-hover' : 'dome-motion';
const sourceCommit = '2d268d7d3050f74fdf137afd6aa497404792d131';
const output = `dist/projects/figures-of-speech/editions/${edition}`;
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const template = name => fs.readFileSync(`tools/figures-lab/${name}`, 'utf8').replace(/\r\n/g, '\n');
const payloads = [
  { path: 'blue-starry-sky/index.html', bytes: template(`${entry}.html`) },
  { path: `blue-starry-sky/${entry}.mjs`, bytes: template(`${entry}.mjs`) },
];

for (const file of ['home-game-sky.mjs', 'home-paper.mjs', 'projects-sky.mjs',
  'projects/assets/blue-concave-sky.svg', 'projects/assets/blue-concave-sky-mobile.svg']) {
  const source = `dist/${file}`;
  const bytes = execFileSync('git', ['show', `${sourceCommit}:${source}`]);
  payloads.push({ path: `runtime/${file}`, bytes, source: { path: source, sha256: digest(bytes) } });
}

const manifest = JSON.stringify({
  edition, sourceCommit, preserved: '2026-12-06',
  description: hover
    ? 'The original blue dome fades to its point pattern on hover or focus and returns on exit.'
    : 'The Game Designer light reveal plays independently and settles into the original Artificial Dome surface.',
  source: 'tools/render-artificial-dome-motion.mjs',
  studies: [{ slug: 'blue-starry-sky', kind: 'sky', title: 'Artificial Dome' }],
  files: payloads.map(({ path: file, bytes, source }) => ({ path: file, sha256: digest(bytes), ...(source && { source }) })),
}, null, 2) + '\n';
payloads.push({ path: 'manifest.json', bytes: manifest });

const committed = execFileSync('git', ['ls-tree', '-r', '--name-only', 'HEAD', '--', output], { encoding: 'utf8' }).trim();
for (const payload of payloads) {
  const target = `${output}/${payload.path}`;
  if (committed) {
    assert.equal(digest(fs.readFileSync(target)), digest(payload.bytes), `Create a new edition to change ${payload.path}`);
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, payload.bytes);
  }
}
console.log(`Verified Artificial Dome motion edition: ${edition}.`);
