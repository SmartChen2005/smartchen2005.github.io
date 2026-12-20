import { wheelMotion, mapMotion } from '../assets/vr-study-motion.mjs';
import studyData from '../vr-for-skill-learning-archive/interaction-data.mjs';

const themeSwitch = document.querySelector('[data-theme-toggle]');
const floorLamp = document.querySelector('[data-room-light]');
const themeStorageKey = 'vr-shelf:theme';

function setRoomTheme(theme) {
  document.documentElement.dataset.shelfTheme = theme;
  themeSwitch.setAttribute('aria-pressed', String(theme === 'dark'));
  floorLamp.setAttribute('aria-pressed', String(theme === 'light'));
}

let initialTheme = 'light';
try {
  if (localStorage.getItem(themeStorageKey) === 'dark') initialTheme = 'dark';
} catch { /* Room lighting still works when storage is unavailable. */ }
setRoomTheme(initialTheme);
themeSwitch.hidden = false;

function toggleRoomTheme() {
  const theme = document.documentElement.dataset.shelfTheme === 'dark' ? 'light' : 'dark';
  setRoomTheme(theme);
  try { localStorage.setItem(themeStorageKey, theme); } catch { /* Keep the current theme. */ }
}

themeSwitch.addEventListener('click', toggleRoomTheme);
floorLamp.addEventListener('click', toggleRoomTheme);

document.querySelectorAll('[data-lamp]:not([data-room-light])').forEach(lamp => {
  lamp.addEventListener('click', () => {
    lamp.setAttribute('aria-pressed', String(lamp.getAttribute('aria-pressed') !== 'true'));
  });
});

const main = document.querySelector('.shelf-main');
const room = main.querySelector('.room');
const preview = room.querySelector('.project-preview');
const reading = main.querySelector('.project-reading');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const entries = new Map();
let previewEntry, currentProject, previewTimeout;
let returningToShelf = false;

const titleLoops = room.querySelectorAll('.title-loop');
function syncTitleMotion() {
  for (const loop of titleLoops) {
    if (currentProject || reducedMotion.matches || previewEntry?.button === loop.parentElement) loop.pauseAnimations();
    else loop.unpauseAnimations();
  }
}
reducedMotion.addEventListener('change', syncTitleMotion);

// Fit two identical laps so the next title enters as the previous one leaves.
const fitTitles = new ResizeObserver(changes => {
  for (const { target: loop } of changes) {
    const button = loop.parentElement;
    const text = loop.querySelector('text');
    const path = loop.querySelector('textPath');
    const length = loop.querySelector('path').getTotalLength();
    const scale = loop.getBoundingClientRect().width / loop.viewBox.baseVal.width;
    if (!scale) continue;
    // Keep the lettering near 7.5 CSS pixels on phones, within the shelf gap.
    const size = Math.min(20, Math.max(9.6, 7.5 / scale));
    text.style.fontSize = size + 'px';
    const entry = entries.get(button.dataset.project);
    const separator = '\u2009 • \u2009';
    const label = entry.title.toUpperCase() + separator;
    const fullTitle = entry.heading.textContent.toUpperCase() + separator;
    path.removeAttribute('textLength');
    const run = path.firstChild;
    run.data = label;
    const labelWidth = text.getComputedTextLength();
    if (!labelWidth) continue;
    let lap = label.repeat(Math.max(1, Math.round(length / labelWidth)));
    if (fullTitle !== label) {
      run.data = fullTitle;
      const remaining = length - text.getComputedTextLength();
      if (remaining >= 0) lap = fullTitle + label.repeat(Math.round(remaining / labelWidth));
    }
    run.data = lap + lap;
    path.setAttribute('textLength', length * 2);
  }
});

function queuePreviewDismissal() {
  clearTimeout(previewTimeout);
  previewTimeout = setTimeout(dismissPreview, 140);
}

function showPreview(entry, input) {
  if (currentProject) return;
  clearTimeout(previewTimeout);
  previewEntry = entry;
  syncTitleMotion();
  preview.children[0].textContent = entry.title;
  preview.children[1].textContent = entry.summary;
  preview.classList.toggle('project-preview--platform', Boolean(entry.platform));
  main.dataset.projectPreview = input;
}

function dismissPreview() {
  clearTimeout(previewTimeout);
  previewEntry = null;
  syncTitleMotion();
  delete main.dataset.projectPreview;
}

function animateHeading(entry, from) {
  if (reducedMotion.matches || !entry.heading.animate) return;
  [entry.heading, entry.description].forEach((element, index) => {
    let transform = 'translateY(24px)';
    if (from) {
      const start = from[index];
      const end = element.getBoundingClientRect();
      const x = start.x + start.width / 2 - end.x - end.width / 2;
      const y = start.y - end.y;
      transform = `translate(${x}px, ${y}px) scale(${start.height / end.height})`;
    }
    element.animate([
      { transform },
      { transform: 'none' }
    ], { duration: 380, easing: 'cubic-bezier(.22, .75, .27, 1)' });
  });
}

function showProject(entry) {
  if (currentProject === entry) return;
  const from = previewEntry === entry && preview.offsetWidth &&
    [...preview.children].map(element => element.getBoundingClientRect());
  const previous = currentProject;
  if (previous) {
    previous.article.hidden = true;
    previous.button.setAttribute('aria-expanded', 'false');
    previous.article.querySelectorAll('iframe').forEach(frame => frame.remove());
    const play = previous.article.querySelector('[data-video]');
    if (play) play.hidden = false;
  }
  currentProject = entry;
  dismissPreview();
  room.inert = Boolean(entry);
  reading.hidden = !entry;
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (!entry) {
    delete main.dataset.projectOpen;
    returningToShelf = true;
    previous?.button.focus({ preventScroll: true });
    returningToShelf = false;
    return;
  }
  document.querySelector('dialog[open]')?.close();
  main.dataset.projectOpen = entry.article.id;
  entry.article.hidden = false;
  entry.article.querySelectorAll('template').forEach(template => {
    template.after(template.content.cloneNode(true));
  });
  entry.button.setAttribute('aria-expanded', 'true');
  entry.heading.focus({ preventScroll: true });
  animateHeading(entry, from);
  const study = entry.article.querySelector('[data-study]');
  if (study && !study.hasAttribute('data-ready')) connectProjectStudy(study);
}

function openProject(entry) {
  history.pushState({ shelfProject: true }, '', '#' + entry.article.id);
  showProject(entry);
}

function closeProject() {
  if (returningToShelf) return;
  const deck = currentProject.article.querySelector('.project-deck');
  // The deck pushes its own slide history. Target the parent page's previous entry.
  if (deck && history.state?.shelfProject && window.navigation?.canGoBack) {
    returningToShelf = true;
    window.navigation.back().finished.catch(returnToShelf);
    return;
  }
  if (!deck && history.state?.shelfProject) {
    returningToShelf = true;
    history.back();
  } else returnToShelf();
}

function returnToShelf() {
  history.replaceState(null, '', location.pathname + location.search);
  showProject(null);
}

function connectPreview(target, entry) {
  target.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') showPreview(entry, 'pointer');
  });
  target.addEventListener('pointerleave', () => {
    if (previewEntry === entry && main.dataset.projectPreview === 'pointer') queuePreviewDismissal();
  });
  target.addEventListener('focus', () => {
    if (!returningToShelf && target.matches(':focus-visible')) showPreview(entry, 'keyboard');
  });
  target.addEventListener('blur', () => {
    if (previewEntry === entry && main.dataset.projectPreview === 'keyboard') dismissPreview();
  });
}

for (const button of room.querySelectorAll('[data-project]')) {
  const article = document.getElementById(button.dataset.project);
  const heading = article.querySelector('h2');
  const description = article.querySelector('.project-summary');
  const entry = { button, article, heading, description, title: button.getAttribute('aria-label'), summary: description.textContent };
  entries.set(article.id, entry);
  connectPreview(button, entry);
  button.addEventListener('click', () => openProject(entry));
}

for (const loop of titleLoops) {
  loop.querySelector('textPath').prepend(document.createTextNode(''));
  fitTitles.observe(loop);
}
syncTitleMotion();

const headset = room.querySelector('.quest');
connectPreview(headset, { title: headset.dataset.previewTitle, summary: headset.dataset.previewSummary, platform: true });

preview.addEventListener('pointerenter', () => clearTimeout(previewTimeout));
preview.addEventListener('pointerleave', queuePreviewDismissal);
reading.querySelector('.shelf-back').addEventListener('click', closeProject);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (currentProject) closeProject();
  else dismissPreview();
});

function syncProjectFromLocation() {
  showProject(entries.get(location.hash.slice(1)) ?? null);
}
window.addEventListener('popstate', syncProjectFromLocation);
window.addEventListener('hashchange', syncProjectFromLocation);

document.querySelectorAll('[data-open]').forEach(button => {
  const detail = document.getElementById(button.dataset.open);
  button.addEventListener('click', () => detail.showModal());
  detail.addEventListener('close', () => button.focus({ preventScroll: true }));
});

document.querySelectorAll('[data-video]').forEach(button => {
  button.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(button.dataset.video) +
      '?start=' + encodeURIComponent(button.dataset.start) + '&autoplay=1';
    player.title = button.closest('article').querySelector('h2').textContent + ' demonstration';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    button.hidden = true;
    button.after(player);
    player.focus();
  });
});

function connectProjectStudy(study) {
  const wheel = study.dataset.study === 'wheel';
  const motion = wheel ? wheelMotion(study, studyData) : mapMotion(study);
  const endpoints = wheel ? [.14, .48, .78, 1] : [0, .5, 1];
  const buttons = [...study.querySelectorAll('[data-study-step]')];
  const notes = [...study.querySelectorAll('.study-notes p')];
  let current = 0, frame = 0;

  function select(index) {
    cancelAnimationFrame(frame);
    for (const [i, button] of buttons.entries()) {
      button.setAttribute('aria-pressed', String(i === index));
      notes[i].hidden = i !== index;
    }
    if (!wheel) study.dataset.space = studyData.journey[index].space;
    const target = endpoints[index];
    const start = current;
    const startTime = performance.now();
    function tick(time) {
      const progress = Math.min(1, (time - startTime) / 530);
      current = start + (target - start) * (1 - (1 - progress) ** 3);
      motion(current);
      if (progress < 1 && !study.closest('article').hidden) frame = requestAnimationFrame(tick);
    }
    if (reducedMotion.matches) {
      current = target;
      motion(target);
    } else frame = requestAnimationFrame(tick);
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => select(index)));
  study.setAttribute('data-ready', '');
  motion(0);
}

syncProjectFromLocation();

const AudioEngine = window.AudioContext || window.webkitAudioContext;
if (AudioEngine) {
  let audio;
  room.addEventListener('click', async event => {
    if (!event.target.closest('.object')) return;
    audio ??= new AudioEngine();
    if (audio.state !== 'running') await audio.resume().catch(() => {});
    if (audio.state !== 'running') return;
    const now = audio.currentTime;
    const tone = audio.createOscillator();
    const envelope = audio.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(620, now);
    tone.frequency.exponentialRampToValueAtTime(850, now + .038);
    envelope.gain.setValueAtTime(.0001, now);
    envelope.gain.exponentialRampToValueAtTime(.052, now + .008);
    envelope.gain.exponentialRampToValueAtTime(.0001, now + .105);
    tone.connect(envelope).connect(audio.destination);
    tone.addEventListener('ended', () => {
      tone.disconnect();
      envelope.disconnect();
    }, { once: true });
    tone.start(now);
    tone.stop(now + .11);
  });
}
