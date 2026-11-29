document.querySelectorAll('[data-lamp]').forEach(lamp => {
  lamp.addEventListener('click', () => {
    lamp.setAttribute('aria-pressed', String(lamp.getAttribute('aria-pressed') !== 'true'));
  });
});

const tent = document.querySelector('.object.tent');
const room = tent.closest('.room');
const dismissTentPreview = () => delete room.dataset.tentPreview;

tent.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'touch') room.dataset.tentPreview = 'pointer';
});
tent.addEventListener('pointerleave', () => {
  if (room.dataset.tentPreview === 'pointer') dismissTentPreview();
});
tent.addEventListener('focus', () => {
  if (tent.matches(':focus-visible')) room.dataset.tentPreview = 'keyboard';
});
tent.addEventListener('blur', () => {
  if (room.dataset.tentPreview === 'keyboard') dismissTentPreview();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') dismissTentPreview();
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

const AudioEngine = window.AudioContext || window.webkitAudioContext;
if (AudioEngine) {
  let audio;
  let lastCue = -1;
  const enableAudio = () => {
    audio ??= new AudioEngine();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  };
  // A trusted interaction unlocks audio on browsers with autoplay restrictions.
  document.addEventListener('pointerdown', enableAudio, { passive: true });
  document.addEventListener('keydown', enableAudio);
  document.querySelectorAll('.object').forEach(object => {
    object.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch' || audio?.state !== 'running') return;
      const now = audio.currentTime;
      if (now - lastCue < .065) return;
      lastCue = now;
      const tone = audio.createOscillator();
      const envelope = audio.createGain();
      tone.type = 'sine';
      tone.frequency.setValueAtTime(620, now);
      tone.frequency.exponentialRampToValueAtTime(850, now + .038);
      envelope.gain.setValueAtTime(.0001, now);
      envelope.gain.exponentialRampToValueAtTime(.052, now + .008);
      envelope.gain.exponentialRampToValueAtTime(.0001, now + .105);
      tone.connect(envelope).connect(audio.destination);
      tone.addEventListener('ended', () => {
        tone.disconnect();
        envelope.disconnect();
      }, { once: true });
      tone.start(now);
      tone.stop(now + .11);
    }, { passive: true });
  });
}
