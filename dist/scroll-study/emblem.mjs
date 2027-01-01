import * as T from '../vendor/three/three.module.min.js';
import { pose, rad, ease, ramp } from './motion.mjs';

// One half of the monogram. Its half-turn reflection supplies the other half.
const strokes = [
  [[-44,-106],[-10,-106]], [[10,-106],[44,-106]],
  [[-20,-45],[-35,-62],[-39,-82],[-15,-82]],
  [[15,-82],[39,-82],[21,-39],[-23,-9],[-87,-4]],
  [[-42,-68],[-26,-82],[0,-91]],
  [[-87,-4],[-86,-37],[-78,-63],[-60,-68]],
  [[-87,-4],[-93,30],[-80,69],[-60,69]],
  [[-87,-4],[-53,-6],[-23,9],[-5,23]]
];
const curves = [];
for (const flip of [1,-1]) for (const stroke of strokes) {
  const points = stroke.map(([x,y]) => new T.Vector3(x*flip,y*flip,0));
  curves.push(new T.CatmullRomCurve3(points).getPoints(stroke.length === 2 ? 1 : 18));
}

export function mark(ctx) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = 12;
  ctx.beginPath();
  for (const line of curves) {
    ctx.moveTo(line[0].x,line[0].y);
    for (const p of line) ctx.lineTo(p.x,p.y);
  }
  ctx.stroke();
  for (const y of [-102,102]) {
    ctx.beginPath(); ctx.arc(0,y,6,0,Math.PI*2); ctx.fill();
  }
}

// Sweep a bevelled section along each stroke. All twelve wheels share one mesh.
function metalGeometry() {
  const vertices = [], indices = [];
  const profile = [[-1,-.64],[-.77,-1],[.77,-1],[1,-.64],[1,.64],[.77,1],[-.77,1],[-1,.64]];
  function sweep(points, width) {
    let start = vertices.length / 3;
    points.forEach(({x,y},i) => {
      const a=points[Math.max(i-1,0)], b=points[Math.min(i+1,points.length-1)];
      const angle = Math.atan2(b.y-a.y,b.x-a.x);
      for (const [u,z] of profile) {
        vertices.push(x+Math.sin(angle)*width*u, y-Math.cos(angle)*width*u, z*10);
      }
      if (i===0) return;
      for (let j=0; j<8; j++) {
        const m=start+j, n=start+(j+1)%8;
        indices.push(m,n,m+8,n,n+8,m+8);
      }
      start+=8;
    });
    for (const k of [start,start-(points.length-1)*8]) {
      for(let j=1;j<7;j++) indices.push(k,k+j,k+j+1);
    }
  }
  sweep(Array.from({length:129},(_,i)=>({
    x:147*Math.cos(i*Math.PI/64), y:147*Math.sin(i*Math.PI/64)
  })),7);
  for (const line of curves) sweep(line.map(p=>({x:p.x*1.45,y:p.y*1.22})),7.7);
  for(const y of [-124,124]) sweep([{x:0,y:y-6},{x:0,y:y+6}],6);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const chrome = new T.ShaderMaterial({
  side: T.DoubleSide,
  vertexShader: `
    varying vec3 n, location3;
    void main() {
      n = normalMatrix * normal;
      vec4 v = modelViewMatrix * vec4(position,1.);
      location3 = v.xyz;
      gl_Position = projectionMatrix * v;
    }`,
  fragmentShader: `
    varying vec3 n, location3;
    void main() {
      vec3 r = reflect(normalize(location3),normalize(n));
      float bands = sin(4.*r.x + 2.*r.z + .011*location3.y) +
                    .5*cos(5.*r.y + 4.*r.z);
      float light = .12+.25*(1.+r.y)*abs(r.z)
        + .78*smoothstep(.74,1.26,bands)
        + .53*smoothstep(.8,1.,cos(5.*r.z-3.*r.y))
        - .13*smoothstep(-.3,.2,-bands);
      gl_FragColor = vec4(vec3(max(.045,light))*vec3(.98,.97,1.),1.);
    }`
});

function stone() {
  // Generate the relief from the same paths as the openwork rings.
  const surface=document.createElement('canvas');
  surface.width=surface.height=768;
  const pen=surface.getContext('2d');
  pen.translate(384,384); pen.scale(2,2);
  pen.fillStyle=pen.strokeStyle='white';
  mark(pen);
  pen.lineWidth=13;
  pen.beginPath(); pen.ellipse(0,0,119,134,0,0,Math.PI*2); pen.stroke();
  const mask=pen.getImageData(0,0,768,768).data;
  const sample=(x,y)=>mask[4*(Math.round(384+2*x)+768*Math.round(384+2*y))+3]/255;
  const relief = new T.CylinderGeometry(164,164,34,360,12,false);
  relief.rotateX(Math.PI/2);
  // Dense polar faces give the inner carving and the chipped rim real depth.
  const vertices=[], colors=[], indices=[];
  const noise=(x,y)=>Math.abs(Math.sin(x*143.68+y*79.56)*9068.21)%1;
  function add(x,y,z,c) {
    const a=Math.atan2(y,x);
    const rough = ramp(Math.hypot(x,y),133,164);
    const rim = (Math.sin(43*a)+Math.cos(65*a)+.8*Math.cos(85*a)+
      Math.sin(17*a)+noise(x,y)*2-1)*rough;
    const chip = rough*(1.15*rim+2.8*(noise(x+z,y) - .5));
    const shade = c*(1.-rough*noise(x,y)*.17);
    vertices.push(x+chip*Math.cos(a),y+chip*Math.sin(a),z+chip*.55);
    colors.push(shade,shade*.976,shade*.944);
  }
  const pos=relief.attributes.position;
  for(let i=0;i<361*13;i++) add(pos.getX(i),pos.getY(i),pos.getZ(i),.77);
  for(let i=0;i<360*12*6;i++) indices.push(relief.index.array[i]);
  relief.dispose();
  for (const side of [1,-1]) {
    for (let j=0;j<=120;j++) {
      const r=164*j/120;
      for(let i=0;i<=360;i++) {
        const a=i*rad,x=r*Math.cos(a),y=r*Math.sin(a);
        let height=sample(x,y)*.38;
        for (let k=0;k<8;k++) height+=sample(x+2.2*Math.cos(k*.7854),y+2.2*Math.sin(k*.7854))*.0775;
        const grain=noise(x,y);
        const fracture = Math.abs(Math.sin(3*a+.014*r+.05*Math.sin(.43*r))) < .018 && r>96;
        const z=17+height*8+2*(1-r/164)+grain*.28-(fracture?1.6:0);
        const n=vertices.length/3;
        add(x,y,z*side,(fracture ? .39 : .84)+grain*.043+height*.07);
        if (j && i) {
          const q=[n-362,n-1,n,n,n-361,n-362];
          indices.push(...(side===1?q:q.reverse()));
        }
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new T.Mesh(geometry,new T.ShaderMaterial({
    vertexColors:true, side:T.DoubleSide,
    uniforms:{tear:{value:0},time:{value:0}},
    vertexShader:`
      varying vec3 n, stone;
      uniform float tear, time;
      void main() {
        n=normalMatrix*normal;
        stone=color;
        vec4 p=modelViewMatrix*vec4(position,1.);
        float line=floor(p.y/4.);
        float shift=fract(sin(line*14.123+floor(time)*9.)*1372.42)-.5;
        float edge=smoothstep(75.,150.,abs(p.x));
        p.x+=tear*shift*(5.+edge*15.);
        stone.rb+=vec2(1.,-1.)*shift*tear*edge*.7;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 n, stone;
      void main() {
        vec3 N=normalize(n);
        if(N.z<0.) N=-N;
        float diffuse=dot(N,normalize(vec3(-.4,.8,.82)));
        float l=.69+.39*diffuse+.055*N.z;
        gl_FragColor=vec4(stone*l+vec3(.012,.012,.03),1.);
      }`
  }));
}

export function emblems() {
  const flower=new T.Group();
  const geometry=metalGeometry();
  for(let i=0;i<12;i++) flower.add(new T.Mesh(geometry,chrome));
  const disk=stone();
  return f=>{
    if(f<245){
      const open=ease(f,218,239);
      flower.children.forEach((child,i)=>{
        const a=(i*30-8-(f-218)*1.25)*rad;
        const radius=135+open*1.5;
        child.position.set(Math.cos(a)*radius,Math.sin(a)*radius,0);
        child.scale.setScalar(.456);
        child.rotation.set((open*69+6)*rad,0,a,'ZXY');
      });
      return flower;
    }
    const [angle,tilt,roll,d]=pose(f,[
      [245,23,-7,-4,1],[253,32,-8,-2,1.05],[261,53,-8,0,1.12],
      [268,77,-6,0,1.18],[272,91,-4,-2,1.21],[280,124,9,-10,1.22],
      [288,151,12,-14,1.20],[300,165,14,-17,1.26],
      [306,171,13,-19,1.29],[312,192,10,-15,1.28],[317,216,8,-9,1.26],
      [322,250,5,-3,1.25],[325,270,3,0,1.25],[331,296,1,5,1.22],
      [338,322,-4,8,1.31],[345,349,-3,2,1.36],[351,360,0,0,1.48]
    ]);
    disk.scale.set(d*.94,d*1.035,d);
    disk.rotation.set(tilt*rad,angle*rad,roll*rad,'ZXY');
    const uniforms=disk.material.uniforms;
    uniforms.time.value=f;
    uniforms.tear.value=Math.max(0,1-Math.min(...[256,284,297,310,336,341].map(c=>Math.abs(f-c)))/2.5)*(f<=300?1:.46);
    return disk;
  };
}
