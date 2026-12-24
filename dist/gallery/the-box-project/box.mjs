import { decodeLayout } from './layout.mjs?rev=2';

const track = document.querySelector('.box-track');
const stage = track.querySelector('.box-stage');
const scene = stage.querySelector('.box-scene');
const opening = scene.querySelector('.box-opening');
const sign = stage.querySelector('.box-sign');
const dock = stage.querySelector('.box-dock');
const title = stage.querySelector('.box-title');
const number = stage.querySelector('.box-number');
const crossing = stage.querySelector('.box-cross');
const scrollButton = stage.querySelector('.box-scroll');
const counter = stage.querySelector('.box-current');
const index = document.querySelector('#index');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const grid = index.querySelector('.image-index');
// A preview can restore previously removed prints. Their inert template
// keeps them out of the published index, opening and full-size viewer.
const archive = index.querySelector('template');
const figures = new Map([...grid.children, ...archive.content.children].map(el => [el.dataset.id, el]));
const preview = decodeLayout(new URLSearchParams(location.search).get('layout'), figures.keys());
if (preview) {
  grid.replaceChildren();
  for (const [i, {id, selected}] of preview.filter(item => !item.removed).entries()) {
    const figure = figures.get(id);
    figure.toggleAttribute('data-selected', selected);
    figure.querySelector('figcaption').firstChild.textContent = String(i + 1);
    const link = figure.querySelector('a');
    link.setAttribute('aria-label', link.getAttribute('aria-label').replace(/\d+/, String(i + 1)));
    grid.append(figure);
  }
}

const catalogue = [...grid.children].map(figure => {
  const link = figure.querySelector('a');
  const thumb = link.querySelector('img,video');
  return {
    link, thumb, selected: figure.hasAttribute('data-selected'),
    ratio: Number(thumb.getAttribute('width')) / Number(thumb.getAttribute('height')),
    frame: link.dataset.frame.split(' ').map(n => Number(n) / 100),
  };
});
const prints = catalogue.filter(work => work.selected);
const last = prints.length - 1;
// The unnumbered sign occupies a shorter scroll interval before print 0.
const introSteps = .72;
const steps = introSteps + Math.max(0, last);
const clamp = n => Math.min(1, Math.max(0, n));
const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
let width, height, step, position, current, animation, destination, next;

// Use a live, silent loop wherever the film appears, including the index.
const loops = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (isIntersecting) target.play().catch(() => {});
    else target.pause();
  }
});
const film = grid.querySelector('video');
if (film) loops.observe(film);

function mediaFor(thumb, size) {
  if (thumb instanceof HTMLVideoElement) {
    const video = thumb.cloneNode();
    video.muted = true;
    loops.observe(video);
    return video;
  }
  const image = new Image();
  image.alt = thumb.alt;
  image.sizes = size;
  image.srcset = thumb.srcset;
  image.src = thumb.src;
  image.addEventListener('error', () => { image.srcset = ''; image.src = thumb.currentSrc || thumb.src; }, {once:true});
  return image;
}

function mount(print, parent) {
  const size = Math.ceil(print.w * 1.25) + 'px';
  print.image ??= mediaFor(print.thumb, size);
  if (print.image instanceof HTMLImageElement && print.image.sizes !== size) print.image.sizes = size;
  if (print.image.parentNode !== parent) parent.prepend(print.image);
  print.image.style.width = print.w + 'px';
  print.image.style.height = print.h + 'px';
}

function place(print, x, y, scale) {
  print.image.style.transform = `translate(-50%, -50%) translate(${x}px,${y}px) scale(${scale})`;
}

function paintSign(value) {
  const t = reduced.matches ? Math.round(clamp(value + 1)) : clamp(value + 1);
  const move = smooth(t / .87);
  const scale = 1 + (destination.scale - 1) * smooth(t / .81);
  sign.style.transform = `translate(${destination.x * move}px, ${destination.y * move}px) scale(${scale})`;
  scene.style.opacity = smooth((t - .54) / .41);
  title.style.opacity = smooth((t - .8) / .18);
  number.hidden = !prints.length || t < .8;
  number.style.opacity = title.style.opacity;
  return t;
}

function paint(value) {
  const intro = value < 0 || position < 0 || current == null ? paintSign(value) : 1;
  position = value;
  if (!prints.length) return;
  const frame = Math.max(0, value);
  const i = reduced.matches ? Math.round(frame) : Math.floor(frame);
  const t = reduced.matches ? 0 : smooth((frame - i - .08) / .82);
  const front = prints[i], back = prints[i+1];
  if (current !== i) {
    current = i;
    for (const print of prints) {
      if (print !== front && print !== back) print.image?.remove();
    }
    mount(front, scene);
    if (back) mount(back, opening);
  }
  const visible = t < .55 ? i : i + 1;
  const label = String(visible + 1);
  if (counter.textContent !== label) counter.textContent = label;
  next = intro < .95 ? 0 : visible + 1;
  scrollButton.hidden = next > last;
  scrollButton.classList.toggle('in-motion', (intro > .04 && intro < .95) || (t > .04 && t < .96));
  // Clear the junction as the next print appears, then close it again.
  crossing.style.strokeDashoffset = smooth((t - .1) / .35) - smooth((t - .55) / .35);
  opening.hidden = !back || t <= .1;
  front.image.style.opacity = 1 - smooth((t - .31) / .58);
  if (!t || !back) {
    place(front, 0, 0, 1);
    return;
  }

  // Keep the white margins. Push in gently around the photographed opening
  // and let its edges reveal the next print at nearly its final scale.
  const [left, top, w, h] = front.frame;
  const fw = front.w * w, fh = front.h * h;
  const dx = (left + w / 2 - .5) * front.w;
  const dy = (top + h / 2 - .5) * front.h;
  const zoom = 1 + .23 * t;
  place(front, dx * (1 - zoom), dy * (1 - zoom), zoom);
  if (opening.hidden) return;

  const reveal = smooth((t - .16) / .8);
  const x = dx * (1 - reveal), y = dy * (1 - reveal);
  const mx = (width - fw * zoom * (1 - reveal) - back.w * reveal) / 2;
  const my = (height - fh * zoom * (1 - reveal) - back.h * reveal) / 2;
  opening.style.clipPath = `inset(${my+y}px ${mx-x}px ${my-y}px ${mx+x}px)`;
  opening.style.opacity = smooth((t - .1) / .45);
  back.image.style.opacity = 1;
  place(back, x, y, .9 + .1 * t);
}

function scrollFor(i) {
  return i < 0 ? 0 : step * (introSteps + i);
}

function progress() {
  const frame = scrollY / step - introSteps;
  if (frame < 0) return Math.max(-1, frame / introSteps);
  return Math.min(Math.max(0, last), frame);
}

function measure() {
  width = stage.clientWidth;
  height = stage.clientHeight;
  step = (track.offsetHeight - height) / steps;
  // The dock stays in the caption layout. Measure it independently of the
  // moving SVG, including when resizing midway through the opening.
  const target = dock.getBoundingClientRect();
  const bounds = stage.getBoundingClientRect();
  destination = {
    x: target.left + target.width / 2 - bounds.left - width / 2,
    y: target.top + target.height / 2 - bounds.top - height / 2,
    scale: target.width / sign.clientWidth,
  };
  const available = Math.min(height * .62, height - 2 * Math.max(
    document.querySelector('.gallery-header').offsetHeight + 12,
    stage.querySelector('.box-bar').offsetHeight + (width <= 700 && height > 520 ? 48 : 12)
  ));
  for (const print of prints) {
    print.w = Math.min(width * (width <= 700 ? .89 : .68), Math.max(100, available) * print.ratio);
    print.h = print.w / print.ratio;
  }
  current = null;
  paint(progress());
}

// Follow native scrolling, including reverse and touch momentum. Smooth
// small wheel detents only, never animate a long jump through the sequence.
let previousTime;
function tick(now) {
  animation = 0;
  const distance = progress() - position;
  const dt = previousTime ? Math.min(48, now - previousTime) : 16;
  previousTime = now;
  if (reduced.matches || Math.abs(distance) < .0005 || Math.abs(distance) > .65) {
    paint(progress());
    previousTime = null;
    return;
  }
  paint(position + distance * (1 - Math.exp(-dt / 65)));
  animation = requestAnimationFrame(tick);
}

function jump(i) {
  if (i > last) {
    index.scrollIntoView();
    index.querySelector('a').focus({preventScroll:true});
    return;
  }
  if (location.hash === '#index') history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, scrollFor(i));
  paint(progress());
  stage.querySelector('.box-tools a').focus({preventScroll:true});
}

// Prints omitted from the opening sequence still have a full-size viewer.
const viewer = document.querySelector('.gallery-viewer');
const work = viewer.querySelector('.viewer-work');
const caption = work.querySelector('figcaption');
let selected = 0;
function clearViewer() {
  const previous = work.querySelector('img,video');
  if (previous instanceof HTMLVideoElement) {
    previous.pause();
    loops.unobserve(previous);
  }
  previous?.remove();
}
function showWork(i) {
  selected = (i + catalogue.length) % catalogue.length;
  const {link, thumb} = catalogue[selected];
  clearViewer();
  work.prepend(mediaFor(thumb, '96vw'));
  caption.textContent = String(selected + 1);
  viewer.querySelector('[data-original]').href = link.href;
  if (!viewer.open) {
    viewer.showModal();
    document.body.classList.add('viewer-open');
  }
}
viewer.querySelector('[data-close]').onclick = () => viewer.close();
viewer.querySelector('[data-next]').onclick = () => showWork(selected + 1);
viewer.querySelector('[data-prev]').onclick = () => showWork(selected - 1);
viewer.addEventListener('close', () => {
  clearViewer();
  document.body.classList.remove('viewer-open');
});

catalogue.forEach((item, i) => item.link.addEventListener('click', event => {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (item.selected) jump(prints.indexOf(item));
  else showWork(i);
}));
scrollButton.addEventListener('click', event => {
  if (reduced.matches || !event.detail) jump(next);
  else window.scrollTo({top: scrollFor(next), behavior: 'smooth'});
});
window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  const delta = event.key === 'ArrowRight' ? 1 : -1;
  if (viewer.open) showWork(selected + delta);
  else if (scrollY <= scrollFor(Math.max(0, last)) + 1) jump(Math.round(position) + delta);
  else return;
  event.preventDefault();
});

track.style.setProperty('--steps', steps);
stage.querySelector('.box-count').textContent = prints.length;
window.addEventListener('scroll', () => {
  if (!animation) animation = requestAnimationFrame(tick);
}, {passive:true});
reduced.addEventListener('change', measure);
document.documentElement.classList.add('box-ready');
scene.hidden = !prints.length;
index.querySelector('.box-return').hidden = false;
measure();
new ResizeObserver(measure).observe(stage);
