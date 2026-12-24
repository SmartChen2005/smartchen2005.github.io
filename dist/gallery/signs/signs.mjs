import { crossingFrame, cycle, onBoard, riding } from './crossing.mjs?rev=1';
import { laneFrame, laneCycle, underConstruction, held } from './lane.mjs?rev=1';
import { driftFrame, drifting } from './drift.mjs?rev=3';
import { firstBendAt, speedDigits, startCycle, startFrame } from './start.mjs?rev=3';

const turn = document.querySelector('.turn-control');
const crossing = document.querySelector('.crossing-control');
const lane = document.querySelector('.lane-control');
const drift = document.querySelector('.drift-control');
const signal = document.querySelector('.signal-control');
const speed = document.querySelector('.speed-control');
const playback = document.querySelector('.signs-playback');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
let timer;
let previous, request;

function painter(...buttons) {
  const parts = new Map();
  for (const button of buttons) {
    for (const el of button.querySelectorAll('[data-part]')) parts.set(el.dataset.part,el);
  }
  return frame => {
    for (const [name, attrs] of Object.entries(frame)) {
      const el = parts.get(name);
      for (const [key, value] of Object.entries(attrs)) {
        if (el.getAttribute(key) !== String(value)) el.setAttribute(key, value);
      }
    }
  };
}

function animateSign(button, frame, duration, alternate, pose, label) {
  const paint = painter(button);
  const initial = button.getAttribute('aria-label');
  let elapsed = 0;
  function draw(seconds) {
    if (alternate(seconds) !== alternate(elapsed)) {
      button.setAttribute('aria-label', alternate(seconds) ? label : initial);
    }
    elapsed = seconds;
    paint(frame(seconds));
  }
  button.addEventListener('click', () => draw(alternate(elapsed) ? 0 : pose));
  button.disabled = false;
  return delta => draw((elapsed + delta) % duration);
}

const advanceCrossing = animateSign(crossing, crossingFrame, cycle, onBoard, riding, 'Skateboarder. Show pedestrian');
const advanceLane = animateSign(lane, laneFrame, laneCycle, underConstruction, held, 'Right lane closed ahead. Clear roadwork');

const paintStart = painter(signal, speed);
const paintCar = painter(drift);
const parkedLabel = drift.getAttribute('aria-label');
let startTime = 0;
let start = startFrame(0);
function drawStart(seconds) {
  startTime = seconds;
  const frame = startFrame(seconds);
  if (frame.signal !== start.signal) signal.setAttribute('aria-label', frame.signal + '. Advance the start sequence');
  if (drifting(frame.progress) !== drifting(start.progress)) {
    drift.setAttribute('aria-label', drifting(frame.progress) ? 'Mini Cooper drifting. Straighten up' : parkedLabel);
  }
  if (frame.progress !== start.progress) paintCar(driftFrame(frame.progress));
  paintStart(frame.parts);
  start = frame;
  if (!playing) syncSpeedSign();
}
// Pause on a complete reading, even halfway through a vertical slide.
// Keep the accessible name stable during automatic playback.
function syncSpeedSign() {
  if (!playing) paintStart(speedDigits(start.mph));
  const reading = playing ? 'Speed limit sign' : 'Speed limit sign, ' + start.mph + ' miles per hour';
  speed.setAttribute('aria-label', reading + '. Advance the start sequence');
}
drift.addEventListener('click', () => drawStart(drifting(start.progress) ? 0 : firstBendAt));
drift.disabled = false;
for (const button of [signal,speed]) {
  button.addEventListener('click', () => drawStart(start.next));
  button.disabled = false;
}

function animate(now) {
  const delta = (now - (previous ?? now)) / 1000;
  advanceCrossing(delta);
  advanceLane(delta);
  drawStart((startTime + delta) % startCycle);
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
  syncSpeedSign();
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
