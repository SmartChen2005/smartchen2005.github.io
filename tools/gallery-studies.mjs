import { galleryImageAttributes, galleryViewerAttributes } from './gallery-media.mjs';

export const studiesProject = {
  id: 'studies-in-line',
  title: 'Studies in Line',
  description: 'Three drawings, including two blind contour studies, and three views of a wire figure by Smart Chen.',
};

// Original files supplied by the artist on 2026-12-25, in exhibition order.
const studies = [
  ['01', 'Three figures in loose clothing drawn beneath the edge of a laptop'],
  ['02', 'Two hands traced in overlapping angular lines', 'Blind Contour Drawing'],
  ['03', 'A face in overlapping lines with a separate eye at lower right', 'Blind Contour Drawing'],
  ['04', 'A small wire figure standing against a pale background'],
  ['05', 'A closer view of the loops of wire forming the head, torso and limbs'],
  ['06', 'The wire figure seen at an angle with strands extending to the right'],
].map(([number, alt, technique]) => {
  const original = `assets/works/${studiesProject.id}/${number}.jpg`;
  return { number, alt, caption: technique ? `${number} · ${technique}` : number, original, display: original };
});

export function studiesCover() {
  const pair = [studies[0], studies[4]].map(work =>
    `<img ${galleryImageAttributes(work, '', { sizes: 'auto, (max-width: 1023px) 26vw, 12vw' })} alt="" loading="lazy" decoding="async">`
  ).join('');
  return `<article class="project-card"><a href="${studiesProject.id}/"><span class="media studies-cover">${pair}</span><div class="project-caption"><h3>${studiesProject.title}</h3><p>Drawing and Sculpture</p></div></a></article>`;
}

export function renderStudies() {
  const prints = studies.map((work, i) => {
    const image = galleryImageAttributes(work, '../', {
      sizes: '(max-width: 700px) calc(100vw - 36px), 31vw',
    });
    return `<figure class="index-print">
      <a class="story-image-open" href="../${work.original}" data-image-title="${work.caption}" ${galleryViewerAttributes(work)}>
        <span class="media"><img ${image} alt="${work.alt}" ${i < 3 ? '' : 'loading="lazy" '}decoding="async"><span class="media-error" hidden>Image unavailable. Open the original.</span></span>
      </a>
      <figcaption>${work.caption}</figcaption>
    </figure>`;
  });
  return `<main class="project-main" id="main"><article data-project="${studiesProject.id}" class="story story--index">
    <header class="story-hero"><div class="story-title"><p class="eyebrow">Drawing and Sculpture</p><h1>${studiesProject.title}</h1></div></header>
    <div class="story-body"><section class="image-index studies-index" aria-label="Drawings and wire sculpture">${prints.join('\n')}</section></div>
  </article></main>`;
}
