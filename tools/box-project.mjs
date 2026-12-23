import { escapeHtml } from './gallery-document.mjs';
import { imageRendition, renditionAttributes } from './gallery-media.mjs';

// Study sequence from existing Gallery prints. Each opening is [left, top, width, height]
// in percentages of the uncropped photograph, independent of the display size.
const studies = [
  ['cathedrals-dsc00736.jpg', [36.6, 22.6, 25.8, 34.8], 'A turquoise door beyond a series of graffiti-covered doorways.'],
  ['cathedrals-do1050186.jpg', [39.2, 34.2, 19.1, 18.8], 'A blurred figure crossing a red carpet between white paneled walls.'],
  ['cathedrals-do1040663.jpg', [25.2, 26.8, 33.2, 41.2], 'Mountains at dusk framed by a covered walkway and its glass wall.'],
  ['cathedrals-do1040299.jpg', [41.8, 40.5, 22.1, 12.3], 'An illuminated gas station against a black sky.'],
  ['0bb4c854033313eb3d44.jpg', [34.8, 15.8, 34.5, 24.2], 'An empty concert hall seen from above, with chairs arranged in a semicircle.'],
  ['rhythms-do1070454.jpg', [38.5, 46.8, 6.9, 6.8], 'Visitors gathered in front of a row of framed paintings.'],
  ['54c86864af4045f2c615.jpg', [18.6, 15.5, 38.4, 36.4], 'Two figures silhouetted against a bedroom window.'],
  ['rhythms-do1070834.jpg', [19.7, 18, 61, 35], 'Two people at a white pavilion with trees visible through the opening.'],
].map(([file, frame, alt]) => {
  const cover = 'assets/works/' + file;
  const image = imageRendition('gallery/' + cover);
  if (!image) throw new Error('Missing Box photograph: ' + file);
  return { cover, image, frame, alt };
});

const first = studies[0];
export const boxProject = {
  id: 'the-box-project', title: 'The Box Project', category: 'Photography',
  cover: first.cover, width: first.image.width, height: first.image.height, alt: first.alt,
};

const number = n => String(n).padStart(2, '0');
export function renderBoxProject() {
  const prints = studies.map(({cover, image, frame, alt}, i) => {
    const attributes = renditionAttributes(image, '../../', { sizes: 'auto, (max-width: 700px) 46vw, 24vw' });
    return `<figure class="index-print">
      <a href="../${cover}" data-frame="${frame.join(' ')}" aria-label="View photograph ${number(i+1)}">
        <span class="media"><img ${attributes} alt="${escapeHtml(alt)}" loading="lazy" decoding="async"></span>
      </a>
      <figcaption>${number(i+1)}</figcaption>
    </figure>`;
  });
  return `<main id="main" class="project-main box-project">
  <section class="box-track" id="sequence" aria-labelledby="box-title" style="--steps:${prints.length - 1}">
    <div class="box-stage">
      <div class="box-scene" aria-hidden="true" hidden>
        <div class="box-opening"></div>
      </div>
      <div class="box-bar">
        <h1 id="box-title">The Box Project</h1>
        <button class="box-scroll" type="button" aria-label="Scroll to next photograph" hidden>Scroll <svg aria-hidden="true" width="12" height="18" viewBox="0 0 12 18"><path d="M6 1v15m-5-5 5 5 5-5" stroke="currentColor" fill="none"/></svg></button>
        <div class="box-tools" hidden>
          <span aria-live="polite"><span class="box-current">01</span> / ${number(prints.length)}</span>
          <a href="#index"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor"><path d="M.5.5h6v6h-6zM9.5.5h6v6h-6zM.5 9.5h6v6h-6zM9.5 9.5h6v6h-6z"/></svg>Index</a>
        </div>
      </div>
    </div>
  </section>
  <section id="index" aria-labelledby="index-title">
    <div class="section-heading"><h2 id="index-title">Index</h2><a class="box-return" href="#sequence" hidden>Back to sequence</a></div>
    <div class="image-index">${prints.join('\n')}</div>
  </section>
</main>`;
}
