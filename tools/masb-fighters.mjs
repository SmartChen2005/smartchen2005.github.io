// Original 96-cell sprites. Each movable part is a separate ink layer.
// Coordinates describe the art in pixels, independent of the display size.
const palette = {
  k:'#0e121b', n:'#263348', s:'#486585', b:'#75baff', l:'#a5d6ff',
  g:'#94a9c2', w:'#e4eff9', h:'#fff', t:'#135a64', e:'#36c7b2', m:'#a7ffea',
  o:'#ffae7c', a:'#ffe4ad', v:'#504472', p:'#bb9dda'
};

function layer(name, draw, silhouette) {
  const grid = Array.from({length:96}, () => Array(96).fill(' '));
  function line(color, ...xy) {
    for (let i=2; i<xy.length; i+=2) {
      const x=xy[i-2], y=xy[i-1], dx=xy[i]-x, dy=xy[i+1]-y;
      const steps=Math.max(Math.abs(dx),Math.abs(dy),1);
      for (let j=0; j<=steps; j++) grid[Math.round(y+dy*j/steps)][Math.round(x+dx*j/steps)]=color;
    }
  }
  function fill(color, ...xy) {
    const closed=xy.concat(xy.slice(0,2));
    for (let y=0; y<96; y++) {
      const hits=[];
      for (let i=2; i<closed.length; i+=2) {
        const [x1,y1,x2,y2]=closed.slice(i-2,i+2);
        if ((y1>y)!==(y2>y)) hits.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)));
      }
      hits.sort((a,b)=>a-b);
      for (let i=0; i<hits.length; i+=2) grid[y].fill(color,hits[i],hits[i+1]+1);
    }
    line(color,...closed);
  }
  function shape(color,...xy) {
    fill(color,...xy);
    line('k',...xy,...xy.slice(0,2));
  }
  draw(shape,fill,line);
  // Combine identical horizontal runs, including repeated rows.
  if (silhouette) grid.forEach((row,y)=>row.forEach((c,x)=>{if(c!==' ')silhouette[y][x]=c;}));
  const paths = {};
  grid.forEach((row,y)=>{
    for (const match of row.join('').matchAll(/(\S)\1*/g)) {
      const run=match[0], x=match.index, end=x+run.length;
      let height=1;
      while (y+height<96 && grid[y+height].slice(x,end).join('')===run) {
        grid[y+height].fill(' ',x,end);
        height++;
      }
      paths[run[0]]=(paths[run[0]]??'')+`M${x} ${y}h${run.length}v${height}H${x}Z`;
    }
  });
  return `<g class="pixel-${name}">`+Object.entries(paths).map(([c,d])=>`<path fill="${palette[c]}" d="${d}"/>`).join('')+'</g>';
}

function guardian(silhouette) {
  const part = (name,draw) => layer(name,draw,silhouette);
  return [
    part('wing',(shape,fill,line)=>{
      shape('n',49,32,58,21,62,8,59,4,66,5,75,16,80,33,81,48,72,39,66,42);
      fill('s',61,22,64,10,72,21,75,32,68,28,69,35);
      line('g',61,5,65,6,74,17,78,29);
      line('l',60,6,63,6,67,10);
      line('k',66,12,69,29);
      shape('n',41,32,31,25,28,13,31,7,36,5,31,3,25,5,13,16,5,30,2,48,4,66,10,56,14,55,21,45,24,48,28,42,37,40);
      fill('s',4,57,5,38,10,24,21,12,25,11,17,25,10,52);
      fill('s',14,49,18,31,25,14,21,42);
      fill('s',24,41,26,17,31,29,35,34,28,37);
      line('k',10,55,13,37,18,23,26,10);
      line('g',5,58,5,40,9,26,16,16,27,6,33,5);
      line('w',8,28,14,18,26,6,31,4,34,5);
      line('b',12,53,15,37,18,27,25,13);
      line('g',23,45,25,26,27,15,30,25,35,30);
      line('b',4,60,8,54,11,54);
    }),
    part('tail',(shape,fill,line)=>{
      shape('s',45,50,35,63,26,71,17,72,12,69,12,64,16,61,21,61,17,58,14,59,9,64,9,70,14,76,25,78,35,74,48,63);
      line('g',11,65,11,69,15,73,24,74,33,70,38,64);
      line('b',14,75,23,77,32,74);
      fill('w',13,61,16,59,19,60);
      for(let x=19;x<33;x+=4)line('k',x,74-Math.floor((x-19)/4),x+1,76-Math.floor((x-19)/4));
    }),
    part('armor',(shape,fill,line)=>{
      // Greaves and offset, planted feet.
      shape('n',48,51,57,50,64,65,60,80,64,85,70,87,70,90,56,90,54,85,55,72,48,65);
      fill('s',53,56,59,55,63,65,59,70,55,68);
      fill('w',60,61,63,66,60,69,58,67);
      fill('g',56,72,60,70,58,81,56,84);
      line('w',58,73,57,80);
      line('g',57,86,61,84,64,87,68,88);
      shape('s',40,53,51,57,47,66,42,72,37,83,40,88,40,91,28,91,28,86,32,81,33,69,32,64);
      fill('g',39,58,46,61,42,67,35,65);
      shape('w',33,65,41,64,43,69,37,73,32,70);
      fill('g',34,68,39,69,41,68,37,72);
      fill('w',34,73,38,74,34,82,31,85);
      line('n',32,82,37,84,31,86,39,88);
      line('w',29,89,32,86,36,87,38,89);
      shape('n',37,31,47,24,59,29,66,40,57,52,41,54,34,43);
      fill('g',39,34,50,38,60,32,60,43,52,49,41,46);
      fill('w',40,35,49,38,54,38,59,35,57,41,48,42,41,39);
      line('s',40,40,51,44,59,41);
      line('w',42,44,51,47,56,45);
      fill('b',48,36,53,36,51,41);
      line('h',50,37,51,38);
      shape('s',39,48,50,51,58,48,60,57,54,60,49,56,44,61,35,58);
      line('g',39,51,49,54,58,51);
      line('w',37,56,40,52,46,54);
      fill('b',46,51,53,51,50,63,46,65);
      fill('l',48,53,50,54,48,61);
      shape('g',29,37,30,31,35,26,42,27,46,34,40,39);
      fill('w',31,34,34,29,40,28,43,32,38,31,35,35);
      line('b',31,36,40,37,44,34);
      shape('g',56,31,61,26,67,28,70,36,62,39);
      line('w',60,30,63,28,67,31);
      // Brow, muzzle, fangs, crest and twin horns.
      shape('s',41,26,39,19,43,12,52,11,59,16,59,19,65,21,64,26,59,26,57,33,49,34);
      fill('g',42,22,44,15,52,12,58,17,58,21,64,22,63,24,53,22,48,28);
      fill('w',43,18,48,13,53,14,57,19,51,17);
      fill('k',47,19,56,20,57,22,49,24);
      line('b',49,20,54,21,52,22);
      line('h',53,21,54,21);
      fill('k',51,25,59,24,56,31,51,31);
      line('w',52,26,52,29);line('g',55,26,55,28);
      line('w',58,22,63,22);line('k',62,23,63,23);
      line('l',44,24,47,30,53,33,56,32);
      shape('o',48,16,38,12,33,5,34,14,43,20);
      line('a',35,10,39,14,45,16);
      shape('o',53,12,55,5,57,12,56,15);
      fill('b',40,18,32,17,38,21,31,23,39,25,43,22);
      line('l',34,18,40,20);
    }),
    part('shield',(shape,fill,line)=>{
      shape('s',62,36,73,33,84,35,83,50,79,58,73,63,66,58,62,49);
      line('w',63,46,63,37,73,34,83,36,82,46);
      line('g',64,50,68,57,73,61,78,57,81,50);
      shape('t',65,39,73,36,81,38,80,50,77,56,73,59,68,55,65,48);
      fill('e',74,38,79,39,79,49,76,55,73,57);
      line('m',67,40,73,38,78,39);
      fill('m',72,41,74,45,78,46,74,48,72,54,71,48,67,46,71,45);
      line('t',76,51,80,47);line('e',66,47,69,44);
    }),
    part('sword',(shape,fill,line)=>{
      shape('s',30,38,38,40,34,47,40,55,36,62,30,59,25,48);
      line('w',31,40,27,47,32,54);
      fill('g',28,48,34,49,37,54,33,56);
      line('n',28,51,35,52);
      shape('t',25,56,44,57,46,54,45,58,83,61,93,66,44,64,41,68,40,62,25,60);
      fill('e',45,59,81,62,90,65,45,63);
      line('h',46,59,81,62,87,64);
      line('m',48,62,65,63);
      line('o',41,56,42,65);line('a',26,57,40,58);
      shape('s',31,55,37,54,40,58,37,62,31,61);
      line('w',32,56,36,55,38,57);line('g',34,58,37,58);
    })
  ].join('');
}

function duelist() {
  return [
    layer('scarf',(shape,fill,line)=>{
      shape('v',48,36,57,26,68,25,77,17,88,17,94,10,92,21,78,30,73,31,86,32,94,29,88,37,78,39,59,35);
      fill('p',57,30,68,28,79,19,89,18,92,15,89,20,77,25,71,30);
      line('p',68,32,82,35,88,34);
      line('o',80,18,89,18,93,13);
    }),
    layer('tunic',(shape,fill,line)=>{
      shape('n',47,55,62,49,74,63,77,80,85,87,83,90,71,90,66,76,55,68);
      fill('v',59,56,68,59,73,67,62,63);
      line('p',70,63,73,67,75,77);
      line('s',67,75,74,72,69,78,75,76,71,81,76,80);
      line('g',73,87,76,84,82,88);
      shape('n',55,57,48,67,38,73,34,88,15,88,15,85,24,81,27,67,39,55);
      fill('v',30,66,40,57,50,60,42,62,34,69);
      line('p',29,66,37,60,42,60);
      line('s',28,72,35,74,27,75,34,78,26,78,33,81);
      line('g',18,85,25,82,31,83);
      shape('n',35,35,48,27,59,28,68,39,61,47,74,60,57,58,51,65,43,59,32,60,38,50);
      fill('v',39,39,48,33,58,33,49,44,44,48);
      line('p',42,47,53,36,59,34);
      line('s',53,46,60,39,61,42,56,45);
      shape('v',36,50,59,47,63,51,49,54,37,54);
      line('o',38,52,59,49);
      fill('p',48,50,46,56,39,61,44,56,44,52);
      shape('n',60,31,67,32,72,41,80,48,77,55,66,47,58,44,56,38);
      line('p',61,32,66,33,70,41);
      fill('v',58,39,64,36,69,43,64,41,61,43);
      line('g',70,45,73,43,72,48,76,46,74,50);
      shape('n',77,49,84,50,88,54,83,53,85,57,80,55,80,59,75,54);
      line('o',77,52,80,50,83,51);
      // Shadow under a folded hood with a narrow slit of amber.
      shape('n',31,31,28,22,32,15,42,10,58,11,63,14,57,16,56,27,48,35,37,37);
      fill('v',30,23,33,16,43,11,58,12,48,16,42,21,37,19);
      line('p',31,20,35,15,43,11,55,12);
      line('s',45,20,52,15,56,15,52,19,54,24,49,30);
      shape('k',30,24,36,21,44,23,48,26,44,32,37,35,32,32);
      fill('o',31,25,35,27,33,28,31,28);
      fill('o',38,27,44,25,42,28,39,28);
      line('a',39,27,41,27);
      fill('s',33,30,38,29,44,30,37,32);
      line('v',34,34,40,35,50,30);
      shape('v',35,36,44,34,53,27,59,27,51,36,38,40);
      line('p',39,38,47,35,55,29);
    }),
    layer('sword',(shape,fill,line)=>{
      shape('n',38,37,45,41,41,51,29,57,24,52,31,47,34,40);
      fill('v',34,46,36,40,41,39,38,47);
      line('p',31,48,35,40,39,38);
      line('g',30,50,34,53,32,48,37,51);
      shape('s',2,23,14,38,26,49,29,48,25,54,36,63,33,65,22,56,18,57,20,53,8,39);
      fill('w',4,28,13,40,24,50,22,52,10,39);
      line('o',6,32,12,41,21,51);line('a',21,55,26,49);
      shape('v',25,53,29,53,32,57,29,61,23,57);
      line('o',25,55,29,54,30,56);
    })
  ].join('');
}

const size = 'viewBox="0 0 96 96" width="480" height="480"';
const silhouette = Array.from({length:96}, () => Array(96).fill(' '));
const drawings = {guardian:guardian(silhouette), duelist:duelist()};

export function lineFighter(drawing,name) {
  if (!Object.hasOwn(drawings,drawing)) throw new Error('Unknown fighter');
  return `<svg class="process-fighter" data-line-fighter="${drawing}" ${size} role="img" aria-label="${name.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')} — pixel illustration" shape-rendering="crispEdges">${drawings[drawing]}</svg>`;
}

// Typeset the actual prompt onto the same cells as the armor. No image decoding,
// external fonts or animation loop is required for either cover.
export function coverAssets(prompt) {
  const letters=prompt.replace(/\s/g,'').replace(/[^a-zA-Z.,-]/g,'');
  let index=0;
  const rows=silhouette.map((row,y)=>{
    const line=row.map(c=>c===' '?' ':letters[index++%letters.length]).join('');
    return [...line.matchAll(/\S+/g)].map(m=>`<text x="${m.index}" y="${y+.93}" textLength="${m[0].length}" lengthAdjust="spacingAndGlyphs">${m[0]}</text>`).join('');
  }).join('\n');
  const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" ${size}>${body}</svg>\n`;
  return {
    'guardian.svg': svg(`<g shape-rendering="crispEdges">${drawings.guardian}</g>`),
    'description.svg': svg(`<g font-family="monospace" font-size="1.25" fill="#75baff">${rows}</g>`)
  };
}

const terms = ['dragon knight','weathered wings','emerald shield'];
export function coverPrompt(prompt,interactive=false) {
  let sentence=prompt.slice(0,prompt.indexOf('.')+1).replaceAll('&','&amp;').replaceAll('<','&lt;');
  for (const [i,term] of terms.entries()) {
    const part=['knight','wings','shield'][i];
    sentence=sentence.replace(term,interactive
      ? `<button type="button" data-part="${part}" aria-pressed="false" aria-controls="guardian-proof" disabled>${term}</button>`
      : `<span data-part="${part}">${term}</span>`);
  }
  return `<p class="fighter-prompt">${sentence}</p>`;
}

export function coverArt(base='',interactive=false) {
  const image=(file,alt)=>`<img src="${base}assets/${file}.svg" width="480" height="480" alt="${alt}" draggable="false"${interactive?'':' loading="lazy"'}>`;
  return `<div class="fighter-proof"${interactive?' id="guardian-proof"':''}>
    ${image('description','')}${image('guardian',interactive?'A dragon knight assembled from the character description, with silver armor, wings and an emerald shield.':'')}
${interactive?'    <input type="range" aria-label="Reveal the pixel fighter" min="0" max="100" value="60" disabled>':''}
  </div>`;
}
