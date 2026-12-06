import assert from 'node:assert/strict';
import { gameSkyDotReveal, gameSkyDuration, gameSkyFrame, gameSkyReturnFrame } from '../dist/home-game-sky.mjs';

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

const duration = gameSkyDuration(0);
for (let time = 0; time <= duration; time += 5) {
  assert.deepEqual(gameSkyReturnFrame(time), gameSkyFrame(duration - time, 0));
}
assert.deepEqual(gameSkyReturnFrame(duration + 100), gameSkyFrame(0, 0));

console.log('Passed: center-out dot timing, click continuity and reverse playback from Projects to the homepage.');
