(() => {
  'use strict';

  const music = document.getElementById('site-music');
  const toggle = document.getElementById('music-toggle');
  const preferenceKey = 'gran-turismo:music-paused';

  function updateButton() {
    toggle.textContent = music.paused ? 'Play music' : 'Pause music';
  }

  function play() {
    music.play().catch(updateButton);
  }

  music.addEventListener('play', updateButton);
  music.addEventListener('pause', updateButton);
  music.addEventListener('error', updateButton);
  toggle.addEventListener('click', () => {
    const pause = !music.paused;
    try {
      localStorage.setItem(preferenceKey, pause ? 'yes' : 'no');
    } catch {
      // Playback also works when storage is unavailable.
    }
    if (pause) music.pause();
    else play();
  });

  toggle.hidden = false;
  let pausedByChoice = false;
  try {
    pausedByChoice = localStorage.getItem(preferenceKey) === 'yes';
  } catch {
    // Attempt playback by default.
  }
  if (!pausedByChoice) play();
})();
