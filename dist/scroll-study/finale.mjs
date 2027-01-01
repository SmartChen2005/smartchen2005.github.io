import { ease, green, ink, mix, paper, pose, ramp } from './motion.mjs';
import { symbol } from './alphabet.mjs';

// The signs cycle in reading order before they resolve into Latin letters.
const run=['reed','window','reed','window','post','book','gate','fork','back',
  'lyre','kink','seven','sprout','bell','window','reed','lamp','post','round',
  'east','loop','lyre','gate','v','sand','book','turn','fork','cross','lamp','zig'];
const rows=[
  [589,-240,1880,-70,1760,34,1629,132,1535,96,1691,58,1888,36,2156],
  [591,-85,1737,10,1627,111,1544,190,1499,185,1618,178,1795,138,1960],
  [594,6,1512,110,1481,183,1466,244,1471,269,1553,292,1663,296,1802],
  [596,66,1422,147,1424,209,1438,264,1463,301,1530,336,1613,359,1715],
  [600,114,1348,175,1381,228,1419,278,1459,324,1516,370,1575,410,1644],
  [605,67,1320,139,1354,214,1408,275,1452,345,1513,430,1550,510,1600],
  [610,-75,1270,14,1311,130,1369,277,1451,412,1516,547,1574,676,1622],
  [616,-340,1184,-163,1274,30,1340,277,1450,513,1558,746,1680,976,1840]
];

function letters(root,word) {
  const row=document.createElement('div');
  row.className='headline';
  row.setAttribute('aria-label',word);
  root.append(row);
  const nodes=Array.from(word,letter=>{
    const part=document.createElement('span');
    part.className='letter';
    part.textContent=letter;
    part.setAttribute('aria-hidden','true');
    row.append(part);
    return part;
  });
  // Measure once in CSS pixels before any transforms, then only write transforms.
  return nodes.map(el=>({el,advance:el.offsetWidth}));
}

function place(char,x,y,sx,sy,color) {
  char.el.style.color=color;
  char.el.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${sx},${sy})`;
}

// The widths are optical line bounds in the original 640 × 480 design space.
function lineBounds(chars,left,right,height,tracking) {
  const step=tracking*(chars.length-1);
  const sx=(right-left-step)/chars.reduce((sum,c)=>sum+c.advance,0);
  let x=left;
  return chars.map(c=>{
    const width=c.advance*sx;
    x+=width+tracking;
    return [x-width/2-tracking,sx,height/69];
  });
}

export function makeEcho(root,headline) {
  const lines=Array.from({length:7},()=>letters(root,headline.join(' ')));
  return (p,f,w,h)=>{
    const bounds=pose(f,rows);
    const lift=Math.min(1.38,h/480);
    for (const [i,chars] of lines.entries()) {
      const x1=bounds[i*2]/2.75;
      const x2=bounds[i*2+1]/2.75;
      const y=240+([190,339,500,659,820,980,1130][i]/2.75-240)*lift;
      const span=(x2-x1)*Math.min(1.14,w/640);
      const middle=320+((x1+x2)/2-320)*Math.min(1.14,w/640);
      const base=chars.reduce((sum,c)=>sum+c.advance,0);
      const sx=.554*Math.min(1.09,w/640);
      const tracking=(span-base*sx)/(chars.length-1);
      const positions=lineBounds(chars,middle-span/2,middle+span/2,40,tracking);
      chars.forEach((char,j)=>{
        const [x,scaleX,scaleY]=positions[j];
        place(char,x,y,scaleX,scaleY,i===3?paper:ink);
      });
    }
  };
}

const anchors=[
  // Alternating heights of the symbols breaking out of the tile field.
  [[46,135],[195,110],[342,110],[494,110],[584,-100]],
  [[-80,-35],[169,310],[406,370],[650,363],[170,551],[340,569],[524,556],[634,517]]
];

export function makeHeadline(root,headline) {
  const lines=headline.map(text=>letters(root,text));
  return (p,f,w,h)=>{
    const join=ease(f,560,573);
    const snap=ease(f,582,589);
    const pulse=ease(f,572,578);
    const barHeight=18*pulse;
    const spread=Math.min(1.22,h/480);
    const cycle=Math.floor(pose(f,[[536,0],[540,4],[544,8],[549,17],[560,24],[570,30]])[0]);
    for (const [i,chars] of lines.entries()){
      const left=i?mix(72,90,snap):mix(23,130,snap);
      const right=i?mix(603,553,snap):mix(469,503,snap);
      const height=mix(92,78,snap);
      const positions=lineBounds(chars,left,right,height,-7);
      chars.forEach((char,j)=>{
        const start=anchors[i][j] || [320,240];
        const settle=ease(f,536,544+(j%3));
        const x0=(i?80:68)+j*(i?71:124);
        // Leave a gap between the two cap-height bands while letters settle.
        const bounce=ease(f,546,557);
        const y0=(i?302:172) + bounce*((i?8:-8)+30*Math.sin(f*.37+j*1.43+i));
        const [tx,sx,sy]=positions[j];
        const x=mix(mix(start[0],x0,settle),tx,join);
        const ty=i?294-5*snap:181+17*snap;
        const y=240+(mix(mix(start[1],y0,settle),ty,join)-240)*spread;
        const reveal=i?552+j*2.2:552+j*2.5;
        const color=f>=549 && f<569 && j===(i?6:3)?green:ink;
        const visible=f>=reveal;
        char.el.hidden=!visible;
        if(visible) {
          const rise=ramp(f,reveal,reveal+1.2);
          place(char,x,y,mix(1.05,sx,join),mix(.99,sy,join)*(.85+.15*rise),color);
        } else {
          const index=f<538 ? [0,1,2,3,5,6,7,20,13,21,23,25,12][j+i*5] : cycle+j;
          const size=i?mix(90,60,settle):mix(84,91,settle);
          symbol(p,run[index%run.length],x,y,size,color,0,.94);
        }
      });
    }
    p.fillStyle=green;
    p.fillRect(600-mix(118,8,snap),240-(14-11*snap)*spread-barHeight,mix(118,8,snap),barHeight);
    p.fillRect(38,240+(99-11*snap)*spread-barHeight,mix(38,50,snap),barHeight);
  };
}
