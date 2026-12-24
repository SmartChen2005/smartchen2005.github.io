import { streetSign } from './box-project.mjs';

export const signsProject = {
  id: 'signs',
  title: 'Signs',
  description: 'No right turn. Right turn only. Don’t block the box.',
};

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
    <rect x="52" y="52" width="809" height="1096" rx="46" fill="white" stroke="black" stroke-width="18"/>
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

export function signsCover() {
  return `<article class="project-card"><a class="signs-cover" href="${signsProject.id}/">
    <span class="media signs-preview" aria-hidden="true">${turnSign()}${streetSign()}</span>
    <div class="project-caption"><h3>${signsProject.title}</h3><p>Kinetic Typography</p></div>
  </a></article>`;
}

export function renderSigns() {
  return `<main class="signs-page" id="main">
    <div class="signs-pair">
      <button class="turn-control" type="button" aria-label="No right turn. Switch to Right turn only" disabled>
        ${turnSign()}
      </button>
      <a class="signs-box" href="../the-box-project/" aria-label="Don’t block the box — open The Box">
        ${streetSign()}
      </a>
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
