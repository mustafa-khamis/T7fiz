import { afterEach } from 'vitest';
import { cleanup, configure } from '@testing-library/react';

// A busy machine (or CI) can take more than the default 1 s to render a page.
configure({ asyncUtilTimeout: 3000 });

// jsdom has no matchMedia; default to a light-theme, no-motion-preference system.
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
}

// jsdom has no <dialog> behaviour: open and close it like a browser would.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open');
  };
}

// jsdom does not implement scrolling (used by ScrollRestoration).
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.sessionStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.lang = 'ar';
  document.documentElement.dir = 'rtl';
});
