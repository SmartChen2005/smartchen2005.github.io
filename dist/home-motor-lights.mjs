import { T } from './home-motor-geometry.mjs?rev=20261231-coachwork';
import { motion } from './home-motor-motion.mjs?rev=20261025-cosmic';

const LAMP_LIMIT=8;
const warm=[1,.43,.105],ice=[.44,.75,1],red=[1,.045,.018],ember=[1,.28,.042];

// One batch of camera-facing quads for glass bloom, airborne motes and sparks.
// Project the trail separately so forward travel gives the right vanishing point.
const vertexShader=`
attribute vec3 center, trail, tint;
attribute vec3 params;
uniform sampler2D depthSource,carDepth;
uniform vec2 texel;
varying vec2 coord;
varying vec3 energy;
varying float flare;
void main(){
 vec4 p=modelViewMatrix*vec4(center,1.);
 vec4 clip=projectionMatrix*p;
 float z=-p.z;
 if(z<.15||z>150.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 uv=clip.xy/clip.w*.5+.5;
 float depth=min(texture2D(depthSource,uv).x,texture2D(carDepth,uv).x);
 float nearest=.08*180./(180.-depth*(180.-.08));
 float visibility=1.-smoothstep(params.z,params.z+.12,z-nearest);
 if(visibility<.001){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec4 end=projectionMatrix*(p+vec4(mat3(viewMatrix)*trail,0.));
 vec2 delta=(end.xy/max(end.w,.1)-clip.xy/clip.w)/texel;
 float len=length(delta);
 vec2 dir=len>.001?delta/len:vec2(1.,0.);
 flare=step(.1,params.z);
 float radius=clamp(params.x*projectionMatrix[1][1]/(z*texel.y),1.75,mix(11.,.53/texel.y,flare));
 float stretch=min(len*.5,64.);
 coord=position.xy*2.;
 vec2 offset=dir*(coord.x*(radius+stretch)+stretch)+vec2(-dir.y,dir.x)*coord.y*radius;
 clip.xy+=offset*texel*clip.w;
 gl_Position=clip;
 energy=tint*params.y*visibility*smoothstep(.25,1.4,z)*(1.-smoothstep(68.,147.,z));
}`;
const fragmentShader=`
varying vec2 coord;
varying vec3 energy;
varying float flare;
void main(){
 float r2=dot(coord,coord);
 if(r2>1.)discard;
 float glow=exp(-r2*6.)*.07+exp(-r2*34.)*.22+exp(-r2*160.)*.7;
 glow+=exp(-abs(coord.y)*95.-abs(coord.x)*5.)*.38;
 float mote=exp(-r2*4.5);
 gl_FragColor=vec4(energy*mix(mote,glow,flare),0.);
}`;

export function createMotorLighting(model,depthSource,carDepth,texel){
 const scene=new T.Scene(),geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));
 // Leave space for both cars' exhausts, head/tail lamp pairs and all panes.
 const moteCount=940,sparksPerTip=38;
 const count=moteCount+Math.max(model.city.lamps.userData.count,model.circuit.lamps.userData.count)
   +model.cars.reduce((n,car)=>n+2+car.userData.flames.length*(1+sparksPerTip),0);
 const attribute=name=>{
   const a=new T.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
   geometry.setAttribute(name,a);return a;
 };
 const centers=attribute('center'),trails=attribute('trail'),tints=attribute('tint'),params=attribute('params');
 const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{depthSource,carDepth,texel},
   transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,
   blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation});
 const particles=new T.Mesh(geometry,material);particles.frustumCulled=false;scene.add(particles);
 const lamps=[model.city,model.circuit].map(town=>({
   root:town.root,glass:town.lamps.children.find(n=>n.geometry?.name==='amber-lantern-glass')
 }));
 const pool=Array.from({length:Math.max(...lamps.map(l=>l.glass.count))},()=>new T.Vector3());
 const lights=Array.from({length:LAMP_LIMIT},()=>new T.Vector3());
 const uniforms={
   streetLights:{value:lights},lightCount:{value:0},eye:{value:model.camera.position},
   viewToWorld:{value:new T.Matrix3()},clockTime:{value:0},spaceMix:{value:0},
   carPose:{value:[new T.Matrix4(),new T.Matrix4()]},carActive:{value:new T.Vector2()},
   roadOffset:{value:0}
 };
 const matrix=new T.Matrix4(),v=new T.Vector3(),forward=new T.Vector3(),trail=new T.Vector3();
 const dust=Array.from({length:moteCount},(_,i)=>[motion.rand(i,41),motion.rand(i,44),motion.rand(i,49),motion.rand(i,51)]);
 let used=0;
 function add(p,color,size,power,clearance,velocity=null){
   centers.setXYZ(used,p.x,p.y,p.z);
   trails.setXYZ(used,velocity?.x||0,velocity?.y||0,velocity?.z||0);
   tints.setXYZ(used,...color);params.setXYZ(used,size,power,clearance);used++;
 }
 function update(frame){
   const {camera,cars,exposure}=model,eye=camera.position,t=frame.openingTime??frame.t;
   const scroll=frame.openingTime===undefined?0:exposure.speed*t;
   const space=T.MathUtils.smoothstep(frame.t,6.2,10);
   uniforms.clockTime.value=t%4096;
   uniforms.roadOffset.value=scroll%256;
   uniforms.spaceMix.value=space;
   uniforms.viewToWorld.value.setFromMatrix4(camera.matrixWorld);
   used=0;
   // Read the actual pane transforms after street recycling and the explosion.
   // All panes emit a halo. Only the closest ones need per-pixel shading.
   const nearest=[];
   for(const {root,glass} of lamps)if(root.visible){
     for(let i=0;i<glass.count;i++){
       glass.getMatrixAt(i,matrix);
       const p=pool[i].setFromMatrixPosition(matrix).applyMatrix4(glass.matrixWorld);
       const distance=p.distanceTo(eye);
       if(distance>150)continue;
       add(p,warm,2.15+distance*.022,1.42,.27);
       if(distance<35)nearest.push(p);
     }
   }
   nearest.sort((a,b)=>a.distanceToSquared(eye)-b.distanceToSquared(eye));
   uniforms.lightCount.value=Math.min(nearest.length,LAMP_LIMIT);
   for(let i=0;i<uniforms.lightCount.value;i++)lights[i].copy(nearest[i]);
   for(const [index,car] of cars.entries()){
     uniforms.carActive.value.setComponent(index,car.visible?1:0);
     uniforms.carPose.value[index].copy(car.matrixWorld).invert();
     if(!car.visible)continue;
     const mini=index===0;
     forward.set(0,0,1).transformDirection(car.matrixWorld);
     const facing=v.copy(eye).sub(car.position).normalize().dot(forward);
     for(const side of [-1,1]){
       if(facing>0){
         v.set(side*(mini?.609:.615),mini?.797:.712,mini?1.93:2.015).applyMatrix4(car.matrixWorld);
         add(v,ice,.808,.89*facing,.12);
       }else{
         v.set(side*.625,mini?.756:.707,mini?-1.87:-2.01).applyMatrix4(car.matrixWorld);
         add(v,red,.596,-facing*.78,.13);
       }
     }
     // Emit in vehicle space, then move away from the exhaust under gravity.
     const elapsed=frame.t-(model.shot.travelStart??Infinity)-(mini?.45:0);
     for(const [tip,nozzle] of car.userData.flames.entries()){
       if(nozzle.visible)add(v.copy(nozzle.position).applyMatrix4(nozzle.parent.matrixWorld),ember,.87,2,.16);
       if(elapsed<.52||elapsed>1.62||!exposure.enabled)continue;
       for(let j=0;j<sparksPerTip;j++){
         const [x,y,z,s]=dust[j+(2*index+tip)*sparksPerTip],age=elapsed-(j%2?.52+x*.23:1.04+x*.16);
         if(age<0||age>.4)continue;
         v.copy(nozzle.position);v.x+=(y-.5)*age*2.5;v.y+=age*(z*2.3-age*4.8);
         if(v.y<.03)continue;
         v.z-=age*(8+s*10);v.applyMatrix4(nozzle.parent.matrixWorld);
         add(v,ember,.012+s*.021,(1-age/.4)*1.7,0,trail.copy(forward).multiplyScalar(-.067-s*.12));
       }
     }
   }
   if(exposure.enabled){
     const scale=1+space*2.4;
     for(const [x,y,z,s] of dust){
       const span=54*scale;
       v.set((x-.5)*9.8*scale+Math.sin(t*.6+z*120)*.18,
         .09+y*7.2*scale+.08*Math.sin(t+80*x),
         motion.mod(z*span-scroll-eye.z+span*.5,span)-span*.5+eye.z);
       if(space>0){v.x+=eye.x*space;v.y+=(eye.y-3.6*scale)*space;}
       const d=v.distanceTo(eye);
       if(d<1||d>span*.49)continue;
       const fade=T.MathUtils.smoothstep(d,1,3)*(1-T.MathUtils.smoothstep(d,span*.35,span*.49));
       const sweep=model.shot.mode==='space'?-.014:exposure.speed*(.001+s*.004);
       trail.set(0,-.006,sweep);
       add(v,s<.33||space>.7?ice:warm,(.004+.014*s*s)*scale,(.16+.52*s)*fade,0,trail);
     }
   }
   geometry.instanceCount=used;
   for(const a of [centers,trails,tints,params]){a.clearUpdateRanges();a.addUpdateRange(0,used*3);a.needsUpdate=true;}
 }
 return {scene,uniforms,update,geometry};
}
