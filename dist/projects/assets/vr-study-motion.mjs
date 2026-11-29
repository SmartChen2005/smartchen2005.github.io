const clamp = value => Math.max(0, Math.min(1, value));
const range = (value, start, end) => clamp((value - start) / (end - start));
const ease = value => value * value * (3 - 2 * value);

export function wheelMotion(root, { lugPoints, starOrder }) {
  const wrench = root.querySelector('.wrench');
  const arms = root.querySelector('.jack-arms');
  const pivot = root.querySelector('.jack-pivot');
  const lugs = [...root.querySelectorAll('.lug')];
  return value => {
    const position = ease(range(value, 0, .14));
    const loosen = range(value, .18, .48);
    const lift = ease(range(value, .50, .78));
    const remove = ease(range(value, .83, 1));
    root.style.setProperty('--jack-x', `${-70 * (1 - position)}px`);
    root.style.setProperty('--lift', lift.toFixed(4));
    root.style.setProperty('--loosen', loosen.toFixed(4));
    root.style.setProperty('--remove', remove.toFixed(4));
    root.style.setProperty('--wheel-x', `${400 * remove}px`);
    root.style.setProperty('--wheel-y', `${-60 * lift + 78 * remove}px`);
    root.style.setProperty('--wheel-scale', (1 - .2 * remove).toFixed(4));
    root.style.setProperty('--pump-angle', `${Math.sin(lift * Math.PI * 4) * 14}deg`);
    arms.setAttribute('d', `M115 427L174 ${352 - lift * 60}M176 427L116 ${352 - lift * 60}M115 ${390 - lift * 30}H176`);
    pivot.setAttribute('cy', String(390 - lift * 30));
    const nutPosition = Math.min(4.999, loosen * 5);
    const current = Math.floor(nutPosition);
    const from = lugPoints[starOrder[current]];
    const to = lugPoints[starOrder[Math.min(current + 1, 4)]];
    const blend = ease(range(nutPosition - current, .55, 1));
    const x = from[0] + (to[0] - from[0]) * blend;
    const y = from[1] + (to[1] - from[1]) * blend;
    wrench.setAttribute('transform', `translate(${x + 15} ${y})`);
    wrench.style.opacity = String(ease(range(value, .14, .18)) * (1 - ease(range(value, .48, .52))));
    lugs.forEach((lug, index) => {
      const order = starOrder.indexOf(index);
      lug.classList.toggle('is-current', loosen > 0 && order === current && value < .5);
      lug.classList.toggle('is-loosened', loosen * 5 > order + .4);
      const [cx, cy] = lugPoints[index];
      lug.setAttribute('transform', `rotate(${ease(clamp(loosen * 5 - order)) * 60} ${cx} ${cy})`);
      lug.style.opacity = String(1 - remove);
    });
  };
}

export function mapMotion(root) {
  const path = root.querySelector('.travel-path');
  const length = path.getTotalLength();
  const location = root.querySelector('.location');
  const crate = root.querySelector('.supply-crate');
  return value => {
    const travel = value <= .5 ? value * 2 : (1 - value) * 2;
    const point = path.getPointAtLength(length * travel);
    root.style.setProperty('--route-progress', travel.toFixed(4));
    root.style.setProperty('--ready', ease(range(value, .80, 1)).toFixed(4));
    location.setAttribute('transform', `translate(${point.x - 190} ${point.y - 347})`);
    const deposit = ease(range(value, .9, 1));
    crate.setAttribute('transform', `translate(${(point.x + 24) * (1 - deposit) + 136 * deposit} ${(point.y - 26) * (1 - deposit) + 347 * deposit})`);
    crate.style.opacity = String(ease(range(value, .44, .52)));
    root.querySelectorAll('.department').forEach((item, i) => {
      item.classList.toggle('is-found', Math.abs(value - .5) < .14 && i === 2);
    });
  };
}
