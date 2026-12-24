// Chase view. Positive depth points away from the viewer, up the road.
export const driftCycle = 6;
export const sideways = 1.75;
export const drifting = t => t >= 1 && t < 5;
const pitch = .14, axle = 76, halfTrack = 49;
const rad = Math.PI / 180;
const round = n => Math.round(n * 10) / 10;
const xy = (x,y) => round(x) + ' ' + round(y);

// One continuous S bend per repeat. The nose steers into each bend
// before the body crosses the centre line, swinging the rear outwards.
const period = 136;
const trackEnd = 292;
function pose(distance) {
  const phase = 2*Math.PI*distance/period;
  const bend = Math.sin(phase);
  const s = Math.sin(56*rad)*bend;
  return {
    x: 200 - 14*Math.cos(phase) + 13*bend,
    s, c: Math.sqrt(1-s*s), angle: Math.asin(s),
    roll: 4*bend*rad, scale: .92 - .055*bend*bend,
  };
}

// The drawing and the skid use the same tyre contact on the road.
function contact(w,z,c,s) {
  return [w*c + z*s, pitch*(w*s - z*c)];
}
function rearContacts(car) {
  return [-halfTrack,halfTrack].map(w => {
    const [x,y] = contact(w,-axle,car.c,car.s);
    return [car.x+x*car.scale, y*car.scale];
  });
}

// Sample fixed points on the road, including the previous repeat. Old
// rubber can only scroll down with the camera, never swing with the car.
const imprints = Array.from({length:period},(_,i) => rearContacts(pose(i)));
function tracks(distance, car, camera) {
  return rearContacts(car).map(([x,y],wheel) => {
    let px = x, py = camera - distance + y;
    let d = 'M'+xy(px,py);
    for (let at=Math.ceil(distance)-1; at>=distance-period; at--) {
      const [mx,offset] = imprints[(at+period)%period][wheel];
      const my = camera - at + offset;
      if (my >= trackEnd) {
        d += 'L'+xy(px+(mx-px)*(trackEnd-py)/(my-py),trackEnd);
        break;
      }
      d += 'L'+xy(mx,my);
      px = mx;
      py = my;
    }
    return d;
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
  const phase = (seconds % driftCycle) / driftCycle;
  const distance = period * (phase - .067*Math.sin(phase*2*Math.PI));
  const car = pose(distance);
  const {x,c,scale} = car, s = Math.abs(car.s);
  const y = 191 + 11*Math.sin(2*Math.PI*distance/period)**2;
  const camera = distance + y;
  const mirror = car.s < 0 ? -1 : 1;
  // Only the sprung body leans, never the axles.
  function point(w,h,z) {
    const lean = mirror * car.roll;
    const [x,y] = contact(w,z,c,s);
    return [x - (h-16)*lean, y - h - w*lean];
  }
  const face = (radius,...corners) => panel(corners.map(p=>point(...p)),radius);
  const shell = face(11,[-59,14,-106],[-59,56,-106],[-59,56,107],
    [59,56,107],[59,14,107],[59,14,-106]) +
    face(9,[-56,46,-102],[-48,94,-91],[-48,94,33],[48,94,33],
      [57,47,65],[57,47,-102]);
  const roof = face(10,[-51,90,-94],[-49,98,-94],[-49,98,37],
    [49,98,37],[51,90,37],[51,90,-94]);
  const trimEnd = -91 + 122*Math.min(1,s*2);
  const trim = 'M'+xy(...point(-45,91,-91))+'L'+xy(...point(45,91,-91))+' '+xy(...point(45,91,trimEnd));
  let glass = face(7,[-43,60,-99],[-39,84,-92],[39,84,-92],[43,60,-99]);
  if (s>.04) glass += face(5,[51,61,42],[43,84,22],[43,84,-29],[51,61,-29]) +
    face(6,[51,61,-38],[43,84,-38],[43,84,-81],[51,61,-90]);
  const plate = face(2,[-16,42,-107],[16,42,-107],[16,31,-107],[-16,31,-107]);
  const lamps = [-43,43].map(w=>face(4,[w-6,51,-106],[w+6,51,-106],
    [w+6,31,-106],[w-6,31,-106])).join('');
  const bumper = 'M'+xy(...point(-51,23,-107))+'L'+xy(...point(51,23,-107));
  const mirrors = [-1,1].map(side=>face(4,[side*53,60,47],[side*67,64,47],
    [side*67,54,47],[side*53,53,47])).join('');

  let tyres = '', rims = '';
  for (const z of [-axle,axle]) {
    const turn = z > 0 ? Math.abs(car.angle)*.7 : Math.abs(car.angle);
    const r = Math.sin(turn);
    for (const side of [-1,1]) {
      const [wx,ground] = contact(side*halfTrack,z,c,s), wy = ground-19;
      const half = 10*Math.cos(turn);
      tyres += 'M'+xy(wx-half,wy-19)+'h'+round(half*2)+'a'+xy(19*r,19)+
        ' 0 0 1 0 38h-'+round(half*2)+'a'+xy(19*r,19)+' 0 0 1 0-38Z';
      if (side === 1 && r>.08) {
        const cx = wx + 6*Math.cos(turn);
        rims += 'M'+xy(cx-9*r,wy)+'a'+xy(9*r,9)+' 0 1 0 '+xy(18*r,0)+
          'a'+xy(9*r,9)+' 0 1 0 '+xy(-18*r,0) +
          'M'+xy(cx-22*r,wy)+'a'+xy(22*r,22)+' 0 0 1 '+xy(44*r,0)+
          'h-'+round(4*r)+'a'+xy(18*r,18)+' 0 0 0 '+xy(-36*r,0)+'Z';
      }
    }
  }
  return {
    tracks: {d: tracks(distance,car,camera)},
    mini: {transform:'translate('+xy(x,y)+') scale('+(mirror*scale).toFixed(3)+' '+scale.toFixed(3)+')'},
    tyres: {d:tyres}, shell: {d:shell}, roof: {d:roof}, trim: {d:trim}, glass: {d:glass},
    lamps: {d:lamps}, plate: {d:plate}, mirrors: {d:mirrors},
    bumper: {d:bumper},
    rims: {d:rims},
  };
}
