// "-" means index only. "~" removes a work from both views but retains
// its slot and opening preference for restoration, including after reload.
export function encodeLayout(items) {
  return items.map(({id, selected, removed}) =>
    (removed ? '~' : '') + (selected ? '' : '-') + id
  ).join('.');
}

export function decodeLayout(value, ids) {
  if (typeof value !== 'string') return null;
  const remaining = new Set(ids);
  const result = [];
  for (const token of value.split('.')) {
    const removed = token.startsWith('~');
    const work = removed ? token.slice(1) : token;
    const selected = !work.startsWith('-');
    const id = selected ? work : work.slice(1);
    if (!remaining.delete(id)) return null;
    result.push({id, selected, removed});
  }
  return remaining.size || result.every(item => item.removed) ? null : result;
}
