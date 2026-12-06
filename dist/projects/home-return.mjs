import { createGameSkyPainter, gameSkyDuration, gameSkyReturnFrame } from '../home-game-sky.mjs';
import { loadProjectsSky } from '../projects-sky.mjs?rev=20261206-entrance-performance';

const PREVIEW_WAIT_MS = 650;
const duration = gameSkyDuration(0);
const home = new URL('../', import.meta.url);

function installHomeReturn(links) {
  const { body, documentElement } = document;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const allowsMotion = () => !reduced.matches && !forced.matches;
  const sources = [...body.querySelectorAll(':scope > :is(header, main, footer, .projects-skip)')];
  let layer, artwork, painter, homeParts, link, restoreFocus;
  let frame = 0, timer = 0, playing = false, navigating = false;
  let previousInert = [];

  function prepare() {
    if (layer || !allowsMotion()) return;
    const sky = loadProjectsSky();
    const canvas = document.createElement('canvas');
    painter = createGameSkyPainter(canvas);
    if (!painter) { sky.catch(() => {}); return; }
    canvas.className = 'projects-home-sky';
    const preview = document.createElement('iframe');
    preview.className = 'projects-home-preview';
    preview.title = 'Homepage preview';
    preview.tabIndex = -1;
    preview.inert = true;
    layer = document.createElement('div');
    layer.className = 'projects-home-reveal';
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    preview.addEventListener('load', async () => {
      try {
        const page = preview.contentDocument;
        const main = page?.querySelector('.homepage');
        if (!main) { navigate(); return; }
        const portrait = main.querySelector('img');
        [artwork] = await Promise.all([sky, page.fonts.ready, portrait?.decode().catch(() => {})]);
        homeParts = [main, page.querySelector('.business-card-dock')].filter(Boolean);
        if (link && !navigating) play();
      } catch { navigate(); }
    }, { once: true });
    sky.catch(() => navigate());
    preview.src = home.href;
    layer.append(preview, canvas);
    body.append(layer);
  }

  function draw(elapsed) {
    const state = gameSkyReturnFrame(elapsed);
    layer.style.opacity = String(1 - state.page);
    for (const part of homeParts) part.style.opacity = String(state.sentence);
    painter.paint(artwork, state.spread, state.blue);
  }

  function navigate() {
    if (!link || navigating) return;
    navigating = true;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    if (playing) draw(duration);
    let committed = false;
    const commit = () => {
      if (committed) return;
      committed = true;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      location.assign(link.href);
    };
    if (playing && !document.hidden && allowsMotion()) {
      frame = requestAnimationFrame(commit);
      timer = setTimeout(commit, 50);
    } else commit();
  }

  function play() {
    playing = true;
    clearTimeout(timer);
    if (documentElement.clientWidth < innerWidth) body.dataset.photoGutter = '';
    body.dataset.projectsHomeReturn = 'reversing';
    const started = performance.now();
    draw(0);
    function tick(now) {
      const elapsed = now - started;
      if (elapsed >= duration) { navigate(); return; }
      draw(elapsed);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    timer = setTimeout(navigate, duration + 120);
  }

  function activate(event) {
    const target = event.currentTarget;
    if (event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      target.hasAttribute('download') || (target.target && target.target !== '_self') || !allowsMotion()) return;
    event.preventDefault();
    if (link || body.dataset.photoTransition) return;
    link = target;
    restoreFocus = event.detail === 0 ? target : null;
    previousInert = sources.map(element => element.inert);
    for (const element of sources) element.inert = true;
    if (homeParts) { play(); return; }
    timer = setTimeout(navigate, PREVIEW_WAIT_MS);
    prepare();
  }

  function restore() {
    if (!link) return;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    delete body.dataset.projectsHomeReturn;
    if (playing) delete body.dataset.photoGutter;
    sources.forEach((element, index) => { element.inert = previousInert[index]; });
    link = null;
    playing = navigating = false;
    restoreFocus?.focus({ preventScroll: true });
    restoreFocus = null;
  }

  for (const target of links) {
    target.addEventListener('pointerenter', prepare);
    target.addEventListener('focus', prepare);
    target.addEventListener('click', activate);
  }
  window.addEventListener('resize', () => { if (link) navigate(); else painter?.clear(); });
  window.addEventListener('pagehide', () => { if (!navigating) restore(); });
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') navigate(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) navigate(); });
  for (const preference of [reduced, forced]) preference.addEventListener('change', () => { if (!allowsMotion()) navigate(); });
}

if (window.top === window) {
  const links = [...document.querySelectorAll('.project-header__nav a[href]')].filter(link => {
    const { origin, pathname } = new URL(link.href);
    return origin === home.origin && (pathname === home.pathname || pathname === `${home.pathname}index.html`);
  });
  if (links.length) installHomeReturn(links);
}
