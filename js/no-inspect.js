/* Deterrent only: no website can block Chrome's own menu.
   A "debugger" statement is skipped instantly unless developer tools are open,
   so a long pause on it means Inspect is open. While it is, the page content is
   taken out of the document (white screen), then put back when it closes. */
(function () {
  'use strict';

  var held = null;
  var scroll = 0;

  setInterval(function () {
    var start = performance.now();
    debugger;
    var open = performance.now() - start > 100;

    if (open === Boolean(held) || !document.body) return;

    if (open) {
      scroll = window.scrollY;
      held = document.createDocumentFragment();
      while (document.body.firstChild) held.appendChild(document.body.firstChild);
      document.documentElement.style.background = '#fff';
      document.body.style.background = '#fff';
    } else {
      document.documentElement.style.background = '';
      document.body.style.background = '';
      document.body.appendChild(held);
      held = null;
      window.scrollTo({ top: scroll, behavior: 'instant' });
    }
  }, 1000);
})();
