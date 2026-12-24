import fs from 'node:fs';
import { decodeLayout } from '../dist/gallery/the-box-project/layout.mjs';
import { escapeHtml } from './gallery-document.mjs';
import { imageRendition, renditionAttributes } from './gallery-media.mjs';
import { siteFavicon } from './site-favicon.mjs';

// Keep the camera roll numbers as source identifiers, independent of the
// catalogue order. Two prints share their web exports with the Polaroid exhibition.
const shared = {
  310: 'polaroid-exhibition/34a28b3739235036c7101ec21b4a0bd8.jpg',
  312: 'polaroid-exhibition/99824d179e0f4ccb82b9484200fba75c.jpg',
};
const film = 'assets/the-box/door.mp4';
// Each opening is [left, top, width, height] in percent of the full print.
const catalogue = [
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
  if (Math.max(image.width, image.height) > 2560) {
    throw new Error('Export The Box photographs at a maximum long edge of 2560px before publishing: ' + cover);
  }
  return { id: String(id), cover, image, frame, alt, video };
});

export const boxIds = catalogue.map(work => work.id);
const layout = decodeLayout(fs.readFileSync(new URL('./box-order.txt', import.meta.url), 'utf8').trim(), boxIds);
if (!layout) throw new Error('The Box needs every catalogue ID exactly once and at least one work on view.');
const cards = layout.map(item => ({ ...catalogue.find(work => work.id === item.id), ...item }));
const works = cards.filter(work => !work.removed);
const removedWorks = cards.filter(work => work.removed);
const sequence = works.filter(work => work.selected);
export const boxProject = {
  id: 'the-box-project', title: 'The Box', category: 'Photography',
  summary: 'the box, sometimes more subtle',
};

export const boxSignFrame = {height:196, stroke:4};

// Redraw the photographed street sign with its own condensed lettering.
// Each arm of the X starts at a corner so the center can open on scroll.
export function streetSign() {
  const crossings = [0, 90, 180, 270].map(angle =>
    `<g transform="rotate(${angle} 90 98)">
      <path d="M66 48v23q0 3 -3 3H40M66 53h48M66 69h48"/>
      <path stroke-width="1.6" d="M70 53v16m4 0V53m4 0v16m4 0V53m4 0v16m4 0V53m4 0v16m4 0V53m4 0v16m4 0V53m4 0v16"/>
    </g>`).join('');
  return `<svg class="box-sign" viewBox="0 0 180 ${boxSignFrame.height}" width="72" height="78.4" role="img" aria-label="Don’t block the box" fill="none" stroke="currentColor">
    <rect x="4" y="4" width="172" height="188" rx="8" fill="white" stroke-width="${boxSignFrame.stroke}"/>
    <g stroke-width="3.1" stroke-linecap="square">
      <path d="M16 39V16h4c5 0 6 4 6 11.5S25 39 20 39Z"/>
      <ellipse cx="37" cy="27.5" rx="5" ry="11.8"/>
      <path d="M49 39V16.5l10 22V16M65 16v2l-1 2M71 16h10m-5 0v23
        M93 39V16h5c7 0 7 11 0 11h-5 5c7.5 0 7.5 12 0 12Z
        M110 16v23h7M148 21c-1-8-10-9-10 6.5s9 14.5 10 6
        M155 16v23m10-23-9 13m4-5 6 15"/>
      <ellipse cx="127" cy="27.5" rx="5" ry="11.8"/>
    </g>
    <g stroke="#ae3640" stroke-width="2.5">
      ${crossings}
      <rect x="69" y="77" width="42" height="42"/>
      <g class="box-cross" stroke-dasharray="1 1">
        <path pathLength="1" d="M69 77l21 21"/><path pathLength="1" d="M111 77 90 98"/>
        <path pathLength="1" d="M69 119l21-21"/><path pathLength="1" d="M111 119 90 98"/>
      </g>
    </g>
    <g stroke-width="3.8" stroke-linecap="square">
      <path d="M23 157h14m-7 0v23M45 157v23m13 0v-23m0 11H45
        M80 157H68v23h12m-12-12h10M100 180v-23h7c9 0 9 11 0 11h-7 7c10 0 10 12 0 12Z
        M144 157l14 23m0-23-14 23"/>
      <ellipse cx="129" cy="168.5" rx="7.2" ry="11.9"/>
    </g>
  </svg>`;
}

export function renderBoxProject() {
  const print = ({id, selected, cover, image, frame, alt, video}, i) => {
    const attributes = renditionAttributes(image, '../../', { sizes: 'auto, (max-width: 700px) 46vw, 24vw' });
    const media = video
      ? `<video src="../${film}" poster="../../${image.variants.at(-1).path}" width="${image.width}" height="${image.height}" autoplay loop muted playsinline preload="none" aria-label="${escapeHtml(alt)}"></video>`
      : `<img ${attributes} alt="${escapeHtml(alt)}" loading="lazy" decoding="async">`;
    return `<figure class="index-print" data-id="${id}"${selected ? ' data-selected' : ''}>
      <a href="../${video ? film : cover}" data-frame="${frame.join(' ')}" aria-label="View ${video ? 'video' : 'photograph'} ${i+1} — ${escapeHtml(alt)}">
        <span class="media">${media}</span>
      </a>
      <figcaption>${i+1}${video ? ' <span>Video · 0:19</span>' : ''}</figcaption>
    </figure>`;
  };
  return `<main id="main" class="project-main box-project">
  <section class="box-track" id="sequence" aria-labelledby="box-title" style="--steps:${Math.max(0,sequence.length - 1)}">
    <div class="box-stage">
      <div class="box-scene" aria-hidden="true" hidden>
        <div class="box-opening"></div>
      </div>
      ${streetSign()}
      <div class="box-bar">
        <div class="box-title">
          <span class="box-dock" aria-hidden="true"></span>
          <div><h1 id="box-title">${boxProject.title}</h1><p>${boxProject.summary}</p></div>
        </div>
        <button class="box-scroll" type="button" aria-label="Scroll to next work" hidden><svg aria-hidden="true" width="12" height="18" viewBox="0 0 12 18"><path d="M6 1v15m-5-5 5 5 5-5" stroke="currentColor" fill="none"/></svg></button>
        <div class="box-tools">
          <span class="box-number" aria-live="polite" hidden><span class="box-current">1</span> / <span class="box-count">${sequence.length}</span></span>
          <a href="#index">Index</a>
        </div>
      </div>
    </div>
  </section>
  <section id="index" aria-labelledby="index-title">
    <div class="section-heading"><h2 id="index-title">Index</h2><a class="box-return" href="#sequence" hidden>Back to sequence</a></div>
    <div class="image-index">${works.map(print).join('\n')}</div>
    <template>${removedWorks.map(print).join('\n')}</template>
  </section>
  <dialog class="gallery-viewer" aria-label="The Box">
    <div class="viewer-toolbar"><button type="button" data-close>Close</button><nav aria-label="Index"><button type="button" data-prev>Previous</button><button type="button" data-next>Next</button><a data-original>Open file</a></nav></div>
    <figure class="viewer-work"><figcaption aria-live="polite"></figcaption></figure>
  </dialog>
</main>`;
}

export function renderBoxEditor() {
  const tiles = cards.map(({id, image, alt, video, selected, removed}, i) => {
    const media = video
      ? `<video src="../../${film}" autoplay muted loop playsinline poster="../../../${image.variants[0].path}" aria-label="走廊视频"></video>`
      : `<img ${renditionAttributes(image, '../../../', {sizes:'auto, (max-width: 700px) 45vw, 23vw'})} loading="lazy" alt="${escapeHtml(alt)}" draggable="false">`;
    return `<li data-id="${id}"${removed?' data-removed hidden':''}>
      <div class="print">${media}</div>
      <div class="controls">
        <span class="grip" title="拖动排序"><svg width="10" height="16" viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2h.1M8 2h.1M2 8h.1M8 8h.1M2 14h.1M8 14h.1" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg><b>${i+1}</b></span>
        <button data-move="-1" aria-label="前移" title="前移"><svg width="16" height="16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg></button>
        <button data-move="1" aria-label="后移" title="后移"><svg width="16" height="16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></button>
        <label><input type="checkbox"${selected?' checked':''}>开场</label>
        <button class="remove" type="button">移出</button>
        <button class="restore" type="button">恢复</button>
      </div>
    </li>`;
  });
  return `<!doctype html>
<html lang="zh-Hans" data-page-cursor="native">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>The Box · 作品编排</title>${siteFavicon('../../../')}
  <link rel="stylesheet" href="../../gallery-base.css">
  <link rel="stylesheet" href="editor.css?rev=2">
  <script type="module" src="editor.mjs?rev=2"></script>
</head>
<body>
<main>
  <header>
    <div class="heading">
      <h1>The Box <span>作品编排</span></h1>
      <div class="actions">
        <span id="status" role="status"></span>
        <a id="preview" href="../" target="_blank" rel="noopener">预览</a>
        <button id="copy">复制预览链接</button>
      </div>
    </div>
    <p><span id="sort-hint">拖动作品或用左右箭头排序。</span>勾选「开场」加入滚动动画。「移出」会从总览和开场撤下作品，原图保留，可随时恢复。</p>
    <p class="publication">草稿只保存在当前浏览器，不会自动上线。确认后，复制预览链接发给 Codex 发布。</p>
    <noscript>请启用 JavaScript 后编辑。</noscript>
    <input id="manual" aria-label="手动复制预览链接" readonly hidden>
  </header>
  <div class="toolbar">
    <div class="filters">
      <button id="all" aria-pressed="true">展出中 <span>${works.length}</span></button>
      <button id="selected" aria-pressed="false">开场 <span>${sequence.length}</span></button>
      <button id="removed" aria-pressed="false">已移出 <span>${removedWorks.length}</span></button>
    </div>
    <div class="history">
      <button id="bulk">全选开场</button>
      <button id="clear">清空开场</button>
      <button id="restore-all" hidden>全部恢复</button>
      <button id="undo" disabled>撤销</button>
      <button id="redo" disabled>重做</button>
      <button id="reset">恢复已发布版本</button>
    </div>
  </div>
  <ol>${tiles.join('\n')}</ol>
  <p id="empty" hidden></p>
  <footer>恢复作品时，会保留移出前的位置和开场选择。<a href="../" target="_blank" rel="noopener">查看已发布版本</a></footer>
</main>
</body>
</html>`;
}
