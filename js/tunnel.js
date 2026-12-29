// Card tunnel: a curved 3D wall of project cards around one featured project.
// Built from the .portfolio-item list in the page, which stays visible if this script does not run.
(function () {
    "use strict";
    var source = document.querySelector('.portfolio-carousel');
    if (!source) { return; }

    var labels = { sports: 'Sports', 'sports-tech': 'Sports Tech', travel: 'Travel & Booking', finance: 'Finance', commerce: 'Commerce', health: 'Health & Wellness', entertainment: 'Entertainment', productivity: 'Productivity', communication: 'Communication' };
    var projects = Array.prototype.map.call(source.querySelectorAll('.portfolio-item'), function (item) {
        var links = item.querySelectorAll('.portfolio-btn a');
        var note = item.querySelector('.portfolio-note');
        var img = item.querySelector('.portfolio-image');
        return {
            title: item.querySelector('h4').textContent.trim(),
            text: item.querySelector('.portfolio-content p').textContent.trim(),
            category: labels[item.getAttribute('data-category')] || '',
            metric: item.getAttribute('data-metric') || '',
            src: img.getAttribute('src'),
            alt: img.getAttribute('alt'),
            preview: links[0],
            link: links[1],
            note: note ? note.textContent.trim() : ''
        };
    });
    if (!projects.length) { return; }

    var el = function (tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) { node.className = cls; }
        if (text) { node.textContent = text; }
        return node;
    };
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var current = 0;

    var stage = el('div', 'tunnel');
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-roledescription', 'carousel');
    stage.setAttribute('aria-label', 'Featured iOS projects');

    // Curved wall behind the featured card (decorative; clicking a tile features it)
    var view = el('div', 'tunnel-view');
    view.setAttribute('aria-hidden', 'true');
    var wall = el('div', 'tunnel-wall');
    var sway = el('div', 'tunnel-sway');
    var tiles = [];
    for (var row = 0; row < 6; row++) {
        for (var col = 0; col < 11; col++) {
            var index = (col + row * 11) % projects.length;
            var tile = el('div', 'tunnel-tile');
            tile.style.setProperty('--a', ((col - 5) * 12 + (row % 2) * 3) + 'deg');
            tile.style.setProperty('--row', row - 2.5);
            tile.style.setProperty('--col', col);
            var pic = el('img');
            pic.src = projects[index].src;
            pic.alt = '';
            pic.loading = 'lazy';
            pic.decoding = 'async';
            tile.appendChild(pic);
            tile.appendChild(el('span', '', projects[index].title.split(/ [–(]/)[0]));
            tile.setAttribute('data-index', index);
            sway.appendChild(tile);
            tiles.push(tile);
        }
    }
    wall.appendChild(sway);
    view.appendChild(wall);

    var feature = el('button', 'tunnel-feature');
    feature.type = 'button';
    var backdrop = el('span', 'tunnel-backdrop');
    var copy = el('span', 'tunnel-copy');
    var kicker = el('span', 'tunnel-kicker');
    var name = el('span', 'tunnel-name');
    var metric = el('span', 'tunnel-metric');
    var art = el('img', 'tunnel-art');
    art.width = 1000;
    art.height = 1250;
    var slats = el('span', 'tunnel-slats');
    for (var s = 0; s < 9; s++) {
        var slat = el('i');
        slat.style.setProperty('--i', s);
        slats.appendChild(slat);
    }
    copy.append(kicker, name, metric);
    feature.append(backdrop, copy, art, slats);

    var side = el('div', 'tunnel-side');
    var list = el('ul', 'tunnel-index');
    var names = projects.map(function (project, i) {
        var li = el('li');
        var button = el('button', '', project.title.split(/ [–(]/)[0]);
        button.type = 'button';
        button.addEventListener('click', function () { show(i); });
        li.appendChild(button);
        list.appendChild(li);
        return li;
    });

    var caption = el('div', 'tunnel-caption');
    var count = el('p', 'tunnel-count');
    var title = el('h3');
    var category = el('p', 'tunnel-category');
    var text = el('p', 'tunnel-text');
    var actions = el('div', 'tunnel-actions');
    var cta = el('a', 'tunnel-cta');
    cta.target = '_blank';
    cta.rel = 'noopener noreferrer';
    var note = el('span', 'tunnel-note');
    var arrow = function (label, icon, step) {
        var button = el('button', 'tunnel-arrow');
        button.type = 'button';
        button.setAttribute('aria-label', label);
        button.innerHTML = '<i class="fas ' + icon + '" aria-hidden="true"></i>';
        button.addEventListener('click', function () { show(current + step); });
        return button;
    };
    actions.append(arrow('Previous project', 'fa-arrow-left', -1), arrow('Next project', 'fa-arrow-right', 1), cta, note);
    caption.append(count, title, category, text, actions);
    side.append(list, caption);
    var progress = el('div', 'tunnel-progress');
    var bar = el('span');
    progress.appendChild(bar);
    stage.append(view, el('div', 'tunnel-floor'), feature, side, progress);

    function show(next) {
        current = (next + projects.length) % projects.length;
        var project = projects[current];
        backdrop.style.backgroundImage = 'url("' + project.src + '")';
        art.src = project.src;
        art.alt = project.alt;
        kicker.textContent = project.category;
        name.textContent = project.title.split(/ [–(]/)[0];
        metric.textContent = project.metric;
        metric.hidden = !project.metric;
        feature.setAttribute('aria-label', 'Preview image of ' + project.title);
        count.textContent = pad(current + 1) + ' / ' + pad(projects.length);
        title.textContent = project.title;
        category.textContent = project.category;
        text.textContent = project.text;
        cta.hidden = !project.link;
        if (project.link) {
            cta.href = project.link.getAttribute('href');
            cta.textContent = (project.link.getAttribute('data-action-label') || 'View on App Store') + ' ↗';
        }
        note.hidden = !project.note;
        note.textContent = project.note;
        // the index shows a window of seven names around the current one
        var first = Math.max(0, Math.min(current - 3, projects.length - 7));
        names.forEach(function (li, i) {
            li.hidden = i < first || i >= first + 7;
            li.firstChild.setAttribute('aria-current', i === current ? 'true' : 'false');
        });
        tiles.forEach(function (tile) {
            tile.classList.toggle('on', Number(tile.getAttribute('data-index')) === current);
        });
        wall.style.setProperty('--turn', ((current % 8) - 3.5) * 3 + 'deg');
        feature.classList.remove('swap');
        void feature.offsetWidth; // restart the slat reveal
        feature.classList.add('swap');
        caption.classList.remove('swap');
        void caption.offsetWidth;
        caption.classList.add('swap');
        bar.style.animation = 'none';
        void bar.offsetWidth;
        bar.style.animation = '';
    }

    feature.addEventListener('click', function () { projects[current].preview.click(); });
    view.addEventListener('click', function (e) {
        var tile = e.target.closest('.tunnel-tile');
        if (tile) { show(Number(tile.getAttribute('data-index'))); }
    });
    stage.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { show(current - 1); }
        if (e.key === 'ArrowRight') { show(current + 1); }
    });
    var startX = null;
    feature.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    feature.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) { e.preventDefault(); show(current + (dx < 0 ? 1 : -1)); }
    });

    source.after(stage);
    source.hidden = true;
    show(0);

    // Auto-advance: the progress bar is the timer (CSS pauses it on hover, focus and off screen)
    bar.addEventListener('animationend', function () { show(current + 1); });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            var on = entries[0].isIntersecting;
            stage.classList.toggle('live', on);
            if (on) { stage.classList.add('seen'); }
        }, { threshold: 0.25 }).observe(stage);
    } else {
        stage.classList.add('seen');
    }

    // The wall and the front card lean towards the mouse
    if (!reduce && window.matchMedia('(hover: hover)').matches) {
        var lean = function (x, y) {
            stage.style.setProperty('--mx', x.toFixed(3));
            stage.style.setProperty('--my', y.toFixed(3));
        };
        stage.addEventListener('pointermove', function (e) {
            var r = stage.getBoundingClientRect();
            lean((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
        });
        stage.addEventListener('pointerleave', function () { lean(0, 0); });
    }
})();
