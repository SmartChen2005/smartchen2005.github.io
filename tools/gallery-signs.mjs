import { boxSignFrame, streetSign } from './box-project.mjs';
import { crossingFrame } from '../dist/gallery/signs/crossing.mjs';
import { laneFrame } from '../dist/gallery/signs/lane.mjs';
import { driftFrame } from '../dist/gallery/signs/drift.mjs';
import { digitPitch, startFrame } from '../dist/gallery/signs/start.mjs';

export const signsProject = {
  id: 'signs',
  title: 'Signs',
  description: 'No right turn. Right turn only. A pedestrian takes up skateboarding. Right lane closed ahead. Don’t block the box. Three red lights turn green, the speed limit climbs and a Mini Cooper drifts.',
};

// Match the printed line on The Box after each SVG is scaled to the page.
const frameWidth = (height, scale=1) => +(height * boxSignFrame.stroke / boxSignFrame.height / scale).toFixed(4);
function diamond(color) {
  return `<g transform="rotate(45 200 200)">
      <rect x="56" y="56" width="288" height="288" rx="12" fill="${color}"/>
      <rect x="65" y="65" width="270" height="270" rx="8" fill="none" stroke="#242322" stroke-width="${frameWidth(400,1.13)}"/>
    </g>`;
}

// Letter outlines in the coordinate system of the supplied NO RIGHT TURN
// sign. Reuse the same pitch and stroke weights for the fourth line.
const letters = {
  N: 'M0 213V0H41.5L76 87Q93 132 101 162H102Q95 95 95 42V0H135V213H93.5L58 126Q43 86 34 53H33Q40 127 40 169V213Z',
  O: 'M0 90Q0 39 17 17Q33-5 69.5-5Q106-5 122 17Q139 39 139 90V123Q139 174 122 196Q106 218 69.5 218Q33 218 17 196Q0 174 0 123ZM41 80V133Q41 186 69.5 186Q98 186 98 133V80Q98 27 69.5 27Q41 27 41 80Z',
  R: 'M0 213V0H76Q136 0 136 53Q136 98 102 103Q134 106 134 141Q134 200 142.5 209V213H98Q94 201 94 167C94 121 92 121 51 121H40V213ZM40 31V90H70Q94.5 90 94.5 59Q94.5 31 70 31Z',
  I: 'M0 0H40V213H0Z',
  G: 'M138 67H98C98 40 91 27 69 27Q41 27 41 77V138Q41 186 69 186Q99 186 99 130H71V99H137V213H107V188Q96 218 67 218C8 218 0 182 0 116V92C0 27 12-5 69-5Q138-5 138 67Z',
  H: 'M0 0H40V84H95V0H135V213H95V116H40V213H0Z',
  T: 'M0 0H133V31H86.5V213H46.5V31H0Z',
  U: 'M0 0H40V147Q40 186 68 186Q95.5 186 95.5 147V0H135.5V147Q135.5 218 68 218Q0 218 0 147Z',
  L: 'M0 0H40V182H113V213H0Z',
  Y: 'M0 0H43L73 93H74L105 0H147L93 130V213H53V130Z',
};

function line(word, y, offsets) {
  return `<g transform="translate(0 ${y})">${[...word].map((letter, i) =>
    `<path transform="translate(${offsets[i]} 0)" d="${letters[letter]}"/>`).join('')}</g>`;
}

// Only the type moves. One line of travel leaves RIGHT and TURN in place
// on the strip, with NO above them and ONLY below.
function turnSign() {
  return `<svg class="turn-sign" viewBox="25 25 863 1150" width="345.2" height="460" aria-hidden="true" fill="#000" fill-rule="evenodd">
    <rect x="52" y="52" width="809" height="1096" rx="46" fill="white" stroke="#242322" stroke-width="${frameWidth(1150)}"/>
    <clipPath id="turn-window"><rect x="80" y="171" width="753" height="852"/></clipPath>
    <g clip-path="url(#turn-window)">
      <g class="turn-strip">
        ${line('NO', 206.5, [302, 464.5])}
        ${line('RIGHT', 490.5, [118.5, 283.5, 349.5, 517, 666.5])}
        ${line('TURN', 774.5, [139, 286.5, 450, 615])}
        ${line('ONLY', 1058.5, [155, 322, 488, 609])}
      </g>
    </g>
  </svg>`;
}

// The cover and the no-script version share the first frame of each loop.
function partRenderer(frame) {
  return name => `data-part="${name}" ` + Object.entries(frame[name])
    .map(([attr, value]) => `${attr}="${value}"`).join(' ');
}

function crossingSign() {
  const part = partRenderer(crossingFrame(0));
  return `<svg class="crossing-sign" viewBox="0 0 400 400" width="400" height="400" aria-hidden="true" fill="#090909">
    ${diamond('#ffca0b')}
    <g transform="translate(400 0) scale(-1 1)">
      <path ${part('road')} fill="none" stroke="#090909" stroke-width="10" stroke-dasharray="48 20"/>
      <circle ${part('head')} r="19"/>
      <g stroke="#090909" fill="none" stroke-linejoin="round">
        <g ${part('board')}>
          <g ${part('wheels')}>
            <path d="M-43 0v8M43 0v8" stroke-width="7"/>
            <circle cx="-43" cy="12.5" r="5" stroke-width="5"/>
            <circle cx="43" cy="12.5" r="5" stroke-width="5"/>
          </g>
          <path ${part('deck')} stroke-width="10"/>
        </g>
        <g stroke-linecap="round">
          <path ${part('clearance')} stroke="#ffca0b" stroke-width="27"/>
          <path ${part('body')} stroke-width="35"/>
          <path ${part('arms')} stroke-width="16"/>
          <path ${part('legs')} stroke-width="20"/>
          <path ${part('shoes')} stroke-width="14"/>
        </g>
      </g>
    </g>
  </svg>`;
}

// Narrow construction lettering drawn from the four lines in the street
// photograph. Stroke centerlines share a 32-unit cap height.
const roadType = {
  R: [15, 'M0 32V0H8C18 0 18 14.5 8 14.5H0M8 14.5L15 32'],
  I: [0, 'M0 0V32'],
  G: [15, 'M15 7Q14 0 8 0C-3 0-3 32 8 32Q15 32 15 22V18H9'],
  H: [15, 'M0 0V32M15 0V32M0 15H15'],
  T: [15, 'M0 0H15M7.5 0V32'],
  L: [13, 'M0 0V32H13'],
  A: [17, 'M0 32L8.5 0 17 32M3 22H14'],
  N: [15, 'M0 32V0L15 32V0'],
  E: [13, 'M13 0H0V32H13M0 15H9'],
  C: [15, 'M15 7Q14 0 8 0C-3 0-3 32 8 32Q14 32 15 25'],
  O: [16, 'M8 0C-3 0-3 32 8 32S19 0 8 0Z'],
  S: [15, 'M14 6C13-3 0-2 0 6C0 15 15 15 15 25C15 35 0 34 0 26'],
  D: [15, 'M0 0H6C18 0 18 32 6 32H0Z'],
};

function roadWord(word, part) {
  const glyphs = [...word].map(letter => roadType[letter]);
  const gap = 10;
  let x = -(glyphs.reduce((sum, [width]) => sum + width + gap, 0) - gap) / 2;
  return glyphs.map(([width,d],i) => {
    const glyph = word[i] === 'I' ? part('pin') : `d="${d}"`;
    const path = `<path transform="translate(${x} -16)" ${glyph}/>`;
    x += width + gap;
    return path;
  }).join('');
}

function laneSign(preview = false) {
  const part = partRenderer(laneFrame(0));
  const orange = '#ff4b10';
  return `<svg class="lane-sign" viewBox="0 0 400 400" width="400" height="400" aria-hidden="true" fill="#100e0b">
    ${diamond(orange)}
    <g fill="none" stroke="#100e0b" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="square">
      ${['RIGHT','LANE','CLOSED','AHEAD'].map(word =>
        `<g ${part(word.toLowerCase())}>${roadWord(word, part)}</g>`).join('\n      ')}
    </g>${preview ? '' : `
    <clipPath id="lane-window"><path d="M200 14L386 200 200 386 14 200Z"/></clipPath>
    <g clip-path="url(#lane-window)">
      <g ${part('marker')}>
        <path d="M-10 144H10V244H-10ZM-17 244H17V251H-17ZM-3 135H3V145H-3Z"/>
        <path fill="${orange}" d="M-6 150l12 9v10l-12-9zM-6 170l12 9v10l-12-9zM-6 190l12 9v10l-12-9zM-6 210l12 9v10l-12-9zM-6 230l12 9v2h-12z"/>
        <circle cy="131" r="9"/>
        <path ${part('rays')} d="M-5 116l-3-10M6 116l5-10M14 125l10-4" stroke="#100e0b" stroke-width="4.5"/>
      </g>
      <g ${part('worker')}>
        <g fill="none" stroke="#100e0b" stroke-linecap="round" stroke-linejoin="round">
          <path ${part('boots')} stroke-width="13"/>
          <path ${part('torso')} stroke-width="23"/>
          <path ${part('sleeves')} stroke-width="11"/>
        </g>
        <circle ${part('face')} r="12"/>
      </g>
      <g ${part('hat')}>
        <path d="M-19-3H15" stroke="${orange}" stroke-width="6"/>
        <path d="M-20-4V-9H-13Q-12-18-3-20V-22H4V-20Q13-18 14-9H16V-4Z"/>
      </g>
    </g>`}
  </svg>`;
}

function signalSign() {
  const part = partRenderer(startFrame(0).parts);
  return `<svg class="signal-sign" viewBox="0 0 400 400" width="400" height="400" aria-hidden="true">
    ${diamond('#ffcf24')}
    <rect x="151" y="73" width="98" height="254" rx="2" fill="#090909"/>
    <circle cx="200" cy="120" r="37" ${part('topLight')}/>
    <circle cx="200" cy="200" r="37" ${part('middleLight')}/>
    <circle cx="200" cy="280" r="37" ${part('bottomLight')}/>
  </svg>`;
}

// Draw the two counters from one set of tabular digits. The shared
// window crops the rolling numerals without changing the sign's label.
const speedDigits = [
  'M47 0C15 0 4 26 4 61S15 122 47 122 90 96 90 61 79 0 47 0Z',
  'M17 24L49 0V122M18 122H81',
  'M5 30Q12 0 48 0C88 0 101 36 73 63L5 122H91',
  'M5 12Q20 0 45 0C97 0 99 56 46 56H35M46 56C103 56 103 122 45 122Q20 122 3 111',
  'M72 133V0H63L0 84H96',
  'M86 2H14L10 55C33 44 90 43 90 84C90 124 43 133 3 111',
  'M83 8C42-15 5 10 5 68C5 104 19 122 49 122C102 122 103 46 53 46Q23 46 6 70',
  'M0 2H90L31 126',
  'M47 57C-4 57-4 0 47 0S98 57 47 57C-12 57-12 122 47 122S106 57 47 57Z',
  'M11 114C52 137 89 112 89 54C89 18 75 0 45 0C-8 0-9 76 41 76Q71 76 88 52',
];

function speedSign() {
  const part = partRenderer(startFrame(0).parts);
  return `<svg class="speed-sign" viewBox="0 0 320 400" width="320" height="400" aria-hidden="true" fill="none" stroke="#090909">
    <rect x="9" y="9" width="302" height="382" rx="17" fill="white" stroke="#242322" stroke-width="${frameWidth(400)}"/>
    <g transform="translate(4 0)" stroke-width="7" stroke-linejoin="round">
      <path d="M74 64C74 46 40 47 40 63S75 73 75 89S39 106 39 87
        M88 103V52H108C128 52 128 79 108 79H88
        M169 52H136V101H169M136 76H166
        M217 52H184V101H217M184 76H214
        M231 52H248C282 52 282 101 248 101H231Z"/>
      <path d="M65 129V178H96M110 129V181
        M128 181V130L149 178 170 130V181M188 129V181
        M202 132H246M224 132V181"/>
    </g>
    <defs>
      <clipPath id="speed-window"><rect x="25" y="201" width="270" height="166"/></clipPath>
      <g id="speed-drum" stroke-width="20" stroke-linejoin="round">
        ${speedDigits.map((d,i)=>`<path transform="translate(0 ${223+i*digitPitch})" d="${d}"/>`).join('\n        ')}
      </g>
    </defs>
    <g clip-path="url(#speed-window)">
      <use x="47" href="#speed-drum" ${part('tens')}/>
      <use x="179" href="#speed-drum" ${part('units')}/>
    </g>
  </svg>`;
}

function driftSign() {
  const part = partRenderer(driftFrame(0));
  const yellow = '#ffda21';
  return `<svg class="drift-sign" viewBox="0 0 400 400" width="400" height="400" aria-hidden="true" fill="#090909">
    ${diamond(yellow)}
    <path ${part('tracks')} fill="none" stroke="#090909" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <g ${part('mini')}>
      <path ${part('mirrors')}/>
      <path ${part('tyres')}/>
      <path ${part('shell')}/>
      <path ${part('roof')}/>
      <path ${part('trim')} fill="none" stroke="${yellow}" stroke-width="3.5" stroke-linejoin="round"/>
      <g fill="${yellow}">
        <path ${part('glass')}/>
        <path ${part('lamps')}/>
        <path ${part('plate')}/>
        <path ${part('rims')}/>
      </g>
      <path ${part('bumper')} stroke="${yellow}" stroke-width="4"/>
    </g>
  </svg>`;
}

export function signsCover() {
  return `<article class="project-card"><a class="signs-cover" href="${signsProject.id}/">
    <span class="media signs-preview" aria-hidden="true">${turnSign()}${crossingSign()}${laneSign(true)}${streetSign()}${signalSign()}${speedSign()}${driftSign()}</span>
    <div class="project-caption"><h3>${signsProject.title}</h3><p>Motion Graphics</p></div>
  </a></article>`;
}

export function renderSigns() {
  return `<main class="signs-page" id="main">
    <div class="signs-row">
      <button class="turn-control" type="button" aria-label="No right turn. Switch to Right turn only" disabled>
        ${turnSign()}
      </button>
      <button class="crossing-control" type="button" aria-label="Pedestrian crossing. Show skateboarder" disabled>
        ${crossingSign()}
      </button>
      <button class="lane-control" type="button" aria-label="Right lane closed ahead. Start roadwork" disabled>
        ${laneSign()}
      </button>
      <a class="signs-box" href="../the-box-project/" aria-label="Don’t block the box — open The Box">
        ${streetSign()}
      </a>
      <button class="signal-control" type="button" aria-label="Traffic lights. Advance the start sequence" disabled>
        ${signalSign()}
      </button>
      <button class="speed-control" type="button" aria-label="Speed limit 55. Advance the start sequence" disabled>
        ${speedSign()}
      </button>
      <button class="drift-control" type="button" aria-label="Slippery road. Drift the Mini Cooper" disabled>
        ${driftSign()}
      </button>
    </div>
    <div class="signs-bar">
      <h1>${signsProject.title}</h1>
      <button type="button" class="signs-playback" hidden>
        <svg aria-hidden="true" width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
          <path class="pause" d="M1 1h2.5v10H1zM6.5 1H9v10H6.5z"/>
          <path class="play" d="M1 0.5 10 6 1 11.5Z"/>
        </svg>
        <span>Pause</span>
      </button>
    </div>
  </main>`;
}
