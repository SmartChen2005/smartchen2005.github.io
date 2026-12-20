import fs from 'node:fs';
import { normalizeSiteArrows } from './site-icons.mjs';
import { siteFavicon } from './site-favicon.mjs';
import { projectHeader, projectHeaderAssets } from './project-header.mjs';
import { wheel, map, lugPoints, starOrder } from './vr-illustrations.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const content = JSON.parse(fs.readFileSync(path.join(root, 'tools/vr-source/content.json'), 'utf8'));
const webDocuments = JSON.parse(fs.readFileSync(path.join(root, 'tools/vr-source/web-documents.json'), 'utf8'));
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const e = escape;

const pines = [
  [1, 16, 86], [10, 11, 61], [18, 10, 55], [27, 11, 59],
  [68, 14, 61], [78, 16, 78], [89, 16, 94], [96, 13, 77],
];
const scenes = {
  garage: {
    backdrop: '<span class="garage-door"></span><span class="garage-pegboard"></span><span class="garage-bench"></span>',
    props: [['tire', '🛞'], ['wrench', '🔧']],
  },
  shop: {
    backdrop: '<img class="shop-interior" src="assets/auto-parts-store.webp" alt="" loading="lazy" decoding="async">',
    props: [['cart', '🛒'], ['toolbox', '🧰']],
  },
  camp: {
    backdrop: `<span class="camp-moon"></span><span class="camp-ridge"></span><span class="camp-ground"></span>${pines.map(([x, width, height]) => `<span class="camp-pine" style="--x:${x}%;--width:${width}%;--height:${height}%"></span>`).join('')}<span class="camp-glow"></span>`,
    props: [['tent', '⛺'], ['tree', '🌲'], ['fire', '🔥']],
  },
};

function sceneCover(a) {
  const { backdrop, props } = scenes[a.theme];
  return `<div class="scene-cover">
    <div class="scene-copy"><p class="scene-setting">A${Number(a.number)} <span aria-hidden="true">·</span> ${e(a.setting)}</p><h2 id="${a.id}-title">${e(a.title)}</h2><p class="scene-topic">${e(a.topic)}</p></div>
    <div class="scene-art" aria-hidden="true">${backdrop}${props.map(([name, emoji]) => `<span class="scene-prop prop-${name}">${emoji}</span>`).join('')}</div>
  </div>`;
}

function interaction(a) {
  if (!a.steps && !a.journey) return '';
  const procedure = Boolean(a.steps);
  const items = procedure ? a.steps : a.journey;
  const caption = procedure ? 'procedure-caption' : 'space-caption';
  return `<div class="study ${procedure ? 'procedure' : 'navigation-study'}" ${procedure ? 'data-procedure data-step="0"' : 'data-navigation data-space="garage"'}>
    <div class="study-top"><h3>${procedure ? 'One action leads to the next.' : 'Two spaces. One preparation loop.'}</h3></div>
    <div class="study-stage"><div class="study-visual"><div class="diagram-figure">${procedure ? wheel : map}<span class="utility diagram-label">${procedure ? 'Interaction study / Sequence, tools &amp; feedback' : 'Interaction study / Linked scenes &amp; persistent inventory'}</span></div><div class="study-progress" aria-hidden="true"><span></span></div><p class="study-caption" id="${caption}" aria-live="off">${e(items[0].title)}</p></div>
    <div class="story-stops" role="group" aria-label="${procedure ? 'Explore the wheel removal sequence' : 'Explore the preparation loop'}">${items.map((item,i)=>`<div class="story-stop" data-scroll-stop><button type="button" disabled ${procedure ? 'data-step-button' : 'data-journey-button'}="${i}" aria-pressed="${i===0}" aria-controls="${caption}"><span class="step-index">${String(i+1).padStart(2,'0')}</span><span>${e(item.title)}</span><span class="step-arrow" aria-hidden="true">&#8599;</span></button>${item.space ? `<span class="utility scene-name">${item.space === 'garage' ? 'Home Garage' : 'Auto Parts Store'}</span>` : ''}<p>${e(item.description)}</p></div>`).join('')}</div></div>
  </div>`;
}

function assignment(a) {
  const study = interaction(a);
  return `<section class="assignment" data-theme="${a.theme}" id="${a.id}" aria-labelledby="${a.id}-title"><div class="wrap">
    ${sceneCover(a)}${study ? `\n    ${study}` : ''}
    <p class="description">${e(a.description)}</p>
    <div class="project-body"><div class="project-media"><figure class="video"><iframe width="960" height="540" src="https://www.youtube-nocookie.com/embed/${a.video}?start=${a.start}&amp;rel=0" title="${e(a.title)} — demonstration" loading="eager" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" allowfullscreen></iframe><figcaption><span class="utility">${a.number} / Project demonstration</span><a href="https://www.youtube.com/watch?v=${a.video}&amp;t=${a.start}s" target="_blank" rel="noopener noreferrer">Watch on YouTube <span aria-hidden="true">↗</span></a></figcaption></figure>
    </div><aside class="project-notes"><div class="focus-note"><p class="utility">The learning focus</p><h3>${e(a.focus)}</h3><p>${e(a.note)}</p></div>
    <a class="document-link" href="files/${a.pdf}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 32 40" aria-hidden="true"><path d="M3 1H21L29 9V39H3ZM21 1V10H29M9 20H23M9 26H23M9 32H18"/></svg><span><span class="utility">A${Number(a.number)} / Design document</span><span>Read the original <span aria-hidden="true">↗</span></span><small>PDF · ${a.pages} ${a.pages===1?'page':'pages'} · opens in a new tab</small></span></a>
    <details><summary>${e(a.detailTitle)}</summary><p>${e(a.detail)}</p></details></aside></div>
  </div></section>`;
}

function chapterLink({ id, title, theme, label, icon }) {
  return `<a data-theme="${theme}" href="#${id}"><span class="chapter-icon" aria-hidden="true">${icon}</span><span><strong>${e(title)}</strong><small>${e(label)}</small></span><span class="chapter-arrow" aria-hidden="true">↓</span></a>`;
}

const concept = content.concept;
const directory = [
  ...content.assignments.map(a => ({ ...a, label: a.setting })),
  { ...concept, theme: 'tag', label: concept.topic },
];

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f7f6f2">
  <meta name="description" content="${e(content.subtitle)}">
  ${siteFavicon('../../')}
  <title>${e(content.title)} | Smart Chen</title>
  <link rel="canonical" href="https://smartchen2005.github.io/projects/vr-for-skill-learning-archive/">
  <link rel="stylesheet" href="vr.css?v=shared-diagrams">
  <link rel="stylesheet" href="vr-scenes.css?v=3">
  ${projectHeaderAssets('../../')}
  <script>
    window.addEventListener('pagereveal', ({ viewTransition }) => {
      const activation = window.navigation?.activation;
      if (!viewTransition?.types || activation?.navigationType !== 'push' || !activation.from?.url) return;
      if (!matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)').matches) return;

      const from = new URL(activation.from.url);
      const projects = new URL('../', location.href);
      if (from.origin === projects.origin && [projects.pathname, projects.pathname + 'index.html'].includes(from.pathname)) {
        viewTransition.types.add('vr-project-entry');
      }
    });
  </script>
  <script type="module" src="vr.mjs?v=shared-diagrams"></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  ${projectHeader({ theme: 'light' })}
  <main id="main">
    <section class="hero wrap" aria-labelledby="page-title">
      <div class="hero-top utility"><span>VR / Interaction Design</span><span>${e(content.year)}</span></div>
      <div class="hero-composition"><h1 id="page-title"><span>VR for</span> <span>Skill Learning.</span></h1><p>${e(content.subtitle)}</p></div>
      <nav class="chapter-links" aria-label="Project chapters">${directory.map(chapterLink).join('')}</nav>
    </section>
    ${content.assignments.map(assignment).join('\n')}
    <section class="assignment concept-chapter" data-theme="tag" id="${concept.id}" aria-labelledby="${concept.id}-title"><div class="wrap">
      <div class="concept-panel">
        <div><p class="scene-setting">${e(concept.topic)}</p><h2 id="${concept.id}-title">${e(concept.title)}</h2><p>${e(concept.description)}</p></div>
        <a class="concept-link" href="${e(concept.presentation)}">Open concept presentation <span aria-hidden="true">↗</span></a>
      </div>
    </div></section>
    <section class="closing wrap" aria-labelledby="closing-title"><h2 id="closing-title">${e(content.closing)}</h2><div><p>${e(content.reflection)}</p><a class="return-link" href="../">All projects <span aria-hidden="true">↗</span></a></div></section>
  </main>
  <footer class="footer wrap"><a href="../../">Smart Chen</a><span>VR for Skill Learning</span><a href="#main">Back to top ↑</a></footer>
</body>
</html>
`;
fs.writeFileSync(path.join(root, 'dist/projects/vr-for-skill-learning-archive/index.html'), normalizeSiteArrows(html));
const client = { steps: content.assignments.find(a => a.steps)?.steps, journey: content.assignments.find(a => a.journey)?.journey, lugPoints, starOrder };
fs.writeFileSync(path.join(root, 'dist/projects/vr-for-skill-learning-archive/interaction-data.mjs'), `// Generated by tools/render-vr.mjs.\nexport default ${JSON.stringify(client, null, 2)};\n`);

function shelfStudy(record) {
  const steps = record.steps ?? record.journey;
  if (!steps) return '';
  return `
          <section class="project-study" data-study="${record.steps ? 'wheel' : 'map'}" data-space="garage" aria-label="Interactive diagram">
            ${record.steps ? wheel : map}
            <div class="study-controls" role="group" aria-label="Illustration steps">${steps.map((step, i) => `<button type="button" aria-label="${e(step.title)}" aria-pressed="${i === 0}" data-study-step="${i}">${i + 1}</button>`).join('')}</div>
            <div class="study-notes" aria-live="polite">${steps.map((step, i) => `<p${i ? ' hidden' : ''}><strong>${e(step.title)}</strong> ${e(step.description)}</p>`).join('')}</div>
          </section>`;
}

function shelfResources(record) {
  const poster = record.poster ?? `https://i.ytimg.com/vi/${record.video}/hqdefault.jpg`;
  return `<div class="project-player">
            <button class="project-play" type="button" data-video="${record.video}" data-start="${record.start}">
              <img src="${e(poster)}" loading="lazy" alt="">
              <span><svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true"><path d="M4 1.5L13 7.5 4 13.5Z" fill="currentColor"/></svg> Play demonstration</span>
            </button>
          </div>
          <a class="project-resource" href="https://www.youtube.com/watch?v=${record.video}&amp;t=${record.start}s" target="_blank" rel="noopener noreferrer">Watch on YouTube</a>${shelfStudy(record)}`;
}

function documentFigures(figures) {
  return `<div class="document-figures">${figures.map(figure => `<figure><img src="${e(figure.src)}" width="${figure.width}" height="${figure.height}" alt="${e(figure.alt)}" loading="lazy" decoding="async"><figcaption>${e(figure.caption)}</figcaption></figure>`).join('')}</div>`;
}

function shelfDocument(record) {
  return webDocuments[record.id].map(({ heading, blocks }) => {
    const body = blocks.map(block => {
      if (typeof block === 'string') return `<p>${e(block)}</p>`;
      if (block.figures) return documentFigures(block.figures);
      if (block.subheading) return `<h4>${e(block.subheading)}</h4>`;
      const list = block.ordered ? 'ol' : 'ul';
      return `<${list}>${block.items.map(item => `<li>${e(item)}</li>`).join('')}</${list}>`;
    }).join('\n              ');
    return `<section class="document-section">${heading ? `<h3>${e(heading)}</h3>` : ''}
              ${body}
            </section>`;
  }).join('\n            ');
}

function presentationColumns(record) {
  return `<div class="project-columns presentation-columns">
          <div class="project-story">
            <template><iframe class="project-deck" src="${e(record.presentation)}" title="${e(record.title)} Full Project Presentation" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></template>
            <a class="project-resource" href="${e(record.presentation)}" target="_blank" rel="noopener noreferrer">Open full presentation</a>
          </div>
          <aside class="project-resources" aria-label="Demonstration">
            <div class="project-player">
              <template><iframe src="https://www.youtube-nocookie.com/embed/${e(record.video)}" title="${e(record.title)} demo video" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></template>
            </div>
            <a class="project-resource" href="https://youtu.be/${e(record.video)}" target="_blank" rel="noopener noreferrer">Watch on YouTube</a>
          </aside>
        </div>`;
}

function documentColumns(record) {
  return `<div class="project-columns">
          <aside class="project-resources" aria-label="Demonstration">${shelfResources(record)}</aside>
          <div class="project-story">
            <div class="project-document-text">
            ${shelfDocument(record)}
            </div>${record.pdf ? `
            <a class="project-resource project-document" href="files/${e(record.pdf)}" target="_blank" rel="noopener noreferrer"><span>Open original PDF</span><small>PDF · ${record.pages} ${record.pages === 1 ? 'page' : 'pages'}</small></a>` : ''}
          </div>
        </div>`;
}

function shelfProject(record) {
  const subtitle = record.subtitle ? ` <span class="project-plus">+</span> <span class="project-subtitle">${e(record.subtitle)}</span>` : '';
  return `      <article class="project-detail" id="${record.id}" aria-labelledby="${record.id}-name" hidden>
        <header class="project-heading">
          <h2 class="project-title" id="${record.id}-name" tabindex="-1">${e(record.title)}${subtitle}</h2>
          <p class="project-summary" id="${record.id}-summary">${e(record.summary)}</p>
        </header>
        ${record.presentation ? presentationColumns(record) : documentColumns(record)}
      </article>`;
}

const shelfPath = path.join(root, 'dist/projects/vr-for-skill-learning/index.html');
const shelf = fs.readFileSync(shelfPath, 'utf8').replaceAll('\r\n', '\n');
const shelfDetails = /(?<=<!-- project-details:start -->\n)[\s\S]*?(?=      <!-- project-details:end -->)/;
if (!shelfDetails.test(shelf)) throw new Error('Missing shelf project detail markers');
const shelfProjects = [...content.assignments, ...content.shelfOnly, content.tagFinal];
fs.writeFileSync(shelfPath, shelf.replace(shelfDetails, () => `${shelfProjects.map(shelfProject).join('\n')}\n`));
console.log(`Rendered ${content.title}: ${shelfProjects.length} shelf projects and the original archive.`);
