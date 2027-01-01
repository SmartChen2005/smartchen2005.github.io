import { green, paper, ink, chalk, ease, mix, pose, ramp } from './motion.mjs';
import { text, letters, rule, box } from './typekit.mjs';
import { archive } from './archive.mjs';
import { closing } from './closing.mjs';

// Times in this half are local to the second recording, at 60 units per second.
function expression(p,t,w,h){
  if(t<41){
    const settle=(1-ease(t,17,28))**2;
    const zoom=ease(t,32,40);
    const width=534+310*settle+650*zoom;
    const exit=ease(t,31,40);
    letters(p,'DIGITAL',310-width/2,310+width/2,240,110+24*settle+129*zoom,chalk,i=>[
      0, ((i%2? -1:1)*(1.02-.18*Math.sin(i*3.6))*settle+
        Math.sin((t-16)*.57+i)*.12*settle)*h*.48 + (i-3)*exit*h*.83,
      1,i===3?green:chalk
    ]);
    return;
  }
  const gather=ease(t,41,49);
  const align=ease(t,55,65);
  const start=1-gather;
  const tilt=ease(t,70,83);
  const upper=147+16*align,lower=326-48*align;
  const track=(i,sign)=>[
    (i-3)*8*start,
    start*(i%2?1:-1)*sign*98 + tilt*(sign*183+20*(i-4)),
    1+.35*start
  ];
  letters(p,'DIGITAL',17+106*align,348+110*align,upper,72,ink,i=>track(i,-1));
  letters(p,'EXPRESSION',12+15*align,568+17*align,lower,72,ink,i=>track(i,1));
  const cells=[
    [150,215,0,0,ink],[251,249,0,1,'#676468'],[343,213,1,0,'#f5f5f4'],
    [463,250,1,1,green],[590,217,2,0,ink]
  ];
  cells.forEach(([x,y,col,row,color],i)=>{
    const join=ease(t,47+i*.15,61+i*.6);
    const size=27*ease(t,45+i*.6,52+i*.5)+12*join;
    box(p,mix(x,481+39*col,join),mix(y,124+39*row,join)-tilt*330,size,size,color);
  });
}

function capital(p,t,w,h){
  const [left,right]=pose(t,[[83,-100,558],[90,171,320],[95,232,252],[100,240,240],
    [111,240,240],[115,70,410],[120,-200,680]]);
  if(t<122){
    const guides='#48424725';
    for(const x of [93,320,547]) rule(p,x,40,x,440,guides);
    for(const y of [83,397]) rule(p,0,y,640,y,guides);
    for(const y of [83,397]) rule(p,93,y,547,480-y,guides);
    p.strokeStyle=guides;
    p.beginPath(); p.arc(320,240,157,0,Math.PI*2); p.stroke();
    const reach=98*ease(t,84,94)*(1-ease(t,113,118));
    box(p,320-reach,225,2*reach,30,green);
    text(p,'9',109,left,378,'#090a09','center',184,0);
    text(p,'4',525,right,378,'#090a09','center',192,0);
  }else{
    const fly=1-ease(t,124,135);
    const vanish=ease(t,137,142);
    const x=fly*w*.94;
    p.globalAlpha=1-vanish;
    p.filter=fly>.05?'blur('+fly*5+'px)':'none';
    text(p,'9-4 at',203+x,218,42,paper,'right');
    text(p,'the studio',203+x,263,42,paper,'right');
    text(p,'and',435+x,218,42,paper);
    text(p,'beyond',435+x,263,42,green);
  }
}

function helping(p,t){
  const [x,y,size,angle]=pose(t,[
    [224,-285,219,158,-.39],[230,16,159,88,-.23],[236,77,114,62,-.09],
    [241,170,35,51,.01],[246,274,10,39,.056],[253,242,-44,34,-.035],[259,143,-192,48,-.12]
  ]);
  p.save();
  p.translate(x,y); p.rotate(angle); p.transform(1,0,-.12*ease(t,240,254),1,0,0);
  ['Helping hand for','founders and brands','through every step of','their journey.'].forEach((line,i)=>{
    let dx=0;
    for(const word of line.split(' ')){
      const progress=ease(t,222+i*3+dx/size*.58,228+i*3+dx/size*.58);
      p.globalAlpha=Math.min(1,progress*1.6);
      text(p,word,dx,size*i+size*(1-progress)*.45,size,progress>.79?ink:green);
      p.font=size+'px Arial';
      dx+=p.measureText(word).width-size*.06*word.length+size*.23;
    }
  });
  p.restore();
  if(t<236) return;
  const [cx,cy,side,rotate]=pose(t,[[236,142,605,309,-.24],[241,240,426,224,-.06],
    [248,301,319,197,.09],[255,291,278,216,.09],[258,292,278,278,.035],[262,320,293,760,-.07]]);
  if(t<262){
    p.save();p.translate(cx,cy);p.rotate(rotate);
    box(p,-side/2,-side/2,side,side,green);p.restore();
  }
  const appear=ease(t,239,247)*(1-ease(t,255,260));
  p.globalAlpha=appear;
  p.save();
  p.translate(152-(t-247)*2,211-(t-247)*2); p.transform(1,.032,-.14,1,0,0);
  ['We partner with funded','startups, growing businesses,','and established organizations',
    'that see design as an important','part of their next step.'].forEach((line,i)=>text(p,line,0,i*12,11,ink,'right'));
  p.restore();
  text(p,'WHAT WE HELP WITH',85,37,5,ink,'left',0,0);
  p.translate(465-7*(t-246),346-5*(t-246)); p.rotate(.092);
  box(p,-12,0,3,3,green);
  ['Our work takes us into','industries with very different','audiences, products,','and challenges.']
    .forEach((line,i)=>text(p,line,i===0?26:0,i*18,18));
}

export function continuation(p,frame,w,h){
  const t=frame-600;
  p.save();
  if(t<83) expression(p,t,w,h);
  else if(t<139) capital(p,t,w,h);
  else if(t>=224 && t<262) helping(p,t);
  else if((t>=174 && t<224) || (t>=364 && t<573)) archive(p,t,w,h);
  else if(t>=573) closing(p,t,w,h);
  p.restore();
}
