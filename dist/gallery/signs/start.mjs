// The signal, speedometer and Mini share one clock, even when paused.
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
  if (elapsed <= 0 || elapsed >= run.at(-1)[0]) return {speed:0, progress:0};
  const i = run.findLastIndex(([at]) => elapsed >= at);
  const [a, from] = run[i], [b, to] = run[i+1];
  const dt = elapsed-a;
  const speed = from + (to-from)*dt/(b-a);
  return {speed, progress:(distances[i] + dt*(from+speed)/2) / distances.at(-1)};
}

// Seven segments in clockwise order from the top, then the centre bar.
const bars = [
  'M5 2H67L55 16H17Z', 'M70 5V54L63 60L55 53V20Z',
  'M70 115V66L63 60L55 67V100Z', 'M5 118H67L55 104H17Z',
  'M2 115V66L9 60L17 67V100Z', 'M2 5V54L9 60L17 53V20Z',
  'M11 60L19 53H53L61 60L53 67H19Z',
];
export const digits = ['012345','12','01643','01623','5612','05623','056234','012','0123456','012356']
  .map(mask => [...mask].map(i => bars[i]).join(''));

export function startFrame(seconds) {
  const t = seconds % startCycle;
  const [, colors, signal, next] = lights.findLast(([at]) => t >= at);
  const {speed, progress} = drive(t-launchAt);
  const mph = Math.round(speed);
  return {
    signal, next, mph, progress,
    parts: {
      topLight: {fill:colors[0]}, middleLight: {fill:colors[1]}, bottomLight: {fill:colors[2]},
      needle: {transform:'rotate(' + (speed*1.5).toFixed(2) + ' 160 162)'},
      hundreds: {d:mph >= 100 ? digits[1] : ''},
      tens: {d:mph >= 10 ? digits[Math.floor(mph/10)%10] : ''},
      units: {d:digits[mph%10]},
    },
  };
}
