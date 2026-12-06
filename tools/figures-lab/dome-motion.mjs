import { createGameSkyPainter, gameSkyFrame } from '../runtime/home-game-sky.mjs';
import { loadProjectsSky, projectsSkyUrl } from '../runtime/projects-sky.mjs?rev=20261206-entrance-performance';

const stage = document.querySelector('main');
const picture = stage.querySelector('picture');
const replay = stage.querySelector('button');
const painter = createGameSkyPainter(stage.querySelector('canvas'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const forced = matchMedia('(forced-colors: active)');
const permitsMotion = () => painter && !reduced.matches && !forced.matches && !document.hidden;
const hoverDuration = 560, hoverSpread = .67;
let frame = 0, playback = 0, artworkUrl;

function reveal() {
  if (document.body.dataset.ready) return;
  document.body.dataset.ready = 'true';
  if (parent !== window) parent.postMessage({ type: 'figures-lab-ready' }, location.origin);
}

function settle() {
  playback++;
  cancelAnimationFrame(frame);
  frame = 0;
  delete stage.dataset.playing;
  picture.style.removeProperty('opacity');
  reveal();
}

async function play() {
  if (!permitsMotion()) { settle(); return; }
  const run = ++playback;
  artworkUrl = projectsSkyUrl();
  cancelAnimationFrame(frame);
  frame = 0;
  painter.clear();
  picture.style.opacity = '0';
  stage.dataset.playing = '';
  let sky;
  try { sky = await loadProjectsSky(); }
  catch {
    if (run === playback) { replay.hidden = true; settle(); }
    return;
  }
  if (run !== playback) return;
  if (!permitsMotion()) { settle(); return; }
  replay.hidden = false;
  const started = performance.now();

  function draw(now) {
    const elapsed = now - started;
    if (elapsed < hoverDuration) {
      // The homepage's hover portion leads directly into its clicked reveal.
      const spread = hoverSpread * (1 - (1 - elapsed / hoverDuration) ** 3);
      painter.paint(sky, spread);
    } else {
      const state = gameSkyFrame(elapsed - hoverDuration, hoverSpread);
      painter.paint(sky, state.spread, state.blue);
      picture.style.opacity = String(state.page);
      if (state.done) { settle(); return; }
    }
    frame = requestAnimationFrame(draw);
  }

  draw(started);
  reveal();
}

replay.addEventListener('click', play);
for (const preference of [reduced, forced]) preference.addEventListener('change', () => {
  if (permitsMotion()) replay.hidden = false;
  else { replay.hidden = true; settle(); }
});
window.addEventListener('resize', () => {
  if (!stage.hasAttribute('data-playing')) return;
  if (artworkUrl !== projectsSkyUrl()) play();
  else painter.clear();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) settle(); });
window.addEventListener('pagehide', settle);
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && parent !== window) parent.postMessage({ type: 'figures-lab-close' }, location.origin);
});
play();
