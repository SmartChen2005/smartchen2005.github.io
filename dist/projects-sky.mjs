// Read the same responsive artwork that Projects paints as its fixed background.
const artwork = new Map();

function makeLight(glow, ink, coreRatio, coreOpacity) {
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = 48;
  const context = stamp.getContext('2d');
  const center = stamp.width / 2;
  const halo = context.createRadialGradient(center, center, 0, center, center, center);
  for (const [offset, opacity] of glow) halo.addColorStop(offset, `rgba(${ink}, ${opacity})`);
  context.fillStyle = halo;
  context.fillRect(0, 0, stamp.width, stamp.height);
  context.fillStyle = `rgba(${ink}, ${coreOpacity})`;
  context.beginPath();
  context.arc(center, center, center * coreRatio, 0, Math.PI * 2);
  context.fill();
  return stamp;
}

export function projectsSkyUrl() {
  const mobile = matchMedia('(max-width: 600px) and (orientation: portrait)').matches;
  const file = mobile ? 'blue-concave-sky-mobile.svg' : 'blue-concave-sky.svg';
  return new URL(`projects/assets/${file}`, import.meta.url).href;
}

export function loadProjectsSky() {
  const url = projectsSkyUrl();
  if (!artwork.has(url)) {
    const pending = fetch(url).then(async response => {
      if (!response.ok) throw new Error('Projects sky is unavailable');
      const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
      const [, , width, height] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
      const stops = [...svg.querySelectorAll('#blue stop')].map(stop => [
        Number(stop.getAttribute('offset')), stop.getAttribute('stop-color'),
      ]);
      const glow = [...svg.querySelectorAll('#glow stop')].map(stop => [
        Number(stop.getAttribute('offset')), Number(stop.getAttribute('stop-opacity')),
      ]);
      const stamps = new Map();
      const dots = [...svg.querySelectorAll('[data-light-grid] > g')].map(light => {
        const [x, y] = light.getAttribute('transform').match(/[\d.\-]+/g).map(Number);
        const [halo, core] = light.children;
        const radius = Number(halo.getAttribute('r'));
        const ratio = Number(core.getAttribute('r')) / radius, opacity = Number(core.getAttribute('opacity'));
        const key = `${ratio}:${opacity}`;
        if (!stamps.has(key)) stamps.set(key, {
          white: makeLight(glow, '255, 255, 255', ratio, opacity),
          blue: makeLight(glow, '6, 27, 98', ratio, opacity),
        });
        return { x: x / width, y: y / height, radius, ...stamps.get(key) };
      });
      if (!width || !height || !dots.length || !stops.length || !glow.length) throw new Error('Invalid Projects sky');
      return { width, height, stops, dots };
    }).catch(error => { artwork.delete(url); throw error; });
    artwork.set(url, pending);
  }
  return artwork.get(url);
}

export function projectsSkyGradient(context, stops, left, right) {
  const gradient = context.createLinearGradient(left, 0, right, 0);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export function drawSkyDot(context, stamp, x, y, rx, ry, opacity) {
  context.globalAlpha = opacity;
  context.drawImage(stamp, x - rx, y - ry, 2 * rx, 2 * ry);
}
