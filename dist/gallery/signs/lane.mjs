// The position of the striped marker drives both the queue and the
// worker's stride. Coordinates are local to a 400 × 400 diamond.
export const laneCycle = 8.4;
export const held = 4.68;
export const underConstruction = t => t >= 2.36 && t < 5.62;
const round = n => Math.round(n * 10) / 10;
const xy = (x, y) => round(x) + ' ' + round(y);
const move = (x, y, angle = 0) => ({ transform: 'translate(' + xy(x,y) + ') rotate(' + round(angle) + ')' });
const clamp = n => Math.min(1, Math.max(0, n));
function ease(n) {
  n = clamp(n);
  return n * n * (3 - 2 * n);
}

// Each row is centered on its own origin. Leave the condensed letters
// legible even when the bottom and top rows have to clear the diamond.
function row(y, left, down, squeeze) {
  const scale = 1 - .21 * squeeze;
  return { transform: 'translate(' + xy(200 - left * squeeze, y + down * squeeze) +
    ') scale(' + scale.toFixed(3) + ')' };
}

export function laneFrame(seconds) {
  const t = seconds % laneCycle;
  // Approach, push, lose a little ground, then brace for a second shove.
  const recoil = ease((t - 5.36) / .53);
  const x = 417 - 121 * ease((t - 1.52) / .97) - 56 * ease((t - 2.49) / .78)
    + 9 * ease((t - 3.27) / .3) - 43 * ease((t - 3.57) / .82)
    - 3 * ease((t - 5.04) / .32) + 214 * recoil;
  const push = clamp((296 - x) / 90);
  const effort = ease((t - 3.73) / .62) * (1 - recoil);
  const flight = ease((t - 5.36) / .29);
  const lift = Math.sin(Math.PI * recoil);
  const shake = effort * Math.sin(t * 32) * 1.3;
  const step = (x - 206) * Math.PI / 37;
  const stride = Math.cos(step);
  const hipX = 54 + 6 * effort + 14 * flight;
  const hipY = 213 + 4 * Math.sin(step) ** 2 + 3 * effort - 26 * lift + shake;
  const shoulderX = 39 + 3 * effort + 44 * flight;
  const shoulderY = hipY - 37 - 8 * flight;
  const headX = shoulderX - 5 + 17 * flight;
  const headY = shoulderY - 23;

  function leg(side) {
    const swing = side * stride * (1 - flight);
    const footX = hipX + 22 * swing - (side > 0 ? 8 : 39) * flight;
    const footY = 272 - 14 * Math.max(0, side * Math.sin(step)) - (side > 0 ? 18 : 76) * lift;
    const knee = xy((hipX + footX) / 2 - 13 + 6 * swing, (hipY + footY) / 2 - 5);
    return 'M' + xy(hipX,hipY) + 'L' + knee + ' ' + xy(footX,footY) + 'h-9';
  }
  const arm = (elbowY, handY, reach) => 'M' + xy(shoulderX,shoulderY) + 'L' +
    xy(28 + 39 * flight, elbowY + shake - reach * flight) + ' ' +
    xy(15 + 40 * flight, handY - 1.65 * reach * flight);

  // The helmet lands on the I of RIGHT. The letter compresses on impact
  // and winds up once more to launch the helmet out of the frame.
  const u = clamp((t - 5.36) / .64);
  const v = clamp((t - 7.07) / .62);
  const dip = 6 * (ease((t - 6) / .07) - ease((t - 6.07) / .11))
    + 10 * (ease((t - 6.78) / .2) - ease((t - 6.98) / .09));
  const reach = ease((t - 5.73) / .26) - ease((t - 7.07) / .25);
  const bounce = clamp((t - 6.18) / .24);
  const capX = u ? 240 - 65 * ease(u) + 183 * v : x + headX;
  const height = u < .5 ? 94 * (1 - 2 * u) ** 2 : 17 * (2 * u - 1) ** 2;
  const capY = u ? 59 + height + dip
    - 36 * bounce * (1-bounce) - 144 * v * (1-v) : headY;
  // Release the top row last so the tumbling brim clears the T.
  const top = t < 5.36 ? ease((push - .25) / .75) : 1 - ease((t - 5.47) / .25);
  const flash = t > 2.6 && t < 5.36 && (t - 2.36) % .72 < .35;
  return {
    right: row(105, 52, 21, top),
    pin: {d: 'M0 32V' + round(dip - 10 * reach)},
    lane: row(168, 62, 7, ease((push - .14) / .86)),
    closed: row(231, 69, -6, push),
    ahead: row(294, 45, -20, ease((push - .08) / .92)),
    marker: move(x, 0),
    rays: {opacity: flash ? 1 : 0},
    worker: move(x, 0),
    torso: {d: 'M' + xy(shoulderX,shoulderY) + 'L' + xy(hipX,hipY)},
    boots: {d: leg(1) + leg(-1)},
    sleeves: {d: arm(176,161,45) + arm(202,202,14)},
    face: move(headX, headY),
    hat: move(capX, capY, 360 * ease(u) + 12 * bounce * (1-bounce) + 270 * v),
  };
}
