import { T, box, cylinder, sphere, torus, tube, batch, mesh, toon, loft } from './home-motor-geometry.mjs?rev=20261231-coachwork';
import { roundFace, skinPoint, surfaceSeam, bonnetPoint } from './home-motor-curves.mjs?rev=20261231-coachwork';
const PI=Math.PI,TAU=PI*2;
const lineTube=(parent,points,material,r=.012)=>mesh(parent,tube(points,r),material);
const glassPanel=(parent,points,glass,trim,r)=>roundFace(parent,points,glass,{radius:.055,stroke:trim,width:r});
// Follow the swept face in both directions, including the outer return of each lamp.
function faceRing(parent,material,depth,cx,cy,rx,ry,width,lift=.018){
  const points=Array.from({length:32},(_,i)=>{
    const angle=TAU*i/32,x=cx+rx*Math.cos(angle),y=cy+ry*Math.sin(angle);
    return [x,y,depth(x,y)+lift];
  });
  return mesh(parent,tube(points,width,true),material);
}
function wheel(side,M,mini){
  const group=new T.Group();group.name='volumetric-wheel';group.userData={width:.26,radius:.357};
  const profile=[[.245,-.13],[.31,-.127],[.348,-.09],[.357,-.04],[.357,.04],[.348,.09],[.31,.127],[.245,.13]].map(p=>new T.Vector2(...p));
  const tire=new T.LatheGeometry(profile,48);tire.rotateZ(PI/2);mesh(group,tire,M.rubber).name='tire-barrel';
  const b=batch(group);
  for(const x of [-.115,.115]){
    b.add(torus(.307,.012),M.rubber,[x,0,0],[0,PI/2,0]);
    b.add(torus(.27,.014),M.alloy,[x,0,0],[0,PI/2,0]);
  }
  b.add(cylinder(.245,.015,40),M.disc,[side*.07,0,0],[0,0,PI/2]);
  b.add(new T.CylinderGeometry(.245,.245,.09,32,1,true),M.darkMetal,[side*.1,0,0],[0,0,PI/2]);
  b.add(torus(.242,.009),M.alloy,[side*.13,0,0],[0,PI/2,0]);
  for(let i=0;i<5;i++){
    const a=TAU*i/5;
    for(const split of (mini?[-.16,.16]:[-.072,.072])){
      const r=.143,angle=a+split;
      b.add(box(.027,.205,mini?.028:.019),M.alloy,[side*.128,Math.cos(angle)*r,Math.sin(angle)*r],[angle,0,0]);
    }
    b.add(cylinder(.017,.018,10),M.chrome,[side*.14,Math.cos(a)*.061,Math.sin(a)*.061],[0,0,PI/2]);
    for(let j=0;j<4;j++){
      const angle=a+j*.15;b.add(cylinder(.006,.017,6),M.darkMetal,[side*.083,Math.cos(angle)*.19,Math.sin(angle)*.19],[0,0,PI/2]);
    }
  }
  b.add(cylinder(.047,.033,20),M.chrome,[side*.135,0,0],[0,0,PI/2]);
  b.add(cylinder(.031,.035,20),M.badge,[side*.14,0,0],[0,0,PI/2]);
  // Keep a continuous tyre surface. Separate tread blocks strobe at road speed.
  return b.finish();
}
export function createMotorCar(kind){
  const mini=kind==='mini',root=new T.Group();root.name=mini?'MINI Cooper S F56':'BMW Z4 E85 Roadster';
  root.userData={kind,paint:mini?'black':'silver',wheelWidth:.26,tireRadius:.333};
  const M={paint:toon(mini?'#242424':'#c2c2c2'),roof:toon('#181818'),chrome:toon('#eeeeee'),alloy:toon('#c6c6c6'),
    darkMetal:toon('#484848'),rubber:toon('#101010'),disc:toon('#909090'),red:toon('#666666'),
    black:toon('#121212'),interior:toon('#303030'),seat:toon('#414141'),badge:toon('#999999'),white:toon('#ffffff'),lamp:new T.MeshBasicMaterial({color:'#ffffff'}),tail:new T.MeshBasicMaterial({color:'#888888'})};
  M.glass=new T.MeshPhongMaterial({color:'#727272',transparent:true,opacity:.62,shininess:70,side:T.DoubleSide,depthWrite:true});
  M.black.side=T.DoubleSide;
  const wheels=mini?[-1.31,1.19]:[-1.29,1.21];
  // The MINI carries its shoulders up to the glass. The E85 has a much
  // lower cowl with a raised ridge over each wheel and a pinched waist.
  const bodyProfile=[[1,.51],[.997,.73],[.97,.87],[.92,.96],[.82,.995],[.68,1],[.43,1],[0,1],[-.43,1],[-.68,1],[-.82,.995],[-.92,.96],[-.97,.87],[-.997,.73],[-1,.51],[-.985,.23],[-.94,.075],[-.78,.01],[0,0],[.78,.01],[.94,.075],[.985,.23]];
  const stations=mini?[
    [-1.91,.775,1.005],[-1.78,.84,1.04],[-1.31,.875,1.055],[-.65,.868,1.045],
    [.22,.866,1.035],[.76,.87,1.025],[1.2,.875,1.005],[1.58,.865,.97],[1.85,.838,.93],[1.99,.785,.89]
  ]:[
    [-2.075,.788,.944],[-1.91,.858,.931],[-1.34,.89,.914],[-.84,.875,.907],
    [-.26,.853,.88],[.32,.851,.936],[.86,.88,.919],[1.24,.895,.884],[1.66,.88,.837],[1.93,.842,.788],[2.105,.805,.758]
  ];
  const bell=v=>Math.exp(-v*v);
  const relief=(x,y,z,py)=>{
    const flank=bell((Math.abs(x)-.665)/.195)*Math.max(0,(py-.68)/.32);
    const front=bell((z-(mini?1.88:1.48))/.73),rear=bell((z+1.28)/.57);
    const crown=flank*(mini?.149*front:.122*front+.092*rear-.057*bell((z+2.075)/.182));
    const tuck=(.073*bell((z-nose)/.45)+.079*bell((z-tail)/.39))*Math.max(0,1-py*2.8)*x;
    const hollow=mini?0:-Math.sign(x)*.052*bell((z+.2)/.84)*bell((y-.56)/.153);
    return [hollow-tuck,crown];
  };
  // Share the bumper section with bezels, lights, badges and the bonnet seams.
  const nose=stations.at(-1)[0],tail=stations[0][0];
  const frontZ=(x,y=.52)=>nose-(mini?.18:.247)*x*x-.28*x**6
    -(mini?1.03:1.62)*Math.max(0,y-.655)**2-1.18*Math.max(0,.43-y)**2;
  const rearZ=(x,y=.52)=>tail+(mini?.115:.187)*x*x+.31*x**6+(mini?.24:-.46)*Math.max(0,y-.68)**2+1.65*Math.max(0,.445-y)**2;
  const depth=(x,y,z)=>z+(frontZ(x,y)-nose)*Math.max(0,(z-.95)/(nose-.95))**2
    +(rearZ(x,y)-tail)*Math.max(0,(z+.94)/(tail+.94))**2;
  const shell=loft(stations.map(s=>[...s,mini?.17:.15]),{rings:110,steps:8,wheelArches:wheels,cockpit:!mini,profile:bodyProfile,smoothProfile:true,depth,relief,archRadius:.38,archCenter:.333});
  mesh(root,shell,M.paint).name='curved-body-with-wheel-arches';
  const frontSurface=p=>{p.z=frontZ(p.x,p.y)+.018;return p;},rearSurface=p=>{p.z=rearZ(p.x,p.y)-.018;return p;};
  const skin=(side,y,z)=>skinPoint(shell,side,y,z);
  const b=batch(root);
  b.add(box(1.5,.13,2.2),M.black,[0,.22,0]);
  // Sills, bumpers, arch lips and actual fixed brake calipers.
  for(const side of [-1,1]){
    lineTube(root,[[side*.82,.24,.74],[side*.865,.215,0],[side*.83,.25,-.79]],mini?M.black:M.paint,.016);
    for(const z of wheels){
      b.add(torus(.38,mini?.014:.008,PI),mini?M.black:M.paint,[side*.89,.333,z],[0,PI/2,0]);
      b.add(box(.065,.17,.11),M.red,[side*(mini?.76:.78),.445,z+.18]);
      const w=wheel(side,M,mini);w.scale.set(1,.333/.357,.333/.357);w.position.set(side*(mini?.741:.752),.333,z);w.userData.radius=.333;root.add(w);
    }
    const door=mini?[[1.012,.54],[.925,.566],[.326,.49],[.287,.35],[.29,-.696],[.372,-.761],[1.012,-.75]]
      :[[.888,.204],[.728,.205],[.352,.112],[.294,-.04],[.306,-.711],[.43,-.89],[.823,-.977],[.923,-.95]];
    surfaceSeam(root,shell,side,door,M.darkMetal,.006).name=mini?'f56-curved-door-seam':'e85-curved-door-seam';
    const handle=skin(side,mini?.925:.817,mini?-.563:-.758);
    const grip=mesh(root,sphere(.06),M.chrome,handle);grip.scale.set(.27,.31,1.42);
    const mirrorZ=mini?.41:.055,mirrorY=mini?1.095:1.0;
    const mirror=mesh(root,sphere(.115),M.paint,[side*.972,mirrorY,mirrorZ]);mirror.scale.set(1,.65,.78);
    lineTube(root,[[side*.821,mirrorY-.085,mirrorZ+.045],[side*.906,mirrorY-.063,mirrorZ],[side*.934,mirrorY,mirrorZ]],M.black,.019);
    if(mini){
      surfaceSeam(root,shell,side,[[.762,1.1],[.797,.882],[.78,.596],[.736,.575],[.714,.841]],M.chrome,.006,true);
    }else{
      surfaceSeam(root,shell,side,[[.918,1.26],[.845,.842],[.705,.58],[.497,.238],[.333,-.195],[.304,-.619]],M.darkMetal,.006).name='e85-flame-surface-crease';
      surfaceSeam(root,shell,side,[[.466,.824],[.705,.58],[.807,.207],[.898,-.524],[.951,-1.18]],M.darkMetal,.005);
      const badge=skin(side,.705,.58);
      b.add(cylinder(.055,.024,24),M.badge,badge,[0,0,PI/2]);
      b.add(torus(.048,.005),M.chrome,[badge[0]+side*.015,badge[1],badge[2]],[0,PI/2,0]);
    }
  }
  if(mini){
    // The roof overhangs the upright hatch. Keep the window band continuous
    // around the rear corners, with the B pillar aligned to the door shut.
    const roofGeometry=loft([[-1.63,.665,1.438,1.395],[-1.43,.708,1.469,1.41],[-.6,.726,1.48,1.42],[.192,.709,1.466,1.409],[.346,.666,1.439,1.386]],{rings:48,steps:6,smoothProfile:true,profile:[[1,.35],[.96,.85],[.65,1],[0,1],[-.65,1],[-.96,.85],[-1,.35],[-.8,0],[0,0],[.8,0]]});
    mesh(root,roofGeometry,M.roof).name='f56-roof';
    glassPanel(root,[[-.674,1.425,.325],[.674,1.425,.325],[.801,1.025,.766],[-.801,1.025,.766]],M.glass,M.black,.013);
    glassPanel(root,[[-.661,1.42,-1.594],[.661,1.42,-1.594],[.75,1.029,-1.855],[-.75,1.029,-1.855]],M.glass,M.black,.012);
    const spoiler=loft([[-1.797,.65,1.451,1.42],[-1.675,.698,1.47,1.401],[-1.492,.69,1.461,1.413]],{rings:32});
    mesh(root,spoiler,M.roof).name='f56-hatch-spoiler';
    lineTube(root,[[-.24,1.424,-1.797],[0,1.421,-1.804],[.24,1.424,-1.797]],M.tail,.008);
    for(const side of [-1,1]){
      glassPanel(root,[[side*.674,1.425,.325],[side*.69,1.422,.306],[side*.805,1.036,.705],[side*.801,1.025,.766]],M.roof,M.black,.008);
      glassPanel(root,[[side*.695,1.424,-1.487],[side*.69,1.422,.306],[side*.805,1.036,.705],[side*.843,1.039,-1.68]],M.glass,M.black,.009);
      glassPanel(root,[[side*.695,1.424,-1.487],[side*.661,1.42,-1.594],[side*.75,1.029,-1.855],[side*.843,1.039,-1.68]],M.roof,M.black,.01);
      lineTube(root,[[side*.704,1.431,-.665],[side*.846,1.034,-.75]],M.black,.027);
      lineTube(root,[[side*.77,1.025,-1.827],[side*.848,1.036,-1.625],[side*.853,1.036,-.72],[side*.805,1.024,.735]],M.chrome,.01);
      surfaceSeam(root,shell,side,[[.791,.736],[.822,1.107],[.811,1.46],[.765,1.676]],M.darkMetal,.006,false,true).name='f56-clamshell-seam';
      const lamp=new T.Group();lamp.name='recessed-f56-headlamp';lamp.position.y=.827;
      const lensZ=(x,y)=>frontZ(x,y+lamp.position.y);
      faceRing(lamp,M.chrome,lensZ,side*.609,0,.149,.177,.009);
      faceRing(lamp,M.lamp,lensZ,side*.609,0,.118,.142,.006);
      faceRing(lamp,M.chrome,lensZ,side*.609,-.007,.055,.061,.006);
      root.add(lamp);
      faceRing(root,M.black,frontZ,side*.661,.446,.079,.084,.01);
      faceRing(root,M.lamp,frontZ,side*.661,.446,.048,.05,.006);
      const tailPoints=[[.516,.939],[.654,.956],[.748,.916],[.762,.705],[.717,.608],[.544,.605],[.5,.68]].map(([x,y])=>[side*x,y,0]);
      roundFace(root,tailPoints,M.tail,{radius:.086,name:'upright-f56-tail-light',stroke:M.chrome,width:.008,surface:rearSurface,facing:-1});
      const flag=new T.Group();flag.name='f56-union-jack-tail';flag.userData.side=side;root.add(flag);
      const stroke=(name,points,r)=>{const n=lineTube(flag,points.map(([x,y])=>[x,y,rearZ(x,y)-.036]),M.white,r);n.name=name;};
      const hub=side*.692,inner=side*.541;
      stroke('flag-vertical',[[hub,.651],[hub,.908]],.011);
      stroke('flag-horizontal',[[inner,.78],[hub,.78]],.009);
      stroke('flag-upper-diagonal',[[inner,.898],[hub,.789]],.007);
      stroke('flag-lower-diagonal',[[inner,.652],[hub,.771]],.007);
      const vent=[[.518,.403],[.75,.428],[.731,.305],[.57,.314]].map(([x,y])=>[side*x,y,0]);
      roundFace(root,vent,M.black,{radius:.038,stroke:M.chrome,width:.006,surface:rearSurface,facing:-1});
      b.add(cylinder(.057,.13,24),M.darkMetal,[side*.071,.253,-1.886],[PI/2,0,0]);
      b.add(torus(.056,.007),M.chrome,[side*.071,.253,-1.955]);
    }
    const grille=[[-.579,.549],[-.42,.758],[-.328,.786],[.328,.786],[.42,.758],[.579,.549],[.505,.427],[-.505,.427]].map(([x,y])=>[x,y,0]);
    roundFace(root,grille,M.black,{radius:.092,name:'f56-hex-grille',stroke:M.chrome,width:.009,surface:frontSurface});
    // Fine connected mesh is a single line lattice in the colored pass. The
    // contour pass omits sub-pixel texture and keeps the clear grille silhouette.
    const lattice=[];
    for(let row=0;row<7;row++)for(let col=0;col<24;col++){
      const x=-.438+col*.0381+(row%2)*.01905,y=.513+row*.033;
      if(Math.abs(x)>.48-Math.max(0,y-.65)*1.4)continue;
      for(let k=0;k<6;k++)for(const j of [k,k+1]){const a=PI/6+j*TAU/6,px=x+Math.cos(a)*.022; lattice.push(px,y+Math.sin(a)*.022,frontZ(px)+.023);}
    }
    const grilleMesh=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lattice,3)),new T.LineBasicMaterial({color:'#555555'}));grilleMesh.name='f56-fine-honeycomb';root.add(grilleMesh);
    lineTube(root,[-.499,-.26,0,.26,.499].map(x=>[x,.61,frontZ(x)+.031]),M.chrome,.007);
    const scoop=mesh(root,sphere(.1),M.black,bonnetPoint(shell,0,1.363,.018));scoop.scale.set(2.36,.295,1.05);scoop.name='f56-rounded-bonnet-scoop';
    roundFace(root,[[-.493,.365,0],[-.409,.389,0],[.409,.389,0],[.493,.365,0],[.414,.277,0],[-.414,.277,0]],M.black,{radius:.042,name:'f56-lower-intake',stroke:M.darkMetal,width:.005,surface:frontSurface});
    lineTube(root,[-.721,-.48,0,.48,.721].map(x=>[x,.211+.04*x*x,frontZ(x,.22)+.012]),M.black,.012);
    roundFace(root,[[-.222,.582,2.034],[.222,.582,2.034],[.222,.476,2.034],[-.222,.476,2.034]],M.white,{radius:.01,stroke:M.darkMetal,width:.005});
    roundFace(root,[[-.224,.643,-1.946],[.224,.643,-1.946],[.224,.522,-1.946],[-.224,.522,-1.946]],M.white,{radius:.008,name:'f56-rear-plate',stroke:M.darkMetal,width:.005,facing:-1});
    for(const [y,z,sign] of [[.843,frontZ(0,.843),1],[.843,rearZ(0,.843),-1]]){
      faceRing(root,M.chrome,sign>0?frontZ:rearZ,0,y,.042,.042,.006,sign*.016);
      for(const side of [-1,1])lineTube(root,[[side*.038,y-.012,z+sign*.016],[side*.083,y+.002,z+sign*.015],[side*.133,y+.022,z+sign*.006]],M.chrome,.008);
    }
    lineTube(root,[[-.211,.704,-1.924],[0,.722,-1.954],[.211,.704,-1.924]],M.black,.014).name='f56-tailgate-handle';
    lineTube(root,[[-.305,1.085,-1.837],[.021,1.083,-1.842],[.107,1.061,-1.859]],M.black,.01).name='f56-rear-wiper';
    lineTube(root,[-.741,-.51,-.25,0,.25,.51,.741].map(x=>[x,.422+.09*x*x,rearZ(x)-.016]),M.darkMetal,.006).name='f56-rounded-rear-bumper';
    const hatch=[[-.476,.992],[-.465,.666],[-.423,.482],[0,.46],[.423,.482],[.465,.666],[.476,.992]];
    lineTube(root,hatch.map(([x,y])=>[x,y,rearZ(x,y)-.014]),M.darkMetal,.006);
    lineTube(root,[-.718,-.482,0,.482,.718].map(x=>[x,.99,rearZ(x,.99)-.013]),M.chrome,.008);
    lineTube(root,[-.583,-.326,-.183,0,.183,.326,.583].map(x=>[x,.242+.131*x*x,rearZ(x,.265)-.014]),M.black,.008);
  }else{
    // Open E85 cockpit with a lowered tub, two contoured seats and a real dashboard.
    b.add(box(1.42,.14,1.38),M.interior,[0,.55,-.49]);
    for(const side of [-1,1])lineTube(root,[[side*.74,.90,.20],[side*.75,.915,-.45],[side*.73,.92,-1.16]],M.paint,.025);
    const cover=loft([[-1.45,.643,.938,.902],[-1.26,.737,.966,.869],[-1.08,.725,.939,.84]],{rings:40});
    mesh(root,cover,M.paint).name='e85-tonneau';
    b.add(box(1.48,.055,.17),M.black,[0,.93,.23]);
    lineTube(root,[[-.69,.95,.15],[-.69,.95,-1.1],[.69,.95,-1.1],[.69,.95,.15]],M.black,.015);
    b.add(box(.24,.31,1.28),M.black,[0,.65,-.49]);
    b.add(box(1.44,.23,.25),M.black,[0,.89,.24]);
    for(const side of [-1,1]){
      const x=side*.39;
      const seatBase=mesh(root,box(.4,.12,.44),M.seat,[x,.71,-.6]);seatBase.name='e85-seat-base';
      b.add(sphere(.2),M.seat,[x,.895,-.882],[-.16,0,0],[1,1.38,.41]);
      b.add(sphere(.128),M.black,[x,1.09,-.932],[-.16,0,0],[.96,.855,.53]);
      for(const q of [-1,1])b.add(sphere(.08),M.black,[x+q*.157,.91,-.837],[-.13,0,q*.15],[.61,2.07,1.05]);
      const hoop=[[x-.17,.936,-1.14],[x-.17,1.125,-1.16],[x-.119,1.192,-1.165],[x,1.211,-1.165],[x+.119,1.192,-1.165],[x+.17,1.125,-1.16],[x+.17,.936,-1.14]];
      lineTube(root,hoop,M.chrome,.028).name='e85-roll-hoop';
      b.add(box(.045,.11,.025),M.chrome,[side*.65,.83,-.2]);
    }
    b.add(cylinder(.022,.11,12),M.chrome,[0,.83,-.25]);b.add(sphere(.037),M.black,[0,.895,-.25]);
    const steering=mesh(root,torus(.165,.018),M.black,[-.39,.91,-.11],[-.6,0,0]);steering.name='e85-steering-wheel';
    b.add(box(.26,.02,.02),M.chrome,[-.39,.91,-.11]);
    const gaugeNeedles=[];
    for(const x of [-.48,-.31]){
      b.add(cylinder(.078,.045,24),M.black,[x,.978,.075],[PI/2,0,0]);
      b.add(torus(.07,.007),M.chrome,[x,.978,.047]);
      for(let i=0;i<12;i++){const a=i/12*TAU;b.add(box(.004,.009,.004),M.white,[x+Math.sin(a)*.057,.978+Math.cos(a)*.057,.042],[0,0,-a]);}
      const pivot=new T.Group();pivot.name='e85-instrument-needle';pivot.position.set(x,.978,.036);root.add(pivot);
      mesh(pivot,box(.004,.05,.004),M.white,[0,.021,0]);gaugeNeedles.push(pivot);
    }
    root.userData.gaugeNeedles=gaugeNeedles;
    const wind=[[-.782,.922,.318],[.782,.922,.318],[.662,1.288,-.204],[0,1.31,-.179],[-.662,1.288,-.204]];
    glassPanel(root,wind,M.glass,M.chrome,.019).name='e85-windscreen';
    // The cluster sits under the windscreen, behind the leading edge of the cowl.
    const binnacle=mesh(root,sphere(.202),M.black,[-.396,.956,.1]);binnacle.scale.set(1,.57,.245);
    lineTube(root,[[0,1.303,-.2],[0,1.245,-.214]],M.black,.008);
    b.add(sphere(.1),M.black,[0,1.233,-.211],[0,0,0],[1,.32,.25]);
    for(const side of [-1,1]){
      const panel=points=>points.map(([x,y])=>[side*x,y,0]);
      const kidney=panel([[.027,.668],[.062,.716],[.193,.731],[.307,.723],[.338,.684],[.309,.577],[.266,.545],[.104,.536],[.052,.566]]);
      roundFace(root,kidney,M.black,{radius:.049,name:'e85-rounded-kidney',stroke:M.chrome,width:.009,surface:frontSurface});
      const slat=new T.CapsuleGeometry(.005,.132,2,6);
      for(let k=0;k<7;k++){
        const x=side*(.073+k*.036);
        b.add(slat,M.chrome,[x,.631+.055*Math.abs(x),frontZ(x)+.026],[0,0,side*(k-3)*.042],[1,k===0||k===6?.784:1,1]);
      }
      // The leading edge wraps around the wing and rises towards the wheel.
      const lens=panel([[.356,.71],[.423,.778],[.581,.814],[.724,.822],[.771,.786],[.723,.704],[.65,.653],[.456,.641],[.384,.665]]);
      roundFace(root,lens,M.darkMetal,{radius:.04,name:'e85-swept-headlamp',stroke:M.chrome,width:.006,surface:frontSurface});
      for(const [x,y,r] of [[.473,.713,.05],[.614,.736,.059]]){
        faceRing(root,M.lamp,frontZ,side*x,y,r,r,.006,.038).name='e85-projector';
      }
      lineTube(root,[[.443,.661],[.638,.68],[.709,.721],[.762,.781]].map(([x,y])=>[side*x,y,frontZ(x,y)+.035]),M.chrome,.005);
      faceRing(root,M.black,frontZ,side*.679,.429,.064,.061,.008).name='e85-round-fog-lamp';
      faceRing(root,M.chrome,frontZ,side*.679,.429,.043,.04,.005);
      const tailPanel=panel([[.333,.799],[.38,.838],[.591,.867],[.711,.845],[.766,.783],[.757,.668],[.685,.601],[.568,.602],[.478,.658],[.361,.674]]);
      roundFace(root,tailPanel,M.tail,{radius:.075,name:'e85-rounded-rear-lamp',stroke:M.darkMetal,width:.007,surface:rearSurface,facing:-1});
      for(const [cx,cy,r] of [[.624,.731,.108],[.414,.751,.057]]){
        faceRing(root,M.white,rearZ,side*cx,cy,r,r,.007,-.033).name='e85-round-rear-light-chamber';
        if(r>.1)faceRing(root,M.tail,rearZ,side*cx,cy,r*.66,r*.66,.005,-.035);
      }
      surfaceSeam(root,shell,side,[[.512,.341],[.47,.826],[.387,1.406],[.27,1.918]],M.darkMetal,.006,false,true).name='e85-curved-bonnet-crease';
      surfaceSeam(root,shell,side,[[.758,.377],[.819,.96],[.802,1.431],[.748,1.697]],M.darkMetal,.005,false,true);
      const line=[[.694,.885],[.358,.864],[.304,.808],[.312,.663],[.397,.603],[.45,.482],[.418,.442],[.298,.431],[0,.425]];
      lineTube(root,line.map(([x,y])=>[side*x,y,rearZ(x,y)-.012]),M.darkMetal,.006).name='e85-boot-return';
    }
    roundFace(root,[[-.586,.409,0],[-.482,.442,0],[0,.424,0],[.482,.442,0],[.586,.409,0],[.503,.283,0],[.307,.263,0],[-.307,.263,0],[-.503,.283,0]],M.black,{radius:.065,name:'e85-central-lower-grille',stroke:M.darkMetal,width:.007,surface:frontSurface});
    lineTube(root,[-.772,-.52,0,.52,.772].map(x=>[x,.191+.069*x*x,frontZ(x,.213)+.016]),M.darkMetal,.008);
    surfaceSeam(root,shell,1,[[-.632,-1.32],[-.676,-1.638],[-.64,-1.912],[-.35,-2.024],[0,-2.049],[.35,-2.024],[.64,-1.912],[.676,-1.638],[.632,-1.32]],M.darkMetal,.006,false,true).name='e85-swept-trunk-seam';
    lineTube(root,[-.239,-.11,0,.11,.239].map(x=>[x,.91,rearZ(x,.91)-.018]),M.tail,.011).name='e85-central-third-brake-light';
    roundFace(root,[[-.225,.531,2.149],[.225,.531,2.149],[.225,.43,2.149],[-.225,.43,2.149]],M.white,{radius:.01,stroke:M.darkMetal,width:.005});
    roundFace(root,[[-.273,.695,0],[.273,.695,0],[.254,.503,0],[-.254,.503,0]],M.black,{radius:.039,name:'e85-plate-recess',stroke:M.darkMetal,width:.006,surface:rearSurface,facing:-1});
    roundFace(root,[[-.221,.657,-2.117],[.221,.657,-2.117],[.221,.547,-2.117],[-.221,.547,-2.117]],M.white,{radius:.009,name:'e85-rear-plate',stroke:M.darkMetal,width:.006,facing:-1});
    lineTube(root,[-.748,-.58,-.29,0,.29,.58,.748].map(x=>[x,.305+.092*x*x,rearZ(x,.343)-.018]),M.black,.009);
    for(const x of [-.516,-.391]){
      b.add(cylinder(.05,.174,24),M.darkMetal,[x,.247,-2.035],[PI/2,0,0]);
      b.add(torus(.05,.008),M.chrome,[x,.247,-2.126]);
    }
    b.add(cylinder(.049,.012,24),M.badge,bonnetPoint(shell,0,2.007),[-.211,0,0]);
    faceRing(root,M.badge,rearZ,0,.8,.046,.046,.008,-.018);
  }
  b.finish();
  const flames=[];
  for(const x of (mini?[-.071,.071]:[-.516,-.391])){
    const flame=new T.Group();flame.name='exhaust-backfire';flame.position.set(x,mini?.253:.247,mini?-1.975:-2.151);
    mesh(flame,new T.ConeGeometry(.105,.65,9),new T.MeshBasicMaterial({color:'#777777',transparent:true,opacity:.55,depthWrite:true}),[0,0,-.27],[-PI/2,0,0]);
    mesh(flame,new T.ConeGeometry(.05,.36,9),M.lamp,[0,0,-.12],[-PI/2,0,0]);
    flame.visible=false;root.add(flame);flames.push(flame);
  }
  root.userData.flames=flames;
  const shadow=mesh(root,new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:'#10122e',transparent:true,opacity:.25,depthWrite:false}),[0,.009,0],[-PI/2,0,0]);shadow.name='contact-shadow';shadow.scale.set(.95,2.02,1);shadow.castShadow=false;
  root.userData.materials=M;
  root.userData.wheels=root.children.filter(c=>c.name==='volumetric-wheel');
  const lowered=new T.Group();lowered.name='lowered-bodywork';lowered.scale.y=.94;lowered.position.y=.333*(1-.94);
  for(const child of [...root.children])if(!root.userData.wheels.includes(child)&&child.name!=='contact-shadow')lowered.add(child);root.add(lowered);root.userData.bodyCompression=.94;
  return root;
}
export const MOTOR_MODELS=['mini','z4'];

// Space uses the same geometry/depth as its surroundings, with shared colored light.
export function setMotorCarSpace(car,enabled){
  if(car.userData.spaceLook===enabled)return;car.userData.spaceLook=enabled;
  if(!car.userData.spacePairs){
    const originals=new Map(),M=car.userData.materials,keys=new Map(Object.entries(M).map(([k,m])=>[m,k]));
    car.traverse(node=>{if(!node.material||originals.has(node.material))return;const m=node.material,key=keys.get(m),mini=car.userData.kind==='mini';let next;
      if(m.isLineBasicMaterial)next=new T.LineBasicMaterial({color:mini?'#6dcfe6':'#d29be8',transparent:true,opacity:.32});
      else if(key==='paint'||key==='roof')next=new T.MeshPhongMaterial({color:key==='roof'?'#0a1020':mini?'#171e2e':'#b7c6dc',specular:mini?'#65d9f5':'#c6d8ff',shininess:105,emissive:'#050c1b',side:m.side});
      else if(key==='lamp'||key==='tail')next=new T.MeshBasicMaterial({color:new T.Color(key==='tail'?'#ff448d':'#c4f9ff').multiplyScalar(2)});
      else if(key==='glass')next=new T.MeshPhongMaterial({color:'#24426b',specular:'#a4eaff',shininess:150,transparent:true,opacity:.54,depthWrite:true,side:T.DoubleSide});
      else if(m.isMeshBasicMaterial){next=m.clone();next.color?.set('#6f89a8');}
      else next=new T.MeshPhongMaterial({color:m.color.clone().lerp(new T.Color('#7c9bc0'),.16),specular:'#9caecb',shininess:key==='rubber'?8:65,side:m.side});
      originals.set(m,next);
    });
    car.userData.spacePairs=originals;car.userData.streetPairs=new Map([...originals].map(([a,b])=>[b,a]));
  }
  const map=enabled?car.userData.spacePairs:car.userData.streetPairs;
  car.traverse(node=>{if(map.has(node.material))node.material=map.get(node.material);});
}
