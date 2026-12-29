// Discourage copying: no right-click menu, text copy or image dragging. Form fields work as normal.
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
})();
