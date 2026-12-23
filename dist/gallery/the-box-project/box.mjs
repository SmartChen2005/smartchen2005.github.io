const track = document.querySelector('.box-track');
const stage = track.querySelector('.box-stage');
const scene = stage.querySelector('.box-scene');
const opening = scene.querySelector('.box-opening');
const scrollButton = stage.querySelector('.box-scroll');
const counter = stage.querySelector('.box-current');
const film = stage.querySelector('.box-film');
const video = film.querySelector('video');
const play = film.querySelector('button');
const index = document.querySelector('#index');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const prints = [...index.querySelectorAll('[data-frame]')].map(link => {
  const thumb = link.querySelector('img');
  return {
    link, thumb, ratio: Number(thumb.getAttribute('width')) / Number(thumb.getAttribute('height')),
    frame: link.dataset.frame.split(' ').map(n => Number(n) / 100),
  };
});
const last = prints.length - 1;
const clamp = n => Math.min(1, Math.max(0, n));
const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
let width, height, step, position, current, animation;

// Only the current pair needs large responsive files. Reuse the incoming
// element at the handoff so a slow decode cannot flash a different frame.
function mount(print, parent) {
  const size = Math.ceil(print.w * 1.25) + 'px';
  if (!print.image) {
    const image = new Image();
    image.alt = print.thumb.alt;
    image.sizes = size;
    image.srcset = print.thumb.srcset;
    image.src = print.thumb.src;
    image.addEventListener('error', () => { image.srcset = ''; image.src = print.thumb.currentSrc || print.thumb.src; }, {once:true});
    print.image = image;
  } else if (print.image.sizes !== size) print.image.sizes = size;
  if (print.image.parentNode !== parent) parent.prepend(print.image);
  print.image.style.width = print.w + 'px';
  print.image.style.height = print.h + 'px';
}

function place(print, x, y, scale) {
  print.image.style.transform = `translate(-50%, -50%) translate(${x}px,${y}px) scale(${scale})`;
}

function paint(value) {
  position = value;
  const i = reduced.matches ? Math.round(value) : Math.floor(value);
  const t = reduced.matches ? 0 : smooth((value - i - (i ? .08 : 0)) / (i ? .82 : .9));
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
  scrollButton.hidden = visible === last;
  scrollButton.classList.toggle('in-motion', t > .04 && t < .96);
  const atFilm = i === last || (i === last - 1 && t >= .99);
  if (atFilm === film.hidden) {
    film.hidden = !atFilm;
    if (!atFilm) resetFilm();
    else play.hidden = false;
  }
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

function progress() {
  return Math.max(0, Math.min(last, scrollY / step));
}

function measure() {
  width = stage.clientWidth;
  height = stage.clientHeight;
  step = (track.offsetHeight - height) / last;
  const available = Math.min(height * .62, height - 2 * Math.max(
    document.querySelector('.gallery-header').offsetHeight + 12,
    stage.querySelector('.box-bar').offsetHeight + (width <= 700 && height > 520 ? 48 : 12)
  ));
  for (const print of prints) {
    print.w = Math.min(width * (width <= 700 ? .89 : .68), Math.max(100, available) * print.ratio);
    print.h = print.w / print.ratio;
  }
  film.style.width = prints[last].w + 'px';
  film.style.height = prints[last].h + 'px';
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
  window.scrollTo(0, step * Math.max(0, i));
  paint(progress());
  stage.querySelector('.box-tools a').focus({preventScroll:true});
}

function resetFilm() {
  video.pause();
  video.hidden = true;
  play.hidden = false;
}

function playFilm() {
  video.muted = true;
  video.controls = true;
  video.hidden = false;
  play.hidden = true;
  video.play().catch(error => {
    if (error.name !== 'AbortError') {
      resetFilm();
      play.textContent = 'Retry video';
    }
  });
}

play.addEventListener('click', playFilm);
video.addEventListener('ended', resetFilm);
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) video.pause();
}).observe(film);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) video.pause();
});
prints.forEach(({link}, i) => link.addEventListener('click', event => {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  jump(i);
  if (i === last) playFilm();
}));
scrollButton.addEventListener('click', event => {
  const next = Number(counter.textContent);
  if (reduced.matches || !event.detail) jump(next);
  else window.scrollTo({top: next * step, behavior: 'smooth'});
});
window.addEventListener('keydown', event => {
  if (event.target === video || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || scrollY > last * step + 1) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    jump(Math.round(position) + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
window.addEventListener('scroll', () => {
  if (!animation) animation = requestAnimationFrame(tick);
}, {passive:true});
reduced.addEventListener('change', measure);
document.documentElement.classList.add('box-ready');
scene.hidden = stage.querySelector('.box-tools').hidden = index.querySelector('.box-return').hidden = false;
measure();
new ResizeObserver(measure).observe(stage);
