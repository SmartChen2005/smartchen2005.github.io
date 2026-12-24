const turn = document.querySelector('.turn-control');
const playback = document.querySelector('.signs-playback');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
let timer;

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
}

turn.addEventListener('click', switchSign);
playback.addEventListener('click', () => setPlayback(!playing));
document.addEventListener('visibilitychange', schedule);
reduced.addEventListener('change', () => setPlayback(!reduced.matches));
turn.disabled = false;
playback.hidden = false;
setPlayback(playing);
