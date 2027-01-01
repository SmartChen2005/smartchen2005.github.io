// A scroll-controlled illustration. The original video owns its own playback.
const range = document.querySelector('.rev-range');
const panel = range.querySelector('.drive-masthead');
const needle = panel.querySelector('.needle');
const lamps = [...panel.querySelectorAll('.shift-lights i')];
const sections = [...document.querySelectorAll('.drive-section')];
const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (max-height: 540px)');

function ease(x, start, end) {
  const t = Math.max(0, Math.min(1, (x - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

let pin = 0;
let frame = 0;
let lastRevs;
const progress = [];
function draw() {
  frame = 0;
  const rect = range.getBoundingClientRect();
  const height = panel.getBoundingClientRect().height;
  const tops = sections.map(section => section.getBoundingClientRect().top);
  const pinned = range.hasAttribute('data-live');
  const travel = pinned ? rect.height - height : height * .5;
  const p = quiet.matches ? 0 : (pin - rect.top) / Math.max(1, travel);

  // Accelerate into the red band, then lift on the upshift.
  const revs = ease(p, 0, .72) - .51 * ease(p, .76, .96);
  if (lastRevs !== revs) {
    lastRevs = revs;
    needle.setAttribute('transform', 'rotate(' + (-55 + 160 * revs) + ')');
    panel.style.setProperty('--lean', -9 * revs + 'deg');
    panel.style.setProperty('--shift', 2.2 * revs + 'cqw');
    const count = Math.round(5 + 13 * revs);
    lamps.forEach((lamp, i) => lamp.classList.toggle('lit', i < count));
  }

  sections.forEach((section, i) => {
    const t = quiet.matches ? 1 : ease(1 - tops[i] / innerHeight, .015, .44);
    if (progress[i] === t) return;
    progress[i] = t;
    section.style.setProperty('--stroke', .05 + .95 * t);
    section.style.setProperty('--inset', (1 - t) * 2.6 + 'cqw');
    section.style.setProperty('--slope', (t - 1) * 7 + 'deg');
  });
}

function request() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
}
function layout() {
  const room = innerHeight - panel.offsetHeight;
  const live = !quiet.matches && room >= 12;
  pin = live ? Math.min(room / 2, document.querySelector('.project-header').offsetHeight) : 0;
  range.style.setProperty('--pin', pin + 'px');
  range.toggleAttribute('data-live', live);
  request();
}
const resize = new ResizeObserver(layout);
resize.observe(panel);
resize.observe(document.body);
quiet.addEventListener('change', layout);
addEventListener('resize', layout);
addEventListener('pageshow', layout);
addEventListener('scroll', request, { passive: true });
document.addEventListener('visibilitychange', request);
layout();
