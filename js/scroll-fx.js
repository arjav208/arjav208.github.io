// 3D scroll and touch effects. Content flies in every time it is scrolled to (down or up),
// and cards sink towards the finger or mouse while pressed, like 3D Touch.
(function () {
    "use strict";
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !('IntersectionObserver' in window) || !Element.prototype.animate) { return; }

    var cards = '.impact-card, .about-highlight, .about-feature, .sk-card, .sdlc-card, .tl-card, .edu-subject, ' +
        '.ex-card, .testimonial-card, .contact-list li, .contact-cv, .contact-card, .cs-card, .code-points li';
    var blocks = '.section-head, .sk-subtitle, .sk-tabs, .code-window, .tunnel, ' + cards;

    var io = new IntersectionObserver(function (entries) {
        var order = 0;
        entries.forEach(function (entry) {
            var el = entry.target;
            if (!entry.isIntersecting) {
                // fully off screen: get ready to play again
                el.fxShown = false;
                el.style.opacity = '0';
                el.classList.remove('card-in');
                return;
            }
            if (el.fxShown) { return; }
            el.fxShown = true;
            el.style.opacity = '';
            if (el.classList.contains('card-fx')) { el.classList.add('card-in'); }
            // from below when scrolling down, from above when scrolling up
            var dir = entry.boundingClientRect.top < 0 ? -1 : 1;
            el.animate([
                { opacity: 0, transform: 'perspective(900px) translate3d(0, ' + (70 * dir) + 'px, -180px) rotateX(' + (28 * dir) + 'deg)' },
                { opacity: 1, transform: 'perspective(900px) translate3d(0, 0, 0) rotateX(0deg)' }
            ], { duration: 750, delay: Math.min(order++, 6) * 90, easing: 'cubic-bezier(.2, .85, .25, 1.1)', fill: 'backwards' });
        });
    }, { threshold: [0, 0.08] });

    document.querySelectorAll(blocks).forEach(function (el) { io.observe(el); });

    // Press: the card tilts into the screen where it is touched, then springs back
    var pressed = null, hold = null;
    var release = function () {
        if (!pressed) { return; }
        var el = pressed, down = hold;
        var now = getComputedStyle(el);
        var from = { scale: now.scale, rotate: now.rotate };
        pressed = hold = null;
        down.cancel();
        el.animate([from, { scale: '1', rotate: '0deg' }], { duration: 450, easing: 'cubic-bezier(.2, 1.8, .4, 1)' });
    };
    document.addEventListener('pointerdown', function (e) {
        var el = e.target.closest(cards);
        if (!el || e.target.closest('a, button, input, textarea')) { return; }
        release();
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        pressed = el;
        hold = el.animate({ scale: '0.95', rotate: (-y).toFixed(3) + ' ' + x.toFixed(3) + ' 0 12deg' },
            { duration: 160, easing: 'ease-out', fill: 'forwards' });
    });
    ['pointerup', 'pointercancel', 'dragstart'].forEach(function (type) {
        document.addEventListener(type, release);
    });
})();

// Move-to-top button: a tiny iPhone whose screen follows the page and flicks back up when pressed
(function () {
    "use strict";
    var button = document.querySelector('.back-to-top');
    var own = !button; // pages without main.js: create the button and handle it here
    if (own) {
        button = document.createElement('a');
        button.href = '#';
        button.className = 'back-to-top';
        button.setAttribute('aria-label', 'Back to top');
        button.addEventListener('click', function (e) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        document.body.appendChild(button);
    }
    button.classList.add('top-phone');
    var blocks = '<i class="hero"></i><i></i><i class="short"></i><i class="tile"></i><i></i><i class="short"></i>';
    button.innerHTML = '<span class="device" aria-hidden="true"><span class="screen"><span class="page">' + blocks + blocks +
        '</span><span class="pull"><svg viewBox="0 0 24 24"><path d="M6 14l6-6 6 6"/></svg></span></span>' +
        '<span class="island"></span><span class="home"></span></span><b aria-hidden="true"></b>';
    var label = button.querySelector('b');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    button.addEventListener('click', function () {
        if (reduce || button.classList.contains('pulling')) { return; }
        button.classList.add('pulling'); // the phone stretches and its screen flicks to the top
        setTimeout(function () { button.classList.remove('pulling'); update(); }, 1200);
    });

    var update = function () {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
        button.style.setProperty('--p', p.toFixed(3));
        label.textContent = Math.round(p * 100) + '%';
        if (own) { button.style.display = window.scrollY > 300 ? 'flex' : 'none'; }
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
})();

// Footer: play its animation each time it comes into view
(function () {
    "use strict";
    var foot = document.querySelector('.site-foot');
    if (!foot) { return; }
    if (!('IntersectionObserver' in window)) { foot.classList.add('lit'); return; }
    new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { foot.classList.toggle('lit', entry.isIntersecting); });
    }, { threshold: 0.35 }).observe(foot);
})();

// Signature name: letters rise into place one by one, surname in moving gold
(function () {
    "use strict";
    var title = document.querySelector('.hero h1.hero-title');
    if (!title) { return; }
    var name = title.textContent.trim();
    title.setAttribute('aria-label', name);
    title.textContent = '';
    var n = 0;
    name.split(' ').forEach(function (word, w) {
        var box = document.createElement('span');
        box.className = w ? 'name-word name-last' : 'name-word';
        box.setAttribute('aria-hidden', 'true');
        word.split('').forEach(function (letter) {
            var el = document.createElement('span');
            el.textContent = letter;
            el.style.setProperty('--i', n++);
            box.appendChild(el);
        });
        if (w) { title.appendChild(document.createTextNode(' ')); }
        title.appendChild(box);
    });
    title.classList.add('name-fx');
    var start = function () { setTimeout(function () { title.classList.add('name-in'); }, 350); };
    if (document.readyState === 'complete') { start(); } else { window.addEventListener('load', start); }
})();
