import { initScale, resetScale } from './scale.js';
import { initEffects, resetEffects } from './effects.js';
import { sendData } from './api.js';
import { showSuccessMessage, showErrorMessage, isMessageShown } from './messages.js';
import { isEscapeKey } from './util.js';

const MAX_HASHTAG_COUNT = 5;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_PATTERN = /^#[a-zа-яё0-9]{1,19}$/i;
const FILE_TYPES = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

const SubmitButtonText = {
  IDLE: 'Опубликовать',
  SENDING: 'Публикую...',
};

const uploadForm = document.querySelector('.img-upload__form');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const cancelButton = uploadForm.querySelector('.img-upload__cancel');
const hashtagsField = uploadForm.querySelector('.text__hashtags');
const commentField = uploadForm.querySelector('.text__description');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const previewImage = uploadForm.querySelector('.img-upload__preview img');
const effectsPreviews = uploadForm.querySelectorAll('.effects__preview');

let uploadSessionId = 0;

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__field-wrapper--error',
});

const getHashtags = (value) => {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return [];
  }

  return trimmedValue.split(/\s+/);
};

const validateHashtagsPattern = (value) => {
  const hashtags = getHashtags(value);
  return hashtags.every((hashtag) => HASHTAG_PATTERN.test(hashtag));
};

const validateHashtagsUnique = (value) => {
  const hashtags = getHashtags(value).map((hashtag) => hashtag.toLowerCase());
  return hashtags.length === new Set(hashtags).size;
};

const validateHashtagsCount = (value) => getHashtags(value).length <= MAX_HASHTAG_COUNT;

const validateCommentLength = (value) => value.length <= MAX_COMMENT_LENGTH;

const isTextFieldFocused = () =>
  document.activeElement === hashtagsField ||
  document.activeElement === commentField;

pristine.addValidator(
  hashtagsField,
  validateHashtagsPattern,
  'Введён невалидный хэштег',
  1,
  true
);

pristine.addValidator(
  hashtagsField,
  validateHashtagsUnique,
  'Хэштеги повторяются',
  2,
  true
);

pristine.addValidator(
  hashtagsField,
  validateHashtagsCount,
  'Нельзя указать больше пяти хэштегов',
  3,
  true
);

pristine.addValidator(
  commentField,
  validateCommentLength,
  'Длина комментария не может составлять больше 140 символов'
);

const onDocumentKeydown = (evt) => {
  if (isEscapeKey(evt) && !isTextFieldFocused() && !isMessageShown()) {
    evt.preventDefault();
    closeUploadForm();
  }
};

const onCancelButtonClick = (evt) => {
  evt.preventDefault();
  closeUploadForm();
};

const onFormReset = () => {
  pristine.reset();
  resetScale();
  resetEffects();
};

const isImageFile = (file) => {
  const fileName = file.name.toLowerCase();
  return FILE_TYPES.some((type) => fileName.endsWith(type));
};

const showUploadedPhoto = (file) => {
  const photoUrl = URL.createObjectURL(file);

  previewImage.src = photoUrl;
  effectsPreviews.forEach((preview) => {
    preview.style.backgroundImage = `url('${photoUrl}')`;
  });
};

const onUploadInputChange = () => {
  const file = uploadInput.files[0];

  if (!file || !isImageFile(file)) {
    uploadInput.value = '';
    return;
  }

  showUploadedPhoto(file);
  openUploadForm();
};

const blockSubmitButton = () => {
  submitButton.disabled = true;
  submitButton.textContent = SubmitButtonText.SENDING;
};

const unblockSubmitButton = () => {
  submitButton.disabled = false;
  submitButton.textContent = SubmitButtonText.IDLE;
};

const onFormSubmit = (evt) => {
  evt.preventDefault();

  if (!pristine.validate()) {
    return;
  }

  const submitSessionId = uploadSessionId;
  const isSameSession = () => submitSessionId === uploadSessionId;

  blockSubmitButton();
  sendData(new FormData(uploadForm))
    .then(() => {
      if (!isSameSession()) {
        return;
      }

      closeUploadForm();
      showSuccessMessage();
    })
    .catch(() => {
      if (isSameSession()) {
        showErrorMessage();
      }
    })
    .finally(() => {
      if (isSameSession()) {
        unblockSubmitButton();
      }
    });
};

function closeUploadForm () {
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  uploadForm.reset();
  document.removeEventListener('keydown', onDocumentKeydown);
}

function openUploadForm () {
  uploadSessionId++;
  unblockSubmitButton();
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
}

const initUploadForm = () => {
  uploadInput.addEventListener('change', onUploadInputChange);
  cancelButton.addEventListener('click', onCancelButtonClick);
  uploadForm.addEventListener('submit', onFormSubmit);
  uploadForm.addEventListener('reset', onFormReset);
  initScale();
  initEffects();
};

export { initUploadForm };
