import assert from 'node:assert/strict';
import { gameSkyDotReveal, gameSkyFrame } from '../dist/home-game-entrance.mjs';
import { paperPeelFrame } from '../dist/home-paper.mjs';

for (const from of [0, .15, .67]) {
  const first = gameSkyFrame(0, from);
  assert.deepEqual(first, { spread: from, blue: 0, sentence: 1, page: 0, done: false });
  let previous = first;
  for (let time = 1; time <= 1170; time++) {
    const frame = gameSkyFrame(time, from);
    assert(frame.spread >= previous.spread && frame.blue >= previous.blue && frame.page >= previous.page);
    assert(frame.sentence <= previous.sentence);
    if (frame.blue > 0) assert(frame.spread > .98, 'The dots reach the sides before the blue takes over');
    if (frame.page > 0) assert.equal(frame.blue, 1, 'Projects appears over the completed sky');
    if (frame.blue >= .25) assert.equal(frame.sentence, 0, 'The sentence has faded before the background becomes dark');
    previous = frame;
  }
  assert.deepEqual(previous, { spread: 1, blue: 1, sentence: 0, page: 1, done: true });
}

for (const y of [.05, .5, .95]) {
  assert.equal(gameSkyDotReveal(.5, y, 0), 0);
  assert(gameSkyDotReveal(.5, y, .16) > .5);
  assert.equal(gameSkyDotReveal(.05, y, .67), 0);
  assert.equal(gameSkyDotReveal(.95, y, .67), 0);
  for (let progress = 0; progress <= 100; progress++) {
    const alpha = [0, .15, .3, .5, .7, .85, 1].map(x => gameSkyDotReveal(x, y, progress / 100));
    assert(alpha[0] <= alpha[1] && alpha[1] <= alpha[2] && alpha[2] <= alpha[3]);
    assert(alpha[3] >= alpha[4] && alpha[4] >= alpha[5] && alpha[5] >= alpha[6]);
    for (let i = 0; i < 3; i++) assert(Math.abs(alpha[i] - alpha[6 - i]) < 1e-9);
  }
  assert.equal(gameSkyDotReveal(0, y, 1), 1);
  assert.equal(gameSkyDotReveal(1, y, 1), 1);
}

// Projects still uses the paper geometry when its homepage link is activated.
function area(polygon) {
  return Math.abs(polygon.reduce((sum, [x, y], i) => {
    const [nextX, nextY] = polygon[(i + 1) % polygon.length];
    return sum + x * nextY - y * nextX;
  }, 0) / 2);
}

for (const [width, height] of [[1440, 900], [390, 844], [844, 390], [3840, 2160]]) {
  const { paper: start } = paperPeelFrame(width, height, .08);
  assert(start.some(([x, y]) => y === 0 && x > 0 && x < width));
  assert(start.some(([x, y]) => x === width && y > 0 && y < height));
  assert(!start.some(([x, y]) => x === width && y === 0));
  assert(start.some(([x, y]) => x === width && y === height));
  assert.equal(paperPeelFrame(width, height, 0).depth, 0);
  const diagonal = paperPeelFrame(width, height, .5);
  assert(diagonal.depth > 20 && diagonal.end - diagonal.start > Math.min(width, height));
  const { paper: end } = paperPeelFrame(width, height, .92);
  assert(end.some(([x, y]) => x === 0 && y === height));
  assert(end.every(([x, y]) => x < width / 2 && y > height / 2));
  let previousArea = width * height;
  for (let frame = 1; frame <= 90; frame++) {
    const next = area(paperPeelFrame(width, height, frame / 90).paper);
    assert(next < previousArea);
    previousArea = next;
  }
  assert.equal(previousArea, 0);
}

console.log('Passed: center-out dot timing and symmetry; click continuity and blue-to-Projects arrival; paper geometry for the existing homepage return.');
