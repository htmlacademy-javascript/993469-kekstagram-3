import { debounce } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const RERENDER_DELAY = 500;
const ACTIVE_BUTTON_CLASS = 'img-filters__button--active';

const Filter = {
  DEFAULT: 'filter-default',
  RANDOM: 'filter-random',
  DISCUSSED: 'filter-discussed',
};

const filtersContainer = document.querySelector('.img-filters');
const filtersForm = filtersContainer.querySelector('.img-filters__form');

let activeButton = filtersForm.querySelector(`.${ACTIVE_BUTTON_CLASS}`);

let currentFilter = Filter.DEFAULT;

const shuffle = (items) => {
  const result = items.slice();

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const getRandomPhotos = (photos) => shuffle(photos).slice(0, RANDOM_PHOTOS_COUNT);

const compareByComments = (photoA, photoB) => photoB.comments.length - photoA.comments.length;

const getFilteredPhotos = (photos) => {
  switch (currentFilter) {
    case Filter.RANDOM:
      return getRandomPhotos(photos);
    case Filter.DISCUSSED:
      return photos.slice().sort(compareByComments);
    default:
      return photos.slice();
  }
};

const setActiveButton = (button) => {
  activeButton.classList.remove(ACTIVE_BUTTON_CLASS);
  button.classList.add(ACTIVE_BUTTON_CLASS);
  activeButton = button;
};

const initFilters = (photos, onFilterChange) => {
  const debouncedRender = debounce(
    () => onFilterChange(getFilteredPhotos(photos)),
    RERENDER_DELAY
  );

  filtersContainer.classList.remove('img-filters--inactive');

  filtersForm.addEventListener('click', (evt) => {
    const button = evt.target.closest('.img-filters__button');

    if (!button || button.id === currentFilter) {
      return;
    }

    currentFilter = button.id;
    setActiveButton(button);
    debouncedRender();
  });
};

export { initFilters };
