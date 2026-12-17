(() => {
  'use strict';
  const { oldRoot, target } = document.currentScript.dataset;
  const old = window.location;
  if (old.origin !== 'https://nb41f002.github.io' ||
      (old.pathname !== oldRoot && old.pathname !== oldRoot + 'index.html')) {
    return;
  }

  const destination = new URL(target);
  const views = new URLSearchParams(old.search).getAll('view');
  const allowedViews = ['reports', 'classReview', 'history'];
  destination.search = '';
  if (views.length === 1 && allowedViews.includes(views[0])) {
    destination.searchParams.set('view', views[0]);
  }
  destination.hash = old.hash;
  old.replace(destination.href);
})();
