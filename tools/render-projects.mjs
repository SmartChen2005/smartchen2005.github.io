import fs from 'node:fs';
import { figuresPronunciation, figuresDefinition } from './figures-cover.mjs';
import assert from 'node:assert/strict';
import { projectHeader, projectHeaderAssets } from './project-header.mjs';
import { siteFavicon } from './site-favicon.mjs';
import { imageRendition, renditionAttributes } from './gallery-media.mjs';
import { lineFighter } from './masb-fighters.mjs';
const output = new URL('../dist/projects/index.html', import.meta.url);
const header = projectHeader({base:'../', current:true});
const current = fs.readFileSync(output, 'utf8').replace(/\r\n/g, '\n').match(/<header class="project-header\b[\s\S]*?<\/header>/)?.[0];
assert.equal(current, header, 'Preserve the existing shared Header exactly.');
const room = imageRendition('projects/polaroid-of-yesterday/assets/room.jpg');
assert(room, 'Reuse the existing optimized Polaroid screenshot.');
const vr = JSON.parse(fs.readFileSync(new URL('./vr-source/content.json', import.meta.url), 'utf8'));
const { example: matchup } = JSON.parse(fs.readFileSync(new URL('./masb-source/experience.json', import.meta.url), 'utf8'));
const cardSizes = '(max-width: 400px) calc(100vw - 32px), (max-width: 600px) 92vw, (max-width: 1232px) calc(46vw - 10px), 550px';
const atlasSizes = '(max-width: 635px) 568px, (max-width: 1232px) 92vw, 1120px';

function coverSources(source, originalWidth, widths, sizes, version = '') {
  const filename = source.split('/').at(-1).replace(/\.webp$/, '');
  const files = widths.map(width => [`assets/project-covers/${filename}-${width}.webp`, width]);
  for (const [file] of files) assert(fs.existsSync(new URL(file, output)), `Generate the Projects cover ${file}`);
  return `srcset="${[...files, [source, originalWidth]].map(([file, width]) => `${file}${version} ${width}w`).join(', ')}" sizes="${sizes}"`;
}
const aiGameDesign = {
  href: 'ai-game-design/',
  title: 'Beyond Vibe Coding: Experiments in Human–AI Game Design',
  kind: 'Design research',
  description: 'Three playable games and a field handbook on creative control in human–AI collaboration.',
  previewImage: 'ai-game-design/media/projects-cover.webp',
  previewWidth: 1280,
  previewHeight: 320
};
const projects = [
  {href:'polaroid-of-yesterday/',title:'Polaroid of Yesterday',kind:'Narrative puzzle game',description:'A first-person game about photography, memory, and the stories we construct.',tone:'light',theme:'polaroid',effect:'polaroid',image:`<img ${renditionAttributes(room,'../',{sizes:'(max-width: 700px) calc(100vw - 80px), 520px',priority:true})} alt="" decoding="async" fetchpriority="high" draggable="false">`},
  {href:'gran-turismo/',title:'GRAN TURISMO',kind:'A VR space adventure featuring throw-based teleportation',layout:'gran-turismo',previewImage:'assets/gran-turismo-atlas-cover.webp?rev=20261120-opening-frame'},
  {href:'figures-of-speech/',title:'Figures of Speech',tone:'light',layout:'figures'},
  {href:'vr-for-skill-learning/',title:vr.title,layout:'vr'},
  aiGameDesign,
  {href:'driveframe/',title:'DRIVEFRAME',description:'Track &amp; mountain drive tracker.',tone:'dark',layout:'driveframe',previewImage:'driveframe/media/dashboard.webp',previewWidth:1280,previewHeight:600},
  {href:'world-sensing-music-station/',title:'World Sensing Music Station',layout:'music'},
  {href:'multiverse-all-star-battlefront/',title:'Multiverse All-Star Battlefront',tone:'light',layout:'battlefront'}
];
function preview(project) {
  const image = project.image || `<img src="${project.previewImage}" ${coverSources(project.previewImage, project.previewWidth, [480, 768], cardSizes)} width="${project.previewWidth}" height="${project.previewHeight}" alt="" loading="lazy" decoding="async" draggable="false">`;
  if (!project.effect) return `<div class="project-card-preview" aria-hidden="true">${image}</div>`;
  return `<div class="project-preview project-preview--polaroid" data-project-effect="polaroid" aria-hidden="true"><div class="photo-print"><div class="photo-image">${image}<span class="photo-emulsion"></span></div><span class="photo-sheen"></span></div></div>`;
}
function granTurismoCard(project) {
  assert(fs.existsSync(new URL(project.previewImage, output)), 'The Gran Turismo atlas cover must ship with Projects.');
  const sources = coverSources(project.previewImage.split('?')[0], 1680, [640, 960, 1200], atlasSizes);
  return `<li class="project-feature project-feature--gran-turismo"><a class="directory-link" href="${project.href}" target="_blank" rel="noopener noreferrer" aria-labelledby="gran-turismo-title" aria-describedby="gran-turismo-kind gran-turismo-new-tab" draggable="false"><img class="gran-turismo-cover" src="${project.previewImage}" ${sources} width="1680" height="900" alt="" loading="lazy" decoding="async" draggable="false"><div class="gran-turismo-caption"><h2 id="gran-turismo-title">${project.title}</h2><p id="gran-turismo-kind">${project.kind}</p><span id="gran-turismo-new-tab" hidden>Opens in a new tab</span></div></a></li>`;
}
function vrCard(project) {
  const version = '?v=golden-shelf';
  const compact = coverSources('assets/vr-shelf-screenshot-compact.webp', 1000, [420, 720], cardSizes, version);
  const wide = coverSources('assets/vr-shelf-screenshot-wide.webp', 1440, [560, 960], cardSizes, version);
  const standard = coverSources('assets/vr-shelf-screenshot.webp', 1440, [560, 960], cardSizes, version);
  return `<li class="project-card project-tone--dark project-card--vr"><a class="directory-link" href="${project.href}" aria-labelledby="vr-card-title" draggable="false"><div class="vr-card-stage"><picture>
    <source media="(max-width: 420px), (600px &lt; width &lt;= 1024px)" ${compact} width="1000" height="900">
    <source media="(510px &lt;= width &lt;= 600px)" ${wide} width="1440" height="660">
    <img src="assets/vr-shelf-screenshot.webp${version}" ${standard} width="1440" height="850" alt="" loading="lazy" decoding="async">
  </picture></div><h2 id="vr-card-title">${project.title}</h2></a></li>`;
}
function battlefrontCard(project) {
  const panels = [matchup.player, matchup.opponent].map(({ drawing, name }) => `<div class="battlefront-panel battlefront-panel--${drawing}">${lineFighter(drawing, name)}</div>`).join('');
  return `<li class="project-card project-tone--light project-card--battlefront"><a class="directory-link" href="${project.href}" aria-labelledby="battlefront-card-title" draggable="false"><div class="battlefront-matchup" aria-hidden="true">${panels}</div><div class="battlefront-caption"><h2 id="battlefront-card-title">${project.title}</h2></div></a></li>`;
}
function musicCard(project) {
  const photo = `${project.href}assets/prototype-in-hand`;
  const video = 'assets/music-station-bounce.mp4';
  assert(fs.existsSync(new URL(video, output)), 'The Music Station hover clip must ship with Projects.');
  const sources = coverSources(`${photo}-1800.webp`, 1800, [420, 640, 1120], cardSizes);
  const photoLayer = className => `<img class="${className}" src="${photo}-900.webp" ${sources} width="900" height="1200" alt="" loading="lazy" decoding="async" draggable="false">`;
  const title = project.title.replace(' Music', '<br>Music');
  return `<li class="project-card project-card--music"><a class="directory-link" href="${project.href}" aria-labelledby="music-card-title" draggable="false"><div class="music-card-art">${photoLayer('music-card-photo')}<video class="music-card-video" data-src="${video}" width="720" height="960" preload="none" muted loop playsinline aria-hidden="true"></video><h2 id="music-card-title">${title}</h2>${photoLayer('music-card-photo music-card-foreground')}</div></a></li>`;
}
function figuresCard(project) {
  const row = `<span>${project.title}</span><span aria-hidden="true">${project.title}</span>`;
  const decorativeRow = `<div class="figures-title-row" aria-hidden="true">${row}</div>`;
  return `<li class="project-card project-tone--light project-card--figures"><a class="directory-link" href="${project.href}" aria-labelledby="figures-card-title" draggable="false"><div class="figures-title-stack"><h2 class="figures-title-row" id="figures-card-title">${row}</h2>${decorativeRow.repeat(2)}</div><div class="figures-dictionary"><p class="figures-pronunciation">${figuresPronunciation}</p><p>${figuresDefinition}</p></div></a></li>`;
}
const entries = projects.map((p,i)=>{
  if (p.layout === 'gran-turismo') return granTurismoCard(p);
  if (p.layout === 'vr') return vrCard(p);
  if (p.layout === 'battlefront') return battlefrontCard(p);
  if (p.layout === 'music') return musicCard(p);
  if (p.layout === 'figures') return figuresCard(p);
  const media=preview(p);
  const kind = p.kind ? `<p class="project-kind">${p.kind}</p>` : '';
  return `<li class="${p.effect?'project-feature':'project-card'} project-tone--${p.tone||'dark'}${p.layout?` project-card--${p.layout}`:''}${p.theme?` project-theme--${p.theme}`:''}"><a class="directory-link" href="${p.href}" draggable="false">${p.effect?'':media}<div class="project-copy">${kind}<h2 class="directory-title"${i===0?' id="polaroid-link-title"':''}>${p.title}</h2><p class="directory-description">${p.description}</p></div>${p.effect?media:''}</a></li>`;
}).join('\n');
const relatedLinks = [
  `<a href="https://slides.vegshark.com/" target="_blank" rel="noopener noreferrer" aria-describedby="projects-related-new-tab">
  slides.vegshark.com
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M4 4h8v8"/></svg>
</a>`,
  `<a href="https://github.com/SmartChen2005" target="_blank" rel="noopener noreferrer" aria-describedby="projects-related-new-tab">
  GitHub
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M4 4h8v8"/></svg>
</a>`,
  /* Temporarily hide the X profile link.
  `<a href="https://x.com/VegShark3" target="_blank" rel="noopener noreferrer" aria-label="@VegShark3 on X" aria-describedby="projects-related-new-tab">
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.469l8.6-9.835L0 1.154h7.594l5.243 6.932 6.064-6.933Zm-1.29 19.492h2.039L6.488 3.24H4.3Z"/></svg>
  @VegShark3
</a>`,
  */
].join('\n');
fs.writeFileSync(output, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#061b62"><meta name="description" content="Games, tools, and experiments in interaction by Smart Chen.">
<title>Projects — Smart Chen</title>${siteFavicon('../')}
<link rel="preload" href="../assets/fonts/gotham/gotham-book.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../site.css"><link rel="stylesheet" href="../assets/fonts/gotham/gotham.css"><link rel="stylesheet" href="projects.css?rev=20261206-reverse-sky">
${projectHeaderAssets('../')}
<link rel="stylesheet" href="polaroid-entry.css?rev=20261125-return">
<script type="module" blocking="render" src="polaroid-entry.mjs?rev=20261125-return"></script>
<link rel="stylesheet" href="vr-entry.css">
<script type="module" blocking="render" src="vr-entry.mjs"></script>
<script type="module" src="home-return.mjs?rev=20261206-reverse-sky"></script>
<script type="module" src="projects.mjs?rev=music-station-hover"></script></head>
<body class="projects-directory" id="top"><a class="projects-skip" href="#main">Skip to projects</a>
${header}
<main class="projects-main" id="main"><div class="projects-intro"><h1 id="page-title">{ Projects }</h1></div>
<ol class="directory" role="list" aria-label="Portfolio projects">${entries}</ol>
<nav class="projects-related" aria-label="Related links">
${relatedLinks}
<span id="projects-related-new-tab" hidden>Opens in a new tab</span>
</nav></main>
<footer class="projects-footer"><a href="#top">Back to top</a></footer></body></html>\n`);
console.log('Rendered Projects.');
