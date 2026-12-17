(() => {
  'use strict';
  const { oldRoot, target } = document.currentScript.dataset;
  const old = window.location;
  if (old.origin !== 'https://nb41f002.github.io' ||
      (old.pathname !== oldRoot && old.pathname !== oldRoot + 'index.html')) {
    return;
  }

  const destination = new URL(target);
  destination.hash = old.hash;
  old.replace(destination.href);
})();
