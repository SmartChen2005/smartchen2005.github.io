// Coordinates are in the 400-unit sign, facing right. The artwork mirrors
// them to face left. One beat is a walking step.
const beat = .54;
export const cycle = 16 * beat;
export const riding = 6.28 * beat;
export const onBoard = seconds => seconds >= 4.8 * beat && seconds < 13.9 * beat;
const rad = Math.PI / 180;
const round = n => Math.round(n * 10) / 10;
const point = (x, y) => round(x) + ' ' + round(y);
const ease = t => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};

// During stance the foot moves back at a constant speed relative to the
// walker. The other foot clears the ground and passes the planted ankle.
function walk(t) {
  const phase = t % 1;
  const rise = Math.sin(Math.PI * phase) ** 2;
  const swing = Math.cos(Math.PI * t);
  const stance = [243 - 86 * phase, 286];
  const free = [157 + 86 * ease(phase), 286 - 25 * rise];
  const feet = Math.floor(t) % 2 ? [...free, ...stance] : [...stance, ...free];
  return [200, 183 - 8 * rise, 9, ...feet,
    -9 + 44 * swing, 26 + 39 * swing + 30 * rise,
    -9 - 44 * swing, 26 - 39 * swing + 30 * rise];
}

// Contact poses: beat, hip x/y, lean, leading sole x/y, trailing sole x/y,
// and two arm angles on each side. Both soles clear the rising deck.
// The front foot then stays over the truck through both pushes.
const poses = [
  [4, ...walk(4)],
  [4.34, 197, 195, 19, 215, 286, 161, 268, -12,  20, -71, -42],
  [4.82, 189, 161, 12, 232, 232, 163, 244,  47,  83, -80, -74],
  [5.16, 193, 187, 21, 232, 261, 190, 273,  28,  63, -68, -56],
  [5.38, 194, 194, 23, 232, 261, 199, 286,  18,  74, -65, -44],
  [5.88, 193, 186, 25, 232, 261, 151, 286,  34,  87, -74, -70],
  [6.28, 188, 178, 23, 232, 261, 107, 244,  52,  85, -76, -78],
  [6.65, 186, 176, 16, 232, 261, 138, 225,  61,  78, -75, -70],
  [7.12, 192, 177,  8, 232, 261, 159, 261,  64,  77, -72, -64],
  [7.85, 195, 170,  5, 232, 261, 159, 261,  67,  81, -73, -76],
  [8.58, 192, 176,  9, 232, 261, 159, 261,  58,  65, -71, -69],
  [9.05, 195, 184, 18, 232, 261, 185, 250,  22,  55, -58, -50],
  [9.48, 197, 193, 23, 232, 261, 205, 286,  12,  65, -56, -47],
  [9.94, 194, 185, 26, 232, 261, 152, 286,  34,  86, -78, -74],
  [10.4, 187, 179, 25, 232, 261, 103, 238,  50,  90, -80, -82],
  [10.8, 188, 174, 14, 232, 261, 135, 225,  57,  82, -74, -70],
  [11.2, 194, 178, 10, 232, 261, 159, 261,  71,  82, -80, -73],
  [12.1, 191, 170,  6, 232, 261, 159, 261,  62,  74, -69, -62],
  [12.9, 195, 177, 13, 232, 261, 159, 261,  52,  68, -71, -63],
  [13.4, 193, 190, 23, 232, 261, 159, 261,  12,  31, -82, -63],
  [13.9, 190, 160, 12, 233, 232, 166, 224,  48,  77, -72, -68],
  [14.3, 201, 173, 10, 218, 263, 163, 241,  32,  70, -61, -36],
  [14.55,203, 188, 14, 198, 286, 188, 255,   0,  42, -23,   4],
  [15, ...walk(15)],
  [15.5, ...walk(15.5)],
];

// Monotone cubic interpolation keeps planted feet flat without overshoot.
function slope(a, b, c, i) {
  if (!a || !c) return 0;
  const u = (b[i] - a[i]) / (b[0] - a[0]);
  const v = (c[i] - b[i]) / (c[0] - b[0]);
  return u * v > 0 ? 2 * u * v / (u + v) : 0;
}
function skate(t) {
  const k = poses.findIndex(pose => pose[0] > t);
  const a = poses[k - 1], b = poses[k];
  const duration = b[0] - a[0], u = (t - a[0]) / duration;
  return a.slice(1).map((start, j) => {
    const i = j + 1;
    const into = slope(poses[k - 2], a, b, i);
    const out = slope(a, b, poses[k + 1], i);
    return start + (b[i] - start) * ease(u) +
      duration * u * (1 - u) * ((1 - u) * into - u * out);
  });
}

// Solve the knee from hip and ankle contacts with two equal length bones.
function leg(x, y, foot, sole) {
  const dx = foot - x, dy = sole - 10 - y;
  const length = Math.hypot(dx, dy);
  const bend = Math.sqrt(Math.max(0, 52 ** 2 - (length / 2) ** 2)) / length;
  const knee = point(x + dx / 2 + dy * bend, y + dy / 2 - dx * bend);
  const heel = point(foot, sole - 10);
  return {
    leg: 'M' + point(x, y) + 'L' + knee + ' ' + heel,
    shoe: 'M' + point(foot - 2, sole - 7) + 'h13',
  };
}

function arm(x, y, upper, lower) {
  const start = point(x, y);
  x += 41 * Math.sin(upper * rad);
  y += 41 * Math.cos(upper * rad);
  return 'M' + start + 'L' + point(x, y) + ' ' +
    point(x + 36 * Math.sin(lower * rad), y + 36 * Math.cos(lower * rad));
}

// The two outer crossing marks fold away while the middle one rises.
// Twelve whole dash lengths bring the road back into register on landing.
const rollStart = 5.1, rollEnd = 13.65;
function road(t, lift) {
  if (t < rollStart || t > rollEnd) {
    const x = lift < .5 ? 82 : 142;
    const y = lift < .5 ? 240 : 300;
    const w = round(48 * Math.abs(2 * lift - 1));
    return { d: `M${x} ${y}h${w}M${400 - x} ${y}h-${w}`, 'stroke-dashoffset': 0 };
  }
  const progress = (t - rollStart) / (rollEnd - rollStart);
  const distance = 12 * progress - Math.sin(4 * Math.PI * progress) / Math.PI;
  return { d: 'M142 300h116', 'stroke-dashoffset': round(distance * 68) };
}

export function crossingFrame(seconds) {
  const t = (seconds % cycle) / beat;
  const [x,y,lean,fx,fy,bx,by,fa,fb,ba,bb] = t < 4 || t >= 15 ? walk(t) : skate(t);
  const sx = x + 58 * Math.sin(lean * rad), sy = y - 58 * Math.cos(lean * rad);
  const near = leg(x, y, bx, by), far = leg(x, y, fx, fy);
  const lift = ease((t - rollStart + .58) / .58) - ease((t - rollEnd) / .57);
  const tip = round(10 * lift);
  const deck = 'M-63 ' + (-tip) + ' Q-51 0 -40 0H40Q51 0 63 ' + (-tip);
  const separation = 11 * Math.sin((fa - ba) * rad * .65);
  return {
    road: road(t, lift),
    head: {cx: round(sx + 6 + 18 * Math.sin(lean * rad)), cy: round(sy - 42)},
    body: {d: 'M' + point(sx,sy) + 'L' + point(x,y)},
    arms: {d: arm(sx + separation,sy,fa,fb) + arm(sx - separation,sy,ba,bb)},
    legs: {d: far.leg + near.leg},
    shoes: {d: far.shoe + near.shoe},
    board: {transform: 'translate(200 ' + round(306 - 40 * lift) + ')'},
    deck: {d: deck},
    wheels: {transform: 'scale(1 ' + lift.toFixed(3) + ')'},
    clearance: {d: near.leg + near.shoe, opacity: round(lift * ease((by - 262) / 12))},
  };
}
