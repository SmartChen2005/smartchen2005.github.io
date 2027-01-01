import * as T from '../vendor/three/three.module.min.js';
import { pose } from './motion.mjs';

const shared = `
uniform float tick;
uniform vec3 cameraPose;
varying vec3 tint;
float hash(float x) {return fract(sin(x * 43.18 + 8.7) * 4384.239);}
mat2 spin(float angle) {
  float a = cos(angle), b = sin(angle);
  return mat2(a,b,-b,a);
}`;

const marble = `
attribute vec4 cell;
attribute vec3 seed;
void main() {
  float t = tick;
  vec3 p = cell.xyz;
  float level = cell.w;
  float size = PITCH;
  vec3 cube = position;
  vec3 norm = normal;
  vec3 noise = (seed - .5) * 2.;
  float chaos = 0.;
  #ifdef BEARD
    float progress = smoothstep(21., 45., t);
    float arrive = smoothstep(23., 43. + 4.*seed.y, t + (p.x-320.)*.018);
    float scan = (640.-p.x) + 34.*sin(p.y*.043) + 54.*sin(p.x*.027 + p.y*.012);
    float laser = smoothstep(0.,145.,(t - 51.) * 43. - scan);
    float loose = smoothstep(.73,1.,seed.y);
    float turn = (t - 46.) * -.009;
    p.xz = spin(turn) * (p.xz - vec2(325.,50.)) + vec2(325.,50.);
    p.xy += vec2(140.,0.) * (1.-progress);
    p.x -= max(0.,t-46.) * 2.3;
    chaos = (1.-arrive) * 1.7 + laser*.2;
    p += noise * (vec3(130.,89.,140.) * pow(1.-arrive,1.6) + (1.+21.*loose)*laser);
    p.y += 1.6*sin(.077*p.x+.021*p.y)*arrive;
    p.x += 1.5*cos(.074*p.y+.041*p.x)*arrive;
    size *= (.38+arrive*.52) * smoothstep(21.,29.,t) * (1.-.12*laser);
    float ripple = .5+.5*sin(.043*p.y+.026*p.x-.67*t+2.*sin(p.x*.04));
    tint = vec3(level) * vec3(1.13,1.15,1.08);
    tint *= mix(vec3(.37,.55,.42),vec3(1.), smoothstep(31.,46.,t));
    tint = mix(tint,vec3(.13,1.,.37)*(.58+.99*ripple)*(.72+.65*seed.x)*level,laser);
    tint += vec3(.01,.25,.05)*laser*step(.92,seed.z);
    tint *= 1.-.44*smoothstep(72.,83.,t);
    if (seed.z > smoothstep(20.,39.,t)) size = 0.;
    cube.xy = spin(.14*sin(.05*p.y)+.12*sin(p.x*.07)) * cube.xy;
  #else
    float front = 551.-(t-112.)*10.6 + 23.*sin(p.y*.042)+12.*cos(p.x*.09);
    float band = 1.-smoothstep(8.,57.,abs(p.x-front));
    float burst = smoothstep(184.,193.,t);
    chaos = band + burst;
    float turn = .025 * sin((t-180.)*.11);
    p.xz = spin(turn) * (p.xz - vec2(320.,64.)) + vec2(320.,64.);
    p.xy += noise.xy*(band*10. + burst*28.);
    p.z += noise.z*(band*40. + burst*38.);
    size *= .935 - .13*chaos;
    tint = vec3(level) * vec3(1.12,1.1,1.11);
    if (seed.z < .61 * band) {
      tint = vec3(.52) + .52*cos(6.28*seed.x + vec3(.1,2.2,4.2));
      tint *= .36+seed.y;
    } else if (seed.y > .998 && t < 164.) tint = vec3(.05,.87,.28);
    tint *= 1.+burst*noise.z;
  #endif
  mat2 twist = spin(chaos * noise.x * 2.);
  cube.xy = twist * cube.xy;
  norm.xy = twist * norm.xy;
  cube.xz = twist * cube.xz;
  norm.xz = twist * norm.xz;
  tint *= .38 + .62 * max(0.,dot(norm,normalize(vec3(-.4,.45,1.))));
  vec3 point = vec3(p.x-cameraPose.x,cameraPose.y-p.y,p.z);
  point.xy *= cameraPose.z;
  point += cube * (size * cameraPose.z);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(point,1.);
}`;

const wave = `
void main() {
  float t = (tick-82.)/30.;
  float x = position.x, z = position.z;
  float s = x*.010 + z*.018 - 6.*t;
  float roll = 86.*sin(.005*x - 3.*t + z*.008) + 27.*sin(s*1.3);
  float y = roll + 13.*cos(.019*x + .035*z - t*10.) + 9.*sin(s*3.1)
    + 4.*sin(.044*x-.07*z+4.*t) + 6.*sin(x*.071+z*.013);
  float crest = exp(-.00016*pow(abs(z - 50.*sin(x*.013+4.*t)),2.));
  float sparkle = position.y;
  float fleck = step(.91,sparkle)*crest;
  y += fleck*70.*hash(x+z);
  float blur = smoothstep(95.,300.,abs(z));
  float depth = (z+420.)/840.;
  vec3 pos = vec3(x*(1.+.28*depth), y-z*.54, z);
  pos.xy = spin(mix(.55,-.12,t)) * pos.xy;
  pos.y += mix(-55.,70.,t);
  if(cameraPose.y>0.) {
    float side=cameraPose.y==1.?1.:-1.;
    pos.xy=spin(side*.15-.09)*vec2(x,y*1.2-z*.51);
    pos.y+=side*mix(41.,-70.,t)+46.*sin(x*.01+side*t*4.);
    crest=exp(-.00008*pow(abs(z-80.*sin(x*.015+3.*t)),2.));
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.);
  gl_PointSize = (2.5+2.*depth+23.*blur+fleck*3.)*cameraPose.x;
  if(cameraPose.y>0.) gl_PointSize*=1.35;
  float light = .14+.15*sin(s*2.)+.23*abs(cos(.024*x+z*.04-4.*t))+.16*sparkle;
  tint = mix(vec3(max(.04,light)),vec3(.08,1.,.36)*(sparkle+.9),crest);
  tint *= .55+smoothstep(-40.,80.,y)*.52;
  tint *= 1./(1.+26.*blur+21.*blur*blur);
  if(cameraPose.y>0.) tint*=vec3(.49,.72,.52);
  softness = blur;
}`;

function material(body, uniforms, defines, points = false) {
  return new T.ShaderMaterial({
    uniforms, defines,
    vertexShader: shared + (points ? 'varying float softness;' : '') + body,
    fragmentShader: 'varying vec3 tint;' + (points ? `
      varying float softness;
      void main(){
        float d = length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint,1.-smoothstep(.34-.33*softness,.5,d));
      }` : 'void main(){ gl_FragColor=vec4(tint,1.); }'),
    depthWrite: !points, transparent: points,
    blending: points ? T.AdditiveBlending : T.NormalBlending
  });
}

async function bust(name, pitch, uniforms) {
  const response = await fetch('./' + name + '.bin');
  if (!response.ok) throw new Error('Missing relief ' + name);
  const values = new Uint8Array(await response.arrayBuffer());
  const cols = Math.ceil(640/pitch);
  const cells = [], seeds = [];
  const male = name === 'beard';
  let seed = 230;
  const random = () => (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296;
  for (let i=0; i<values.length; i++) {
    if (!values[i]) continue;
    const x = i%cols*pitch, y = Math.floor(i/cols)*pitch;
    const dx = (x-325)/190, dy = (y-193)/254;
    const dome = Math.sqrt(Math.max(0,1-dx*dx-dy*dy));
    const nose = Math.exp(-(((x-(male?420:292))/34)**2 + ((y-248)/72)**2));
    const z = 101*dome + 47*nose + values[i]*.035;
    cells.push(x, y, z, values[i]/255);
    seeds.push(random(),random(),random());
  }
  const geometry = new T.InstancedBufferGeometry();
  const cube = new T.BoxGeometry(1,1,1);
  geometry.index = cube.index;
  geometry.setAttribute('position',cube.attributes.position);
  geometry.setAttribute('normal',cube.attributes.normal);
  geometry.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(cells),4));
  geometry.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seeds),3));
  geometry.instanceCount = cells.length/4;
  const defines = { PITCH: pitch.toFixed(1) };
  if (male) defines.BEARD = 1;
  return new T.Mesh(geometry,material(marble,uniforms,defines));
}

export async function sculptures() {
  const uniforms = { tick:{value:0}, cameraPose:{value:new T.Vector3()} };
  const [man, woman] = await Promise.all([bust('beard',4,uniforms), bust('marble',3,uniforms)]);
  const field = new T.BufferGeometry();
  const particles = [];
  for (let z=-420; z<=420; z+=4) for (let x=-760; x<=760; x+=4) {
    particles.push(x,Math.abs(Math.sin(x*373.32 + z*921.72)*9781)%1,z);
  }
  field.setAttribute('position',new T.Float32BufferAttribute(particles,3));
  const cloth = new T.Points(field,material(wave,uniforms,{},true));
  for (const mesh of [man, woman, cloth]) mesh.frustumCulled = false;
  return (f, resolution, variant=0) => {
    uniforms.tick.value = f;
    if (f < 83) {
      uniforms.cameraPose.value.set(...pose(f,[
        [20,320,240,1],[46,320,240,1],[60,320,219,1.27],[72,307,191,1.55],[83,292,182,2.7]
      ]));
      return man;
    }
    if (f < 112) {
      uniforms.cameraPose.value.set(resolution,variant,0);
      return cloth;
    }
    uniforms.cameraPose.value.set(...pose(f,[
      [112,383,233,3.15],[122,383,222,2.09],[132,380,219,1.92],
      [135,374,207,4.38],[141,372,208,4.56],[157,370,208,4.65],
      [161,353,217,2.52],[166,335,229,1.53],[172,320,230,1.1],
      [180,320,240,1],[192,318,238,.975]
    ]));
    return woman;
  };
}
