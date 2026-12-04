import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { studies, studyEdition } from './figures-of-speech.mjs';

const study = studies.find(entry => entry.experiment === 'opening-flythrough');
const edition = studyEdition(study);
const sourceCommit = 'f50cc47f516df42bb1aaaa9644ae58ee6d11356f';
const output = `dist/projects/figures-of-speech/editions/${edition}`;
const manifestPath = `${output}/manifest.json`;
const draft = process.argv.includes('--draft');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  for (const file of manifest.files) {
    if (digest(fs.readFileSync(`${output}/${file.path}`)) !== file.sha256) {
      throw new Error(`Preserved payload changed: ${file.path}`);
    }
  }
  console.log(`Verified immutable edition ${edition}.`);
  process.exit(0);
}

const files = [];
const source = name => `dist/projects/gran-turismo/${name}`;
const tracked = name => execFileSync('git', ['show', `${sourceCommit}:${source(name)}`], { maxBuffer: 8_000_000 });
const provenance = (name, bytes) => ({ source: { path: source(name), sha256: digest(bytes) } });

function write(name, bytes, metadata) {
  const target = `${output}/${name}`;
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, bytes);
  files.push({ path: name, sha256: digest(bytes), ...metadata });
}

for (const name of ['world-data.js', 'render.js', 'throw-avatar.js']) {
  const bytes = tracked(name);
  write(`runtime/${name}`, bytes, provenance(name, bytes));
}

const atlas = tracked('atlas.js');
const original = atlas.toString('utf8').replaceAll('\r\n', '\n');
function section(start, end) {
  const from = original.indexOf(`\n${start}`) + 1;
  const to = original.indexOf(`\n${end}`, from) + 1;
  if (!from || !to) throw new Error(`Could not isolate ${start} in the pinned atlas.`);
  return original.slice(from, to).trimEnd();
}

const stone = tracked('index.html').toString('utf8').match(/id="star-stone-cue"[^>]*data-start="([\d.]+)" data-end="([\d.]+)"/);
if (!stone) throw new Error('The pinned Star Stone cue could not be found.');
const runtime = `// Gran Turismo's opening, isolated from the pinned ${sourceCommit.slice(0, 7)} atlas.
import './render.js';
import './throw-avatar.js';
import './world-data.js';

export function createFlight(sky, mesh) {
  const { camera, dot, span, pose, meshBatch, clearCanvas, createRenderer } = window.grandTurismoRender;
  const throwAvatar = window.grandTurismoAvatar;
  const data = window.GRAND_TURISMO_MAP;
  const atlas = { sky, renderer: createRenderer(mesh) };
  const stoneCue = { start: ${Number(stone[1])}, end: ${Number(stone[2])} };
  const byId = new Map(data.nodes.map(node => [node.id, node]));
  let stoneImpact, throwSetup, tavi;

${section('  const clamp =', '  const size =')}

${section('  function pointsOf(', '  function fit(')}

${section('  function drawSky(', '  function line(')}

${section('  function orbitPoint(', '  function atlasCamera(')}

  stoneImpact = findStoneImpact();
  const contacts = data.nodes.filter(node => node.kind !== 'debris');
  const terrain = data.nodes.filter(node => node.kind === 'debris' && node.bounds.length);
  const ship = contacts.find(node => node.kind === 'ship' || node.kind === 'prototypeShip');
  const tree = contacts.find(node => node.kind === 'WorldTree') || ship || contacts[0];
  const treeCenter = span(pointsOf(tree)).center;
  const portal = contacts.find(node => node.kind === 'finish');
${section('    if (portal?.veil && data.flightTavi', "    section.toggleAttribute('data-prototype'").replace(/^  /gm, '')}
${section('    const scenery = terrain.filter', "    document.body.style.setProperty('--sky'").replace(/^  /gm, '')}

  function draw(progress, width, height) {
    const flight = flightCamera(progress, width, height);
    const { view: from, effects, exposure = 1 } = stoneShot(flight, progress, width, height);
    if (tavi && progress >= .60 && progress <= .91) effects.push(tavi.effect);
    const view = camera(from.yaw, from.elevation, from.center, from.scale,
      width * (from.frameX ?? .5), height * (from.frameY ?? .5));
    view.distance = from.distance;
    view.perspective = 1;
    drawSky(atlas, view, width, height);
    atlas.renderer.draw(view, width, height, 1.12 * exposure, from.focus, from.range, 1, effects);
  }

  return { draw, skyColor: data.skyColor || '#150f15' };
}
`;
write('runtime/flight.mjs', runtime, { ...provenance('atlas.js', atlas), adaptation: 'Original perspective camera, scene lighting, star field, throw choreography and Tavi placement. Driven over the full 0–1 range independently of Atlas scroll and docking.' });

for (const name of ['flight-player.mjs', 'flight-player.css']) {
  write(`${study.experiment}/${name}`, fs.readFileSync(`tools/figures-lab/${name}`));
}
const figure = fs.readFileSync('tools/figures-lab/flight.html', 'utf8');
const copy = Object.fromEntries(['title', 'number', 'description', 'perspectiveHeading', 'perspective', 'image', 'alt'].map(key => [key, study[key]]));
const escape = value => value.replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
write(`${study.experiment}/index.html`, figure.replace(/\{\{(\w+)\}\}/g, (_, key) => escape(copy[key])));

if (draft) {
  console.log(`Built draft ${edition}. Capture a 1280 × 720 frame as ${study.image} beside the player, then run without --draft.`);
  process.exit(0);
}

const poster = `${study.experiment}/${study.image}`;
const image = fs.readFileSync(`${output}/${poster}`);
if (image.subarray(0, 3).toString('hex') !== 'ffd8ff') throw new Error('The edition needs a JPEG from the 3D scene.');
files.push({ path: poster, sha256: digest(image), source: { description: '1280 × 720 render from the isolated scene during the opening World Tree orbit.' } });
const manifest = {
  edition, sourceCommit, preserved: edition.slice(0, 10),
  description: 'The Gran Turismo opening from first frame through Longship arrival, preserved as a playable real-time 3D cinematography study.',
  studies: [{ slug: study.experiment, kind: study.world, title: study.title }], files,
};
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Preserved ${files.length} payloads for ${edition}.`);
