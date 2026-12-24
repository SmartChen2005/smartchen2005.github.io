// The signal and number drums run off the same clock, even when paused
// or advanced by hand. Times are in seconds from the original road signs.
import { driftCycle } from './drift.mjs?rev=2';

export const launchAt = 4.35;
export const startCycle = launchAt + driftCycle;
export const digitPitch = 170;
const red = '#df352d', amber = '#ffdb45', green = '#54bb60', dark = '#302e29';
const normal = [red, amber, green];
const lights = [
  [0,    normal,             'Traffic lights',      3.85],
  [1.45, [red, dark, dark],  'One red light',       3.85],
  [2.15, [red, red, dark],   'Two red lights',      3.85],
  [2.85, [red, red, red],    'All red',             7.65],
  [launchAt, [green, green, green], 'All green',    0],
  [8.5,  [dark, amber, dark],'Amber',               0],
  [9.55, normal,             'Traffic lights',      3.85],
];

// Hold each reading between shifts. The units start a little before
// the tens to suggest a mechanical counter.
const shifts = [
  [0, 55, 0],
  [1.45, 35, .44], [2.15, 15, .44], [2.85, 0, .7],
  [launchAt, 25, .68], [5.15, 55, .48], [5.85, 75, .42], [6.5, 99, .62],
  [8.5, 55, .78],
];

export function startFrame(seconds) {
  const t = seconds % startCycle;
  const [, colors, signal, next] = lights.findLast(([at]) => t >= at);
  const i = shifts.findLastIndex(([at]) => t >= at);
  const [at, to, duration] = shifts[i];
  const from = shifts[Math.max(0,i-1)][1];
  function drum(divisor, delay) {
    const start = Math.floor(from/divisor) % 10;
    const finish = Math.floor(to/divisor) % 10;
    const u = duration ? Math.min(1,Math.max(0,(t-at-delay)/(duration-delay))) : 1;
    const digit = start + (finish-start)*u*u*(3-2*u);
    return {transform:'translate(0 '+(-Math.round(digit*digitPitch*10)/10)+')'};
  }
  return {
    signal, next, limit: t-at < duration/2 ? from : to,
    carTime: Math.max(0, t-launchAt),
    parts: {
      topLight: {fill:colors[0]}, middleLight: {fill:colors[1]}, bottomLight: {fill:colors[2]},
      tens: drum(10,.07), units: drum(1,0),
    },
  };
}
