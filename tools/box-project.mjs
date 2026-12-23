import { escapeHtml } from './gallery-document.mjs';
import { imageRendition, renditionAttributes } from './gallery-media.mjs';

// Keep the camera roll numbers as source identifiers, independent of the
// catalogue order. Two prints already have byte-identical originals on site.
const shared = {
  310: 'polaroid-exhibition/34a28b3739235036c7101ec21b4a0bd8.jpg',
  312: 'polaroid-exhibition/99824d179e0f4ccb82b9484200fba75c.jpg',
};
const film = 'assets/the-box/door.mp4';
// Each opening is [left, top, width, height] in percent of the full print.
const works = [
  [298, [19, 4, 63, 70], 'A silver convertible and its driver framed by a concrete opening.'],
  [319, [36.6, 22.6, 25.8, 34.8], 'A turquoise door beyond a series of graffiti-covered doorways.'],
  [313, [25, 27, 33, 41], 'Mountains at dusk between a covered walkway and its glass wall.'],
  [305, [39, 34, 19, 19], 'A blurred figure crossing a red carpet between white paneled walls.'],

  [295, [27, 39, 40, 31], 'Light falling on a metal sculpture in a museum.'],
  [296, [24, 34, 56, 28], 'Museum visitors gathered before a large painting.'],
  [306, [22, 35, 55, 24], 'Two walls of small photographic prints meeting above a stool.'],
  [293, [25, 8, 49, 22], 'A gridded skylight above a stone floor.'],

  [318, [35, 40, 21, 20], 'A visitor looking at paintings in gilded frames.'],
  [297, [40, 20, 17, 43], 'People waiting on benches beside a courtyard window.'],
  [307, [45, 23, 34, 35], 'An open door and a service window in a white wall.'],
  [310, [30, 16, 37, 37], 'A mattress under the window of a nearly empty room.'],

  [302, [34, 22, 30, 30], 'A bicycle, seats and a passing figure in a tiled corridor.'],
  [311, [29, 39, 44, 36], 'A basketball court surrounded by dark stands.'],
  [304, [17, 32, 55, 24], 'A stepped fountain in a plaza surrounded by towers.'],
  [300, [34, 24, 31, 15], 'A sunlit facade rising above a wall of graffiti.'],

  [303, [30, 12, 48, 27], 'A patterned white facade across a striped crosswalk.'],
  [301, [1, 47, 53, 52], 'A pale ridged corner against a deep blue sky.'],
  [315, [32, 24, 35, 42], 'A circular skylight inside the square opening of an atrium.'],
  [314, [27, 28, 13, 36], 'A camera pointed down a street in a virtual city.'],

  [292, [28, 49, 43, 21], 'A small car parked below a symmetrical theater entrance.'],
  [309, [16, 21, 65, 53], 'A mirror self-portrait beneath a ceiling light.'],
  [317, [41, 9, 32, 77], 'A figure holding a camera between two mirror reflections.'],
  [316, [41, 40, 19, 17], 'Ceiling lights receding along a long white hallway.'],

  [299, [33, 13, 33, 65], 'A clearing between dark tree trunks in late sunlight.'],
  [312, [35, 17, 23, 39], 'A white figure facing the trees in a monochrome woodland.'],
  [308, [45, 43, 10, 12], 'A red carpet running toward a pair of doors.'],
  ['door', [32, 18, 36, 61], 'A figure passes through a doorway into a red-carpeted corridor.'],
].map(([id, frame, alt]) => {
  const video = id === 'door';
  const cover = 'assets/' + (shared[id] || `the-box/${id}.${video ? 'png' : 'jpg'}`);
  const image = imageRendition('gallery/' + cover);
  if (!image) throw new Error('Missing Box photograph: ' + cover);
  return { cover, image, frame, alt, video };
});

const first = works[0];
export const boxProject = {
  id: 'the-box-project', title: 'The Box', category: 'Photography',
  summary: 'the box, sometimes more subtle',
  cover: first.cover, width: first.image.width, height: first.image.height, alt: first.alt,
};

export function renderBoxProject() {
  const prints = works.map(({cover, image, frame, alt, video}, i) => {
    const attributes = renditionAttributes(image, '../../', { sizes: 'auto, (max-width: 700px) 46vw, 24vw' });
    return `<figure class="index-print">
      <a href="../${video ? film : cover}" data-frame="${frame.join(' ')}" aria-label="${video ? 'Play video' : 'View photograph'} ${i+1} — ${escapeHtml(alt)}">
        <span class="media"><img ${attributes} alt="${escapeHtml(alt)}" loading="lazy" decoding="async"></span>
      </a>
      <figcaption>${i+1}${video ? ' <span>Video · 0:19</span>' : ''}</figcaption>
    </figure>`;
  });
  return `<main id="main" class="project-main box-project">
  <section class="box-track" id="sequence" aria-labelledby="box-title" style="--steps:${prints.length - 1}">
    <div class="box-stage">
      <div class="box-scene" aria-hidden="true" hidden>
        <div class="box-opening"></div>
      </div>
      <div class="box-film" hidden>
        <video src="../${film}" muted playsinline preload="none" aria-label="${escapeHtml(works.at(-1).alt)}" hidden></video>
        <button class="box-play" type="button" aria-label="Play video" hidden><svg aria-hidden="true" width="20" height="24" viewBox="0 0 20 24"><path d="M2 2 18 12 2 22Z" fill="currentColor"/></svg></button>
      </div>
      <div class="box-bar">
        <div class="box-title"><h1 id="box-title">${boxProject.title}</h1><p>${boxProject.summary}</p></div>
        <button class="box-scroll" type="button" aria-label="Scroll to next work" hidden><svg aria-hidden="true" width="12" height="18" viewBox="0 0 12 18"><path d="M6 1v15m-5-5 5 5 5-5" stroke="currentColor" fill="none"/></svg></button>
        <div class="box-tools" hidden>
          <span aria-live="polite"><span class="box-current">1</span> / ${prints.length}</span>
          <a href="#index">Index</a>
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
