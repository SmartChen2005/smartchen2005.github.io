export const green = '#18e444', ink = '#080107', paper = '#d0ced1', chalk = '#e0e0d9';
export const rad = Math.PI / 180;
export const mix = (a, b, t) => a + (b - a) * t;
export const ramp = (frame, from, to) => Math.max(0, Math.min(1, (frame - from) / (to - from)));
export function ease(frame, from, to) {
  const t = ramp(frame, from, to);
  return t * t * (3 - 2 * t);
}

export function pose(frame, keys) {
  const i = keys.findIndex(key => key[0] >= frame);
  if (i < 0) return keys.at(-1).slice(1);
  if (i === 0) return keys[0].slice(1);
  const a = keys[i - 1], b = keys[i];
  const t = ramp(frame, a[0], b[0]);
  return a.slice(1).map((value, j) => mix(value, b[j + 1], t));
}

export function palette(f) {
  if (f>=617) {
    const t=f-600;
    if(t<41) return ink;
    if(t<122) return paper;
    if(t<224) return ink;
    if(t<262) return paper;
    if(t<268 || t>=833) return green;
    if(t>=573 && t<612) return '#dadad8';
    if(t>=414 && t<573) return '#020106';
    return ink;
  }
  if (f < 46) return green;
  if (f < 72) {
    const value=Math.round(mix(85,6,ease(f,54,72)));
    return `linear-gradient(#050105 15%, rgb(${value} ${value} ${value}) 100%)`;
  }
  if (f < 245) return ink;
  if (f < 258) return green;
  if (f < 271) return ink;
  if (f < 298) return paper;
  if (f < 324) return ink;
  if (f < 338) return green;
  if (f < 364) return paper;
  if (f < 377) return ink;
  if (f < 391) return paper;
  if (f < 404) return green;
  if (f < 430) return ink;
  if (f < 457) return green;
  if (f < 470) return ink;
  if (f < 483) return green;
  if (f < 510) return paper;
  if (f < 536) return ink;
  if (f < 549) return green;
  if (f < 589) return '#cdcecf';
  return green;
}
