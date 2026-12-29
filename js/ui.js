(function () {
    "use strict";

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Scroll progress bar
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.appendChild(document.createElement('span'));
    document.body.appendChild(bar);
    var fill = bar.firstChild;
    var ticking = false;
    var update = function () {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
        fill.style.transform = 'scaleX(' + p + ')';
        ticking = false;
    };
    window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();

    // Hero stat counters
    var countUp = function (el) {
        var target = parseFloat(el.getAttribute('data-count'));
        var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        var start = null;
        var step = function (ts) {
            if (start === null) { start = ts; }
            var p = Math.min((ts - start) / 1600, 1);
            el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(decimals);
            if (p < 1) { requestAnimationFrame(step); }
        };
        requestAnimationFrame(step);
    };
    if (!reduce) {
        setTimeout(function () {
            document.querySelectorAll('.hero-stats [data-count]').forEach(countUp);
        }, 900);
    }

    // Rotating focus line (type / delete)
    var rotator = document.getElementById('rotator');
    if (rotator && !reduce) {
        var words = rotator.getAttribute('data-words').split('|');
        var w = 0, i = words[0].length, deleting = true;
        var tick = function () {
            var word = words[w];
            if (deleting) {
                i -= 1;
                if (i <= 0) { deleting = false; w = (w + 1) % words.length; i = 0; }
            } else {
                i += 1;
                if (i >= words[w].length) { deleting = true; rotator.textContent = words[w]; return setTimeout(tick, 1800); }
            }
            rotator.textContent = (deleting ? word : words[w]).slice(0, Math.max(i, 0));
            setTimeout(tick, deleting ? 35 : 70);
        };
        setTimeout(tick, 2200);
    }

    // Gentle tilt on the hero portrait (mouse only)
    var visual = document.querySelector('.hero-visual');
    if (visual && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        var photo = visual.querySelector('.hero-photo');
        visual.addEventListener('mousemove', function (e) {
            var r = visual.getBoundingClientRect();
            var x = (e.clientX - r.left) / r.width - 0.5;
            var y = (e.clientY - r.top) / r.height - 0.5;
            photo.style.transform = 'perspective(900px) rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 7) + 'deg)';
        });
        visual.addEventListener('mouseleave', function () { photo.style.transform = ''; });
    }
    // Spotlight glow that follows the pointer on expertise cards
    if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        document.querySelectorAll('.ex-card').forEach(function (card) {
            card.addEventListener('mousemove', function (e) {
                var r = card.getBoundingClientRect();
                card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                card.style.setProperty('--my', (e.clientY - r.top) + 'px');
            });
        });
    }
    // Category chip on each project image
    var labels = { sports: 'Sports', 'sports-tech': 'Sports Tech', travel: 'Travel', finance: 'Finance', commerce: 'Commerce', health: 'Health', entertainment: 'Entertainment', productivity: 'Productivity', communication: 'Communication' };
    document.querySelectorAll('.portfolio-item').forEach(function (item) {
        var img = item.querySelector('.portfolio-img');
        var label = labels[item.getAttribute('data-category')];
        if (img && label && !img.querySelector('.portfolio-chip')) {
            var chip = document.createElement('span');
            chip.className = 'portfolio-chip';
            chip.textContent = label;
            img.appendChild(chip);
        }
    });
    // Metric chip (revenue / users) on selected project images
    document.querySelectorAll('.portfolio-item[data-metric]').forEach(function (item) {
        var img = item.querySelector('.portfolio-img');
        if (img && !img.querySelector('.portfolio-metric')) {
            var chip = document.createElement('span');
            chip.className = 'portfolio-metric';
            chip.innerHTML = '<i class="fas fa-chart-line" aria-hidden="true"></i> ';
            chip.appendChild(document.createTextNode(item.getAttribute('data-metric')));
            img.appendChild(chip);
        }
    });
})();

// Card entrance: the contents of each card appear one after another when it scrolls into view
(function () {
    "use strict";
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { return; }

    var cards = document.querySelectorAll('.impact-card, .about-highlight, .about-feature, .sk-card, .tl-card, .ex-card, .testimonial-card, .contact-list li, .contact-cv, .contact-card, .cs-card, .code-points li, .edu-subject');
    var parts = ':scope > :not([aria-hidden="true"]), .sk-chips li, .tl-list li, .ex-tags li, .impact-figures > div, .impact-mini li, .cs-tags span, .ex-stats > div';
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) { return; }
            entry.target.classList.add('card-in');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.15 });

    cards.forEach(function (card) {
        card.querySelectorAll(parts).forEach(function (part, index) {
            part.classList.add('card-part');
            part.style.setProperty('--i', Math.min(index, 14));
        });
        card.classList.add('card-fx');
        observer.observe(card);
    });
})();
