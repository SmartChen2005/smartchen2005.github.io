import { crossingFrame, cycle, onBoard, riding } from './crossing.mjs?rev=1';
import { laneFrame, laneCycle, underConstruction, held } from './lane.mjs?rev=1';
import { driftFrame, driftCycle, drifting, sideways } from './drift.mjs?rev=2';

const turn = document.querySelector('.turn-control');
const crossing = document.querySelector('.crossing-control');
const lane = document.querySelector('.lane-control');
const drift = document.querySelector('.drift-control');
const playback = document.querySelector('.signs-playback');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
let timer;
let previous, request;

function animateSign(button, frame, duration, alternate, pose, label) {
  const parts = Object.fromEntries([...button.querySelectorAll('[data-part]')].map(el => [el.dataset.part, el]));
  const initial = button.getAttribute('aria-label');
  let elapsed = 0;
  function draw(seconds) {
    if (alternate(seconds) !== alternate(elapsed)) {
      button.setAttribute('aria-label', alternate(seconds) ? label : initial);
    }
    elapsed = seconds;
    for (const [name, attrs] of Object.entries(frame(seconds))) {
      const el = parts[name];
      for (const [key, value] of Object.entries(attrs)) {
        if (el.getAttribute(key) !== String(value)) el.setAttribute(key, value);
      }
    }
  }
  button.addEventListener('click', () => draw(alternate(elapsed) ? 0 : pose));
  button.disabled = false;
  return delta => draw((elapsed + delta) % duration);
}

const advanceCrossing = animateSign(crossing, crossingFrame, cycle, onBoard, riding, 'Skateboarder. Show pedestrian');
const advanceLane = animateSign(lane, laneFrame, laneCycle, underConstruction, held, 'Right lane closed ahead. Clear roadwork');
const advanceDrift = animateSign(drift, driftFrame, driftCycle, drifting, sideways, 'Mini Cooper drifting. Straighten up');

function animate(now) {
  const delta = (now - (previous ?? now)) / 1000;
  advanceCrossing(delta);
  advanceLane(delta);
  advanceDrift(delta);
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
playback.addEventListener('click', () => setPlayback(!playing));
document.addEventListener('visibilitychange', () => setPlayback(playing));
reduced.addEventListener('change', () => setPlayback(!reduced.matches));
turn.disabled = false;
playback.hidden = false;
setPlayback(playing);
