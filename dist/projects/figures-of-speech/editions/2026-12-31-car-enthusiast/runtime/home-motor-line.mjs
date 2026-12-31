// Six setups share a depth-aware night scene under the original contour pass.
export const isMotorLineShot=shot=>['lane','circuit','tunnel','space'].includes(shot.mode);
export const MOTOR_LINE_FRAGMENT=`
uniform sampler2D source;uniform sampler2D depthSource;
uniform sampler2D cars;uniform sampler2D carDepth;uniform sampler2D lampSource;uniform sampler2D lampDepth;
uniform vec2 texel;uniform vec3 ink;uniform vec3 paper;uniform vec3 accent;
uniform mat4 inverseViewProjection;uniform mat4 previousViewProjection;
uniform float burst;uniform float loopFocus;uniform bool moving;varying vec2 vUv;
float distanceAt(sampler2D depth,vec2 uv){float z=texture2D(depth,uv).x;return .08*180./(180.-z*(180.-.08));}
float contour(sampler2D normals,sampler2D depth,vec2 uv){
 vec4 center=texture2D(normals,uv);float z=texture2D(depth,uv).x,edge=0.;
 for(int i=0;i<2;i++){
  vec2 axis=i==0?vec2(1,0):vec2(0,1),stepUv=axis*texel*.8;
  vec2 a=clamp(uv+stepUv,texel,1.-texel),b=clamp(uv-stepUv,texel,1.-texel);
  vec4 plus=texture2D(normals,a),minus=texture2D(normals,b);
  float normalDelta=max(length(center.rgb-plus.rgb),length(center.rgb-minus.rgb));
  float normalEdge=smoothstep(.10,.24,normalDelta);
  // Hardware depth is affine across a planar face: second differences reject
  // its perspective slope, leaving discontinuities rather than a filled road.
  float curvature=max(0.,abs(texture2D(depth,a).x+texture2D(depth,b).x-2.*z)-.0000003)/max(1.-z,.00002);
  float depthEdge=smoothstep(.003,.012,curvature)*smoothstep(.02,.08,normalDelta);
  edge=max(edge,max(normalEdge,depthEdge)*max(center.a,max(plus.a,minus.a)));
 }
 return edge;
}
// Sample across both diagonals. Include the centre so narrow rings and
// shut lines still register when opposite samples land on the same panel.
float carContour(vec2 uv,vec4 center){
 vec2 d=texel*.41;
 vec4 a=texture2D(cars,uv-d),b=texture2D(cars,uv+d);
 vec4 c=texture2D(cars,uv+vec2(d.x,-d.y)),e=texture2D(cars,uv+vec2(-d.x,d.y));
 float detail=max(length(a-b),length(c-e));
 float ridge=length(center-(a+b+c+e)*.25);
 float stroke=1.-smoothstep(.01,.13,length(center.rgb));
 return max(stroke,smoothstep(.092,.41,max(detail,ridge)));
}
float echoContour(vec2 uv){
 // A shutter sample outside the image contributes no stroke. Clamping it would
 // stretch a border contour into a filled band during the extended chase.
 float inside=step(texel.x,uv.x)*step(texel.y,uv.y)*step(uv.x,1.-texel.x)*step(uv.y,1.-texel.y);
 return inside*contour(source,depthSource,clamp(uv,texel,1.-texel));
}
uniform vec3 streetLights[8],eye;
uniform int lightCount;
uniform mat3 viewToWorld;
uniform mat4 carPose[2];
uniform vec2 carActive;
uniform float clockTime,spaceMix,roadOffset;
const vec3 sodium=vec3(1.,.445,.12),headlamp=vec3(.46,.76,1.),tail=vec3(1.,.046,.019);

float starHash(vec2 p){
 // Keep the pavement noise periodic when the long-running preview rebases.
 p.y=mod(p.y,256.);
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float grain(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(starHash(i),starHash(i+vec2(1,0)),f.x),mix(starHash(i+vec2(0,1)),starHash(i+1.),f.x),f.y);
}
vec3 skyStars(vec3 ray){
 // A tilted, mottled band in world directions, fixed through camera cuts.
 vec2 angle=vec2(atan(ray.x,ray.z)+3.14159265,asin(clamp(ray.y,-1.,1.)));
 vec2 cloud=vec2(ray.x+.53*ray.z,ray.y)*6.;
 float noiseField=.55*grain(cloud)+.3*grain(cloud*3.5)+.15*grain(cloud*11.);
 float latitude=dot(ray,vec3(-.32,.914,.22))+.09*(noiseField-.5);
 float band=exp(-latitude*latitude*43.);
 vec3 sky=mix(vec3(.001,.003,.014),vec3(.006,.016,.049),exp(-abs(ray.y)*3.));
 sky+=mix(vec3(.017,.063,.22),vec3(.137,.059,.19),noiseField)*band*noiseField*noiseField*(.55+spaceMix);
 for(int layer=0;layer<3;layer++){
   float scale=layer==0?132.:layer==1?57.:18.;
   // End the longitude seam exactly on a cell edge, outside each glow.
   vec2 p=angle*vec2(floor(scale*6.2831853+.5)/6.2831853,scale),cell=floor(p);
   float seed=starHash(cell+41.);
   if(seed<(layer==0?.93-band*.145:layer==1?.79:.918))continue;
   vec2 scatter=vec2(starHash(cell+3.),starHash(cell+17.))-.5;
   vec2 d=fract(p)-.5-scatter*(layer==2?.43:.68);
   float r2=dot(d,d);
   float flicker=.84+.16*sin(clockTime*(1.2+seed*1.4)+starHash(cell+29.)*62.);
   vec3 tint=mix(vec3(.55,.735,1.),vec3(1.,.807,.57),starHash(cell+71.));
   float point=exp(-r2*(layer==0?83.:layer==1?203.:800.));
   if(layer==2){
     point+=.134*exp(-r2*86.)+.55*(exp(-abs(d.x)*142.-abs(d.y)*14.)+exp(-abs(d.y)*142.-abs(d.x)*14.));
   }
   point*=1.-smoothstep(.008,layer==2?.078:.025,r2);
   sky+=tint*point*flicker*(layer==0?.25:layer==1?.78:1.9);
 }
 return sky;
}
vec3 unproject(vec2 uv,float depth){
 vec4 point=inverseViewProjection*vec4(uv*2.-1.,depth*2.-1.,1.);
 return point.xyz/point.w;
}
// Broaden the reflection in the direction of travel. Rough asphalt breaks
// reflected lights into short glints, while clear coat keeps a tight highlight.
float pavementGlint(vec3 point,vec3 lamp,vec3 view,float roughness){
 vec3 incident=lamp-point;
 vec2 lateral=normalize(view.xz+vec2(.00001));
 float reach=-dot(incident.xz,lateral);
 float across=dot(incident.xz,vec2(-lateral.y,lateral.x));
 float width=.068+roughness*.16+.024*abs(reach);
 float error=incident.y*length(view.xz)-view.y*reach;
 float stretch=.31+.44*incident.y+.04*abs(reach);
 return exp(-abs(across)/width-error*error/(stretch*stretch))*smoothstep(-.44,.18,reach);
}
vec3 carLight(vec3 p,vec3 view,float wet,float fleck,float vehicle,inout float occlusion){
 vec3 light=vec3(0.);
 for(int i=0;i<2;i++){
   if(carActive[i]<.5)continue;
   vec3 local=(carPose[i]*vec4(p,1.)).xyz;
   if(abs(local.x)>6.||abs(local.z)>19.)continue;
   vec3 v=mat3(carPose[i])*view;
   bool front=local.z>0.;
   float signZ=front?1.:-1.;
   vec3 lamp=vec3(.619,front?(i==0?.797:.712):.732,signZ*(i==0?1.91:2.009));
   vec3 hue=front?headlamp:tail;
   float run=abs(local.z)-abs(lamp.z);
   if(vehicle>.5&&abs(run)<.25){
     vec3 delta=vec3(abs(local.x),local.y,local.z)-lamp;
     if(i==1&&front)delta.x=min(abs(delta.x),abs(delta.x+.145));
     vec3 shape=delta/vec3(i==0?.145:.123,.153,.145);
     light+=hue*exp(-dot(shape,shape)*1.38)*(front?.66:.69);
   }
   if(wet>.001){
     // A soft underbody footprint, with tighter contact at each wheel.
     vec2 footprint=max(abs(local.xz)-vec2(.67,1.47),vec2(0.));
     vec2 tire=(abs(local.xz)-vec2(.75,1.25))*vec2(4.6,3.7);
     float shade=.84*exp(-dot(footprint,footprint)*5.)+.24*exp(-dot(tire,tire));
     occlusion*=1.-min(.985,shade)*wet;
   }
   if(wet>.001&&run>-.15){
     float fade=smoothstep(-.15,.38,run)*wet;
     float falloff=1./(1.+run*run*(front?.033:.53));
     float spread=.27+max(run,0.)*(front?.21:.32);
     float beam=(abs(local.x)-lamp.x)/spread;
     light+=hue*fade*falloff*exp(-beam*beam)*(.058+.039*fleck);
     for(int j=0;j<2;j++){
       lamp.x=-lamp.x;
       light+=hue*pavementGlint(local,lamp,v,fleck)*fade*falloff*fleck*(front?.68:.59);
     }
   }
 }
 return light;
}
vec3 nightLight(vec3 p,vec3 n,vec3 view,float vehicle,float surface,inout float occlusion){
 vec3 reflected=reflect(-view,n);
 float fresnel=pow(1.-clamp(dot(view,n),0.,1.),3.);
 float up=max(n.y,0.);
 float wet=(1.-vehicle)*smoothstep(.85,.98,n.y)*(1.-smoothstep(.06,.19,abs(p.y)))*(1.-spaceMix)*surface;
 float fleck=0.;
 if(wet>.001){
   vec2 road=vec2(p.x,p.z+roadOffset);
   float fine=grain(road*vec2(11.,92.));
   fleck=.08+mix(fine,.5,smoothstep(5.,19.,length(p-eye)))*grain(road*vec2(3.,17.))*2.8;
 }
 vec3 lit=vec3(.009,.018,.044)*(.21+.79*up);
 if(vehicle>.5){
   // Cool sky diffuse, a Fresnel rim and moving reflections of the horizon.
   float horizon=exp(-abs(reflected.y-.13)*11.);
   float sheen=pow(max(0.,dot(reflected,normalize(vec3(.36,.7,-.46)))),26.);
   lit+=headlamp*(.044*up+.096*fresnel+.11*horizon+.32*sheen);
   lit+=vec3(.095,.062,.19)*spaceMix*max(0.,reflected.y);
 }
 for(int i=0;i<8;i++){
   if(i>=lightCount)break;
   vec3 delta=streetLights[i]-p;
   float d2=dot(delta,delta);
   if(d2>450.)continue;
   vec3 l=delta*inversesqrt(max(.001,d2));
   float diffuse=max(dot(n,l),0.);
   float spec=pow(max(dot(reflected,l),0.),mix(16.,78.,vehicle));
   float attenuation=(1.-smoothstep(90.,450.,d2))/(1.+.24*d2);
   float strength=attenuation*(diffuse*(.085+.23*diffuse*diffuse)+spec*mix(.14,2.65,vehicle));
   if(wet>.001){
     float pool=exp(-dot(delta.xz,delta.xz)*.145);
     float glint=pavementGlint(p,streetLights[i],view,fleck);
     strength+=wet*(pool*.075+glint*fleck*attenuation*3.8);
   }
   lit+=sodium*strength;
 }
 if(wet>.001||vehicle>.5)lit+=carLight(p,view,wet,fleck,vehicle,occlusion);
 return lit*surface;
}
void main(){
 float environmentEdge=contour(source,depthSource,vUv);
 vec4 vehicle=texture2D(cars,vUv);
 float vehicleEdge=carContour(vUv,vehicle);
 vec2 velocity=vec2(0.);float depth=texture2D(depthSource,vUv).x;
 if(moving&&depth<.999999){vec4 world=inverseViewProjection*vec4(vUv*2.-1.,depth*2.-1.,1.);world/=world.w;vec4 past=previousViewProjection*world;velocity=vUv-(past.xy/past.w*.5+.5);velocity*=min(1.,mix(.045,.09,burst)/max(length(velocity),.00001));}
 // Peripheral shutter echoes lengthen with the boost; cars and text stay sharp.
 float peripheral=smoothstep(.12,.4,abs(vUv.x-.5));
 float echo=0.;
 if(moving&&peripheral>0.&&depth<.999999){
   echo=echoContour(vUv+velocity*.3)*mix(.06,.17,burst)*peripheral;
   if(burst>0.)echo+=echoContour(vUv+velocity*.65)*.11*burst*peripheral;
 }
 float zCar=texture2D(carDepth,vUv).x;
 float visible=step(zCar,depth+.00003)*smoothstep(.0,.32,vehicle.a);
 float haze=max(1.-smoothstep(38.,110.,distanceAt(depthSource,vUv)),loopFocus*.65);
 float line=mix(min(1.,environmentEdge*.42*(1.+loopFocus*.6)+echo)*mix(.28,1.,haze),vehicleEdge*.92,visible);
 vec4 street=texture2D(source,vUv);
 float surface=mix(street.a,1.,visible);
 float z=visible>.5?zCar:depth;
 vec3 p=unproject(vUv,z);
 vec3 ray=normalize(p-eye);
 float occlusion=1.;
 vec3 background=ink*mix(vec3(.34,.43,.68),vec3(.09,.14,.32),spaceMix);
 if(surface<.999)background+=skyStars(ray)*(1.-surface);
 if(surface>.001){
   vec3 encoded=mix(street.rgb,vehicle.rgb,visible);
   vec3 normal=normalize(viewToWorld*(encoded*2.-1.));
   background+=nightLight(p,normal,-ray,visible,surface,occlusion);
   background*=occlusion;
   line*=mix(.24,1.,occlusion);
 }
 vec4 lamps=texture2D(lampSource,vUv);
 float core=lamps.a*step(texture2D(lampDepth,vUv).x,min(depth,zCar)+.000003);
 vec3 glow=max(lamps.rgb-vec3(lamps.a),vec3(0.));
 vec3 color=mix(background,paper,clamp(line,0.,1.));
 color+=glow+core*mix(accent,paper,.24)*1.6;
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`;
