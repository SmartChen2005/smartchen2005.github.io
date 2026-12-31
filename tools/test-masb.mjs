import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const root='dist/projects/multiverse-all-star-battlefront';
const source=JSON.parse(fs.readFileSync('tools/masb-source/content.json','utf8'));
const html=fs.readFileSync(`${root}/index.html`,'utf8');
const coverFiles = ['guardian.svg','description.svg'].map(name=>root+'/assets/'+name);
const covers = coverFiles.map(file=>fs.readFileSync(file,'utf8'));
const processData=fs.readFileSync(`${root}/process-data.mjs`,'utf8');
execFileSync(process.execPath,['tools/render-masb.mjs']);
assert.equal(fs.readFileSync(`${root}/index.html`,'utf8'),html,'Published page must match the renderer');
assert.equal(fs.readFileSync(`${root}/process-data.mjs`,'utf8'),processData,'Published example must match the maintained source');
assert.deepEqual(coverFiles.map(file=>fs.readFileSync(file,'utf8')),covers,'Cover assets must match the sprite and prompt');
const directory=fs.readFileSync('dist/projects/index.html','utf8');
for (const file of coverFiles) {
  assert(html.includes('src="'+path.relative(root,file).replaceAll('\\','/')+'"'));
  assert(directory.includes('src="'+file.slice('dist/projects/'.length)+'"'));
}
assert.equal((html.match(/<button type="button" data-part=/g)||[]).length,3);
assert(html.includes('class="pixel-scarf"') && html.includes('class="pixel-shield"'));
const guide=JSON.parse(fs.readFileSync('tools/masb-source/user-document.json','utf8'));
const pdf=fs.readFileSync(`${root}/files/${guide.file}`);
assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
assert.equal(createHash('sha256').update(pdf).digest('hex'),guide.sha256,'Preserve the supplied user guide byte-for-byte');
assert(html.includes('Application currently unavailable.'));
assert(html.includes('Stats, actions, and outcome are a scripted example.'));
const pageNav=html.match(/<nav aria-label="On this page">([\s\S]*?)<\/nav>/)[1];
const destinationOrder=[...pageNav.matchAll(/href="#([^"]+)"/g)].map(([,id])=>html.indexOf(`id="${id}"`));
assert(destinationOrder.every((position,i)=>position>=0&&(i===0||position>destinationOrder[i-1])),'Page directory must follow the actual section order');
const processSection=html.slice(html.indexOf('id="experience"'),html.indexOf('id="archive"'));
assert(!/<(?:img|image)\b/i.test(processSection),'The animated sequence uses no game images');
assert.equal((processSection.match(/data-line-fighter=/g)||[]).length,4,'Generate, both combatants and result use layered pixel characters');
const decode=text=>text.replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"');
const opening=html.slice(html.indexOf('<main>'),html.indexOf('id="experience"'));
assert(opening.includes('id="overview"') && !html.includes('Original project introduction'));
assert.deepEqual([...opening.matchAll(/<p>(.*?)<\/p>/g)].map(m=>decode(m[1])),source.intro.slice(1),
  'Show the three introduction paragraphs before How it plays');
for (const paragraph of source.intro.slice(1)) {
  assert.equal(decode(html).split(paragraph).length,2,'Each introduction paragraph appears only once');
}
// Compare the document itself, excluding the duplicate navigation labels.
const article=decode(html.match(/<article[^>]*>([\s\S]*?)<\/article>/)[1].replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ');
let cursor=0;
for(const block of source.blocks.slice(2).filter(b=>b.text)){
  const index=article.indexOf(block.text,cursor);
  assert(index>=cursor,`Document block is missing or out of order: ${block.text.slice(0,50)}`);
  cursor=index+block.text.length;
}
assert.equal((html.match(/data-preview/g)||[]).length,19,'Preserve all original images');
for(const item of source.media) assert.equal((html.match(new RegExp(`href="assets/${item.file.replaceAll('.', '\\.')}"`, 'g'))||[]).length,1,`Original media appears once: ${item.file}`);
assert(html.indexOf('id="archive"')<html.indexOf('id="user-guide"') && html.indexOf('id="user-guide"')<html.indexOf('id="technical-document"'),'Archive leads into guide and full document');
assert.equal((html.match(/data-beat-button=/g)||[]).length,6,'All six narrated exchanges are manually accessible');
assert.equal((html.match(/<li>/g)||[]).length,2,'Preserve the source ordered list');
assert.equal((html.match(/class="document-section"/g)||[]).length,7);
assert.equal((html.match(/class="contribution"/g)||[]).length,4);
const items=[...source.media,...source.blocks.filter(b=>b.kind==='image')];
for(const item of items){
  const file=path.join(root,'assets',item.file);
  assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'),item.sha256,`Original asset changed: ${file}`);
  assert(item.width>0 && item.height>0,'Every asset reserves its original image ratio');
}
for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(/^(https?:|mailto:|#)/.test(ref))continue;
  assert(fs.existsSync(path.resolve(root,ref.split(/[?#]/,1)[0])),`Missing destination: ${ref}`);
}
for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert(html.includes(`id="${id}"`),`Missing anchor: ${id}`);
assert(!/<iframe|https:\/\/(sites|docs)\.google\.com\/(?:sitesv|docs)-images/.test(html),'No expiring remote image URLs or source embeds');
assert(fs.readFileSync('dist/projects/index.html','utf8').includes('href="multiverse-all-star-battlefront/"'));
console.log('Passed: render parity; original user-guide PDF hash; honest availability/example labels; complete ordered source copy; 7 sections; 4 contributors; 19 original image checksums and ratios; all routes and anchors.');
