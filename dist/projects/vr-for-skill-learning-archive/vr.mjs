import data from './interaction-data.mjs';
import { wheelMotion, mapMotion } from '../assets/vr-study-motion.mjs';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const forced = matchMedia('(forced-colors: active)');

// Each prop settles once per visit to the cover. Static art is the no-JS fallback.
if ('IntersectionObserver' in window) {
  const sceneObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-in-view', entry.isIntersecting);
    }
  }, { rootMargin: '0px 0px -48px 0px' });
  document.querySelectorAll('.scene-cover').forEach(cover => sceneObserver.observe(cover));
}

const clamp = value => Math.max(0, Math.min(1, value));
const studies = [];
let frame = 0, dirty = true, lastTime = 0;

// Real paragraphs determine timing. Only illustration motion eases; browser scroll
// remains native, and manual controls work independently of scroll position.
function connectStudy(root, selector, items, endpoints, render) {
  if (!root) return;
  const buttons = [...root.querySelectorAll(selector)];
  const stops = [...root.querySelectorAll('[data-scroll-stop]')];
  const caption = root.querySelector('.study-caption');
  const motion = root.hasAttribute('data-procedure') ? wheelMotion(root, data) : mapMotion(root);
  let selected = -1, manualY = null, current = 0, target = 0;
  function select(index, manual = false) {
    if (manual) {
      manualY = scrollY;
      target = endpoints[index];
      schedule();
    }
    if (selected === index) return;
    selected = index;
    caption.setAttribute('aria-live', manual ? 'polite' : 'off');
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    render(index);
    caption.textContent = `${String(index + 1).padStart(2, '0')} / ${items[index].title}`;
  }
  buttons.forEach((button, index) => {
    button.disabled = false;
    button.addEventListener('click', () => select(index, true));
    button.addEventListener('keydown', event => {
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
        : (index + (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1) + buttons.length) % buttons.length;
      // Finish keyboard navigation before recording the manual scroll position;
      // a smooth focus scroll must not be mistaken for the reader resuming scroll.
      buttons[next].scrollIntoView({ block: 'center', behavior: 'instant' });
      buttons[next].focus({ preventScroll: true });
      select(next, true);
    });
  });
  root.classList.add('is-enhanced');
  select(0);
  motion(0);
  studies.push({
    sync() {
      if (reduced.matches || forced.matches) return;
      if (manualY !== null && Math.abs(scrollY - manualY) < 2) return;
      manualY = null;
      const bounds = root.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > innerHeight) return;
      const centers = stops.map(stop => {
        const rect = stop.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      const focusLine = innerHeight * (innerWidth <= 760 ? .75 : .55);
      target = clamp((focusLine - centers[0]) / (centers.at(-1) - centers[0]));
      const nearest = centers.reduce((best, center, i) =>
        Math.abs(center - focusLine) < Math.abs(centers[best] - focusLine) ? i : best, 0);
      select(nearest);
    },
    paint(dt) {
      const immediate = reduced.matches || forced.matches;
      current = immediate ? target : current + (target - current) * (1 - Math.exp(-dt / 160));
      if (Math.abs(target - current) < .0002) current = target;
      root.style.setProperty('--study-progress', current.toFixed(4));
      motion(current);
      return current !== target;
    }
  });
}
const procedure = document.querySelector('[data-procedure]');
connectStudy(procedure, '[data-step-button]', data.steps, [.14, .48, .78, 1], index => {
  procedure.dataset.step = String(index);
});
const navigation = document.querySelector('[data-navigation]');
connectStudy(navigation, '[data-journey-button]', data.journey, [0, .5, 1], index => {
  navigation.dataset.space = data.journey[index].space;
  navigation.dataset.journey = String(index);
});

function tick(time) {
  frame = 0;
  const dt = lastTime ? Math.min(48, time - lastTime) : 16;
  lastTime = time;
  if (dirty) { dirty = false; studies.forEach(study => study.sync()); }
  const moving = studies.map(study => study.paint(dt)).some(Boolean);
  if (moving && !document.hidden) frame = requestAnimationFrame(tick);
  else lastTime = 0;
}
function schedule() {
  dirty = true;
  if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
}
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule);
addEventListener('pageshow', schedule);
reduced.addEventListener('change', schedule);
forced.addEventListener('change', schedule);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(frame); frame = 0; lastTime = 0; }
  else schedule();
});
document.fonts.ready.then(schedule);
schedule();
