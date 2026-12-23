// A minus sign keeps a work in the index only. The sequence always follows
// index order. URLs, browser drafts and the published layout use this format.
export function encodeLayout(items) {
  return items.map(({id, selected}) => (selected ? '' : '-') + id).join('.');
}

export function decodeLayout(value, ids) {
  if (typeof value !== 'string') return null;
  const remaining = new Set(ids);
  const result = [];
  for (const token of value.split('.')) {
    const selected = !token.startsWith('-');
    const id = selected ? token : token.slice(1);
    if (!remaining.delete(id)) return null;
    result.push({id, selected});
  }
  return remaining.size ? null : result;
}
