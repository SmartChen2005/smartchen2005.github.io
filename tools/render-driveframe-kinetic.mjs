// Keep this study separate from the project template and its directory entry.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';

const source = new URL('../dist/projects/driveframe/index.html', import.meta.url);
const target = new URL('../dist/projects/driveframe-kinetic/', import.meta.url);
const output = new URL('index.html', target);
let page = readFileSync(source, 'utf8').replaceAll('\r\n', '\n')
  .replace(/(poster|src|href)="(?=media\/|driveframe\.)/g, '$1="../driveframe/');

function replace(original, markup) {
  assert(page.includes(original), 'Check DRIVEFRAME markup for ' + original);
  page = page.replace(original, markup);
}

// The demo's scale runs from 0 to 8. The sweep is illustrative, independent of video time.
const marks = [], labels = [];
for (let tenth = 0; tenth <= 80; tenth++) {
  const angle = -130 + 3.25 * tenth;
  const major = tenth % 10 === 0;
  const length = major ? 34 : tenth % 5 === 0 ? 22 : 11;
  const red = tenth >= 65 ? ' class="redline"' : '';
  marks.push(`<path${red} transform="rotate(${angle})" stroke-width="${major ? 7 : 2}" d="M0 -232v${length}"/>`);
  if (major) labels.push(`<text${red} transform="rotate(${angle}) translate(0 -165) rotate(${-angle})" y="12">${tenth / 10}</text>`);
}
const dial = `<svg class="tach" aria-hidden="true" viewBox="-240 -240 480 430" focusable="false">
          <g stroke="currentColor">${marks.join('')}</g>
          <g class="needle" transform="rotate(-55)">
            <path d="M-1.5 -220H1.5L6 52H-6Z"/>
            <circle r="20"/><circle r="10" fill="var(--ke-paper)"/>
          </g>
          <g fill="currentColor" text-anchor="middle">
            ${labels.join('')}
            <text class="units" y="106">× 1000 RPM</text>
          </g>
        </svg>`;

replace('<title>DRIVEFRAME — Smart Chen</title>', `<meta name="robots" content="noindex, nofollow">
  <title>DRIVEFRAME — Kinetic study — Smart Chen</title>`);
replace('</head>', `  <link rel="stylesheet" href="kinetic.css">
  <script type="module" src="kinetic.mjs"></script>
</head>`);
replace('<div class="drive-masthead">', `<div class="rev-range">
        <div class="drive-masthead">`);
replace('<h1 id="drive-title">DRIVEFRAME</h1>', `  <h1 id="drive-title" aria-label="DRIVEFRAME"><span>DRIVE</span><span><b>FR</b>AME</span></h1>
          ${dial}`);
replace('mountain roads.</p>\n      </div>', `mountain roads.</p>
          <div class="shift-lights" aria-hidden="true">${'<i></i>'.repeat(18)}</div>
        </div>
      </div>`);
for (const [first, second] of [['In the','MINI'], ['Design','inspiration'], ['Feature','screenshots']]) {
  replace(`>${first} ${second}</h2>`, `><span>${first}</span> <span>${second}</span></h2>`);
}

if (process.argv.includes('--check')) {
  assert.equal(readFileSync(output, 'utf8').replaceAll('\r\n','\n'), page, 'Regenerate the DRIVEFRAME study');
} else {
  mkdirSync(target, { recursive: true });
  writeFileSync(output, page);
}
