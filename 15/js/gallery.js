import { renderThumbnails } from './thumbnails.js';
import { openBigPicture } from './big-picture.js';
import { initFilters } from './filters.js';

const renderGallery = (photos) => {
  renderThumbnails(photos, openBigPicture);
};

const initGallery = (photos) => {
  renderGallery(photos);
  initFilters(photos, renderGallery);
};

export { initGallery };
