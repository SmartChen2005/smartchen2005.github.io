import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {MusicEngine,MODES,distanceToZone,rhythmHit,noteIndex,noteColor} from '../dist/projects/world-sensing-music-station/music-engine.mjs';
import {displayText,matrixFrame} from '../dist/projects/world-sensing-music-station/display-engine.mjs';
import {floorPoint,floorCoordinates,distanceAt,roomPose,sonarArc} from '../dist/projects/world-sensing-music-station/space-engine.mjs';
import {PlaceEngine,FAMILIAR_ROUTE,placeNotes,routePath} from '../dist/projects/world-sensing-music-station/place-score.mjs';
const root=new URL('../dist/projects/world-sensing-music-station/',import.meta.url);
const html=fs.readFileSync(new URL('index.html',root),'utf8');
const manifest=JSON.parse(fs.readFileSync(new URL('assets/sources.json',root),'utf8'));
for(const [folder,entries] of [['files',manifest.files],['assets',manifest.photos]])for(const entry of entries){
  assert.equal(createHash('sha256').update(fs.readFileSync(new URL(folder+'/'+encodeURIComponent(entry.file),root))).digest('hex'),entry.sha256,`Original ${entry.file}`);
}
for(const [,reference] of html.matchAll(/(?:src|href)="([^"]+)"/g))if(!/^(https?:|#|data:)/.test(reference))assert(fs.existsSync(new URL(reference,root)),reference);
const initial=new MusicEngine();
assert.deepEqual(initial.loops,[Array(8).fill(0),Array(8).fill(-1),Array(8).fill(-1)]);
assert.equal(initial.selected,0);assert.equal(initial.distance,45);assert.equal(initial.period,750);
initial.sample(100);assert(Math.abs(initial.distance-57.1)<1e-9);assert(Math.abs(initial.speed-12.1)<1e-9);
const before=initial.distance;assert.equal(initial.sample(-1),false);assert.equal(initial.distance,before);
assert.deepEqual([9.99,10,34.99,35,179.99,180,180.01].map(distanceToZone),[-1,0,0,1,6,7,-1]);
for(const mode of Object.keys(MODES))for(const selected of [0,1,2]){
  const engine=new MusicEngine();engine.setMode(mode);engine.selected=selected;
  engine.loops=[[1,2,4,1,2,4,1,2],[0,1,2,3,4,5,6,7],[7,6,5,4,3,2,1,0]];
  const stored=structuredClone(engine.loops);engine.replace();
  assert.deepEqual(engine.loops[selected],Array(8).fill(selected===0?0:-1),'Clear selected layer on arm');
  for(let i=0;i<8;i++){
    engine.distance=45+i*15;engine.speed=2;
    const tick=engine.tick();assert.equal(tick.completed,i===7?selected:null);
    for(let layer=0;layer<3;layer++)if(layer!==selected)assert.deepEqual(engine.loops[layer],stored[layer]);
  }
  assert.equal(engine.recording,false);
  const recorded=structuredClone(engine.loops);engine.setMode('techno');assert.deepEqual(engine.loops,recorded,'Mode changes preserve notes');
}
assert.equal(rhythmHit(2,0,4,'techno'),3);assert.equal(rhythmHit(2,2,4,'techno'),7);
assert.equal(rhythmHit(4,0,0,'trap'),0);assert.equal(rhythmHit(2,1,0,'trap'),5);
assert.equal(rhythmHit(2,3,0,'ambient'),5);assert.equal(rhythmHit(-1,3,0,'ambient'),0);
assert.deepEqual(Array.from({length:8},(_,z)=>noteIndex(z,'techno',true)),[0,2,4,5,4,2,1,3]);
assert.equal(noteIndex(0,'ambient',true),1);assert.equal(noteIndex(7,'ambient',false),6);
assert.equal(noteIndex(7,'trap',false),4);assert.equal(noteIndex(7,'trap',true),7);
const ambient=new MusicEngine();ambient.selected=2;ambient.replace();ambient.tick();assert.equal(ambient.loops[2][0],-1,'Slow Ambient motion writes silence');
const changes=new MusicEngine();changes.replace();changes.setMode('trap');assert(changes.recording);changes.selected=1;changes.distance=100;changes.tick();assert(changes.loops[1][0]>=0);
changes.randomize(()=>.5);assert.equal(changes.remaining,7,'Randomize does not cancel recording');changes.clear();assert.equal(changes.remaining,0);assert.equal(changes.step,-1);
const a=new MusicEngine(),b=new MusicEngine();for(let i=0;i<60;i++)a.sense(140,1/60);for(let i=0;i<120;i++)b.sense(140,1/120);assert(Math.abs(a.distance-b.distance)<1e-9);
const techno=new MusicEngine();techno.setMode('techno');assert.equal(techno.period,468);assert.equal(techno.tick().notes[0],1,'Techno keeps its kick even with empty loops');
assert.deepEqual(techno.frequencies([7,0,7]),[110,131,523]);
const trap=new MusicEngine();trap.setMode('trap');trap.tick();assert.equal(trap.tick().swingDelay,51);
techno.selected=1;techno.loops[1][2]=4;techno.loops[2][2]=6;const colors=techno.ledColors(-1);
assert.equal(colors.length,30);assert.deepEqual(colors[1],[80,80,80]);assert.deepEqual(colors[9],noteColor(6));assert.deepEqual(colors.slice(27),[[0,0,0],[0,0,0],[0,0,0]]);
assert.deepEqual(techno.ledColors(2)[9],[120,120,120]);
assert.equal(displayText('AMBIENT 80bpm RHY PLAY'),'AMBIENT 80BPM RHY');
assert.equal(matrixFrame('A',0).filter(Boolean).length,28);assert(matrixFrame('A',9).every(value=>!value));
assert.equal((html.match(/class="loop-led"/g)||[]).length,30);
assert.equal((html.match(/class="matrix-pixel"/g)||[]).length,64);
assert.equal((html.match(/class="process-sheet"/g)||[]).length,13);
assert.equal(manifest.processPages.length,13);
assert.deepEqual(manifest.processPages.map(page=>page.pdfPage),Array.from({length:13},(_,i)=>i+1));
for(const {file,pdfPage} of manifest.processPages){assert(fs.existsSync(new URL(`assets/${file}`,root)));assert(fs.existsSync(new URL(`assets/process-thumb-${String(pdfPage).padStart(2,'0')}.webp`,root)));}
const {file:heroClip,sha256:clipHash,poster,posterSha256,displaySize}=manifest.heroVideo;
for(const [file,hash] of [[heroClip,clipHash],[poster,posterSha256]]){
  assert.equal(createHash('sha256').update(fs.readFileSync(new URL('assets/'+file,root))).digest('hex'),hash,file);
}
const heroTag=html.match(/<figure class="hero-video">\s*(<video[^>]+>)/)?.[1];
assert(heroTag?.includes(`src="assets/${heroClip}"`));
assert(heroTag.includes(`poster="assets/${poster}"`));
assert(heroTag.includes(`width="${displaySize[0]}" height="${displaySize[1]}"`));
assert.match(heroTag,/\bmuted loop playsinline controls\b/);
assert(html.includes('A loop station + a musical instrument'));
assert(!routePath(FAMILIAR_ROUTE).includes('NaN'));
for(const mode of Object.keys(MODES))for(const layer of [0,1,2]){
  const instrument=new PlaceEngine();instrument.setMode(mode);instrument.selected=layer;instrument.replace();
  const first=FAMILIAR_ROUTE.map(([u,v])=>instrument.tickAt(u,v,true));
  assert(!instrument.recording);assert.equal(instrument.route.length,8);
  assert.deepEqual(instrument.loops[layer],FAMILIAR_ROUTE.map(([u,v],step)=>placeNotes(u,v,step,mode)[layer]));
  const second=FAMILIAR_ROUTE.map(([u,v])=>instrument.tickAt(u,v,true));
  assert.deepEqual(second.map(tick=>tick.notes[layer]),first.map(tick=>tick.notes[layer]),'Retracing the same route returns the same score');
  const loop=structuredClone(instrument.loops);instrument.setMode('ambient');assert.deepEqual(instrument.loops,loop);
  instrument.clear();assert.equal(instrument.route.length,0);
  assert.deepEqual(instrument.tickAt(.4,.4,false).notes,[0,-1,-1],'Empty web loops remain silent');
}
assert.equal((html.match(/data-scene=/g)||[]).length,2);
assert(!html.includes('autoplay=1'));
for(const u of [.12,.4,.88])for(const v of [0,.3,1]){
  const point=floorPoint(u,v),inverse=floorCoordinates(point.x,point.y);
  assert(Math.abs(inverse.u-u)<1e-12&&Math.abs(inverse.v-v)<1e-12,'Room projection inverse');
  const pose=roomPose(u,distanceAt(v));
  assert(Math.abs(pose.sensor.x-pose.wall.x-130*v)<1e-10&&Math.abs(pose.sensor.y-pose.wall.y-250*v)<1e-10,'Ray reaches the reflecting wall');
  assert(!sonarArc(pose.sensor,pose.wall,.5).includes('NaN'),'Finite sonar even at zero separation');
}
assert(!html.includes('M731 458C916'),'No loose external power lead geometry');
assert(html.includes('aria-label="Mute sound"'),'Default sound intent with accessible speaker icon');
console.log('Passed: original files/photos/firmware hashes; opening video and poster; 40ms sensing and source zone boundaries; exact note/rhythm/swing rules; empty startup; nine recording combinations; clear-on-arm and eight-step return; retained loops on mode changes; live controls during REC; 30-LED layout; original matrix glyphs; compact content and all local links.');
