import { ink } from './motion.mjs';

export function box(p,x,y,w,h,color){
  p.fillStyle=color;
  p.fillRect(x,y,w,h);
}

export function rule(p,x,y,u,v,color,weight=.5){
  p.strokeStyle=color;
  p.lineWidth=weight;
  p.beginPath();
  p.moveTo(x,y);
  p.lineTo(u,v);
  p.stroke();
}

// Measured caps preserve the spacing of the reference across platforms.
export function text(p,word,x,y,size,color=ink,align='left',width=0,tracking=-.06,weight=400){
  p.save();
  p.font=weight+' '+size+'px Arial, sans-serif';
  p.letterSpacing=tracking*size+'px';
  p.textAlign=align;
  p.fillStyle=color;
  p.translate(x,y);
  if(width) p.scale(width/Math.max(1,p.measureText(word).width),1);
  p.fillText(word,0,size*.35);
  p.restore();
}

export function letters(p,word,left,right,y,height,color,offset,tracking=-.055){
  p.save();
  p.font='100px Arial, sans-serif';
  p.letterSpacing='0px';
  const advances=Array.from(word,c=>p.measureText(c).width);
  const gap=tracking*100;
  const unit=(right-left)/(advances.reduce((a,b)=>a+b,0)+gap*(word.length-1));
  let x=left;
  advances.forEach((advance,i)=>{
    const [dx=0,dy=0,scale=1,tint=color]=offset(i);
    text(p,word[i],x+dx,y+dy,height*scale/.7,tint,'left',advance*unit,0);
    x+=(advance+gap)*unit;
  });
  p.restore();
}
