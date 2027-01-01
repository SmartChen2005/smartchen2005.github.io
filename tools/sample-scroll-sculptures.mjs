// node tools/sample-scroll-sculptures.mjs <first original .mp4>
// Sample one pose per sculpture. No footage, background or time dimension in the output.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const source = process.argv[2];
assert(source, 'Expected the first recording');
const poses = [
  // Mask vertices are in 640 × 480 design coordinates.
  ['beard', 46, 4, [
    [20,480],[66,445],[108,417],[161,410],[173,387],[150,340],[165,294],
    [150,268],[169,237],[154,204],[163,191],[155,164],[165,113],[189,85],
    [184,62],[201,24],[240,22],[247,13],[302,0],[413,0],[446,12],[471,43],
    [478,69],[527,92],[532,122],[505,118],[510,150],[492,171],[495,196],
    [474,210],[464,247],[434,261],[421,303],[429,324],[409,326],[416,374],
    [429,389],[414,424],[407,453],[465,480]
  ]],
  ['marble', 180, 3, [
    [246,480],[251,427],[204,378],[168,346],[147,288],[136,245],[130,210],
    [129,158],[147,142],[123,113],[132,81],[151,58],[187,51],[191,40],
    [216,34],[230,14],[288,4],[337,12],[385,57],[410,59],[427,78],[455,87],
    [473,112],[495,144],[500,185],[491,227],[478,237],[490,277],[483,318],
    [474,325],[482,368],[477,427],[454,454],[454,480]
  ]]
];

for (const [name, frame, pitch, outline] of poses) {
  const gray = execFileSync('ffmpeg', ['-v','error','-threads','4','-i',source,
    '-vf', `select=eq(n\\,${frame}),scale=640:480:flags=area:out_range=full,format=gray`,
    '-frames:v','1','-f','rawvideo','-']);
  assert.equal(gray.length, 640 * 480);
  const levels = [];
  for (let y = 0; y < 480; y += pitch) {
    const edges = [];
    for (let i = 0; i < outline.length; i++) {
      const [a,b] = outline[i], [c,d] = outline[(i+1) % outline.length];
      if ((b > y) !== (d > y)) edges.push(a + (y-b) * (c-a) / (d-b));
    }
    for (let x = 0; x < 640; x += pitch) {
      if (!(edges.filter(v => v > x).length % 2)) {
        levels.push(0);
        continue;
      }
      let sum = 0, peak = 0;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        // Continue the shoulder through the narrow device indicator.
        const row = name === 'beard' && y >= 463 && x > 181 ? y-12 : y;
        const value = gray[Math.max(0, row+j) * 640 + x+i];
        sum += value;
        peak = Math.max(peak, value);
      }
      levels.push(Math.max(1, Math.min(255, Math.round((sum / 25 * .74 + peak * .26) * 1.13))));
    }
  }
  writeFileSync(new URL('../dist/scroll-study/' + name + '.bin', import.meta.url), Buffer.from(levels));
  console.log(name, levels.filter(Boolean).length, 'surface samples');
}
