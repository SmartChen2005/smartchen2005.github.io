// Adapter for one preserved component. Every imported implementation/resource
// is inside this edition; this page never imports or embeds the live homepage.
const kind = document.body.dataset.lab;
const stage = document.querySelector('.lab-stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let cleanup = () => {};
function ready() {
  document.body.dataset.ready = 'true';
  if (parent !== window) parent.postMessage({type:'figures-lab-ready'}, location.origin);
}
function canvasSize(canvas, width=innerWidth, height=innerHeight) {
  const ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  const context=canvas.getContext('2d');context.setTransform(ratio,0,0,ratio,0,0);
  return context;
}
function listenResize(fn){window.addEventListener('resize',fn);fn();}
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&parent!==window)parent.postMessage({type:'figures-lab-close'},location.origin);
});
window.addEventListener('pagehide',()=>cleanup());

async function cars() {
  const {createMotorsport}=await import('./runtime/home-motorsport.mjs');
  const canvas=document.querySelector('#motor'),foreground=document.querySelector('#motor-foreground'),button=document.querySelector('#play-film');
  const controller=createMotorsport(canvas,{foreground,onPlayback(playing){button.textContent=playing?'Restart film':'Play film';}});
  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;controller.resize(w,h,{top:h*.44,bottom:h*.54});}
  function play(){controller.play();}
  canvas.addEventListener('click',play);canvas.addEventListener('pointermove',event=>{const r=canvas.getBoundingClientRect();controller.point((event.clientX-r.left)/r.width);});canvas.addEventListener('pointerleave',()=>controller.point(.5));canvas.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();play();}});button.addEventListener('click',play);listenResize(size);controller.setActive(true);cleanup=()=>controller.setActive(false);ready();
}

try {
  await cars();
  if(document.body.dataset.motorFallback)throw new Error('WebGL unavailable');
} catch(error) {
  document.querySelector('#lab-error').hidden=false;
  document.querySelector('#play-film').hidden=true;
  console.error('Preserved study failed to load',error);
  ready();
}
