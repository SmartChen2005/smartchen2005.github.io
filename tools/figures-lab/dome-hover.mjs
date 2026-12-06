import { createGameSkyPainter, gameSkyFrame } from '../runtime/home-game-sky.mjs';
import { loadProjectsSky, projectsSkyUrl } from '../runtime/projects-sky.mjs?rev=20261206-entrance-performance';

const stage = document.querySelector('main');
const painter = createGameSkyPainter(stage.querySelector('canvas'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const forced = matchMedia('(forced-colors: active)');
const permitsMotion = () => painter && !reduced.matches && !forced.matches;
const hoverDuration = 560, hoverSpread = .67;
let frame = 0, request = 0, artworkUrl, sky;

function reveal() {
  if (document.body.dataset.ready) return;
  document.body.dataset.ready = 'true';
  if (parent !== window) parent.postMessage({ type: 'figures-lab-ready' }, location.origin);
}

function showStill() {
  request++;
  cancelAnimationFrame(frame);
  frame = 0;
  delete stage.dataset.loading;
  delete stage.dataset.lightsReady;
  delete stage.dataset.blueReady;
  stage.removeAttribute('tabindex');
  reveal();
}

function finishIntro() {
  cancelAnimationFrame(frame);
  frame = 0;
  painter.paint(sky, 1);
  // CSS keeps the two registered layers in place and retargets their fade on hover.
  stage.dataset.blueReady = '';
}

async function prepare(intro = false) {
  if (!permitsMotion()) { showStill(); return; }
  const ticket = ++request;
  artworkUrl = projectsSkyUrl();
  cancelAnimationFrame(frame);
  frame = 0;
  if (intro) stage.dataset.loading = '';
  let loaded;
  try { loaded = await loadProjectsSky(); }
  catch {
    if (ticket === request) showStill();
    return;
  }
  if (ticket !== request) return;
  sky = loaded;
  painter.clear();
  stage.dataset.lightsReady = '';
  delete stage.dataset.loading;
  stage.tabIndex = 0;
  if (!intro || document.hidden) { finishIntro(); reveal(); return; }

  const started = performance.now();
  function draw(now) {
    const elapsed = now - started;
    const spread = elapsed < hoverDuration
      ? hoverSpread * (1 - (1 - elapsed / hoverDuration) ** 3)
      : gameSkyFrame(elapsed - hoverDuration, hoverSpread).spread;
    if (spread >= 1) { finishIntro(); return; }
    painter.paint(sky, spread);
    frame = requestAnimationFrame(draw);
  }
  draw(started);
  reveal();
}

for (const preference of [reduced, forced]) preference.addEventListener('change', () => prepare());
window.addEventListener('resize', () => {
  if (!permitsMotion()) return;
  if (artworkUrl !== projectsSkyUrl()) prepare(stage.hasAttribute('data-loading') || !!frame);
  else if (sky && stage.hasAttribute('data-lights-ready')) {
    painter.clear();
    if (!frame) painter.paint(sky, 1);
  }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && frame) finishIntro(); });
window.addEventListener('pagehide', showStill);
window.addEventListener('pageshow', event => { if (event.persisted) prepare(); });
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && parent !== window) parent.postMessage({ type: 'figures-lab-close' }, location.origin);
});
prepare(true);
