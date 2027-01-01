import * as T from '../vendor/three/three.module.min.js';
import { ease, pose, ramp } from './motion.mjs';

// Each relief has one scalar per voxel column. Zero means outside the silhouette.
// Local coordinates use the full height of the sculpture as one unit.
const vertex = `
attribute vec4 sampleCell;
uniform float tick, pitch, turn, glitch, lighting;
uniform vec3 placement;
varying vec3 color;
float hash(float n){ return fract(sin(n*17.77)*41758.43); }
void main(){
  vec3 q=sampleCell.xyz;
  float l=sampleCell.w;
  float id=dot(q.xy,vec2(733.,123.));
  float s=hash(id), r=hash(id+34.);
  float a=turn, scatter=0.;
  color=vec3(l)*vec3(1.12,1.11,1.09);
  #ifdef COLUMN
    float facing=cos(a);
    color*=mix(vec3(.36,.54,.44),vec3(1.),lighting);
    color*=.85+.15*facing;
    float scan=1.-smoothstep(.015,.09,abs(q.y-(tick-139.)*.057+.05*sin(q.x*37.)));
    color=mix(color,vec3(.1,1.,.32)*(.76+.45*r),scan*smoothstep(139.,141.,tick));
    scatter=scan*.009;
  #endif
  #ifdef HAND
    float scan=1.-smoothstep(.01,.083,abs(q.y-(tick-270.)*.052-.175+.025*sin(q.x*38.)));
    color=mix(color,vec3(.1,.94,.31)*(.5+l),scan);
    scatter=scan*.005;
    float curl=smoothstep(257.,268.,tick);
    q.x+=.023*curl*sin(q.y*13.)-.032*curl;
    q.x+=.046*curl*smoothstep(.185,.24,q.y)*(1.-smoothstep(.32,.4,q.y));
    q.x+=.38*(.12-q.y)*(1.-smoothstep(240.,254.,tick));
    color*=.93;
  #endif
  #ifdef PORTRAIT
    float stripe=hash(floor(q.y*75.)+floor(tick*.6));
    float eye=1.-smoothstep(.018,.15,abs(q.y-.16+.04*sin(tick*.33)));
    float band=glitch*eye*step(.32,stripe);
    q.x+=glitch*(stripe-.5)*.014+band*(stripe-.5)*.14;
    vec3 spectral=.5+.5*cos(s*6.28+vec3(.1,2.2,4.2));
    color=mix(color,spectral*(l+.2),band*step(.32,r));
    float fringe=glitch*.44*(1.-eye*.5);
    color*=vec3(1.+fringe*sin(q.x*51.),1.,1.-fringe*sin(q.x*51.));
    q.y*=1.+.12*pow(abs(q.x*2.),4.)*abs(turn);
  #endif
  vec3 cell=position*pitch*.93;
  #ifdef HAND
    cell.y*=1.11;
    cell.x*=1.05;
  #endif
  vec3 pt=q+cell;
  pt.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*pt.xz;
  pt+=scatter*(vec3(s,r,hash(id+1.))-.5);
  color*=.72+.28*max(0.,dot(normal,normalize(vec3(-.4,.5,1.))));
  pt*=placement.z;
  pt.xy+=vec2(placement.x-320.,240.-placement.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
}`;

async function relief(name,cols,rows,kind){
  const response=await fetch('./' + name + '.bin');
  if(!response.ok) throw Error('Missing relief '+name);
  const data=new Uint8Array(await response.arrayBuffer());
  if(data.length!==rows*cols) throw Error('Invalid dimensions for '+name);
  const cells=[];
  for(let i=0;i<data.length;i++){
    if(!data[i]) continue;
    const x=((i%cols)+.5-cols/2)/rows, y=.5-(Math.floor(i/cols)+.5)/rows;
    const light=data[i]/255;
    const dome=(radius)=>Math.sqrt(Math.max(0,radius*radius-x*x));
    let z=.25*dome(.45)+light*.017;
    if(kind==='COLUMN'){
      z=dome(y>.25?.437:y>-.06?.25:.205)+light*.012;
      // Two sides plus fluted inner courses keep the shaft solid in profile.
      for(let side=-1;side<=1;side+=2) cells.push(x,y,z*side,light);
      if(Math.abs(x)>.17 && (i%3===0)) {
        for(let j=-6;j<=6;j++) cells.push(x,y,z*j/7,light*.83);
      }
    }else{
      if(kind==='HAND') z=.38*dome(.23)+light*.022;
      cells.push(x,y,z-.07,light);
    }
  }
  const box=new T.BoxGeometry(1,1,1);
  const geometry=new T.InstancedBufferGeometry();
  geometry.index=box.index;
  for(const key of ['position','normal']) geometry.setAttribute(key,box.attributes[key]);
  geometry.setAttribute('sampleCell',new T.InstancedBufferAttribute(new Float32Array(cells),4));
  geometry.instanceCount=cells.length/4;
  const uniforms={placement:{value:new T.Vector3()},tick:{value:0},pitch:{value:1/rows},
    turn:{value:0},lighting:{value:1},glitch:{value:0}};
  const mesh=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,defines:{[kind]:1},
    vertexShader:vertex,fragmentShader:'varying vec3 color; void main(){gl_FragColor=vec4(color,1.);}'}));
  mesh.frustumCulled=false;
  return {mesh,place(t,x,y,size,turn,glitch=0,lighting=1){
    uniforms.placement.value.set(x,y,size);
    uniforms.turn.value=turn;
    uniforms.tick.value=t;
    uniforms.glitch.value=glitch;
    uniforms.lighting.value=lighting;
  }};
}

const portraits=['muse','sage','poet','king','thinker'];
export async function exhibits(){
  const [column,hand,...faces]=await Promise.all([
    relief('capital',112,128,'COLUMN'),relief('gesture',88,184,'HAND'),
    ...portraits.map(name=>relief(name,128,128,'PORTRAIT'))
  ]);
  const ring=new T.Group();
  for(const face of faces) ring.add(face.mesh);
  return (t,w,h)=>{
    if(t>=83 && t<147){
      const [size,angle]=pose(t,[[83,298,-.09],[104,295,0],[112,294,.036],
        [118,278,1.55],[124,297,3.65],[130,302,6.08],[137,308,6.34],[140,550,6.41],[147,1950,6.51]]);
      const rise=ease(t,137,147);
      column.place(t,318-30*rise,240+size*.29*rise,size,angle,0,1-ease(t,117,123)+ease(t,125,131));
      return column.mesh;
    }
    if(t>=237 && t<279){
      const [x,y,size,angle]=pose(t,[
        [237,166,674,460,-.48],[241,230,425,401,-.42],[246,284,342,356,-.3],
        [250,242,298,336,-.21],[254,229,290,366,0],[257,234,301,406,.06],
        [260,248,395,750,.12],[264,216,476,1120,.2],[270,174,572,1240,.26],
        [275,64,1080,2440,.22],[279,-10,1580,3680,.17]
      ]);
      hand.place(t,x,y,size,angle);
      return hand.mesh;
    }
    if(t>=294 && t<364){
      const [index,size]=pose(t,[[294,-.14,430],[301,-.05,353],[305,0,343],
        [309,.65,364],[312,1,368],[315,1.59,367],[319,1.97,350],[325,2,391],
        [330,2.04,351],[337,2.49,296],[343,3.12,315],[348,3.7,337],
        [352,3.97,370],[357,4,410],[363,4.11,353]]);
      const scale=Math.min(1.27,h/480);
      const glitch=Math.max(...[297,311,329,343,361].map(k=>1-ramp(Math.abs(t-k),1,6)));
      faces.forEach((face,i)=>{
        const d=(i-index+7.5)%5-2.5;
        const turn=d*.43;
        face.mesh.visible=Math.abs(d)*size*scale < w/2+size;
        face.place(t,320+Math.sin(turn)*size*scale*2.38,240,size*scale,turn,glitch);
      });
      return ring;
    }
    return null;
  };
}
