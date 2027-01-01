import { green, ink, paper, ease, pose, mix } from './motion.mjs';
import { text, rule, box } from './typekit.mjs';

// The photographs are independent stills, each cropped to a single project.
const works=[
  ['hence','HENCE'],['endurosat','ENDUROSAT'],['coast','APARTMANIJA.HR'],
  ['hydrosat','HYDROSAT'],['kodilion','KODILION'],['watt','WATT'],
  ['print',''],['stationery',''],['campaign',''],['bike','']
].map(([name,label])=>{
  const image=new Image();
  image.src='./'+name+'.webp';
  return {image,label};
});

export const tilesReady=Promise.all(works.map(work=>work.image.decode()));

function projects(p,t,w,h){
  const [left,top,s,stagger]=pose(t,[
    [174,110,193,344,67],[177,81,144,323,48],[182,47,93,301,12],
    [186,36,93,292,0],[201,36,93,292,0],[205,16,8,264,40],
    [208,11,-23,232,49],[212,18,-23,203,16],[216,23,-19,193,3],[223,23,-25,193,0]
  ]);
  const travel=ease(t,201,216);
  const zoom=Math.min(1.32,h/480);
  p.translate(320,240);p.scale(zoom,zoom);p.translate(-320,-240);
  const step=s+(10-3*travel);
  const x0=left+(w-640)*.12*(1-travel);
  const reveal=ease(t,199,213);
  for(let i=0;i<9;i++){
    const col=i%3,row=Math.floor(i/3);
    const x=x0+step*col, y=top+stagger*col+row*s*(1.15-.025*travel);
    if(x>320+w/2 || y>240+h/2) continue;
    const work=works[i];
    if(!work.image.naturalWidth) continue;
    p.save();
    p.translate(x,y);
    p.globalAlpha=i===0?1:.57+.43*reveal;
    p.beginPath(); p.rect(0,0,s,s); p.clip();
    if(i===0 && t<184) p.drawImage(works[9].image,0,0,s,s);
    if(i===0) {
      const wipe=ease(t,178,184);
      p.beginPath(); p.rect(0,0,s,wipe*s);p.clip();
      const shift=(1-ease(t,181,201))*.165;
      p.drawImage(work.image,-s*shift,-shift*s*.92,s*(1+shift),s*(1+shift));
    }else{
      const dy=i===3?s*.15:0;
      p.drawImage(work.image,0,dy,s,i>=6?s*.36:i===3?s*.73:s);
    }
    p.restore();
    text(p,work.label,x,y+s+12,6.8-2.2*travel,paper,'left',0,-.015);
  }
  text(p,'SELECTED WORK     ↗',x0,top-21,6.6,paper,'left',0,-.02);
  if(t>=175 && t<203){
    const [x,y]=pose(t,[[175,42,294],[181,41,330],[190,115,285],[196,243,284],[202,274,310]]);
    p.save();p.translate(x,y);p.rotate(-.13*ease(t,189,195));
    p.globalAlpha=1-ease(t,196,202);
    const length=108*ease(t,175,182);
    box(p,0,0,length,13,green);
    p.beginPath();p.rect(0,0,length,13);p.clip();
    text(p,'VIEW WORK     ✳     VIEW WORK     ✳     VIEW WORK',-2*(t-178),6.5,7,ink,'left',0,0,600);
    p.restore();
  }
}

const awards=[
  ['AWWWARDS','1x','Site Of The Day','#c31132','SOTD'],
  ['FWA','1x','Site Of The Day','#ae903c','FWA'],
  ['CSSDA','4x','Website Of The Day','#302452','WOTD'],
  ['AWWWARDS','7x','Honourable Mention','#10b997','HM'],
  ['CSSDA','5x','Innovation Design Award','#9a1520','INNO\nVATION'],
  ['CSSDA','5x','UI Design Award','#2f2b90','UI']
];
function awardsList(p,t,w,h){
  const [rowHeight,center,top]=pose(t,[
    [364,92,48,184],[366,70,100,177],[370,54,274,146],[375,50,320,143],
    [381,50,320,144],[386,50,320,107],[390,51,320,58],[395,86,94,-62],
    [400,118,21,-291],[413,118,21,-291]
  ]);
  const active=t<375?0:t<384?1:t<389?2:t<398?3:4;
  const s=rowHeight/50;
  p.translate(320,240);p.scale(1,Math.min(1.17,h/480));p.translate(-320,-240);
  const right=630-10*ease(t,366,370);
  const left=right-s*600;
  const line='#393336';
  for(const x of [left,center-64*s,right]) rule(p,x,-h,x,h+240,line);
  awards.forEach(([studio,count,title,tint,mark],index)=>{
    if(t>=400 && index<3) return;
    const y=top+index*rowHeight;
    const focus=index===active;
    const color=focus?ink:'#c3c4c4';
    if(focus){
      box(p,left,y,s*600,rowHeight,'#bdc7c2');
      p.save();
      p.translate(right-rowHeight,y);
      box(p,0,0,rowHeight,rowHeight,tint);
      p.beginPath();p.rect(0,0,rowHeight,rowHeight);p.clip();
      const shift=ease(t,[364,375,384,389,398][index], [375,384,389,398,413][index]);
      for(const k of [-1,0,1]){
        const x=(.54+k*.65-.51*shift)*rowHeight;
        box(p,x-rowHeight*.25,x-rowHeight*.31,rowHeight*.5,rowHeight*.62,'#ffffff33');
        mark.split('\n').forEach((part,i)=>text(p,part,x,x+(i-.3)*6*s,6*s,'#fff','center',0,-.055,700));
      }
      p.restore();
    }
    rule(p,left,y,right,y,line,.45);
    const cy=y+rowHeight/2;
    text(p,studio,left+31*s,cy,9*s,color,'left',0,-.015);
    text(p,count,center+3*s,cy,14*s,color);
    text(p,title,center+34*s,cy,14*s,color);
  });
  rule(p,left,top+rowHeight*6,right,top+rowHeight*6,line);
}

const principles=[
  [['Grow','by being','responsible'],['Always move','forward.']],
  [['Stay sharp','and','bright'],['Knowledge','equals wealth.']],
  [['Understand','by','listening'],['Don’t be afraid','of change —','embrace it.']],
  [['Know better','to do','better'],['Know what','you’re doing.']],
  [['We’re','in it','together'],['The bonds we create','can last a lifetime.']]
];

// Camera position in an infinite, staggered grid. Each cell has its own copy,
// crosshair and registration square. The drifting columns align at each stop.
const camera=[
  [414,0,0,640,428],[427,0,0,640,428],[432,0,-.04,600,411],
  [440,0,0,386,324],[450,0,0,382,320],[458,-1,0,365,311],
  [467,-1,0,365,311],[475,-.3,.78,200,178],[480,0,1,179,172],
  [488,0,1,170,155],[496,.5,1,172,159],[505,.5,1,173,156],
  [510,0,1,199,197],[518,-1,1,365,312],[527,-1,1,365,312],
  [535,.6,.28,380,317],[540,1,0,384,321],[547,1,0,384,321],
  [552,1,0,468,374],[559,1,0,608,418],[573,1,0,640,428]
];
function principlesGrid(p,t,w,h){
  const [cx,cy,dx,dy]=pose(t,camera);
  const scale=dx/640;
  const wide=Math.min(1.15,w/640), tall=Math.min(1.43,h/480);
  const shift=ease(t,424,439)*(1-ease(t,546,562));
  const travel=ease(t,484,493)*(1-ease(t,501,513));
  const color='#e8e8e5';
  const strideX=dx*wide,strideY=dy*tall;
  const cols=Math.ceil(w/strideX/2)+1, rows=Math.ceil(h/strideY/2)+1;
  for(let i=-cols-1;i<=cols+1;i++){
    const offset=Math.sin(i*1.7+t*.39)*travel*.29;
    for(let j=-rows;j<=rows+1;j++){
      const x=320+(i-cx-.5)*strideX;
      const y=240+(j-cy-.5+offset)*strideY;
      if(x>320+w/2 || x+strideX<320-w/2 || y>240+h/2+55 || y+strideY<240-h/2-55) continue;
      const index=(2*j-i+50)%5;
      const closeUp=1-ease(t,428,437)+ease(t,551,560);
      const center=j===0 && i===(t<500?0:1);
      const [title,sub]=principles[index];
      p.save();
      p.translate(x,y);
      const marker=16*scale;
      box(p,-marker,-marker,marker,marker,green);
      rule(p,-marker,0,marker,0,paper,.47);
      rule(p,0,-marker,0,marker,paper,.47);
      if(!center) p.globalAlpha=1-closeUp;
      const left=26*scale;
      text(p,'/0'+(index+1),left,51*scale,72*scale,color);
      const smallY=mix(119*scale,strideY-61*scale,shift);
      sub.forEach((line,k)=>text(p,line,left,smallY+k*19*scale,19*scale,color));
      const font=99*scale;
      const base=mix(strideY/2-54*scale,72*scale,shift);
      title.forEach((line,k)=>text(p,line,strideX-31*scale,base+k*font*.96,font,color,'right',0,-.064));
      p.restore();
    }
  }
}

export function archive(p,t,w,h){
  if(t<224) projects(p,t,w,h);
  else if(t<414) awardsList(p,t,w,h);
  else principlesGrid(p,t,w,h);
}
