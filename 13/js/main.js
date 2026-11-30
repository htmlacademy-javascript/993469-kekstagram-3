import { getData } from './api.js';
import { initGallery } from './gallery.js';
import { initUploadForm } from './form.js';
import { showDataErrorMessage } from './messages.js';

getData()
  .then((photos) => {
    initGallery(photos);
  })
  .catch(() => {
    showDataErrorMessage();
  });

initUploadForm();
