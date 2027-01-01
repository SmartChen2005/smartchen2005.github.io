import { mark } from './emblem.mjs';
import { green, ink, chalk, rad, ease, ramp, pose } from './motion.mjs';

const ticks = [
  [0,173,257,181,260,32,370],[2,173,257,181,260,32,370],
  [4,174,266,201,290,59,390],[6,201,269,206,307,74,402],
  [8,217,269,207,309,78,415],[12,262,248,211,317,89,430],
  [16,325,216,213,320,97,433],[20,374,190,218,325,103,420],
  [24,413,181,225,328,109,399],[28,438,174,235,345,127,370],
  [30,425,178,242,364,155,340],[34,380,199,269,395,214,255],[45,320,240,320,422,255,212]
];

function line(p,x,y,u,v,width=1) {
  p.lineWidth=width; p.beginPath(); p.moveTo(x,y); p.lineTo(u,v); p.stroke();
}

function circle(p,x,y,r,width=.5) {
  p.lineWidth=width; p.beginPath(); p.arc(x,y,r,0,Math.PI*2); p.stroke();
}

function star(p,x,y,size,angle) {
  p.save(); p.translate(x,y); p.rotate(angle*rad); p.strokeStyle=green;
  p.shadowColor=green; p.shadowBlur=6;
  for(let i=0;i<4;i++){
    line(p,-size,0,size,0,Math.min(4,size*.153));
    p.rotate(Math.PI/4);
  }
  p.restore();
}

function construction(p,x,y,alpha,span) {
  p.save();
  p.strokeStyle='white';
  p.globalAlpha=alpha*.3;
  const dx=320-x,dy=240-y;
  for(const sign of [-1,1]){
    line(p,320+sign*dx,-span,320+sign*dx,span,.33);
    line(p,-span,240+sign*dy,span,240+sign*dy,.33);
    line(p,320-span,240-sign*span*dy/dx,320+span,240+sign*span*dy/dx,.22);
    for(const other of [-1,1]){
      const u=320+sign*dx,v=240+other*dy;
      p.globalAlpha=alpha*.84;
      line(p,u-3,v,u+3,v,.5); line(p,u,v-3,u,v+3,.5);
      p.globalAlpha=alpha*.3;
    }
  }
  circle(p,320,240,dy,.25);
  p.restore();
}

function rosette(p,f,span) {
  const turn=(f-192)*1.15;
  p.fillStyle=chalk;
  p.fillRect(-span,-span,span+320,2*span);
  for(const light of [false,true]){
    p.save();
    p.beginPath(); p.rect(light?320:320-span,-span,span,span*2); p.clip();
    p.fillStyle=p.strokeStyle=light?chalk:ink;
    for(let i=0;i<12;i++){
      p.save(); p.translate(320,240); p.rotate((i*30+turn+4)*rad); p.translate(135,0);
      if(light){
        circle(p,0,0,65,6.4);
        p.scale(.61,.55); mark(p);
      }else{
        p.beginPath(); p.ellipse(0,0,67,30,0,0,Math.PI*2); p.fill();
      }
      p.restore();
    }
    p.restore();
  }
  p.save(); p.globalAlpha=.18; p.strokeStyle=ink;
  circle(p,320,240,205);
  line(p,23,-span,23,span,.5);
  for(const y of [35,445]){
    line(p,-span,y,320,y,.6);
    line(p,320,240,320-span,240+(y-240)/297*span,.5);
  }
  p.restore();
}

export function draft(p,f,w,h) {
  const span=w+h;
  p.clearRect(320-w/2,240-h/2,w,h);
  if(f<46){
    const [x,y,a,b,c,r]=pose(f,ticks);
    p.save(); p.strokeStyle=ink; p.globalAlpha=(1-ramp(f,32,46))*.27;
    const left=320-w*.46,top=240-h*.44;
    for(const u of [left,640-left]) line(p,u,-span,u,span,.45);
    for(const v of [top,480-top]) line(p,-span,v,span,v,.45);
    circle(p,x,y,r,.54);
    p.globalAlpha=1-ease(f,30,44);
    for(const [angle,width,length] of [[a,5,r*.9],[b,5,r],[c,1.7,r*1.025]]){
      line(p,x,y,x+Math.cos(angle*rad)*length,y+Math.sin(angle*rad)*length,width);
    }
    p.restore();
  }
  if (f>=135 && f<162) {
    const size = pose(f,[[135,14],[141,47],[155,25],[162,0]])[0];
    star(p,320,240,size,(f-135)*3);
  }
  if (f>=161 && f<192) {
    const zoom=ease(f,161,186);
    construction(p,26+zoom*21,36+zoom*12,ease(f,161,171),span);
  }
  if (f>=192 && f<218) rosette(p,f,span);
  if (f>=192 && f<245) star(p,320,240,34-12*ease(f,220,238),24+(f-192)*1.88);
}
