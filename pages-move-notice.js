(() => {
  'use strict';
  const options = document.currentScript.dataset;
  const old = new URL(window.location.href);
  if (old.origin !== 'https://nb41f002.github.io' || !old.pathname.startsWith(options.oldRoot)) return;

  const target = new URL(options.target);
  const notice = document.createElement('aside');
  notice.className = 'pages-move-notice';
  notice.dataset.theme = options.theme;
  notice.setAttribute('aria-label', '網站搬遷公告');

  const heading = document.createElement('strong');
  heading.textContent = '網站已搬遷';
  const text = document.createElement('p');
  text.textContent = '可前往新網址的同一頁，也可繼續使用此頁。';

  const link = document.createElement('a');
  const updateTarget = () => {
    const current = new URL(window.location.href);
    target.search = current.search;
    target.hash = current.hash;
    link.href = target.href;
  };
  updateTarget();
  link.addEventListener('click', updateTarget);
  link.referrerPolicy = 'no-referrer';
  link.textContent = '前往新網址';

  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.textContent = '留在此頁';
  dismiss.addEventListener('click', () => notice.remove());
  notice.append(heading, text, link, dismiss);
  document.body.append(notice);
})();
