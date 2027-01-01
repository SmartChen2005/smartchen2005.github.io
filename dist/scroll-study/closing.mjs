import { ease, green, ink, mix, paper, pose, rad } from './motion.mjs';
import { text, letters, rule, box } from './typekit.mjs';

function statement(p,t,h){
  const enter=1-ease(t,573,584);
  const shrink=ease(t,591,600);
  const exit=ease(t,603,613);
  const [length]=pose(t,[[573,97],[580,434],[590,413],[596,107],[599,0]]);
  const gap=91-43*shrink+35*enter;
  const center=320;
  const size=85-9*shrink;
  const span=288-49*shrink+43*enter;
  const half=48-19*shrink;
  const lift=Math.min(1.45,h/480);
  for(const [i,word] of ['WE','MAKE','THE','NEW'].entries()){
    const top=i<2, left=i%2===0;
    const sign=top?-1:1;
    const a=left?center-span:center+half-(i===1?63:17)*shrink;
    const b=left?center-half-(i===0?57:25):center+span;
    const y=240+sign*gap*lift;
    const shape=j=>[0,sign*lift*(enter*(53+27*Math.sin(j*3+t+i))+
      exit*(245+(left?1:-1)*69-j*28))+Math.sin(t*.53+j+i)*3*(1-shrink)];
    letters(p,word,a,b,y,size,ink,shape,-.052);
    if(i===3) box(p,b+2,y+size*.38+shape(2)[1],11,11,green);
  }
  if(length>0) box(p,320-length/2,240-length*.026,length,length*.052,green);
}

function founded(p,t,w,h){
  const color='#bcc4c1';
  const line='#524a502f';
  if(t>=637){
    for(const x of [24,320,616]) rule(p,x,240-h/2,x,240+h/2,line);
    for(const y of [168,312]) rule(p,320-w/2,y,320+w/2,y,line);
  }
  const [spread,size,dx]=pose(t,[
    [612,216,216,87],[619,216,171,80],[629,145,143,7],[635,37,139,0],
    [641,2,139,0],[655,0,139,0],[706,0,147,0]
  ]);
  p.save();
  const opening=1-ease(t,701,710);
  p.beginPath();p.rect(320-w/2,240-76*opening,w,152*opening);
  if(t>=701) p.clip();
  const s=size/139;
  p.translate(320,240);p.scale(s,s);
  const lag=1-ease(t,612,631);
  letters(p,'EST.',-274-dx,-40-dx,spread,99,color,i=>[0,lag*(-25+i*18)]);
  letters(p,'2007',-21+dx,275+dx,-spread,99,'#dedfdb',i=>[0,lag*(40-i*22)]);
  p.restore();
  if(t>651) {
    p.globalAlpha=ease(t,651,663)*(1-ease(t,704,714));
    text(p,'kreativa°',320,381,11,'#fafafa','center',0,-.045,700);
    p.globalAlpha=1;
  }
  if(t<626) return;
  p.translate(320,222-13*ease(t,674,703)+31*ease(t,706,717));
  p.rotate(-.088);
  const l=mix(w*.63,0,ease(t,709,718));
  const r=mix(w*.63,208,ease(t,709,718));
  const thick=1+15*ease(t,628,657)-14*ease(t,708,718);
  const gap=(1-ease(t,626,635))*132;
  for(const side of [-1,1]){
    const edge=side<0?-l:gap;
    box(p,edge,-thick/2,side<0?l-gap:r-gap,thick,green);
  }
  if(t<635) return;
  const slogan='LOOKING FOR A PARTNER FOR YOUR NEXT PROJECT?    WE’D LOVE TO HEAR FROM YOU.';
  const split=ease(t,643,669)*(1-ease(t,673,684));
  p.beginPath();p.rect(-l,-thick/2,l+r,thick);p.clip();
  p.globalAlpha=1-ease(t,700,710);
  for(const s of [-1,1]){
    if(s<0 && !split) continue;
    p.save();p.translate(0,s*split*thick*.27);
    p.transform(1,0,.18*s,1-.57*split,0,0);
    for(let x=-w-450;x<w+450;x+=392){
      const u=x+((t-632)*3.4)%392;
      text(p,slogan,u,0,7.4,ink,'left',327,0,700);
      text(p,'✳',u+358,0,11,ink);
    }
    p.restore();
  }
}

// Clock hub, two hands and sweep angle (unwrapped degrees), then radius.
const dial=[
  [713,320,240,-5,-5,-5,212],[723,320,240,-1,-1,-1,212],
  [728,286,245,16,16,5,225],[732,243,255,34,34,11,252],
  [735,211,260,55,55,19,282],[740,171,272,72,72,43,329],
  [744,179,276,85,86,56,364],[747,205,274,118,128,69,384],
  [750,239,270,185,199,91,400],[752,263,259,223,238,110,415],
  [755,297,248,268,279,142,418],[757,322,238,291,307,165,420],
  [760,357,229,328,346,197,420],[762,366,216,353,373,217,417],
  [765,397,202,387,409,242,400],[768,423,197,417,441,266,385],
  [770,438,192,436,460,280,365],[773,456,186,461,484,298,346],
  [775,465,181,475,500,309,338],[778,483,175,494,519,324,322],
  [780,475,180,504,534,333,312],[782,487,178,515,551,343,302],
  [785,469,186,532,591,359,287],[787,461,190,544,623,373,279],
  [790,447,196,562,654,399,268],[795,410,210,590,682,440,260],
  [800,369,222,589,692,455,250],[805,336,235,580,687,458,225],
  [810,320,240,574,682,456,212],[818,320,240,576,680,456,212],
  [821,313,240,612,712,483,216],[823,303,239,686,778,540,222],
  [825,290,240,757,840,596,232],[827,275,238,809,896,644,248],
  [829,245,243,843,935,687,292],[831,212,248,870,959,722,339],
  [833,187,254,890,974,744,376],[836,164,259,912,991,764,424]
];

function clock(p,t,w,h){
  const [x,y,a,b,c,r]=pose(t,dial);
  const end=t>=833;
  const tint=end?ink:'#38dc60';
  const appear=ease(t,711,723);
  const streak=ease(t,724,746)*(1-ease(t,774,805));
  const portrait=Math.min(1.4,h/480);
  p.translate(320,240);p.scale(portrait,portrait);p.translate(-320,-240);
  if(t>786){
    for(const u of [25,615]) rule(p,u,-h,u,h,'#736c7240');
    for(const v of [28,452]) rule(p,-w,v,w+640,v,'#736c7240');
  }
  p.translate(x,y);
  p.save();
  const edge=ease(t,744,752);
  p.scale(1-.69*ease(t,724,747)*(1-ease(t,751,767)),1);
  p.strokeStyle=tint;
  for(let i=0;i<4;i++){
    p.globalAlpha=(.2+.8*appear)*(i===0?.57:streak*.115);
    p.lineWidth=i===0?.64:.43;
    p.beginPath();p.arc(0,0,r-i*16,-1.35-edge*.6,
      1.5*ease(t,712,727)+3.5*ease(t,747,754));p.stroke();
  }
  p.restore();
  const settle=ease(t,784,811);
  const grow=ease(t,818,836);
  const hand=(angle,len,weight,alpha)=>{
    const dx=len*Math.cos(angle*rad), dy=len*Math.sin(angle*rad);
    p.globalAlpha=alpha;
    rule(p,0,0,dx,dy,tint,weight);
  };
  for(const [angle,len,width] of [[a,mix(.82,.48,settle)+grow*.38,3.6],
    [b,mix(.96,.66,settle)+grow*.25,3.8],[c,.98-.33*settle+.375*grow,1.16]]){
    const length=r*len*(width===1.16?1:ease(t,719,729));
    if(streak && width>2){
      for(let j=1;j<=16;j++) hand(angle-j*1.25,length,width+j*.36,streak*(17-j)*.005);
    }
    hand(angle,length,width*(1+streak*.57+grow*.3),
      (width===1.16?ease(t,713,718):appear)*(1-.32*streak));
  }
}

export function closing(p,t,w,h){
  if(t<612) statement(p,t,h);
  else {
    if(t<718){p.save();founded(p,t,w,h);p.restore();}
    if(t>=711) clock(p,t,w,h);
  }
}
