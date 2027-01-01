import { green, ink, paper, ease, mix, pose, rad } from './motion.mjs';
import { symbol } from './alphabet.mjs';

// Glyph order follows the columns before the central book is isolated.
const signs=[
  ['window','open','book','sand','back','kink'],
  ['turn','east','bell','sand','zig','reed'],
  ['bell','window','book','turn','sand','open'],
  ['gate','open','book','sand','open','reed'],
  ['turn','east','bell','sand','zig','reed'],
  ['bell','window','book','turn','sand','open'],
  ['gate','open','window','sand','open','back']
];
const wrap=(i,n)=>((i%n)+n)%n;
const widths={M:1.14,O:1.03,T:.82,I:.17,N:.94,S:.86,U:.9,D:.91,E:.8,G:1};
const metrics=new Map();
function letter(p,char,x,y,w,h,color) {
  if(!metrics.has(char)) metrics.set(char,p.measureText(char));
  const m=metrics.get(char);
  p.save();
  p.translate(x,y);
  p.rotate(Math.PI/2);
  p.scale(h/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),w/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));
  p.fillStyle=color;
  p.fillText(char,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,
    (m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  p.restore();
}

// Match the circular contour of the disappearing disk, then insert the
// surrounding characters as the camera pulls back from the first O.
function aperture(p,f,word) {
  const [diameter,y,space] = pose(f,[
    [351,430,240,136],[354,304,220,62],[357,216,184,28],
    [360,156,158,9],[363,112,148,7],[364,104,148,5],[368,82,164,7]
  ]);
  const focus=word.indexOf('O');
  const pivot=focus<0?1:focus;
  const x=320+24*ease(f,366,368);
  const size=diameter*mix(.93,1.07,ease(f,351,368));
  let top=y-diameter/2;
  for(let i=pivot-1;i>=0;i--) top-=size*((widths[word[i]]||1)+.066)+space;
  for(let i=0;i<word.length;i++) {
    const h=i===pivot?diameter:size*(widths[word[i]]||1);
    letter(p,word[i],x,top+h/2,size,h,f<364?ink:i===pivot?green:paper);
    top+=h+size*.066+space;
  }
}

function axis(f) {
  return pose(f,[
    // Center of the highlighted column, spacing, cap height, rotation, vertical offset.
    [368,344,445,86,0,0],[371,413,356,78,4,77],[375,525,232,72,9,133],
    [377,44,175,68,7,-113],[379,179,122,66,4,-46],[381,242,100,66,1,-8],
    [386,284,94,65,0,1],[392,299,93,65,0,0],[396,319,93,65,0,0],
    [400,377,96,67,-1,-4],[403,475,105,70,-5,-58],
    [404,155,111,68,-7,-44],[407,223,103,69,-6,-15],
    [414,285,100,71,0,0],[423,311,100,71,0,0],[430,320,100,71,0,0]
  ]);
}

export function drum(p,f,w,h,words) {
  p.save();
  p.font='100px Arial, sans-serif';
  if(f<368) {
    aperture(p,f,words[2]);
    p.restore();
    return;
  }
  const [x,pitch,size,angle,lift]=axis(f);
  const split=ease(f,422,430), stagger=ease(f,396,406)*(1-ease(f,407,416));
  const span=Math.ceil(w/pitch*.8)+3;
  p.translate(x,240+lift);
  p.rotate(angle*rad);
  for(let k=-span;k<=span;k++) {
    const depth=Math.cos(Math.min(Math.abs(k*pitch+x-320)/Math.max(430,w*.69),1.45));
    const squash=.64+.36*depth;
    const cap=size*squash;
    const dx=k*pitch*(.72+.28*depth);
    const word=words[wrap(2+k,3)];
    const pattern=signs[wrap(k+3,signs.length)];
    const gaps=ease(f,396,411);
    const positions=[];
    let total=0;
    for (const char of word) {
      const length=cap*(widths[char]||1);
      positions.push(total+length/2);
      total+=length+cap*mix(.065,.34,gaps);
    }
    total-=cap*mix(.065,.34,gaps);
    const offset=k===0?0:(k%2===0?1:-1)*(
      225*(1-ease(f,374,383))+stagger*(69+Math.cos(k*3)*50)+
      ease(f,422-Math.abs(k),429)*(h+550)*Math.abs(k)*.65);
    for(let j=0;j<word.length;j++){
      const flip=ease(f,402+j*1.65+Math.abs(k)*.7,408+j*1.65+Math.abs(k)*.7);
      const widthFactor=Math.abs(Math.cos(Math.PI*flip));
      if(widthFactor<.01) continue;
      const y=offset+mix(positions[j]-total/2,(j-2.5)*cap*1.09+28,flip)
        + (j-2)*split*125+12*Math.sin(k*1.7)*ease(f,377,383);
      const color=f<377 ? (!k && j===1?green:paper) :
        f<391 ? (k===0?green:ink) : f<404 ? ink : (k===0?green:paper);
      if(flip<.5) {
        letter(p,word[j],dx,y,cap*widthFactor,(widths[word[j]]||1)*size*(.85+.15*depth),color);
      } else {
        const key=pattern[j%pattern.length];
        const rotation=['book','open'].includes(key)?0:90;
        p.save();
        p.translate(dx,y);
        p.scale(widthFactor,1);
        symbol(p,key,0,0,cap*.95,color,rotation,1.16);
        p.restore();
      }
    }
  }
  p.restore();
}
