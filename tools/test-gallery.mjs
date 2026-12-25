import assert from 'node:assert/strict';
import fs from 'node:fs';
import { crossingFrame, cycle, onBoard, riding } from '../dist/gallery/signs/crossing.mjs';
import { laneFrame, laneCycle, held, underConstruction } from '../dist/gallery/signs/lane.mjs';
import { driftFrame, drifting } from '../dist/gallery/signs/drift.mjs';
import { speedDigits, firstBendAt, launchAt, startCycle, startFrame } from '../dist/gallery/signs/start.mjs';
import { decodeLayout, encodeLayout } from '../dist/gallery/the-box-project/layout.mjs';
import { fileURLToPath } from 'node:url';
const root=new URL('../',import.meta.url), gallery=new URL('dist/gallery/',root);
const projects=JSON.parse(fs.readFileSync(new URL('tools/gallery-projects.json',root),'utf8'));
const snapshot=JSON.parse(fs.readFileSync(new URL('tools/gallery-notion/snapshot.json',root),'utf8'));
const published=snapshot.pages.filter(p=>[true,'__YES__'].includes(p.properties.Published)&&['Photography','Film'].includes(p.properties.Type));
assert.equal(projects.length,13);
assert.equal(projects.filter(p=>p.category==='Photography').length,8);
assert.equal(projects.filter(p=>p.category==='Film').length,5);
assert.equal(new Set(projects.map(p=>p.id)).size,13);
for(const p of projects){
 assert(p.coverSourceUrl.startsWith('https://sites.google.com/sitesv-images-rt/'),'Real cover provenance');
 assert(p.sourceUrl.startsWith('https://sites.google.com/view/vegshark/'),'Real archive destinations');
 assert(p.width>0&&p.height>0);
 assert(fs.statSync(new URL(p.cover,gallery)).size>0);
 assert(fs.statSync(new URL(`assets/${p.id}.jpg`,gallery)).size>0);
}
// The original catalog preserves provenance; public routes follow the active CMS.
const editorRoute='the-box-project/edit/index.html';
const boxRoute='the-box-project/index.html';
const signsRoute='signs/index.html';
const studiesRoute='studies-in-line/index.html';
const statementRoute='personal-statement/index.html';
const localRoutes=['index.html','gran-turismo/index.html',statementRoute,boxRoute,editorRoute,signsRoute,studiesRoute];
const pages=[...localRoutes.map(file=>new URL(file,gallery)),new URL('dist/projects/gran-turismo/index.html',root),...published.map(p=>new URL(`${p.properties.Slug}/index.html`,gallery))];
const managed=JSON.parse(fs.readFileSync(new URL('generated-pages.json',gallery),'utf8'));
assert.deepEqual(new Set(managed),new Set([...localRoutes,...published.map(p=>p.properties.Slug+'/index.html')]),'Managed routes include local entries and published CMS projects');
for(const file of pages){
 const html=fs.readFileSync(file,'utf8');
 assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,`One page heading: ${file}`);
 for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(/^(?:https?:|mailto:)/.test(ref))continue;
  const decoded=ref.replaceAll('&amp;','&');
  if(decoded.startsWith('#')){assert(html.includes(`id="${decoded.slice(1)}"`),`Missing fragment: ${ref}`);continue;}
  const url=new URL(decoded,file);url.hash='';
  assert(fs.existsSync(url),`Missing route or asset: ${ref} in ${fileURLToPath(file)}`);
 }
}
const homepage=fs.readFileSync(new URL('dist/index.html',root),'utf8');
assert.match(homepage,/<a class="identity identity-photo" href="gallery\/" data-identity="photo">/);
const stills=fs.readFileSync(new URL('dist/projects/polaroid-of-yesterday/photography/index.html',root),'utf8');
assert.match(stills,/location.replace\("\.\.\/\.\.\/\.\.\/gallery\/trauma-induced-dissociative-amnesia\/" \+ location.search \+ location.hash\)/);
const exhibition=fs.readFileSync(new URL('trauma-induced-dissociative-amnesia/index.html',gallery),'utf8');
assert.match(exhibition,/data-view="gallery"[^>]*>Index<\/button>/);
const room=fs.readFileSync(new URL('dist/projects/polaroid-of-yesterday/index.html',root),'utf8');
assert.match(room,/camera-tag-title">Gallery /);
const stillCss=fs.readFileSync(new URL('dist/projects/polaroid-of-yesterday/photography/stills.css',root),'utf8');
assert.match(stillCss,/@import url\('\.\.\/\.\.\/\.\.\/gallery\/gallery-base.css'\)/);
for(const file of ['gallery.css','gallery-base.css'])assert(!/object-fit:\s*cover|filter:|box-shadow:/.test(fs.readFileSync(new URL(file,gallery),'utf8')),'Neutral, uncropped photographs');
const galleryHome=fs.readFileSync(new URL('index.html',gallery),'utf8');
assert(galleryHome.includes(`${published.length+5} projects`),'Count all local entries and each published exhibition once');
const photography=galleryHome.split('id="photography"')[1].split('id="stills"')[0];
assert.equal(photography.split('href="the-box-project/"').length,2);
assert(photography.includes(`${(photography.match(/class="project-card /g)||[]).length} series`));
const box=fs.readFileSync(new URL(boxRoute,gallery),'utf8');
assert(box.includes('<h1 id="box-title">The Box</h1>') && photography.includes('the box, sometimes more subtle'));
const sign=box.match(/<svg class="box-sign"[\s\S]*?<\/svg>/)?.[0];
assert(sign?.includes('aria-label="Don’t block the box"') && sign.includes('class="box-cross"'));
const boxCover=photography.split('href="the-box-project/"')[1].split('</a>')[0];
assert(boxCover.includes(sign) && !boxCover.includes('<img'),'The Gallery cover uses the same street sign without a photograph');
assert.equal(box.split('class="box-sign"').length,2,'A single sign moves into the caption');
assert(box.includes('class="box-dock"') && box.includes('class="box-number" aria-live="polite" hidden'));
const editor=fs.readFileSync(new URL(editorRoute,gallery),'utf8');
const all=[...editor.matchAll(/<li data-id="([^"]+)"( data-removed hidden)?>[\s\S]*?<input type="checkbox"( checked)?>/g)]
  .map(([,id,removed,checked])=>({id,selected:!!checked,removed:!!removed}));
assert.equal(all.length,28);
const ids=all.map(work=>work.id);
const saved=fs.readFileSync(new URL('tools/box-order.txt',root),'utf8').trim();
assert.equal(encodeLayout(all),saved);
assert.deepEqual(decodeLayout(saved,ids),all);
const trial=all.map((work,i)=>({...work,removed:i<3,selected:i%2===0}));
assert.deepEqual(decodeLayout(encodeLayout(trial),ids),trial,'Removed works retain order and opening choices');
for(const invalid of [saved+'.door','unknown.'+saved,saved.split('.').slice(1).join('.'),ids.map(()=>ids[0]).join('.'),ids.map(id=>'~'+id).join('.')]) assert.equal(decodeLayout(invalid,ids),null);
const [live,archive]=box.split('<template>');
const onView=all.filter(item=>!item.removed);
const selected=onView.filter(item=>item.selected).length;
assert.deepEqual([...live.matchAll(/<figcaption>(\d+)/g)].map(m=>Number(m[1])),onView.map((_,i)=>i+1));
assert.deepEqual([...live.matchAll(/<figure class="index-print" data-id="([^"]+)"( data-selected)?>/g)]
  .map(([,id,flag])=>({id,selected:!!flag,removed:false})),onView);
assert.deepEqual([...archive.matchAll(/data-id="([^"]+)"/g)].map(m=>m[1]),all.filter(item=>item.removed).map(item=>item.id));
assert.match(box,/<video src="[^"]+door\.mp4" [^>]*autoplay loop muted playsinline/);
assert(!box.includes('box-play'));
const frames=[...box.matchAll(/data-frame="([^"]+)"/g)];
assert(box.includes(`--steps:${Math.max(0,selected-1)}"`));
assert(box.includes(`class="box-count">${selected}</span>`));
assert.equal(frames.length,all.length);
for(const [,frame] of frames){
 const [x,y,w,h]=frame.split(' ').map(Number);
 assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100,'The opening must fit inside its photograph');
}
const publishedSlugs=new Set(published.map(p=>p.properties.Slug));
for(const p of projects.filter(p=>!publishedSlugs.has(p.id))){
 assert(!fs.existsSync(new URL(`${p.id}/index.html`,gallery)),`Removed CMS project has no public article: ${p.id}`);
 assert(!galleryHome.includes(`href="${p.id}/"`),`Removed CMS project has no homepage entry: ${p.id}`);
}
assert(galleryHome.includes('trauma-induced-dissociative-amnesia/'));
const stillsSection = galleryHome.match(/id="stills"[\s\S]*?(?=<section class="gallery-section" id="films")/)?.[0];
assert(stillsSection?.includes('id="stills-title">Visual</h2>') && stillsSection.includes('4 projects') && stillsSection.includes('Game Screenshots'));
assert.deepEqual([...stillsSection.matchAll(/<article class="project-card"><a [^>]*href="([^"]+)"/g)].map(m=>m[1]),
 ['trauma-induced-dissociative-amnesia/', 'signs/', 'studies-in-line/', 'gran-turismo/'], 'Visual exhibition order');
const studies=fs.readFileSync(new URL(studiesRoute,gallery),'utf8');
assert(studies.includes('<h1>Studies in Line</h1>'));
assert.deepEqual([...studies.matchAll(/href="\.\.\/assets\/works\/studies-in-line\/(\d+)\.jpg"/g)].map(m=>m[1]),
 ['01','02','03','04','05','06'], 'Drawings precede the three views of the wire figure');
const studyLabels=['01','02 · Blind Contour Drawing','03 · Blind Contour Drawing','04','05','06'];
assert.deepEqual([...studies.matchAll(/<figcaption>([^<]+)<\/figcaption>/g)].map(m=>m[1]),studyLabels);
assert.deepEqual([...studies.matchAll(/data-image-title="([^"]+)"/g)].map(m=>m[1]),studyLabels);
const signs=fs.readFileSync(new URL(signsRoute,gallery),'utf8');
for(const html of [stillsSection, signs]){
 assert(html.includes(sign) && html.includes('class="turn-strip"'), 'Keep The Box and the turn strip');
 const artwork=[...html.matchAll(/<svg class="(\w+)-sign"[^>]*>[\s\S]*?<\/svg>/g)];
 assert.deepEqual(artwork.map(([,name])=>name),['turn','crossing','lane','box','signal','speed','drift']);
 for(const [svg,name] of artwork){
  const height=Number(svg.match(/viewBox="[^"]* (\d+)"/)[1]);
  const stroke=Number(svg.match(/<rect [^>]*?stroke-width="([\d.]+)"/)[1]);
  const scale=['crossing','lane','signal','drift'].includes(name)?1.13:1;
  assert(Math.abs(stroke*scale/height-4/196)<1e-6,`${name} border matches The Box at display size`);
 }
 const limit=artwork.find(([,name])=>name==='speed')[0];
 assert(limit.includes('clip-path="url(#speed-window)"') && !limit.includes('needle'));
 for(const [part,{d,transform}] of Object.entries(speedDigits(html===signs ? 0 : 55))){
  assert(limit.includes(`data-part="${part}" d="${d}" transform="${transform}"`),'Cover reads 55 and the race starts at 00');
 }
 assert.equal(html.split('id="turn-window"').length,2,'One clipping window for the moving lettering');
}
assert(signs.includes('href="../the-box-project/"') && signs.includes('class="signs-playback"'));
assert(signs.includes('No right turn. Right turn only.') && signs.includes('src="signs.mjs?'));
assert(signs.includes('class="crossing-control"') && signs.includes('Show skateboarder'));
assert(signs.includes('class="signal-control"') && signs.includes('class="speed-control"'));
const original=startFrame(0), stop=startFrame(original.next), go=startFrame(stop.next);
const colors=frame=>['topLight','middleLight','bottomLight'].map(part=>frame.parts[part].fill);
const [red,amber,green]=colors(original);
assert.equal(new Set([red,amber,green]).size,3);
assert(signs.includes('Speed limit sign, 0 miles per hour'));
assert.deepEqual([original.mph,stop.mph,go.mph],[0,0,112]);
assert.deepEqual(colors(stop),[red,red,red]);
assert.deepEqual(colors(go),[green,green,green]);
assert.deepEqual(startFrame(go.next),original);
assert.deepEqual(startFrame(startCycle),original);
assert.deepEqual(startFrame(startCycle-.01),original,'Stopped before the loop repeats');
for(const [dt,mph] of [[0,0],[.9,34],[1.02,34],[2.5,77],[3.24,47],[5.56,112],[6.7,60],[7.36,75],[8.5,0]]){
 assert.equal(startFrame(launchAt+dt).mph,mph);
}
const glyphs=Array.from({length:10},(_,n)=>speedDigits(n).units.d);
assert.equal(new Set(glyphs).size,10);
const digitY=part=>Number(part.transform.split(' ')[1].split(')')[0]);
function visibleSpeed(parts){
 return ['hundreds','tens','units'].map((name,i)=>{
  const next=['nextHundreds','nextTens','nextUnits'][i];
  const current=[parts[name],parts[next]].find(part=>part.d && Math.abs(digitY(part)-223)<85);
  return current ? glyphs.indexOf(current.d) : '';
 }).join('');
}
assert.equal(visibleSpeed(go.parts),'112');
assert.equal(visibleSpeed(stop.parts),'00');
assert.deepEqual(speedDigits(51,55,.5).tens,speedDigits(51).tens,'Unchanged digits stay fixed');
for(const [from,to] of [[51,55],[77,68],[99,102],[102,99]]){
 const mid=speedDigits(from,to,.5);
 assert.equal(digitY(mid.nextUnits)-digitY(mid.units),Math.sign(to-from)*170,'Roll up when accelerating and down when braking');
 assert.equal(visibleSpeed(speedDigits(from,to,.1)),String(from));
 assert.equal(visibleSpeed(speedDigits(from,to,.9)),String(to));
}
// Compare equal intervals at the two constant-speed sections.
const travel=dt=>startFrame(launchAt+dt+.1).progress-startFrame(launchAt+dt).progress;
assert(Math.abs(travel(5.6)/travel(.9)-112/34)<1e-8,'Travel is proportional to the speed on the sign');
let previous=startFrame(0);
for(let i=1;i<=startCycle*60;i++){
 const t=i/60, frame=startFrame(t);
 const {mph,parts,progress}=frame;
 if(t<=launchAt)assert.deepEqual([progress,mph],[0,0],'Car waits at zero until green');
 assert(Math.abs(mph-previous.mph)<=2,'No jumps on acceleration or braking');
 if(Math.abs(digitY(parts.units)-223)!==85 && Math.abs(digitY(parts.tens)-223)!==85){
  assert(Math.abs(Number(visibleSpeed(parts))-mph)<=7,'Rolling numbers follow the racing speed');
 }
 if(mph>0)assert(progress>previous.progress && progress<1,'The car moves forward when braking');
 previous=frame;
}
assert(signs.includes('class="lane-control"') && signs.includes('Right lane closed ahead.'));
const laneOpen=laneFrame(0), laneWork=laneFrame(held);
assert.deepEqual(laneFrame(laneCycle),laneOpen,'The construction loop returns to the original sign');
assert(!underConstruction(0) && underConstruction(held));
for(const word of ['right','lane','closed','ahead']){
 assert(signs.includes(`data-part="${word}" transform="${laneOpen[word].transform}"`));
 assert(stillsSection.includes(`data-part="${word}" transform="${laneOpen[word].transform}"`));
 const center=frame=>Number(frame[word].transform.match(/translate\(([\d.]+)/)[1]);
 assert(center(laneWork)<center(laneOpen),`${word} merges left`);
}
assert.notDeepEqual(laneFrame(6.6).pin,laneOpen.pin,'The I catches the helmet');
assert.deepEqual(laneFrame(7.5).pin,laneOpen.pin,'The I returns to normal');
const walkingFrame=crossingFrame(0), skatingFrame=crossingFrame(riding);
assert.deepEqual(crossingFrame(cycle),walkingFrame,'The crossing returns to the initial stride');
assert.notDeepEqual(crossingFrame(.22).legs,walkingFrame.legs,'The pedestrian takes a step');
assert(!onBoard(0) && onBoard(riding));
assert.notDeepEqual(skatingFrame.deck,walkingFrame.deck,'A crossing stripe bends into the skateboard');
assert.notDeepEqual(skatingFrame.wheels,walkingFrame.wheels,'The wheels unfold');
// The inner edge of the rotated 270-unit square is 135 minus half its stroke.
const insideDiamond=(x,y,radius)=>(Math.abs(x-200)+Math.abs(y-200))/Math.SQRT2+radius<131.5;
assert(signs.includes('class="drift-control"') && signs.includes('Drift the Mini Cooper'));
const sideways=startFrame(firstBendAt).progress;
const parked=driftFrame(0), sliding=driftFrame(sideways);
assert.deepEqual(driftFrame(1),parked,'The Mini returns to the warning sign');
assert(!drifting(0) && drifting(sideways));
assert.notDeepEqual(sliding.glass,parked.glass,'Turning exposes the side windows');
assert.notDeepEqual(sliding.tracks,parked.tracks,'Tyre marks follow the drift');
for(const html of [stillsSection,signs]){
 assert(html.includes(`data-part="tracks" d="${parked.tracks.d}"`),'Static signs share the initial S curves');
}
function skidSamples(frame){
 const [x,y,sx,sy]=frame.mini.transform.match(/-?[\d.]+/g).map(Number);
 // Each tyre starts at the top of its tread and has a diameter of 38.
 const tyres=[...frame.tyres.d.matchAll(/M(-?[\d.]+) (-?[\d.]+)h([\d.]+)/g)]
  .map(([,a,b,width])=>[x+sx*(Number(a)+width/2),y+sy*(Number(b)+38)]);
 const rear=tyres.slice(0,2).sort((a,b)=>a[0]-b[0]);
 assert(rear[0][1]+rear[1][1]>tyres[2][1]+tyres[3][1],'Rear axle is nearer the viewer');
 const lines=frame.tracks.d.split('M').slice(1);
 assert.equal(lines.length,2);
 return lines.map((line,wheel)=>{
  const points=line.split('L').map(pair=>pair.split(' ').map(Number));
  const [x,y]=points[0];
  assert(Math.hypot(x-rear[wheel][0],y-rear[wheel][1])<.25,'Skid begins at the rear tyre contact');
  for(const [x,y] of points) assert(insideDiamond(x,y,5),'Tyre marks clear the black border');
  return points.slice(1,-1); // Exclude the moving contact and the clipped end.
 });
}
let previousMarks=skidSamples(parked);
for(let i=1;i<=150;i++){
 const marks=skidSamples(driftFrame(i/150));
 // At these intervals there can be zero, one or two new road samples. Both
 // existing trails must translate together, including at the loop seam.
 assert([0,1,2].some(added=>{
  const dy=marks[0][added][1]-previousMarks[0][0][1];
  return dy>=0 && marks.every((line,w)=>line.slice(added,added+60).every(([x,y],j)=>{
   const [oldX,oldY]=previousMarks[w][j];
   return x===oldX && Math.abs(y-oldY-dy)<.11;
  }));
 }),'Existing skid marks stay fixed on the road as the camera advances');
 previousMarks=marks;
}
for(let i=0;i<216;i++){
 const {head,arms}=crossingFrame(cycle*i/216);
 assert(insideDiamond(head.cx,head.cy,19),'Head clears the sign border');
 const joints=arms.d.match(/-?[\d.]+/g).map(Number);
 for(let j=0;j<joints.length;j+=2) assert(insideDiamond(joints[j],joints[j+1],8),'Arms clear the sign border');
}
assert(galleryHome.indexOf('class="feature"') < galleryHome.indexOf('id="photography"'), 'Selected remains an independent feature above Photography');
assert(galleryHome.indexOf('id="photography"') < galleryHome.indexOf('id="stills"') && galleryHome.indexOf('id="stills"') < galleryHome.indexOf('id="films"'), 'Category order is Photography, Visual, Film');
assert(stillsSection.includes('assets/gran-turismo-placeholder.svg'), 'Gran Turismo has an explicit image placeholder');
const statementOpening='I believe the artist is not the ultimate authority on their own art.';
assert.match(galleryHome, /class="feature"[\s\S]*?href="trauma-induced-dissociative-amnesia\/"[\s\S]*?<\/section>\s*<div class="statement-card">/);
assert(!stillsSection.includes('class="statement-card"'));
assert(galleryHome.includes('<span class="statement-card-quote">The artist is not the ultimate authority on their own art.</span>'));
const statementPage=fs.readFileSync(new URL(statementRoute,gallery),'utf8');
assert(statementPage.includes('class="gallery-header"'));
assert.deepEqual([...statementPage.matchAll(/<strong>([^<]*)<\/strong>/g)].map(match=>match[1]),[statementOpening]);
assert(statementPage.includes('to become its co-storytellers.'));
assert(!stillsSection.includes('class="feature"'), 'The Selected hero is outside Visual');
for (const file of pages.filter(file => file.href.startsWith(gallery.href) && !file.href.endsWith(editorRoute))) assert.match(fs.readFileSync(file,'utf8'), /href="(?:\.\.\/)?#stills">Visual<\/a>/, 'Gallery Visual navigation returns to the Visual section');
const projectDirectory=fs.readFileSync(new URL('dist/projects/index.html',root),'utf8');
assert.match(projectDirectory, /class="directory-link" href="gran-turismo\/" target="_blank" rel="noopener noreferrer"/);
const atlasCard = projectDirectory.match(/class="project-feature project-feature--gran-turismo"[\s\S]*?<\/li>/)?.[0];
assert.match(atlasCard, /<h2[^>]*>GRAN TURISMO<\/h2><p[^>]*>A VR space adventure featuring throw-based teleportation<\/p>/);
const atlasCover = atlasCard.match(/<img class="gran-turismo-cover" src="([^"]+)"/)?.[1];
assert(atlasCover && fs.existsSync(new URL(`dist/projects/${atlasCover}`, root)), 'Ship the cover locally with Projects');
const projectPage=fs.readFileSync(new URL('dist/projects/gran-turismo/index.html',root),'utf8');
assert(projectPage.includes('<title>Gran Turismo | World Atlas</title>'));
assert.match(projectPage, /data-project-header/, 'Show shared project navigation on the atlas');
assert.match(projectPage, /site-cursor\.mjs/, 'Use the shared adaptive cursor on the atlas');
const gameStills=fs.readFileSync(new URL('gran-turismo/index.html',gallery),'utf8');
assert(gameStills.includes('Game Screenshots') && gameStills.includes('<h1>Gran Turismo</h1>'));
assert(!/<img[^>]*class="(?:print|story-image)|class="story-body"/.test(gameStills), 'No invented screenshots or article copy');
assert(!galleryHome.includes('class="stills-feature"'),'No duplicate standalone Stills entry');
assert.match(room,/href="\.\.\/\.\.\/gallery\/trauma-induced-dissociative-amnesia\/"/);
assert.match(room,/>Concept Photography and Game Screenshots<\/span>/);
console.log(`Passed: ${published.length} published CMS projects; archived cover provenance; removed routes; local pages/assets; Gallery hierarchy; Photographer entry; Spiral/Index labels; room Gallery entry; shared styles; neutral, uncropped images.`);
