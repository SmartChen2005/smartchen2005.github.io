import { installPhotoTransition } from './home-photo-transition.mjs?rev=20261206-entrance-performance';

// Only visible host documents need to prepare a Gallery destination.
const galleryPath = new URL('./gallery/', import.meta.url).pathname;
if (window.top === window && !location.pathname.startsWith(galleryPath)) {
  const link = document.querySelector('[data-project-header] .project-header__gallery');
  if (link) installPhotoTransition(link);
}
