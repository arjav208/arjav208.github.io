// Runs before the page paints: turn on the 3D theme only where it can work
(function () {
    "use strict";
    var root = document.documentElement;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && document.createElement('canvas').getContext('webgl2')) {
        root.classList.add('three-on');
    }
    // fall back to the flat layout if the 3D script cannot load
    window.addEventListener('error', function (e) {
        if (e.target && e.target.src && e.target.src.indexOf('scroll3d.js') > -1) { root.classList.remove('three-on'); }
    }, true);
})();

// If another site shows this page inside a frame, hide it and move the visitor to the real page
(function () {
    "use strict";
    if (window.self === window.top) { return; }
    document.documentElement.style.display = 'none';
    try { window.top.location.href = window.location.href; } catch (e) { /* the frame forbids it: stay hidden */ }
})();
