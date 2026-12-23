import { encodeLayout, decodeLayout } from '../layout.mjs';

const $ = selector => document.querySelector(selector);
const grid = $('ol');
const nodes = new Map([...grid.children].map(el => [el.dataset.id, el]));
const published = encodeLayout([...nodes].map(([id, el]) => ({
  id, selected: el.querySelector('input').checked,
})));
const read = value => decodeLayout(value, nodes.keys());
const key = 'gallery.the-box.draft.v1';
let items = read(published);
let filtered = false;
const undo = [], redo = [];
const status = $('#status');
const visible = () => items.filter(item => !filtered || item.selected);
let stored = true;

try {
  const draft = read(localStorage.getItem(key));
  if (draft) items = draft;
} catch { stored = false; }

function render() {
  const value = encodeLayout(items);
  const changed = value !== published;
  const shown = visible();
  const count = items.filter(item => item.selected).length;
  $('#all').setAttribute('aria-pressed', !filtered);
  $('#selected').setAttribute('aria-pressed', filtered);
  $('#selected span').textContent = count;
  $('#empty').hidden = shown.length !== 0;
  $('#undo').disabled = !undo.length;
  $('#redo').disabled = !redo.length;
  $('#reset').disabled = !changed;
  $('#bulk').disabled = count === items.length;
  $('#clear').disabled = count === 0;
  $('#preview').href = '../?layout=' + value;
  $('#manual').hidden = true;
  status.textContent = !changed ? '与已发布版本一致' : stored ? '草稿已存到本机' : '未保存，请复制链接';

  items.forEach((item, i) => {
    const node = nodes.get(item.id);
    const position = shown.indexOf(item);
    if (grid.children[i] !== node) grid.insertBefore(node, grid.children[i]);
    node.hidden = position < 0;
    node.querySelector('b').textContent = i + 1;
    node.querySelector('input').checked = item.selected;
    node.querySelector('input').setAttribute('aria-label', '作品 ' + (i+1) + ' 加入开场');
    node.querySelector('[data-move="-1"]').disabled = position === 0;
    node.querySelector('[data-move="1"]').disabled = position === shown.length - 1;
  });
}

function update(next, record = true) {
  const value = encodeLayout(next);
  if (value === encodeLayout(items)) return;
  if (record) {
    undo.push(items);
    redo.length = 0;
  }
  items = next;
  try {
    if (value === published) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    stored = true;
  } catch { stored = false; }
  render();
}

function move(from, to) {
  const shown = visible();
  if (from === to || !shown[from] || !shown[to]) return;
  shown.splice(to, 0, shown.splice(from, 1)[0]);
  // In the filtered view only exchange the selected slots in the full index.
  let slot = 0;
  update(items.map(item => filtered && !item.selected ? item : shown[slot++]));
}

$('#all').onclick = () => { filtered = false; render(); };
$('#selected').onclick = () => { filtered = true; render(); };
$('#bulk').onclick = () => update(items.map(item => ({...item, selected:true})));
$('#clear').onclick = () => update(items.map(item => ({...item, selected:false})));
$('#reset').onclick = () => update(read(published));
$('#undo').onclick = () => { if (undo.length) { redo.push(items); update(undo.pop(), false); } };
$('#redo').onclick = () => { if (redo.length) { undo.push(items); update(redo.pop(), false); } };
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    $(event.shiftKey ? '#redo' : '#undo').click();
  }
});

$('#copy').onclick = async () => {
  const url = $('#preview').href;
  try {
    await navigator.clipboard.writeText(url);
    status.textContent = '已复制预览链接';
  } catch {
    const input = $('#manual');
    input.value = url;
    input.hidden = false;
    input.select();
    status.textContent = '请手动复制下方链接';
  }
};

grid.addEventListener('change', event => {
  const id = event.target.closest('li').dataset.id;
  update(items.map(item => item.id === id ? {...item, selected:event.target.checked} : item));
});
grid.addEventListener('click', event => {
  const button = event.target.closest('[data-move]');
  if (!button) return;
  const node = button.closest('li');
  const from = visible().findIndex(item => item.id === node.dataset.id);
  move(from, from + Number(button.dataset.move));
  (button.disabled ? node.querySelector('button:enabled') : button)?.focus({preventScroll:true});
  node.scrollIntoView({block:'nearest'});
});

// Keep a fixed set of slot positions while dragging, even as the prints
// change places. Touch scrolling remains native everywhere except the grip.
let drag;
grid.addEventListener('pointerdown', event => {
  if (drag || !event.isPrimary || event.button !== 0) return;
  const handle = event.target.closest('.grip, .print');
  if (!handle || (event.pointerType === 'touch' && !handle.matches('.grip'))) return;
  const node = handle.closest('li');
  const cards = visible().map(item => nodes.get(item.id));
  if (cards.length < 2) return;
  const slots = cards.map(card => {
    const {left, top, width, height} = card.getBoundingClientRect();
    return {x:left + width/2, y:top + scrollY + height/2};
  });
  const from = cards.indexOf(node);
  drag = {cards, slots, from, to:from, node, pointer:event.pointerId,
    x:event.clientX, y:event.clientY, startX:event.clientX, startY:event.clientY};
  grid.setPointerCapture(event.pointerId);
});

function updateSlot() {
  const {cards, slots, x, y, from, ghost} = drag;
  ghost.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)';
  let distance = Infinity, target = from;
  slots.forEach((slot, i) => {
    const d = Math.hypot(slot.x - x, slot.y - scrollY - y);
    if (d < distance) { target = i; distance = d; }
  });
  if (target !== drag.to) {
    drag.to = target;
    const order = cards.slice();
    order.splice(target, 0, order.splice(from, 1)[0]);
    order.forEach((node, i) => { node.style.order = i; });
  }
}

function follow() {
  updateSlot();
  const {y} = drag;
  const top = $('.toolbar').getBoundingClientRect().bottom + 44;
  const speed = y < top ? -Math.min(18,(top-y)/4) : Math.min(18,Math.max(0,y-innerHeight+60)/4);
  if (speed) window.scrollBy(0,speed);
  drag.frame = requestAnimationFrame(follow);
}

grid.addEventListener('pointermove', event => {
  if (drag?.pointer !== event.pointerId) return;
  drag.x = event.clientX;
  drag.y = event.clientY;
  if (drag.ghost || Math.hypot(drag.x-drag.startX, drag.y-drag.startY) < 5) return;
  const media = drag.node.querySelector('img,video');
  const ghost = document.createElement('div');
  ghost.className = 'floating';
  ghost.style.width = Math.round(media.clientWidth * .7) + 'px';
  ghost.style.aspectRatio = '4 / 3';
  const image = new Image();
  image.alt = '';
  image.src = media.poster || media.currentSrc || media.src;
  ghost.append(image);
  document.body.append(ghost);
  drag.ghost = ghost;
  drag.node.classList.add('moving');
  document.body.classList.add('dragging');
  follow();
});

function finish(commit) {
  if (!drag) return;
  const {cards, node, ghost, frame, pointer, from, to} = drag;
  drag = null;
  cancelAnimationFrame(frame);
  grid.releasePointerCapture(pointer);
  ghost?.remove();
  document.body.classList.remove('dragging');
  node.classList.remove('moving');
  cards.forEach(card => card.style.removeProperty('order'));
  if (commit) move(from, to);
}
grid.addEventListener('pointerup', event => {
  if (drag?.pointer !== event.pointerId) return;
  if (drag.ghost) {
    drag.x = event.clientX;
    drag.y = event.clientY;
    updateSlot();
  }
  finish(true);
});
grid.addEventListener('lostpointercapture', event => { if (drag?.pointer === event.pointerId) finish(false); });
window.addEventListener('resize', () => finish(false));
window.addEventListener('keydown', e => { if (e.key === 'Escape') finish(false); });
if (matchMedia('(pointer:coarse)').matches) {
  $('header p').textContent = '按住编号旁的六个点拖动，或用左右箭头排序。勾选「开场」的作品会按总览顺序进入滚动动画。';
}
render();
