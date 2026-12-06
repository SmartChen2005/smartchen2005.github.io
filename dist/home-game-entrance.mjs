import { prepareCanvas } from './home-paper.mjs';
import { drawSkyDot, loadProjectsSky, projectsSkyGradient } from './projects-sky.mjs?rev=20261206-entrance-performance';

const HOVER_SPREAD = .67;
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };

export function gameSkyDotReveal(x, y, spread) {
  const delay = .78 * Math.abs(2 * x - 1) + .045 * Math.abs(2 * y - 1);
  return smooth((spread - delay) / .175);
}

export function gameSkyFrame(elapsed, from) {
  const spreadTime = 245 + (1 - from) * 260;
  return {
    spread: from + (1 - from) * smooth(elapsed / spreadTime),
    blue: smooth((elapsed - spreadTime + 20) / 320),
    sentence: 1 - smooth((elapsed - spreadTime + 130) / 150),
    page: smooth((elapsed - spreadTime - 365) / 245),
    done: elapsed >= spreadTime + 610,
  };
}

export function installGameEntrance(link, canvas, { begin, reset, blocked }) {
  const context = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const effectsEnabled = () => !reduce.matches && !forced.matches;
  const destination = new URL(link.href, location.href);
  const { body } = document;
  const home = document.querySelector('.homepage');
  let width = 0, height = 0, sky, requestedSky, gradient, preview, ready = false;
  let frame = 0, timer = 0, spread = 0, previewing = false;
  let paintedSpread, paintedBlue;
  let active = false, navigating = false, previousInert = false, restoreFocus = false;

  function prepare(openPreview = false) {
    if (!context || !effectsEnabled() || destination.origin !== location.origin) return;
    const pending = loadProjectsSky();
    if (pending !== requestedSky) {
      requestedSky = pending;
      pending.then(art => {
        if (pending !== requestedSky) return;
        sky = art;
        width = 0;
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

  function paint(blue = 0) {
    if (!sky) return;
    if (!width) {
      width = canvas.clientWidth || innerWidth;
      height = canvas.clientHeight || innerHeight;
      prepareCanvas(canvas, context, width, height);
      gradient = projectsSkyGradient(context, sky.stops, 0, width);
    } else if (spread === paintedSpread && blue === paintedBlue) return;
    paintedSpread = spread;
    paintedBlue = blue;
    context.clearRect(0, 0, width, height);
    if (blue) {
      context.globalAlpha = blue;
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
    }
    const light = smooth((blue - .18) / .55);
    for (const dot of sky.dots) {
      const visible = gameSkyDotReveal(dot.x, dot.y, spread);
      if (!visible) continue;
      const radius = dot.radius * (.76 + .24 * visible);
      const x = dot.x * width, y = dot.y * height;
      const rx = radius * width / sky.width, ry = radius * height / sky.height;
      if (light < 1) drawSkyDot(context, dot.blue, x, y, rx, ry, visible * (1 - light) * .59);
      if (light > 0) drawSkyDot(context, dot.white, x, y, rx, ry, visible * light);
    }
  }

  function syncPreview() {
    if (active || !context) return;
    cancelAnimationFrame(frame);
    frame = 0;
    const to = previewing ? HOVER_SPREAD : 0;
    if (!sky || document.hidden || !effectsEnabled()) {
      spread = 0;
      if (width) context.clearRect(0, 0, width, height);
      paintedSpread = undefined;
      return;
    }
    const from = spread, started = performance.now();
    const duration = to > from ? 560 : 240;
    function tick(now) {
      const progress = clamp((now - started) / duration);
      spread = from + (to - from) * (1 - (1 - progress) ** 3);
      paint();
      frame = progress < 1 ? requestAnimationFrame(tick) : 0;
    }
    if (to !== from) frame = requestAnimationFrame(tick);
    else if (width || to) paint();
  }

  function navigate() {
    if (!active || navigating) return;
    navigating = true;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    home.style.opacity = '0';
    spread = 1;
    paint(1);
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
    if (width) context.clearRect(0, 0, width, height);
    width = 0;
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
      paint(state.blue);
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
    if (width) context.clearRect(0, 0, width, height);
    width = 0;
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
