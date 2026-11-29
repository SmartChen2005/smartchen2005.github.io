document.querySelectorAll('[data-lamp]').forEach(lamp => {
  lamp.addEventListener('click', () => {
    lamp.setAttribute('aria-pressed', String(lamp.getAttribute('aria-pressed') !== 'true'));
  });
});

document.querySelectorAll('[data-open]').forEach(button => {
  const detail = document.getElementById(button.dataset.open);
  button.addEventListener('click', () => detail.showModal());
  detail.addEventListener('close', () => {
    detail.querySelector('iframe')?.remove();
    const play = detail.querySelector('[data-video]');
    if (play) play.hidden = false;
    button.focus({ preventScroll: true });
  });
});

document.querySelectorAll('[data-video]').forEach(button => {
  button.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(button.dataset.video) +
      '?start=' + encodeURIComponent(button.dataset.start) + '&autoplay=1';
    player.title = button.closest('dialog').querySelector('h2').textContent + ' demonstration';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    button.hidden = true;
    button.after(player);
    player.focus();
  });
});

const projectAnchors = new Map([
  ['wheel-removal-training', 'wheel'],
  ['garage-ready', 'toolbox'],
  ['pitch-together', 'tent'],
  ['tag', 'paint'],
]);

function openLinkedProject() {
  const id = projectAnchors.get(location.hash.slice(1));
  if (!id) return;
  const project = document.getElementById(id);
  if (project.open) return;
  document.querySelector('dialog[open]')?.close();
  project.showModal();
}

window.addEventListener('hashchange', openLinkedProject);
openLinkedProject();
