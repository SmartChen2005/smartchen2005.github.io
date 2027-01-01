// Shared 100-unit outlines for the type drum, single marks and folding tiles.
// Coordinates describe the visible strokes, independent of the current font.
import { green, paper, ink, pose, ease, rad, mix } from './motion.mjs';

const outlines = {
  book: 'M50 90H10V30Q10 10 17 10C39 10 50 25 50 47C50 25 61 10 83 10Q90 10 90 30V90ZM50 47V90M10 51H90',
  open: 'M50 90H10V24Q10 10 20 10C41 10 50 25 50 50C50 25 59 10 80 10Q90 10 90 24V90ZM50 50V90',
  gate: 'M11 92V30C11 2 50 2 50 30V92M50 30C50 2 89 2 89 30V92',
  fork: 'M13 84V48Q13 42 19 42H81Q87 42 87 48V84M50 5V84',
  window: 'M7 12H33Q38 12 38 17V83Q38 88 33 88H7ZM62 17Q62 12 67 12H93V88H67Q62 88 62 83ZM37 88H63',
  arch: 'M7 12H93V88H67Q62 88 62 83V12M38 12V83Q38 88 33 88H7V12',
  reed: 'M22 95V17Q22 11 28 11H75C75 48 60 61 22 61',
  kink: 'M44 8L34 44H60Q67 44 67 50V94',
  turn: 'M13 95V17Q13 11 20 11H82Q87 11 87 17V62Q87 68 81 68H50V11',
  lyre: 'M13 10V90Q13 94 19 94H87M13 60H87V10M50 10V60',
  post: 'M8 92V14Q8 10 13 10H32Q38 10 38 16V92M38 53H58V92M58 53V11H92C92 40 81 53 58 53Z',
  bell: 'M29 90V74C-1 60 3 10 50 10C97 10 101 60 71 74V90ZM29 74C29 42 71 42 71 74',
  sand: 'M30 10H70V26Q70 50 50 50Q30 50 30 26ZM30 90H70V74Q70 50 50 50Q30 50 30 74Z',
  sprout: 'M13 32H87V93H57V32M13 32V93H43V32Q43 13 19 10M50 31Q51 12 78 10',
  v: 'M90 9L70 91H48L31 12H9Q9 50 40 50',
  east: 'M18 13C101 -13 101 113 18 87M36 50H81',
  back: 'M69 12H29Q22 12 22 21C22 41 38 50 69 50C38 50 22 59 22 79Q22 88 29 88H69Z',
  round: 'M50 5V95M50 18C7 18 7 82 50 82C93 82 93 18 50 18Z',
  cross: 'M10 59V87H37V59H62V87H90V59H62V30H37V59Z',
  lamp: 'M30 10L17 46H83L70 10M21 27H79M35 84V60Q35 49 50 49Q65 49 65 60V84Z',
  loop: 'M33 8V91H68C67 65 57 51 33 51',
  zig: 'M9 16H48L17 91M32 52H55Q83 52 89 83H51L13 16'
};

const paths=Object.fromEntries(Object.entries(outlines).map(([key,d])=>[key,new Path2D(d)]));
const seven = 'M5 6H52L35 50H46Q46 43 55 43H87Q95 43 95 51V94H55Q46 94 46 85V60H31L19 94H8L38 16H5ZM58 57V81Q58 84 62 84H84V57Q84 53 80 53H62Q58 53 58 57Z';
paths.seven=new Path2D(seven);

export function symbol(p,key,x,y,size,color,angle=0,stretch=1) {
  p.save();
  p.translate(x,y);
  p.rotate(angle*rad);
  p.scale(size/100*stretch,size/100);
  p.translate(-50,-50);
  p.fillStyle=p.strokeStyle=color;
  p.lineWidth=key==='book'?11:10;
  p.lineJoin='round';
  if(key==='seven') p.fill(paths[key],'evenodd');
  else p.stroke(paths[key]);
  p.restore();
}

// One mark leaves the drum and rotates until its spine fills the viewport.
export function closeup(p,f,w,h) {
  const [x,y,size,angle] = pose(f,[
    [430,320,240,81,0],[435,320,240,80,-8],[440,320,240,92,-28],
    [443,320,240,156,-51],[445,320,240,274,-60],[447,320,240,489,-69],
    [450,320,240,1050,-79],[454,320,240,1700,-82],[456,320,240,1390,-82],
    [459,320,240,926,-84],[463,320,240,592,-87],[466,320,240,450,-89],
    [469,320,240,409,-90],[470,320,240,391,0],[474,320,240,384,1],
    [477,320,240,381,8],[479,326,240,375,26],[481,389,240,314,59],[483,434,239,287,85]
  ]);
  const light=f>=457 && f<470;
  const color=light?paper:ink;
  const guide=f>=457;
  if(f<434) {
    const distance=mix(200,h*.55+60,ease(f,430,434));
    symbol(p,'open',320,240-distance,80,color);
    symbol(p,'sand',320,240+distance,80,color,90);
  }
  if(guide) {
    p.save();
    p.translate(x,y);
    p.rotate((angle+(light?90:0))*rad);
    const d=size/2;
    p.strokeStyle=color;
    p.globalAlpha=.25;
    p.lineWidth=.32;
    p.beginPath();
    for(const a of [-d,0,d]) {
      p.moveTo(-w-h,a); p.lineTo(w+h,a);
      p.moveTo(a,-w-h); p.lineTo(a,w+h);
    }
    p.moveTo(d,0); p.arc(0,0,d,0,Math.PI*2); p.stroke();
    p.globalAlpha=1;
    p.fillStyle=light?green:ink;
    for(const a of [-d,d]) for(const b of [-d,d]) p.fillRect(a-4,b-4,8,8);
    p.restore();
  }
  symbol(p,f<470?'book':'seven',x,y,size,color,angle,1.04);
}

// Each tile has its own hinge time. Change a key to reletter either face.
const first = [
  ['v','arch','window','turn','book'],
  ['fork','post','arch','lyre','kink'],
  ['seven','book','gate','fork','reed'],
  ['bell','arch','sand','reed','v'],
  ['open','gate','lyre','kink','lamp']
];
const second = [
  ['back','arch','turn','post','gate'],
  ['window','post','fork','bell','sand'],
  ['turn','sprout','v','back','east'],
  ['arch','zig','round','cross','window'],
  ['lyre','reed','gate','sprout','loop']
];
const mod=(v,n)=>((v%n)+n)%n;
function face(i,j,phase) {
  if(!phase) return j%2===0 ? (i%2===0?'window':'turn') : (i%2===0?'turn':'arch');
  return (phase===1?first:second)[mod(j+2,5)][mod(i+2,5)];
}

const svg='http://www.w3.org/2000/svg';
export function makeGrid(root,w,h) {
  const deck=document.createElement('div');
  deck.className='deck';
  deck.setAttribute('aria-hidden','true');
  const tiles=[];
  const nx=Math.ceil(w/250)+1, ny=Math.ceil(h/250)+1;
  for(let j=-ny;j<=ny;j++) for(let i=-nx;i<=nx;i++) {
    const tile=document.createElement('div');
    tile.className='tile';
    const icon=document.createElementNS(svg,'svg');
    icon.setAttribute('viewBox','0 0 100 100');
    const path=document.createElementNS(svg,'path');
    icon.append(path);
    tile.append(icon);
    deck.append(tile);
    const delay=mod(i*5+j*3+i*j+4,9)-4;
    tiles.push({i,j,tile,path,delay,previous:-1});
  }
  root.append(deck);
  return f=>{
    const [x,y,spacing,angle]=pose(f,[
      [483,409,240,283,-5],[488,335,240,254,-3],[496,324,240,219,-1],
      [501,320,240,204,0],[505,320,240,205,0],[509,319,240,158,3],
      [514,320,240,134,1.6],[520,320,240,128,0],[525,320,240,129,0],
      [530,293,240,141,3],[536,245,225,154,9]
    ]);
    deck.style.transform=`translate(${x}px,${y}px) rotate(${angle}deg) scale(${spacing/100})`;
    for(const cell of tiles) {
      const {i,j,tile,path,delay}=cell;
      const a=ease(f,500+delay,508+delay);
      const b=ease(f,522+delay,531+delay);
      const phase=Number(a>=.5)+Number(b>=.5);
      if(cell.previous!==phase) {
        const key=face(i,j,phase);
        path.setAttribute('d',key==='seven'?seven:outlines[key]);
        path.setAttribute('class',key==='seven'?'solid':'');
        path.setAttribute('transform',key==='book'?'rotate(-90 50 50)':'');
        cell.previous=phase;
      }
      const highlight=phase===2 ? (i===0 && j===0 || i===2 && j===-1) :
        (i===0 && j===0 || phase===1 && i===-2 && j===1);
      const spin=(a+b-phase)*180;
      tile.style.transform=`translate(${i*100}px,${j*100}px) perspective(260px) rotateX(${spin}deg)`;
      tile.style.backgroundColor=highlight?green:f<510?paper:ink;
      tile.style.color=highlight || f<510?ink:paper;
      tile.style.filter=spin?'brightness('+(1-.44*Math.abs(spin)/90)+')':'';
    }
  };
}
