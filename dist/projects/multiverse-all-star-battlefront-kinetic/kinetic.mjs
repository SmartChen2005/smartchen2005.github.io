// Only the study uses this timeline. Battle simulation keeps its own controls.
const poster = document.querySelector('.poster');
const hero = poster.querySelector('.hero');
const title = hero.querySelector('h1');
const hyphen = title.querySelector('.hyphen');
const proof = hero.querySelector('.fighter-proof');
const slider = proof.querySelector('input');
const chapters = [...document.querySelectorAll('.process-heading,.archive-intro,.technical-heading')];
const showdown = document.querySelector('.showdown');
const accessible = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (max-height: 540px)');
const echo = [-1, 1, 2].map(offset => {
  const copy = document.createElement('i');
  copy.textContent = showdown.firstChild.textContent;
  copy.setAttribute('aria-hidden', 'true');
  showdown.append(copy);
  return {copy,offset};
});

function ease(x, from, to) {
  const u = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return u * u * (3 - 2 * u);
}
let manual = false;
let frame = 0;
let previous = -1;
let pin = 0;
slider.addEventListener('input', () => { manual = true; });

// 1. Fold the star into the hyphen, opening the space between All and Star.
// 2. Read the knight as text, then assemble its colored pixels.
// 3. Settle the word against the right edge of the other two title lines.
function cover(progress) {
  if (progress === previous) return;
  previous = progress;
  const fold = ease(progress, .02, .32);
  const sweep = ease(progress, .28, .74);
  const settle = ease(progress, .74, .96);
  hyphen.style.setProperty('--turn', (fold - 1) * 180 + 'deg');
  hyphen.style.setProperty('--fold', 1 - fold);
  hyphen.style.setProperty('--extension', (sweep * 1.12 - settle * .39) + 'em');
  title.style.fontWeight = Math.round(540 - 115 * fold + 150 * sweep);
  if (!manual) {
    const reveal = Math.round(58 - 47 * fold + 86 * sweep);
    proof.style.setProperty('--reveal', reveal + '%');
    slider.value = reveal;
  }
}

// The real headings are always visible. Only the outlined copies disappear.
function chapter(node, top) {
  const t = ease(top / innerHeight, .98, .52);
  if (node.progress === t) return;
  node.progress = t;
  const [first, second] = node.querySelector('h2').children;
  node.style.setProperty('--stroke', .08 + .92 * t);
  first.style.transform = `translateX(${(1 - t) * .28}em)`;
  second.style.transform = `translateX(${(1 - t) * (node === chapters[2] ? 1 : .36)}em)`;
  if (node !== chapters[0]) return;
  for (const {copy,offset} of echo) {
    copy.style.opacity = .55 * Math.sin(t * Math.PI);
    copy.style.transform = `translate(${-offset * (1-t) * .15}em,${offset * (1-t) * .65}em)`;
  }
}

function draw() {
  frame = 0;
  if (accessible.matches) return;
  const header = poster.querySelector('header').offsetHeight;
  const run = poster.offsetHeight - hero.offsetHeight - header;
  const tops = chapters.map(node => node.getBoundingClientRect().top);
  cover(run > 1 ? Math.min(1, Math.max(0, (scrollY - header + pin) / run)) : 0);
  chapters.forEach((node,i) => chapter(node, tops[i]));
}
function request() {
  if (!frame && !document.hidden && !accessible.matches) frame = requestAnimationFrame(draw);
}
function layout() {
  const room = innerHeight - hero.offsetHeight;
  const live = !accessible.matches && room > 8;
  pin = live ? Math.min(room / 2, poster.querySelector('header').offsetHeight) : 0;
  poster.style.setProperty('--pin', pin + 'px');
  poster.toggleAttribute('data-roll', live);
  if (accessible.matches) {
    cover(0);
    chapters.forEach(node => chapter(node, 0));
  } else request();
}

const observer = new ResizeObserver(layout);
observer.observe(hero);
observer.observe(document.body);
addEventListener('scroll', request, { passive: true });
addEventListener('resize', layout);
addEventListener('pageshow', layout);
document.addEventListener('visibilitychange', request);
accessible.addEventListener('change', layout);
document.fonts.ready.then(layout);
layout();
