import { isEscapeKey } from './util.js';

const DATA_ERROR_SHOW_TIME = 5000;

const successTemplate = document.querySelector('#success').content.querySelector('.success');
const errorTemplate = document.querySelector('#error').content.querySelector('.error');
const dataErrorTemplate = document.querySelector('#data-error').content.querySelector('.data-error');

let activeMessage = null;

const isMessageShown = () => activeMessage !== null;

const closeMessage = () => {
  activeMessage.remove();
  activeMessage = null;
  document.removeEventListener('keydown', onDocumentKeydown);
};

function onDocumentKeydown (evt) {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeMessage();
  }
}

const showMessage = (template, buttonSelector, innerSelector) => {
  activeMessage = template.cloneNode(true);

  activeMessage.querySelector(buttonSelector).addEventListener('click', () => {
    closeMessage();
  });

  activeMessage.addEventListener('click', (evt) => {
    if (!evt.target.closest(innerSelector)) {
      closeMessage();
    }
  });

  document.body.append(activeMessage);
  document.addEventListener('keydown', onDocumentKeydown);
};

const showSuccessMessage = () => showMessage(successTemplate, '.success__button', '.success__inner');

const showErrorMessage = () => showMessage(errorTemplate, '.error__button', '.error__inner');

const showDataErrorMessage = () => {
  const message = dataErrorTemplate.cloneNode(true);
  document.body.append(message);

  setTimeout(() => {
    message.remove();
  }, DATA_ERROR_SHOW_TIME);
};

export { showSuccessMessage, showErrorMessage, showDataErrorMessage, isMessageShown };
