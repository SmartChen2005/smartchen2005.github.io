// The signal, speed limit sign and Mini share one clock, even when paused.
export const launchAt = 3;
export const firstBendAt = launchAt + 3.1;
export const startCycle = 12;
const red = '#df352d', amber = '#ffdb45', green = '#54bb60', dark = '#302e29';
const normal = [red, amber, green];
const lights = [
  [0,     normal,             'Traffic lights', 2.65],
  [.8,    [red, dark, dark],  'One red light',  2.65],
  [1.35,  [red, red, dark],   'Two red lights', 2.65],
  [1.9,   [red, red, red],    'All red',        launchAt + 5.65],
  [launchAt, [green, green, green], 'All green', 0],
  [10.36, [dark, amber, dark],'Amber',          0],
  [11.5,  normal,             'Traffic lights', 2.65],
];

// Seconds from green, mph. Short plateaus are gear changes. Lift into
// each bend, accelerate on exit and brake to a stop on amber.
const run = [
  [0, 0], [.18, 4], [.9, 34], [1.02, 34], [1.75, 61], [1.88, 61],
  [2.38, 76], [2.5, 77], [3.1, 49], [3.24, 47],
  [4.1, 79], [4.23, 79], [5.16, 105], [5.56, 112], [5.78, 112],
  [6.55, 63], [6.7, 60], [7.2, 74], [7.36, 75], [8.32, 6], [8.5, 0],
];

// Integrate each linear section once. A whole run covers one S bend.
// Sampling from absolute time keeps the tyre marks in sync after a seek.
const distances = [0];
for (let i = 1; i < run.length; i++) {
  const [a, from] = run[i-1], [b, to] = run[i];
  distances.push(distances[i-1] + (b-a)*(from+to)/2);
}

function drive(elapsed) {
  if (elapsed <= 0 || elapsed >= run.at(-1)[0]) return {speed:0, progress:0, display:speedDigits(0)};
  const i = run.findLastIndex(([at]) => elapsed >= at);
  const [a, from] = run[i], [b, to] = run[i+1];
  const dt = elapsed-a;
  const speed = from + (to-from)*dt/(b-a);
  const progress = (distances[i] + dt*(from+speed)/2) / distances.at(-1);
  // Sample the same curve about five times a second so a complete
  // number stays legible between rolls, even under hard braking.
  const steps = Math.max(1, Math.round((b-a)/.21));
  const phase = steps*dt/(b-a);
  const index = Math.floor(phase);
  const reading = k => Math.round(from+(to-from)*k/steps);
  return {speed, progress, display:speedDigits(reading(index), reading(index+1), phase-index)};
}

// Original SPEED LIMIT numerals, in the sign's 320 x 400 viewBox.
const numerals = [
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

// Only the changing columns roll. At 100, exchange the entire row so
// that the two widths never slide sideways or collide in the window.
export function speedDigits(from, to = from, fraction = 0) {
  const sign = Math.sign(to-from);
  const u = Math.max(0, Math.min(1, (fraction-.2)/.6));
  const offset = Math.round(1700*u*u*(3-2*u))/10;
  const parts = {};
  const before = String(from).padStart(2,'0').padStart(3);
  const after = String(to).padStart(2,'0').padStart(3);
  const blank = {d:'', transform:''};
  function glyph(row, i, dy) {
    if (row[i] === ' ') return blank;
    const wide = row[0] === ' ';
    const x = wide ? 47+(i-1)*132 : 36+i*89;
    return {d:numerals[row[i]], transform:`translate(${x} ${(223+dy).toFixed(1)}) scale(${wide?1:.72} 1)`};
  }
  for (const [i, name] of ['hundreds','tens','units'].entries()) {
    const changes = before[i] !== after[i] || before[0] !== after[0];
    parts[name] = glyph(before, i, changes ? -sign*offset : 0);
    const next = 'next' + name[0].toUpperCase() + name.slice(1);
    parts[next] = changes ? glyph(after, i, sign*(170-offset)) : blank;
  }
  return parts;
}

export function startFrame(seconds) {
  const t = seconds % startCycle;
  const [, colors, signal, next] = lights.findLast(([at]) => t >= at);
  const {speed, progress, display} = drive(t-launchAt);
  const mph = Math.round(speed);
  return {
    signal, next, mph, progress,
    parts: {
      topLight: {fill:colors[0]}, middleLight: {fill:colors[1]}, bottomLight: {fill:colors[2]},
      ...display,
    },
  };
}
