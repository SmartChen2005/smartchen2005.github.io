import { prepareCanvas } from './home-paper.mjs';
import { drawSkyDot, projectsSkyGradient } from './projects-sky.mjs?rev=20261206-entrance-performance';

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
const spreadTime = from => 245 + (1 - from) * 260;
export const gameSkyDuration = from => spreadTime(from) + 610;

export function gameSkyDotReveal(x, y, spread) {
  const delay = .78 * Math.abs(2 * x - 1) + .045 * Math.abs(2 * y - 1);
  return smooth((spread - delay) / .175);
}

export function gameSkyFrame(elapsed, from) {
  const time = spreadTime(from);
  return {
    spread: from + (1 - from) * smooth(elapsed / time),
    blue: smooth((elapsed - time + 20) / 320),
    sentence: 1 - smooth((elapsed - time + 130) / 150),
    page: smooth((elapsed - time - 365) / 245),
    done: elapsed >= gameSkyDuration(from),
  };
}

export function gameSkyReturnFrame(elapsed) {
  return gameSkyFrame(Math.max(0, gameSkyDuration(0) - elapsed), 0);
}

export function createGameSkyPainter(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return null;
  let width = 0, height = 0, gradient, paintedSpread, paintedBlue;

  function clear() {
    if (width) context.clearRect(0, 0, width, height);
    width = 0;
  }

  function paint(sky, spread, blue = 0) {
    if (!width) {
      width = canvas.clientWidth || innerWidth;
      height = canvas.clientHeight || innerHeight;
      prepareCanvas(canvas, context, width, height);
      gradient = projectsSkyGradient(context, sky.stops, 0, width);
    } else if (spread === paintedSpread && blue === paintedBlue) return;
    paintedSpread = spread;
    paintedBlue = blue;
    context.clearRect(0, 0, width, height);
    if (blue) {
      context.globalAlpha = blue;
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
    }
    const light = smooth((blue - .18) / .55);
    for (const dot of sky.dots) {
      const visible = gameSkyDotReveal(dot.x, dot.y, spread);
      if (!visible) continue;
      const radius = dot.radius * (.76 + .24 * visible);
      const x = dot.x * width, y = dot.y * height;
      const rx = radius * width / sky.width, ry = radius * height / sky.height;
      if (light < 1) drawSkyDot(context, dot.blue, x, y, rx, ry, visible * (1 - light) * .59);
      if (light > 0) drawSkyDot(context, dot.white, x, y, rx, ry, visible * light);
    }
  }

  return { clear, paint };
}
