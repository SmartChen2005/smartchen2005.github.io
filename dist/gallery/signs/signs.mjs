import { crossingFrame, cycle, onBoard, riding } from './crossing.mjs?rev=1';

const turn = document.querySelector('.turn-control');
const crossing = document.querySelector('.crossing-control');
const parts = Object.fromEntries([...crossing.querySelectorAll('[data-part]')].map(el => [el.dataset.part, el]));
const playback = document.querySelector('.signs-playback');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
let timer;
let elapsed = 0, previous, request;

function drawCrossing(seconds) {
  if (onBoard(seconds) !== onBoard(elapsed)) {
    crossing.setAttribute('aria-label', onBoard(seconds)
      ? 'Skateboarder. Show pedestrian'
      : 'Pedestrian crossing. Show skateboarder');
  }
  elapsed = seconds;
  for (const [name, attrs] of Object.entries(crossingFrame(seconds))) {
    const el = parts[name];
    for (const [key, value] of Object.entries(attrs)) {
      if (el.getAttribute(key) !== String(value)) el.setAttribute(key, value);
    }
  }
}

function animate(now) {
  drawCrossing((elapsed + (now - (previous ?? now)) / 1000) % cycle);
  previous = now;
  request = requestAnimationFrame(animate);
}

// A manual change gets a full reading interval. While paused it simply
// advances one step, including for visitors who prefer reduced motion.
function schedule() {
  clearTimeout(timer);
  if (playing && !document.hidden) timer = setTimeout(switchSign, 3200);
}

function switchSign() {
  const only = turn.classList.toggle('only');
  turn.setAttribute('aria-label', only
    ? 'Right turn only. Switch to No right turn'
    : 'No right turn. Switch to Right turn only');
  schedule();
}

function setPlayback(active) {
  playing = active;
  playback.classList.toggle('paused', !active);
  playback.querySelector('span').textContent = active ? 'Pause' : 'Play';
  schedule();
  cancelAnimationFrame(request);
  previous = undefined;
  if (playing && !document.hidden) request = requestAnimationFrame(animate);
}

turn.addEventListener('click', switchSign);
crossing.addEventListener('click', () => drawCrossing(onBoard(elapsed) ? 0 : riding));
playback.addEventListener('click', () => setPlayback(!playing));
document.addEventListener('visibilitychange', () => setPlayback(playing));
reduced.addEventListener('change', () => setPlayback(!reduced.matches));
turn.disabled = false;
crossing.disabled = false;
playback.hidden = false;
setPlayback(playing);
