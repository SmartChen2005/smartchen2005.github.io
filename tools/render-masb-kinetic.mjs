// Preserve old links to the unlisted study. Read the published document, never write to it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const slug = 'multiverse-all-star-battlefront';
const source = path.join('dist/projects', slug);
const target = source + '-kinetic';
const original = fs.readFileSync(path.join(source, 'index.html'), 'utf8').replaceAll('\r\n','\n');
let html = original.replace(/(src|href)="(?=assets\/|files\/|(?:cover|battlefront|battle-process|kinetic)\.)/g, `$1="../${slug}/`);

function replace(before, after) {
  assert(html.includes(before), 'Update the study for the new markup: ' + before);
  html = html.replace(before, after);
}
replace('<title>', '<meta name="robots" content="noindex, nofollow">\n  <title>');
replace('Battlefront | Smart Chen', 'Battlefront | Kinetic study | Smart Chen');
const output = path.join(target,'index.html');
if (process.argv.includes('--check')) {
  assert.equal(fs.readFileSync(output,'utf8').replaceAll('\r\n','\n'), html, 'Regenerate the kinetic preview');
} else {
  fs.mkdirSync(target, {recursive:true});
  fs.writeFileSync(output,html);
}
console.log('Kinetic preview:', output);
