import { green, ink, paper, ease, pose, palette } from './motion.mjs';
import { drum } from './drum.mjs';
import { closeup, makeGrid } from './alphabet.mjs';
import { makeHeadline, makeEcho } from './finale.mjs';
import { continuation } from './sequence.mjs';

export const copy = {
  studio: 'KREATIVA STUDIO', since: 'EST. 2007',
  city: 'SISAK, HR', zone: 'CET  /  UTC+1',
  location: ['45.488935° N', '16.372564° E'],
  clock: 'LOCAL TIME', words: ['DESIGN','STUDIO','MOTION'],
  services: ['DESIGN','DEVELOPMENT','MOTION'],
  headline: ['HUMAN','INSTINCT']
};

const labels=document.querySelector('#registration');
const type=document.querySelector('#type');
const slots = Array.from({length:12},()=>{
  const item=document.createElement('span');
  item.className='label';
  labels.append(item);
  return item;
});

function label(i,text,x,y,origin,angle=0) {
  const node=slots[i];
  node.hidden=false;
  node.textContent=text;
  node.style.transform=`translate(${x}px,${y}px) rotate(${angle}deg) translate(${origin},-50%)`;
}

function scramble(text,f,offset) {
  const set='0123456789+*/KA7N';
  return Array.from(text,(symbol,i)=>{
    if(/\s/.test(symbol)||f<.5||f>9+i*.9||i<2) return symbol;
    const j=Math.floor(f*1.4)+i*3+offset;
    return j%5<2 ? set[(j*7+i)%set.length] : symbol;
  }).join('');
}

function registration(f,w,h) {
  for(const node of slots) {
    if(!node.hidden) { node.hidden=true; node.removeAttribute('style'); }
  }
  if(f<29 || f>=1390) {
    const closing=f>=1390;
    const color=closing?ease(f,1390,1406):1-ease(f,18,29);
    const left=320-w*.45, top=240-h*.41;
    labels.style.cssText=`opacity:${color};color:${closing&&f<1433?paper:ink};font-size:${h>720?14:9}px`;
    const text=[copy.studio+'\n'+copy.since,copy.city+'\n'+copy.zone,
      copy.location.join('\n'),copy.clock+'\n10:08:'+(closing?(31.26+(f-1436)/60).toFixed(2):
        '31.'+String((26+Math.floor(f*1.67))%100).padStart(2,'0'))];
    for(let i=0;i<4;i++) {
      slots[i].style.textAlign=i%2?'right':'left';
      label(i,scramble(text[i],closing?1436-f:f,i*5),i%2?640-left:left,i<2?top:480-top,i%2?'-100%':'0%');
    }
  } else if ((f>=245 && f<298) || (f>=358 && f<369) || (f>=430 && f<457)) {
    const dark=palette(f)===ink;
    labels.style.cssText=`color:${dark?paper:ink};font-size:${h>720?10:7}px`;
    for(let i=0;i<2;i++){
      const x=320+(i?1:-1)*(w/2-16);
      label(i*3,copy.city,x,120,'-50%',90);
      label(i*3+1,copy.since,x,360,'-50%',90);
      label(i*3+2,'■',x,240,'-50%');
      slots[i*3+2].style.color=f<258 || f>=430?ink:green;
      slots[i*3+2].style.fontSize='12px';
    }
  } else if ((f>=457 && f<483) || (f>=536 && f<683) || (f>=1173 && f<1260)) {
    labels.style.cssText=`color:${palette(f)===ink?paper:ink};font-size:${h>720?10:7.4}px`;
    const top=[copy.studio,...copy.services,copy.city];
    const bottom=[copy.since,...copy.location,'CET','WORLDWIDE'];
    for(let i=0;i<5;i++){
      const origin=i===0?'0%':i===4?'-100%':'-50%';
      const x=320+(i-2)*(i===0 || i===4 ? .236 : .264)*w;
      const glitch=f>=536 && f<546 && i===1;
      label(i,glitch?scramble(top[i],f-535,2):top[i],x,240-h*.465,origin);
      label(i+5,bottom[i],x,240+h*.465,origin);
    }
    if((f>=536 && f<589) || (f>=617 && f<641) || (f>=1173 && f<1212)){
      for(let i=0;i<2;i++){
        label(i+10,'■',320+(i?1:-1)*(w/2-15),240,'-50%');
        slots[i+10].style.color=f>=549?green:ink;
        slots[i+10].style.fontSize='17px';
      }
    }
  }
}

let mode='';
let lastWidth, lastHeight;
const lines=[];
function vertical(word){
  const node=document.createElement('div');
  node.className='rail';
  for (const char of word) {
    const letter=document.createElement('span');
    letter.textContent=char;
    letter.style.display='inline-block';
    if(char===' ') letter.style.width='.28em';
    node.append(letter);
  }
  type.append(node);
  lines.push(node);
  return node;
}

function rails(f,w,h) {
  const multiple=f>=298;
  const layout=f<245?'empty':f>=338?'motion':multiple?'repeat':'pair';
  if(mode!==layout || w!==lastWidth || h!==lastHeight) {
    lastWidth=w; lastHeight=h;
    mode=layout;
    type.replaceChildren();
    lines.length=0;
    if(mode==='pair') for(const word of copy.words.slice(0,2)) vertical((word+' ').repeat(3));
    if(mode==='motion') for(let i=0;i<2;i++) vertical(copy.words[2].repeat(Math.ceil(h/300)+2));
    if(mode==='repeat') {
      const n=Math.ceil(w/118)+2;
      for(let i=-n;i<=n;i++) vertical(copy.words[1].repeat(Math.ceil(h/220)+3));
    }
  }
  if(f<245) return;
  const bg=palette(f);
  type.style.color=bg===ink?paper:ink;
  if(mode==='motion'){
    lines.forEach((node,i)=>{
      const x=320+(i?1:-1)*w*(.372+.031*ease(f,338,348));
      const y=240+(i?1:-1)*(36+4*(f-338));
      const scale=1.35-.75*ease(f,338,350);
      node.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(90deg) scale(${scale},${scale*1.04})`;
      for(const letter of node.children) letter.style.color=letter.textContent==='I'?green:ink;
    });
    return;
  }
  if(multiple){
    const center=(lines.length-1)/2;
    const spacing=pose(f,[[300,63],[311,51],[324,58],[337,63]])[0];
    lines.forEach((node,i)=>{
      const k=i-center;
      const x=320+k*spacing;
      const y=240+(i%2?69:-53)+(f-298)*(i%2?10:-9);
      node.style.color=bg===green?ink:Math.abs(k)%5===0?green:paper;
      node.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(90deg) scale(${spacing/81})`;
    });
    return;
  }
  const [size,travel] = pose(f,[
    [245,156,186],[253,122,64],[258,104,0],[263,97,119],
    [269,94,0],[272,91,0],[278,89,0],[297,89,0]
  ]);
  lines.forEach((node,i)=>{
    const count=copy.words[i].length+1;
    const x=320+(i?1:-1)*(w*.35+4);
    const y=240+travel*(i?1:-1);
    const scale=Math.min(size,(w*.15-30)/.36)/100;
    node.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(90deg) scale(${scale})`;
    Array.from(node.children).forEach((letter,j)=>{
      const index=j-count;
      const inside=index>=0 && index<count-1;
      const offset=46*Math.sin(index*1.7+i)*Math.max(0,1-Math.abs(f-272)/5);
      letter.style.transform='translateY('+offset+'px)';
      letter.style.visibility=inside || f<270?'visible':'hidden';
      letter.style.color=inside && index===(i?4:2) && f>=284?green:'inherit';
    });
  });
}

let render;
export function typography(f,w,h,pen) {
  registration(f,w,h);
  if(f<351) {
    rails(f,w,h);
    return;
  }
  const scene=f<430?'drum':f<483?'mark':f<536?'tiles':f<589?'title':f<617?'echo':'continuation';
  if(scene!==mode || w!==lastWidth || h!==lastHeight) {
    type.replaceChildren();
    lastWidth=w; lastHeight=h;
    mode=scene;
    if(scene==='drum') render=(p,t)=>drum(p,t,w,h,copy.words);
    if(scene==='mark') render=closeup;
    if(scene==='tiles') {
      const update=makeGrid(type,w,h);
      render=(_p,t)=>update(t);
    }
    if(scene==='title') render=makeHeadline(type,copy.headline);
    if(scene==='echo') render=makeEcho(type,copy.headline);
    if(scene==='continuation') render=continuation;
  }
  render(pen,f,w,h);
}
