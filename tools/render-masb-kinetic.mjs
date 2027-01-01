// Standalone, unlisted experiment. Read the published document, never write to it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const slug = 'multiverse-all-star-battlefront';
const source = path.join('dist/projects', slug);
const target = source + '-kinetic';
const original = fs.readFileSync(path.join(source, 'index.html'), 'utf8').replaceAll('\r\n','\n');
let html = original.replace(/(src|href)="(?=assets\/|files\/|(?:cover|battlefront|battle-process)\.)/g, `$1="../${slug}/`);

function replace(before, after) {
  assert(html.includes(before), 'Update the study for the new markup: ' + before);
  html = html.replace(before, after);
}
replace('<title>', '<meta name="robots" content="noindex, nofollow">\n  <title>');
replace('Battlefront | Smart Chen', 'Battlefront | Kinetic study | Smart Chen');
replace('</head>', `  <link rel="stylesheet" href="kinetic.css">
  <script type="module" src="kinetic.mjs"></script>
</head>`);

replace('<h1>Multiverse<br>All-Star Battlefront</h1>', `<h1><span>Multiverse</span> <span class="star-line">All<span class="hyphen">-<i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i></span>Star</span> <span>Battlefront</span></h1>`);
replace('>A sentence becomes a showdown.</h2>',
  '><span>A sentence becomes</span> <span class="showdown">a showdown.</span></h2>');
replace('>The same journey.<br>Many possible worlds.</h2>',
  '><span>The same journey.</span> <span>Many possible worlds.</span></h2>');
replace('>Behind<br>the battle.</h2>', '><span>Behind</span> <span>the battle.</span></h2>');

const output = path.join(target,'index.html');
if (process.argv.includes('--check')) {
  assert.equal(fs.readFileSync(output,'utf8').replaceAll('\r\n','\n'), html, 'Regenerate the kinetic preview');
} else {
  fs.mkdirSync(target, {recursive:true});
  fs.writeFileSync(output,html);
}
console.log('Kinetic preview:', output);
