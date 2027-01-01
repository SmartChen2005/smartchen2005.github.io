import { openFrames } from './frames.mjs';
import { paintLayers } from './layers.mjs';

const stage = document.querySelector('main');
const canvas = document.querySelector('canvas');
const context = canvas.getContext('2d');
const status = document.querySelector('output');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const movie = 'study.mp4';
const fps = 60;
const last = 1436;

// Extend the matte at the original cuts, leaving all four corners in view.
const green = '#19e542', ink = '#080006', paper = '#cfced1';
const cuts = [
  [0, green], [46, ink], [192, 'linear-gradient(90deg, #dedfd7 50%, #080006 50%)'],
  [218, ink], [245, green], [258, ink], [271, paper], [298, ink],
  [324, green], [338, paper], [364, ink], [377, paper], [391, green],
  [404, ink], [430, green], [457, paper], [460, ink], [470, green],
  [483, paper], [510, ink], [536, green], [549, paper], [589, green],
  [617, ink], [641, paper], [722, ink], [824, paper], [862, green],
  [868, ink], [1173, '#d9d9d9'], [1212, ink], [1433, green]
];

let current = 0, target = 0, requested = 0;
let raf = 0, previous = 0, timer;
let seek = () => {};
function shown(index) {
  let matte;
  for (const [start, color] of cuts) {
    if (start > index) break;
    matte = color;
  }
  stage.style.background = matte;
  stage.dataset.frame = index;
  clearTimeout(timer);
  timer = null;
  status.textContent = '';
  if (index !== requested) indicateDelay();
}

function indicateDelay() {
  timer ??= setTimeout(() => { status.textContent = 'Loading…'; }, 500);
}

function draw(source, index) {
  context.drawImage(source, 0, 0);
  paintLayers(context, index);
  shown(index);
}

function render(time) {
  const elapsed = Math.min(60, time - previous);
  previous = time;
  current += (target - current) * (1 - Math.exp(-elapsed / 72));
  if (reduced.matches || Math.abs(target - current) < 0.25) current = target;
  const frame = Math.round(current);
  if (frame !== requested) {
    requested = frame;
    indicateDelay();
    seek();
  }
  raf = current === target ? 0 : requestAnimationFrame(render);
}

function sync() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  target = Math.round(last * Math.max(0, Math.min(1, scrollY / distance)));
  if (!raf) {
    previous = performance.now() - 16;
    raf = requestAnimationFrame(render);
  }
}

function layout() {
  const step = matchMedia('(pointer: coarse)').matches ? 7 : 12;
  document.body.style.height = (innerHeight + step * last) + 'px';
  sync();
}

// A detent can span several frames. Provide exact single-frame inspection too.
addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const direction = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!direction) return;
  event.preventDefault();
  const step = (document.documentElement.scrollHeight - innerHeight) / last;
  scrollTo(0, (Math.round(scrollY / step) + direction) * step);
});

function nativeVideo() {
  const video = document.createElement('video');
  video.muted = video.playsInline = true;
  video.disablePictureInPicture = true;
  video.preload = 'auto';
  // Serialize seeks. Issuing another one mid-decode can starve the display.
  let pending = -1;
  seek = () => {
    if (video.readyState < 2 || video.seeking || pending === requested) return;
    pending = requested;
    video.currentTime = (pending + 0.5) / fps;
  };
  video.onloadeddata = seek;
  video.onseeked = () => {
    draw(video, pending);
    seek();
  };
  video.onerror = () => {
    clearTimeout(timer);
    timer = 0;
    seek = () => {};
    status.innerHTML = 'Unable to load the film. <a href="">Retry</a>';
  };
  video.src = movie;
}

shown(0);
layout();
addEventListener('resize', layout);
addEventListener('scroll', sync, { passive: true });
addEventListener('pageshow', sync);

if (window.VideoDecoder) {
  const request = openFrames(movie, last + 1, fps, draw, nativeVideo);
  seek = () => request(requested);
  seek();
} else {
  nativeVideo();
}
