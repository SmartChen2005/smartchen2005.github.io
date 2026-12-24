// Front view of a short-wheelbase Mini. The body turns around the axles
// while the front tyres steer back into the slide.
const beat = .75;
export const driftCycle = 8 * beat;
export const sideways = 2.46 * beat;
export const drifting = t => t >= 1.5 * beat && t < 5.55 * beat;
const rad = Math.PI / 180;
const round = n => Math.round(n * 10) / 10;
const xy = (x,y) => round(x) + ' ' + round(y);

// Beat, lateral travel, ground line, yaw, body roll, scale.
const keys = [
  [0,    0, 183,   0,  0, 1],
  [1,    0, 183,   0,  0, 1],
  [1.4,-18, 190, -10,  2, .97],
  [1.9,-15, 225,  39, -4, .88],
  [2.4, 11, 224,  64, -5, .91],
  [2.9, 38, 216,  48,  2, .86],
  [3.4, 43, 204,   8,  5, .88],
  [3.9, 20, 221, -38,  4, .87],
  [4.4,-12, 227, -61,  5, .92],
  [4.9,-40, 216, -43, -2, .86],
  [5.4,-26, 197,  -9, -4, .92],
  [5.9,  7, 192,  11,  2, .97],
  [6.45, 0, 183,   0,  0, 1],
  [8,    0, 183,   0,  0, 1],
];

// Smooth, flat tangents at reversals keep the tyres inside the diamond.
function tangent(a,b,c,i) {
  if (!a || !c) return 0;
  const u = (b[i]-a[i]) / (b[0]-a[0]), v = (c[i]-b[i]) / (c[0]-b[0]);
  return u*v > 0 ? 2*u*v/(u+v) : 0;
}
function pose(t) {
  const k = keys.findIndex(key => key[0] > t);
  const a = keys[k-1], b = keys[k];
  const dt = b[0]-a[0], u = (t-a[0])/dt;
  const value = i => a[i] + (b[i]-a[i])*u*u*(3-2*u) + dt*u*(1-u)*
    ((1-u)*tangent(keys[k-2],a,b,i) - u*tangent(a,b,keys[k+1],i));
  const angle = value(3)*rad;
  return { x:200+value(1), y:value(2), s:Math.sin(angle), c:Math.cos(angle),
    angle, roll:value(4)*rad, scale:value(5) };
}

// Lay down two tracks from the recent rear axle positions. Compress the
// older samples towards the lower point of the sign. At rest the two
// curves settle into the familiar S of a slippery-road warning.
function tracks(t, car) {
  const marks = [[], []];
  const settle = Math.max(0, Math.min(1,(t-5.95)/1.65));
  const blend = settle*settle*(3-2*settle);
  const wave = u => -Math.sin(2.25*Math.PI*u*Math.tanh(7*u))*60*(1-.39*u);
  const oldMarks = Math.min(1,Math.max(0,(2.75-t)/1.75)) ** 2;
  for (let i=0; i<=28; i++) {
    const u = i/28;
    const when = Math.max(1,t) - u*1.75;
    const past = when < 1 ? null : pose(when);
    const taper = 1 - .1*u - .46*u*u;
    for (let j=0; j<2; j++) {
      const side = 2*j-1;
      const skid = past ? past.x-200 + (side*49*past.c - 76*past.s)*past.scale
        : side*49 + oldMarks*wave((1-when)/1.75);
      const x = 200 + taper*((1-blend)*skid + blend*(side*49+wave(u)));
      const y = car.y + (-76*car.c - side*49*car.s)*.09*car.scale;
      marks[j].push([x, y + (315-y)*u]);
    }
  }
  return marks.map(points => {
    let d = 'M'+xy(...points[0]);
    for (let i=1; i<points.length-1; i++) {
      const [x,y] = points[i], [a,b] = points[i+1];
      d += 'Q'+xy(x,y)+' '+xy((x+a)/2,(y+b)/2);
    }
    return d + 'L'+xy(...points.at(-1));
  }).join('');
}

// Rounded projected faces, with the corner cut limited by the shorter
// adjacent edge. This also handles a side window seen exactly edge-on.
function panel(points, radius) {
  let d = '';
  points.forEach(([x,y],i) => {
    function toward([a,b]) {
      const f = Math.min(.5, radius / (Math.hypot(a-x,b-y) || 1));
      return xy(x+(a-x)*f, y+(b-y)*f);
    }
    d += (i ? 'L' : 'M') + toward(points[(i+points.length-1)%points.length]) +
      'Q' + xy(x,y) + ' ' + toward(points[(i+1)%points.length]);
  });
  return d + 'Z';
}

export function driftFrame(seconds) {
  const t = (seconds % driftCycle) / beat;
  const car = pose(t);
  const {x,y,c,scale} = car, s = Math.abs(car.s);
  const mirror = car.s < 0 ? -1 : 1;
  // Model coordinates are width, height above the road and depth towards
  // the observer. Only the sprung body leans, never the axles.
  function point(w,h,z) {
    const lean = mirror * car.roll;
    return [w*c + z*s - (h-16)*lean, -h + .09*(z*c-w*s) - w*lean];
  }
  const face = (radius,...corners) => panel(corners.map(p=>point(...p)),radius);
  const front = (w,h) => xy(...point(w,h,107));
  const shell = face(13,[-59,14,-106],[-59,56,-106],[59,56,-106],
    [59,57,107],[59,14,107],[-59,14,107]) +
    face(9,[-56,45,-102],[-48,94,-91],[48,94,-91],[48,94,33],
      [57,47,65],[-57,47,65]);
  const roof = face(11,[-50,90,-94],[-47,96,-94],[47,96,-94],
    [50,96,37],[50,90,37],[-50,90,37]);
  const trimStart = 31 - 116*Math.min(1,s*2);
  const trim = 'M'+xy(...point(-45,91,trimStart))+'L'+xy(...point(-45,91,31))+' '+xy(...point(45,91,31));
  let glass = face(8,[-45,61,56],[-39,84,35],[39,84,35],[45,61,56]);
  if (s>.04) glass += face(5,[-51,61,42],[-43,84,22],[-43,84,-29],[-51,61,-29]) +
    face(6,[-51,61,-38],[-43,84,-38],[-43,84,-81],[-51,61,-90]);
  const grille = face(5,[-24,41,107],[24,41,107],[20,22,107],[-20,22,107]);
  const lamps = [-40,40].map(w=>'M'+front(w-11,40)+'a'+round(11*c)+
    ' 11 0 1 0 '+xy(22*c,0)+'a'+round(11*c)+' 11 0 1 0 '+xy(-22*c,0)).join('');
  const mirrors = [-1,1].map(side=>face(4,[side*53,60,47],[side*67,64,47],
    [side*67,54,47],[side*53,53,47])).join('');

  let tyres = '', rims = '';
  for (const z of [-76,76]) {
    const turn = z > 0 ? Math.abs(car.angle)*.7 : Math.abs(car.angle);
    const r = Math.sin(turn);
    for (const side of [-1,1]) {
      const wx = side*49*c + z*s, wy = .09*(z*c-side*49*s)-19;
      const half = 10*Math.cos(turn);
      tyres += 'M'+xy(wx-half,wy-19)+'h'+round(half*2)+'a'+xy(19*r,19)+
        ' 0 0 1 0 38h-'+round(half*2)+'a'+xy(19*r,19)+' 0 0 1 0-38Z';
      if (side === -1 && r>.08) {
        const cx = wx - 6*Math.cos(turn);
        rims += 'M'+xy(cx-9*r,wy)+'a'+xy(9*r,9)+' 0 1 0 '+xy(18*r,0)+
          'a'+xy(9*r,9)+' 0 1 0 '+xy(-18*r,0) +
          'M'+xy(cx-22*r,wy)+'a'+xy(22*r,22)+' 0 0 1 '+xy(44*r,0)+
          'h-'+round(4*r)+'a'+xy(18*r,18)+' 0 0 0 '+xy(-36*r,0)+'Z';
      }
    }
  }
  return {
    tracks: {d: tracks(t,car)},
    mini: {transform:'translate('+xy(x,y)+') scale('+(mirror*scale).toFixed(3)+' '+scale.toFixed(3)+')'},
    tyres: {d:tyres}, shell: {d:shell}, roof: {d:roof}, trim: {d:trim}, glass: {d:glass},
    lamps: {d:lamps}, grille: {d:grille}, mirrors: {d:mirrors},
    slat: {d:'M'+front(-26,33)+'L'+front(26,33)},
    rims: {d:rims},
  };
}
