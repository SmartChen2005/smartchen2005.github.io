const embedded = window.parent !== window;
const picture = document.querySelector('#picture');
const mesh = document.querySelector('#mesh');
const sky = document.querySelector('#sky');
const poster = document.querySelector('#flight-poster');
const play = document.querySelector('#play');
const seek = document.querySelector('#seek');
const time = document.querySelector('#time');
const controls = document.querySelector('#controls');
const status = document.querySelector('#flight-status');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const duration = Number(seek.max);

if (embedded) {
  document.documentElement.classList.add('embedded');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') parent.postMessage({ type: 'figures-lab-close' }, location.origin);
  });
}

function ready() {
  document.body.dataset.ready = 'true';
  if (embedded) parent.postMessage({ type: 'figures-lab-ready' }, location.origin);
}

try {
  const { createFlight } = await import('../runtime/flight.mjs');
  const flight = createFlight(sky, mesh);
  let position = 0;
  let request = 0;
  let lastFrame;

  const clock = seconds => `0:${String(Math.floor(seconds)).padStart(2, '0')}`;

  function draw() {
    const width = picture.clientWidth, height = picture.clientHeight;
    if (width && height) flight.draw(position / duration, width, height);
  }

  function update() {
    seek.value = position;
    seek.setAttribute('aria-valuetext', `${clock(position)} of ${clock(duration)}`);
    time.textContent = `${clock(position)} / ${clock(duration)}`;
    draw();
  }

  function pause() {
    cancelAnimationFrame(request);
    request = 0;
    lastFrame = undefined;
    play.textContent = position === duration ? 'Replay' : 'Play';
  }

  function advance(now) {
    const elapsed = lastFrame === undefined ? 0 : (now - lastFrame) / 1000;
    lastFrame = now;
    position = Math.min(duration, position + elapsed);
    update();
    if (position === duration) pause();
    else request = requestAnimationFrame(advance);
  }

  function start() {
    if (position === duration) position = 0;
    play.textContent = 'Pause';
    request = requestAnimationFrame(advance);
  }

  play.addEventListener('click', () => request ? pause() : start());
  seek.addEventListener('input', () => {
    position = Number(seek.value);
    pause();
    update();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  motion.addEventListener('change', event => { if (event.matches) pause(); });
  new ResizeObserver(draw).observe(picture);

  picture.style.setProperty('--sky', flight.skyColor);
  update();
  sky.hidden = mesh.hidden = false;
  poster.hidden = true;
  controls.hidden = false;
  ready();
  if (!motion.matches && !document.hidden) start();
} catch (error) {
  console.error('Could not load the Gran Turismo flight.', error);
  status.hidden = false;
  status.textContent = 'The 3D shot could not load. Reload this page to try again.';
  ready();
}
