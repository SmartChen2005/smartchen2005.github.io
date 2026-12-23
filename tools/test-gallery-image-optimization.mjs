import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { imageDimensions } from './gallery-image.mjs';

const manifest=JSON.parse(fs.readFileSync('tools/gallery-image-renditions.json','utf8'));
const policy=JSON.parse(fs.readFileSync('tools/gallery-image-policy.json','utf8'));
assert.deepEqual(manifest.policy,policy);
assert.equal(policy.longEdge,3000);
const checked=new Set();
let variants=0;
for(const [source,record] of Object.entries(manifest.images)){
  const bytes=fs.readFileSync(path.join('dist',source));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),record.sha256,'Original must remain byte-identical: '+source);
  assert.deepEqual(imageDimensions(bytes),{width:record.width,height:record.height});
  assert.equal(new Set(record.variants.map(v=>v.width)).size,record.variants.length,'Each srcset width must be unique');
  for(const v of record.variants){
    assert(Math.max(v.width,v.height)<=3000 && v.width<=record.width && v.height<=record.height,'No enlargement and no image over the selected cap');
    assert(Math.abs(v.width*record.height-v.height*record.width)<=Math.max(record.width,record.height),'Full composition and natural ratio are retained');
    if(!checked.has(v.path)){
      const encoded=fs.readFileSync(path.join('dist',v.path));
      assert.equal(encoded.length,v.bytes);
      assert.equal(createHash('sha256').update(encoded).digest('hex'),v.sha256);
      assert.deepEqual(imageDimensions(encoded),{width:v.width,height:v.height});
      checked.add(v.path);
    }
    variants++;
  }
}
for(const target of Object.values(manifest.aliases))assert(manifest.images[target]);
// The Box has a stricter cap on the linked files themselves. Include the
// off-view template and copies used by other exhibitions and the old home.
const box=fs.readFileSync('dist/gallery/the-box-project/index.html','utf8');
const boxPhotos=[...box.matchAll(/href="\.\.\/(assets\/[^"]+\.jpg)" data-frame=/g)].map(m=>'gallery/'+m[1]);
assert.equal(new Set(boxPhotos).size,27);
const sharedPrints=['do1040397','do1040663','do1050186','dsc00736'].map(id=>'gallery/assets/works/cathedrals-'+id+'.jpg');
for(const file of [...boxPhotos,...sharedPrints]){
  const record=manifest.images[file];
  assert(record && Math.max(record.width,record.height)<=2560,'Oversized Box image: '+file);
}
for(const id of ['7791361ef9a438ead7e13223550a212b','c6495aef5fe2fd2016e174644e7e9637','f85d2017537b65c254e52f035d2aa3ee']){
  for(const base of ['dist/','dist/projects/figures-of-speech/editions/2026-10-27/runtime/']){
    const file=base+'photography-preview/'+id+'.jpg';
    const {width,height}=imageDimensions(fs.readFileSync(file));
    assert(Math.max(width,height)<=2560,'Oversized Box preview: '+file);
  }
}
for(const relative of fs.readdirSync('dist/gallery/assets',{recursive:true})){
  if(relative.startsWith('optimized'+path.sep)||! /\.(?:webp|jpe?g|png|avif|gif)$/i.test(relative))continue;
  assert(manifest.aliases['gallery/assets/'+relative.replaceAll('\\','/')],'Every retained Gallery raster must be covered');
}
const pages=JSON.parse(fs.readFileSync('dist/gallery/generated-pages.json'))
  .map(p=>'dist/gallery/'+p).concat('dist/projects/polaroid-of-yesterday/photography/index.html');
for(const file of pages){
  const html=fs.readFileSync(file,'utf8');
  assert(! /<link\b[^>]*as="image"[^>]*href="(?![^"]*optimized)[^"]+\.(?:webp|jpe?g|png)/.test(html),'Do not preload an obsolete full-size preview');
  for(const [tag] of html.matchAll(/<img\b[^>]*>/g)){
    if(tag.includes('.svg')||! /\bsrc="[^"]+"/.test(tag))continue;
    assert(tag.includes('/gallery/assets/optimized/'),file+' must use optimized raster copies');
    assert(tag.includes('srcset=')&&tag.includes('sizes='),'Images require responsive candidates and a slot size');
  }
  const linked=(html.match(/class="(?:story-cover )?story-image-open"|class="print-link"/g)||[]).length;
  assert.equal((html.match(/data-view-src=/g)||[]).length,linked,'Every selectable photo has a capped high-resolution viewer image');
}
console.log(`Passed: ${Object.keys(manifest.images).length} original hashes; ${variants} responsive variants; 3000px cap/no upscaling; natural ratios; every Gallery raster and all ${pages.length} public Gallery/Stills pages.`);
