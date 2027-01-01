import { green, ink, paper, ease, pose, palette } from './motion.mjs';

export const copy = {
  studio: 'KREATIVA STUDIO', since: 'EST. 2007',
  city: 'SISAK, HR', zone: 'CET  /  UTC+1',
  location: ['45.488935° N', '16.372564° E'],
  clock: 'LOCAL TIME', words: ['DESIGN','STUDIO']
};

const labels=document.querySelector('#registration');
const type=document.querySelector('#type');
const slots = Array.from({length:6},()=>{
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
  if(f<29) {
    const color=1-ease(f,18,29);
    const left=320-w*.45, top=240-h*.41;
    labels.style.cssText=`opacity:${color};color:${ink};font-size:${h>720?14:9}px`;
    const text=[copy.studio+'\n'+copy.since,copy.city+'\n'+copy.zone,
      copy.location.join('\n'),copy.clock+'\n10:08:31.'+String((26+Math.floor(f*1.67))%100).padStart(2,'0')];
    for(let i=0;i<4;i++) {
      slots[i].style.textAlign=i%2?'right':'left';
      label(i,scramble(text[i],f,i*5),i%2?640-left:left,i<2?top:480-top,i%2?'-100%':'0%');
    }
  } else if (f>=245 && f<298) {
    const dark=palette(f)===ink;
    labels.style.cssText=`color:${dark?paper:ink};font-size:${h>720?10:7}px`;
    for(let i=0;i<2;i++){
      const x=320+(i?1:-1)*(w/2-16);
      label(i*3,copy.city,x,120,'-50%',90);
      label(i*3+1,copy.since,x,360,'-50%',90);
      label(i*3+2,'■',x,240,'-50%');
      slots[i*3+2].style.color=f<258?ink:green;
      slots[i*3+2].style.fontSize='12px';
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
  const layout=f<245?'empty':multiple?'repeat':'pair';
  if(mode!==layout || w!==lastWidth || h!==lastHeight) {
    lastWidth=w; lastHeight=h;
    mode=layout;
    type.replaceChildren();
    lines.length=0;
    if(mode==='pair') for(const word of copy.words) vertical((word+' ').repeat(3));
    if(mode==='repeat') {
      const n=Math.ceil(w/118)+2;
      for(let i=-n;i<=n;i++) vertical(copy.words[1].repeat(Math.ceil(h/220)+3));
    }
  }
  if(f<245) return;
  const bg=palette(f);
  type.style.color=bg===ink?paper:ink;
  if(multiple){
    const center=(lines.length-1)/2;
    lines.forEach((node,i)=>{
      const k=i-center;
      const x=320+k*63;
      const y=240+(i%2?69:-53)+(f-298)*(i%2?10:-9);
      node.style.color=Math.abs(k)%5===0?green:paper;
      node.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(90deg) scale(.78)`;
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

export function typography(f,w,h) {
  registration(f,w,h);
  rails(f,w,h);
}
