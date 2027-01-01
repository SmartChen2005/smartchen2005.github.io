import * as T from '../vendor/three/three.module.min.js';
import { palette, ease } from './motion.mjs';
import { typography } from './layers.mjs';
import { draft } from './draft.mjs';
import { sculptures } from './sculptures.mjs';
import { emblems } from './emblem.mjs';

const main=document.querySelector('main');
const stage=document.querySelector('#stage');
const field=document.querySelector('#space');
const sheet=document.querySelector('#draft');
const pen=sheet.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const end=600;
const camera=new T.OrthographicCamera(-320,320,240,-240,1,2500);
camera.position.z=1000;
const scene=new T.Scene();
let renderer, figures, rings, active, width, height, density;
let tick=0, target=0, raf=0, previous=0;

function paint() {
  const f=tick;
  main.style.background=palette(f);
  sheet.style.zIndex=f>=135 && f<162 ? '1' : 'auto';
  field.style.filter = f>=64 && f<83 ? 'drop-shadow(0 0 3px #00ef5055)' : '';
  draft(pen,f,width,height);
  typography(f,width,height,pen);
  const mesh=f>=21 && f<192 ? figures?.(f,density) : f>=218 && f<351 ? rings?.(f) : null;
  if (active!==mesh) {
    scene.clear();
    if(mesh) scene.add(mesh);
    active=mesh;
  }
  field.hidden=!mesh;
  if(mesh) {
    const portrait=ease(height,500,1100);
    if(f<245) mesh.scale.setScalar(1+portrait*(f < 192 ? .42 : .13));
    renderer.render(scene,camera);
  }
  main.dataset.frame=String(Math.round(f*100)/100);
}

function animate(time) {
  const elapsed=Math.min(60,Math.max(1,time-previous));
  previous=time;
  tick+=(target-tick)*(1-Math.exp(-elapsed/68));
  if(reduced.matches || Math.abs(target-tick)<.025) tick=target;
  paint();
  raf=tick===target ? 0 : requestAnimationFrame(animate);
}

function sync() {
  const distance=document.documentElement.scrollHeight-innerHeight;
  target=Math.min(end,Math.max(0,end*scrollY/distance));
  if(!raf) {
    previous=performance.now()-16;
    raf=requestAnimationFrame(animate);
  }
}

function layout() {
  document.body.style.height=innerHeight+end*(matchMedia('(pointer: coarse)').matches?12:24)+'px';
  const scale=Math.min(innerWidth/640,innerHeight/480);
  width=innerWidth/scale;
  height=innerHeight/scale;
  density=Math.min(devicePixelRatio,2000/innerWidth,1800/innerHeight)*scale;
  stage.style.setProperty('--scale',scale);
  for(const element of [field,sheet]){
    element.style.cssText=`width:${width}px;height:${height}px;left:${320-width/2}px;top:${240-height/2}px`;
  }
  sheet.width=Math.round(width*density);
  sheet.height=Math.round(height*density);
  pen.setTransform(density,0,0,density,sheet.width/2-320*density,sheet.height/2-240*density);
  renderer?.setSize(sheet.width,sheet.height,false);
  Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});
  camera.updateProjectionMatrix();
  sync();
  tick=target;
  paint();
}

addEventListener('keydown',e=>{
  if(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const delta={ArrowRight:1,ArrowLeft:-1}[e.key];
  if(!delta) return;
  e.preventDefault();
  const step=(document.documentElement.scrollHeight-innerHeight)/end;
  scrollTo(0,(Math.round(scrollY/step)+delta)*step);
});
addEventListener('scroll',sync,{passive:true});
addEventListener('resize',layout);
addEventListener('pageshow',sync);
layout();

async function build() {
  const loading=sculptures();
  renderer=new T.WebGLRenderer({canvas:field,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  rings=emblems();
  figures=await loading;
  layout();
  main.dataset.ready='true';
}
build().catch(error=>{
  console.error(error);
  main.dataset.ready='error';
  const note=document.createElement('p');
  note.textContent='The sculpture scenes need WebGL 2 and both relief files. Please reload in a graphics-enabled browser.';
  main.append(note);
});
