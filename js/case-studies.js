(function () {
    "use strict";

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Scroll reveal
    var revealEls = document.querySelectorAll('.reveal');
    var observer = null;
    if (!reduce && 'IntersectionObserver' in window) {
        document.documentElement.classList.add('js-reveal');
        observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(function (el) { observer.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    // Category filter
    var buttons = document.querySelectorAll('.cs-filter');
    var cards = document.querySelectorAll('.cs-card');
    var count = document.getElementById('csCount');

    buttons.forEach(function (button) {
        button.addEventListener('click', function () {
            var filter = button.getAttribute('data-filter');
            var shown = 0;
            buttons.forEach(function (b) {
                var active = b === button;
                b.classList.toggle('active', active);
                b.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
            cards.forEach(function (card) {
                var match = filter === 'all' || card.getAttribute('data-cat') === filter;
                card.hidden = !match;
                if (match) {
                    shown += 1;
                    card.classList.add('in');
                }
            });
            count.textContent = 'Showing ' + shown + (shown === 1 ? ' case study' : ' case studies');
        });
    });
})();

// Code samples: syntax highlighting, tabs and copy
(function () {
    "use strict";

    var KEYWORDS = 'import|final|class|struct|enum|let|var|func|init|guard|else|if|return|throw|throws|try|private|public|static|some|as|in|nil|true|false|self|case|extension|protocol|where|catch|do|defer|override|convenience';

    var escapeHtml = function (text) {
        return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    };

    var highlightSwift = function (code) {
        var pattern = new RegExp(
            '(\\/\\/\\/.*$)|(\\/\\/.*$)|("(?:\\\\.|[^"\\\\])*")|(@\\w+)|\\b(' + KEYWORDS + ')\\b|\\b([A-Z][A-Za-z0-9_]*)\\b|\\b(\\d+)\\b|(\\.\\w+)(?=\\()',
            'gm'
        );
        return escapeHtml(code).replace(pattern, function (m, doc, line, str, attr, kw, type, num, fn) {
            if (doc) { return '<span class="tk-d">' + doc + '</span>'; }
            if (line) { return '<span class="tk-c">' + line + '</span>'; }
            if (str) { return '<span class="tk-s">' + str + '</span>'; }
            if (attr) { return '<span class="tk-k">' + attr + '</span>'; }
            if (kw) { return '<span class="tk-k">' + kw + '</span>'; }
            if (type) { return '<span class="tk-t">' + type + '</span>'; }
            if (num) { return '<span class="tk-n">' + num + '</span>'; }
            if (fn) { return '<span class="tk-y">' + fn + '</span>'; }
            return m;
        });
    };

    var highlightYaml = function (code) {
        var pattern = /(#.*$)|^(\s*-?\s*)([A-Za-z_]+)(:)|\b(\d+)\b|(--\w+)/gm;
        return escapeHtml(code).replace(pattern, function (m, comment, lead, key, colon, num, flag) {
            if (comment) { return '<span class="tk-c">' + comment + '</span>'; }
            if (key) { return lead + '<span class="tk-t">' + key + '</span>' + colon; }
            if (num) { return '<span class="tk-n">' + num + '</span>'; }
            if (flag) { return '<span class="tk-k">' + flag + '</span>'; }
            return m;
        });
    };

    var blocks = document.querySelectorAll('.code-pane code');
    blocks.forEach(function (block) {
        var source = block.textContent;
        block.setAttribute('data-source', source);
        block.innerHTML = block.getAttribute('data-lang') === 'yaml' ? highlightYaml(source) : highlightSwift(source);
    });

    // Tabs (click + arrow keys)
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.code-tab'));
    var activate = function (tab) {
        tabs.forEach(function (t) {
            var on = t === tab;
            t.classList.toggle('active', on);
            t.setAttribute('aria-selected', on ? 'true' : 'false');
            t.tabIndex = on ? 0 : -1;
            var pane = document.getElementById(t.getAttribute('aria-controls'));
            pane.hidden = !on;
            pane.classList.toggle('active', on);
        });
    };
    tabs.forEach(function (tab, index) {
        tab.tabIndex = index === 0 ? 0 : -1;
        tab.addEventListener('click', function () { activate(tab); });
        tab.addEventListener('keydown', function (e) {
            var next = null;
            if (e.key === 'ArrowRight') { next = tabs[(index + 1) % tabs.length]; }
            if (e.key === 'ArrowLeft') { next = tabs[(index - 1 + tabs.length) % tabs.length]; }
            if (next) { e.preventDefault(); activate(next); next.focus(); }
        });
    });

    // Copy button
    document.querySelectorAll('.code-copy').forEach(function (button) {
        button.addEventListener('click', function () {
            var pane = document.getElementById(button.getAttribute('data-copy-target'));
            var text = pane.querySelector('code').getAttribute('data-source');
            var done = function (label) {
                button.innerHTML = '<i class="far fa-copy" aria-hidden="true"></i> ' + label;
                setTimeout(function () { button.innerHTML = '<i class="far fa-copy" aria-hidden="true"></i> Copy'; }, 1800);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function () { done('Copied'); }, function () { done('Press Ctrl+C'); });
            } else {
                done('Press Ctrl+C');
            }
        });
    });
})();
