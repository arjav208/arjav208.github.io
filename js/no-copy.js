// Discourage copying: no right-click menu, text copy, image dragging or related shortcuts. Form fields work as normal.
(function () {
    "use strict";
    var isField = function (node) {
        var el = node && (node.nodeType === 1 ? node : node.parentElement);
        return !!(el && el.closest('input, textarea'));
    };
    ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach(function (type) {
        document.addEventListener(type, function (e) {
            if (!isField(e.target)) { e.preventDefault(); }
        });
    });

    // Shortcuts for copy, select all, view source, save, print and developer tools.
    // e.code is the physical key, so Option on a Mac does not change it.
    document.addEventListener('keydown', function (e) {
        var key = e.code.replace('Key', '');
        var cmd = e.ctrlKey || e.metaKey;
        var devTools = e.code === 'F12' ||
            (cmd && (e.shiftKey || e.altKey) && ['I', 'J', 'C', 'K'].indexOf(key) > -1);
        var page = cmd && ['U', 'S', 'P'].indexOf(key) > -1; // view source, save, print
        var text = cmd && ['C', 'X', 'A'].indexOf(key) > -1 && !isField(e.target);
        if (devTools || page || text) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);
})();
