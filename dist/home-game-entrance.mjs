import { createGameSkyPainter, gameSkyFrame } from './home-game-sky.mjs';
import { loadProjectsSky } from './projects-sky.mjs?rev=20261206-entrance-performance';

const HOVER_SPREAD = .67;
const clamp = value => Math.max(0, Math.min(1, value));

export function installGameEntrance(link, canvas, { begin, reset, blocked }) {
  const painter = createGameSkyPainter(canvas);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const effectsEnabled = () => !reduce.matches && !forced.matches;
  const destination = new URL(link.href, location.href);
  const { body } = document;
  const home = document.querySelector('.homepage');
  let sky, requestedSky, preview, ready = false;
  let frame = 0, timer = 0, spread = 0, previewing = false;
  let active = false, navigating = false, previousInert = false, restoreFocus = false;

  function prepare(openPreview = false) {
    if (!painter || !effectsEnabled() || destination.origin !== location.origin) return;
    const pending = loadProjectsSky();
    if (pending !== requestedSky) {
      requestedSky = pending;
      pending.then(art => {
        if (pending !== requestedSky) return;
        sky = art;
        painter.clear();
        syncPreview();
      }, () => { if (pending === requestedSky) requestedSky = null; });
    }
    if (!openPreview || preview) return;
    preview = document.createElement('iframe');
    preview.className = 'game-destination';
    preview.title = 'Projects page preview';
    preview.tabIndex = -1;
    preview.inert = true;
    preview.setAttribute('aria-hidden', 'true');
    preview.addEventListener('load', () => {
      try { ready = !!preview.contentDocument?.querySelector('#page-title'); }
      catch { ready = false; }
    });
    preview.src = destination.href;
    body.append(preview);
  }

  function syncPreview() {
    if (active || !painter) return;
    cancelAnimationFrame(frame);
    frame = 0;
    const to = previewing ? HOVER_SPREAD : 0;
    if (!sky || document.hidden || !effectsEnabled()) {
      spread = 0;
      painter.clear();
      return;
    }
    const from = spread, started = performance.now();
    const duration = to > from ? 560 : 240;
    function tick(now) {
      const progress = clamp((now - started) / duration);
      spread = from + (to - from) * (1 - (1 - progress) ** 3);
      painter.paint(sky, spread);
      frame = progress < 1 ? requestAnimationFrame(tick) : 0;
    }
    if (to !== from) frame = requestAnimationFrame(tick);
    else if (to) painter.paint(sky, to);
  }

  function navigate() {
    if (!active || navigating) return;
    navigating = true;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    home.style.opacity = '0';
    spread = 1;
    painter.paint(sky, 1, 1);
    if (ready) preview.style.opacity = '1';
    body.dataset.gameTransition = 'handoff';
    let committed = false;
    const commit = () => {
      if (committed) return;
      committed = true;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      location.assign(destination.href);
    };
    if (document.hidden || !effectsEnabled()) commit();
    else {
      frame = requestAnimationFrame(commit);
      timer = setTimeout(commit, 50);
    }
  }

  function cleanup() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = timer = 0;
    spread = 0;
    active = navigating = previewing = false;
    painter.clear();
    delete body.dataset.gameTransition;
    home.style.removeProperty('opacity');
    home.inert = previousInert;
    preview?.style.removeProperty('opacity');
    reset();
    if (restoreFocus) link.focus({ preventScroll: true });
    restoreFocus = false;
  }

  function play(event) {
    if (event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    if (active || blocked()) { event.preventDefault(); return; }
    if (!sky || !effectsEnabled()) return;
    event.preventDefault();
    prepare(true);
    begin();
    cancelAnimationFrame(frame);
    active = true;
    previousInert = home.inert;
    restoreFocus = event.detail === 0;
    home.inert = true;
    body.dataset.gameTransition = 'points';
    const from = spread, started = performance.now();
    function tick(now) {
      const state = gameSkyFrame(now - started, from);
      spread = state.spread;
      body.dataset.gameTransition = state.page ? 'arrival' : state.blue ? 'sky' : 'points';
      home.style.opacity = String(state.sentence);
      painter.paint(sky, spread, state.blue);
      if (ready) preview.style.opacity = String(state.page);
      if (state.done) navigate();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    timer = setTimeout(navigate, 1200);
  }

  link.addEventListener('click', play);
  window.addEventListener('resize', () => {
    if (active) { navigate(); return; }
    painter?.clear();
    prepare();
    syncPreview();
  });
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    if (active && !navigating) cleanup();
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    if (active) cleanup();
    else syncPreview();
  });
  document.addEventListener('visibilitychange', () => {
    if (active && document.hidden) navigate();
    else if (!active) syncPreview();
  });
  document.addEventListener('keydown', event => { if (active && event.key === 'Escape') navigate(); });
  for (const preference of [reduce, forced]) preference.addEventListener('change', () => {
    if (active) navigate();
    else { prepare(); syncPreview(); }
  });
  prepare();
  return {
    get active() { return active; },
    setPreview(value) {
      previewing = value;
      if (value) prepare(true);
      syncPreview();
    },
  };
}
