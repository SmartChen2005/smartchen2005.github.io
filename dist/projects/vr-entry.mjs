const projects = new URL('./', import.meta.url);
const shelf = new URL('./vr-for-skill-learning/', import.meta.url);
const card = document.querySelector('.project-card--vr .directory-link');
let openedByPointer = false;

card?.addEventListener('click', event => {
  openedByPointer = event.isTrusted && event.detail > 0 &&
    !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
});
window.addEventListener('pageshow', event => {
  if (event.persisted) openedByPointer = false;
});

function matches(entry, page) {
  if (!entry?.url) return false;
  const { origin, pathname } = new URL(entry.url);
  return origin === page.origin &&
    (pathname === page.pathname || pathname === `${page.pathname}index.html`);
}

function entersShelf(activation) {
  return activation?.navigationType === 'push' &&
    matches(activation.from, projects) && matches(activation.entry, shelf);
}

window.addEventListener('pageswap', ({ activation, viewTransition }) => {
  if (!viewTransition?.types || !entersShelf(activation)) return;
  const image = card?.querySelector('img');
  if (openedByPointer && image?.complete && image.naturalWidth) {
    viewTransition.types.add('vr-shelf-entry');
  } else {
    viewTransition.skipTransition();
  }
});

window.addEventListener('pagereveal', ({ viewTransition }) => {
  if (viewTransition?.types && !location.hash && entersShelf(window.navigation?.activation)) {
    viewTransition.types.add('vr-shelf-entry');
  }
});
