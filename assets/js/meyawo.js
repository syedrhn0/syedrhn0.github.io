/*!
=========================================================
* Meyawo Landing page
=========================================================

* Copyright: 2019 DevCRUD (https://devcrud.com)
* Licensed: (https://devcrud.com/licenses)
* Coded by www.devcrud.com

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

// smooth scroll
$(document).ready(function(){
    $(".navbar .nav-link").on('click', function(event) {

        if (this.hash !== "") {

            event.preventDefault();

            var hash = this.hash;

            $('html, body').animate({
                scrollTop: $(hash).offset().top
            }, 700, function(){
                window.location.hash = hash;
            });
        } 
    });
});

// navbar toggle
$('#nav-toggle').click(function(){
    $(this).toggleClass('is-active')
    $('ul.nav').toggleClass('show');
});


// Pull-rope theme switcher (logic copied from Dharun's portfolio): pull down, release to toggle, then spring back.
// The saved choice is read in <head> before first paint; default is light.
(function () {
    var themeRoot = document.documentElement;
    var rope = document.getElementById('themeRope'), handle = document.getElementById('ropeHandle'),
        cord = document.getElementById('ropeCord'), shadow = document.getElementById('ropeShadow'),
        highlight = document.getElementById('ropeHighlight');
    if (!rope || !handle || !cord) { return; }

    function current() { return themeRoot.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
    function setTheme(theme) {
        var next = theme === 'dark' ? 'dark' : 'light';
        themeRoot.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked: still switches for this visit */ }
        rope.setAttribute('aria-label', next === 'dark' ? 'Pull to switch to light mode' : 'Pull to switch to dark mode');
    }
    rope.setAttribute('aria-label', current() === 'dark' ? 'Pull to switch to light mode' : 'Pull to switch to dark mode');

    var pull = 0, velocity = 0, active = null, springFrame = 0, lastFrame = 0, didMove = false;
    var clampRope = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
    // the rope is drawn slightly smaller than its artwork units; convert pointer pixels to artwork units
    function unitsPerPx() {
        var svg = rope.querySelector('svg'), h = svg.getBoundingClientRect().height;
        return h ? svg.viewBox.baseVal.height / h : 1;
    }
    function drawRope(y) {
        var end = 112 + y;
        var d = 'M 28 0 C ' + (28 - y * 0.03) + ' 35 ' + (28 + y * 0.12) + ' ' + (end - 32) + ' 28 ' + end;
        cord.setAttribute('d', d);
        if (shadow) { shadow.setAttribute('d', d); }
        if (highlight) { highlight.setAttribute('d', d); }
        handle.setAttribute('transform', 'translate(0 ' + y + ')');
    }
    function springRope(ts) {
        if (!lastFrame) { lastFrame = ts; }
        var dt = Math.min(0.03, (ts - lastFrame) / 1000);
        lastFrame = ts;
        velocity += (-90 * pull - 17 * velocity) * dt;
        pull += velocity * dt;
        drawRope(pull);
        if (Math.abs(pull) < 0.2 && Math.abs(velocity) < 0.8) {
            pull = velocity = 0; drawRope(0); springFrame = 0; lastFrame = 0; rope.classList.remove('is-pulling'); return;
        }
        springFrame = requestAnimationFrame(springRope);
    }
    function beginPull(e) {
        if (e.button !== undefined && e.button !== 0) { return; }
        active = { id: e.pointerId, y: e.clientY };
        didMove = false;
        cancelAnimationFrame(springFrame); springFrame = 0; lastFrame = 0;
        try { rope.setPointerCapture(e.pointerId); } catch (_) { }
        rope.classList.add('is-pulling');
        e.preventDefault();
    }
    function movePull(e) {
        if (!active || active.id !== e.pointerId) { return; }
        var delta = e.clientY - active.y;
        if (Math.abs(delta) > 5) { didMove = true; }
        pull = clampRope(delta * unitsPerPx(), 0, 125);
        drawRope(pull);
        e.preventDefault();
    }
    function finishPull(e, cancelled) {
        if (!active) { return; }
        var shouldToggle = !cancelled && didMove && pull >= 58;
        var pointerId = active.id;
        active = null;
        try { if (rope.hasPointerCapture(pointerId)) { rope.releasePointerCapture(pointerId); } } catch (_) { }
        if (shouldToggle) { setTheme(current() === 'light' ? 'dark' : 'light'); }
        cancelAnimationFrame(springFrame); springFrame = requestAnimationFrame(springRope);
    }
    handle.addEventListener('pointerdown', beginPull);
    rope.addEventListener('pointermove', movePull);
    rope.addEventListener('pointerup', function (e) { finishPull(e, false); });
    rope.addEventListener('pointercancel', function (e) { finishPull(e, true); });
    rope.addEventListener('lostpointercapture', function (e) { if (active) { finishPull(e, true); } });
    rope.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault(); setTheme(current() === 'light' ? 'dark' : 'light');
            pull = 12; drawRope(pull); cancelAnimationFrame(springFrame); springFrame = requestAnimationFrame(springRope);
        }
    });
    drawRope(0);
})();


// Projects: category filters + 3D tilt (modelled on jaidev-s-portfolio.vercel.app)
(function () {
    var grid = document.getElementById('projects-grid');
    var bar = document.getElementById('project-filters');
    if (!grid) { return; }
    var cards = [].slice.call(grid.querySelectorAll('.jd-card'));
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function setTransform(card, rx, ry, ty) {
        card.style.transform = 'perspective(1000px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(' + ty + 'px)';
    }
    cards.forEach(function (card) {
        setTransform(card, 0, 0, 0);
        card.addEventListener('pointermove', function (e) {
            if (reduceMotion.matches || (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen')) { return; }
            var r = card.getBoundingClientRect();
            var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            card.classList.add('is-tilting');
            setTransform(card, ((0.5 - y) * 12).toFixed(2), ((x - 0.5) * 12).toFixed(2), -10);
        });
        card.addEventListener('pointerleave', function () {
            card.classList.remove('is-tilting');
            setTransform(card, 0, 0, 0);
        });
    });

    if (!bar) { return; }
    var buttons = [].slice.call(bar.querySelectorAll('.jd-filter-btn'));
    function applyFilter(category) {
        var order = 0;
        cards.forEach(function (card) {
            var show = category === 'All' || card.getAttribute('data-category') === category;
            if (!show) {
                card.classList.add('is-out');
                var hideNow = function () { if (card.classList.contains('is-out')) { card.hidden = true; } };
                if (reduceMotion.matches) { hideNow(); } else { setTimeout(hideNow, 280); }
                return;
            }
            var wasHidden = card.hidden;
            card.hidden = false;
            if (wasHidden) { card.classList.add('is-out'); void card.offsetWidth; }
            if (!reduceMotion.matches) {
                card.style.transitionDelay = (order * 60) + 'ms';
                setTimeout(function () { card.style.transitionDelay = ''; }, 700);
            }
            order++;
            requestAnimationFrame(function () { card.classList.remove('is-out'); });
        });
    }
    buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            buttons.forEach(function (b) {
                var on = b === btn;
                b.classList.toggle('active', on);
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            applyFilter(btn.getAttribute('data-category'));
        });
    });
})();

// Certifications: endless slide (duplicates the cards so the loop has no jump). Hover/focus pauses it (CSS).
(function () {
    var viewport = document.getElementById('cert-marquee');
    if (!viewport) { return; }
    var track = viewport.querySelector('.cm-track');
    var originals = [].slice.call(track.children);
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var SPEED = 55;                                   // pixels per second
    var clones = [];

    function clearClones() { clones.forEach(function (n) { track.removeChild(n); }); clones = []; }
    function build() {
        clearClones();
        if (reduceMotion.matches || !originals.length) {   // no motion: a plain row you can scroll/swipe
            viewport.classList.remove('is-running'); viewport.classList.add('is-static'); return;
        }
        viewport.classList.remove('is-static');
        var last = originals[originals.length - 1];
        var shift = last.offsetLeft + last.offsetWidth + parseFloat(getComputedStyle(originals[0]).marginRight) - originals[0].offsetLeft;
        var sets = Math.ceil(viewport.clientWidth / shift) + 1;   // enough copies to fill very wide screens
        for (var s = 0; s < sets; s++) {
            originals.forEach(function (card) {
                var copy = card.cloneNode(true);
                copy.setAttribute('aria-hidden', 'true'); copy.setAttribute('tabindex', '-1'); copy.removeAttribute('aria-label');
                track.appendChild(copy); clones.push(copy);
            });
        }
        viewport.style.setProperty('--cm-shift', shift + 'px');
        viewport.style.setProperty('--cm-duration', (shift / SPEED).toFixed(2) + 's');
        viewport.classList.add('is-running');
    }
    build();
    var resizeTimer;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(build, 200); });
    window.addEventListener('load', build);
    if (reduceMotion.addEventListener) { reduceMotion.addEventListener('change', build); }

    // ---- pause logic ----
    // Pause only while the mouse is on the strip of cards or within ZONE px above/below it (25% of the old 52px gap),
    // or while a card has KEYBOARD focus. A card focused by a mouse click does not keep it paused, and coming back to
    // this tab clears any stale "mouse is here" state, so the slide keeps rolling after viewing a certificate.
    var ZONE = 13;
    var hovered = false, keyboardFocus = false, lastX = -1, lastY = -1;
    function syncPause() { viewport.classList.toggle('is-paused', hovered || keyboardFocus); }
    function inZone(x, y) {
        var card = track.querySelector('.cm-card');
        if (!card) { return false; }
        var box = card.getBoundingClientRect(), area = viewport.getBoundingClientRect();
        return x >= area.left && x <= area.right && y >= box.top - ZONE && y <= box.bottom + ZONE;
    }
    document.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') { return; }
        lastX = e.clientX; lastY = e.clientY;
        hovered = inZone(lastX, lastY); syncPause();
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { hovered = false; syncPause(); });
    window.addEventListener('scroll', function () {
        if (lastX >= 0) { hovered = inZone(lastX, lastY); syncPause(); }
    }, { passive: true });
    viewport.addEventListener('focusin', function (e) { keyboardFocus = !!(e.target.matches && e.target.matches(':focus-visible')); syncPause(); });
    viewport.addEventListener('focusout', function () { keyboardFocus = false; syncPause(); });
    viewport.addEventListener('click', function (e) {          // mouse click: do not leave the card focused
        var card = e.target.closest && e.target.closest('.cm-card');
        if (card && e.detail > 0) { setTimeout(function () { card.blur(); }, 0); }
    });
    function comingBack() {
        hovered = false; lastX = lastY = -1;
        var active = document.activeElement;
        if (active && viewport.contains(active) && !(active.matches && active.matches(':focus-visible'))) { active.blur(); }
        keyboardFocus = !!(document.activeElement && viewport.contains(document.activeElement));
        syncPause();
    }
    window.addEventListener('focus', comingBack);
    window.addEventListener('blur', function () { hovered = false; syncPause(); });
    window.addEventListener('pageshow', comingBack);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { comingBack(); } });
})();

// Rope: keep it centred between the 3-line menu button and the right edge of the page (where the scrollbar starts).
(function () {
    var rope = document.getElementById('themeRope');
    var nav = document.querySelector('.custom-navbar');
    var menu = document.getElementById('nav-toggle');
    if (!rope || !nav || !menu) { return; }
    var slot = rope.parentNode;
    function place() {
        var navWidth = nav.getBoundingClientRect().width;            // the fixed navbar stops where the scrollbar starts
        var menuRight = menu.getBoundingClientRect().right;
        var cordX = (menuRight + navWidth) / 2;                      // middle of that gap
        var slotLeft = slot.getBoundingClientRect().left;
        rope.style.left = (cordX - 14.5 - slotLeft) + 'px';          // the cord is the middle of the 29px-wide rope
    }
    // The navbar container glides to its new size over 0.3s after a resize, so keep following it until it settles.
    var settleUntil = 0, ticking = false;
    function settle() {
        settleUntil = performance.now() + 600;
        if (ticking) { return; }
        ticking = true;
        (function tick() {
            place();
            if (performance.now() < settleUntil) { requestAnimationFrame(tick); } else { ticking = false; }
        })();
    }
    settle();
    window.addEventListener('resize', settle);
    window.addEventListener('load', settle);
    nav.addEventListener('transitionend', place);
    if (window.ResizeObserver) { new ResizeObserver(settle).observe(document.documentElement); }
})();


// Hero typing effect (the skills after "I work with"). Loops forever; pace matched to the reference video (see numbers below).
(function () {
    var wrap = document.getElementById('typed-wrap');
    if (!wrap) { return; }
    var words = ['Python', 'SQL', 'Power BI', 'Excel', 'Machine Learning'];       // shown after the fixed text "I work with"
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduceMotion.matches) {                       // no animation: just show every word
        wrap.textContent = words.join(' \u2022 ');
        return;
    }
    var text = document.createElement('span'), cursor = document.createElement('span');
    text.className = 'typed-text';
    cursor.className = 'typed-cursor'; cursor.textContent = '|';
    wrap.appendChild(text); wrap.appendChild(cursor);

    // Pace measured from the reference video: ~120-143ms per letter, ~0.9-0.97s hold, ~18-23ms per letter erasing.
    // Set to the slower end of that range.
    var TYPE_MIN = 120, TYPE_MAX = 160;      // ms between typed letters
    var BACK_MIN = 18, BACK_MAX = 28;        // ms between erased letters
    var HOLD = 910;                          // finished word stays on screen ~0.93s before erasing starts
    function between(min, max) { return Math.round(min + Math.random() * (max - min)); }   // slightly uneven, like a real typist
    var word = 0, pos = 0;
    function blink(on) { cursor.classList.toggle('is-blinking', on); }
    function typeNext() {
        setTimeout(function () {
            blink(false);
            pos++;
            text.textContent = words[word].slice(0, pos);
            if (pos >= words[word].length) { blink(true); setTimeout(eraseNext, HOLD); } else { typeNext(); }
        }, between(TYPE_MIN, TYPE_MAX));
    }
    function eraseNext() {
        setTimeout(function () {
            blink(false);
            pos--;
            text.textContent = words[word].slice(0, pos);
            if (pos > 0) { eraseNext(); } else { word = (word + 1) % words.length; typeNext(); }
        }, between(BACK_MIN, BACK_MAX));
    }
    typeNext();
})();


// Contact: size the big headline from the container width (first line = 70% of it), whatever font / screen size is in use.
(function () {
    var head = document.getElementById('contact-headline');
    if (!head) { return; }
    var line = head.querySelector('.ch-line-1'), box = head.parentNode, TRACKING = 0.065, SCALE = 0.7, frame;
    function fit() {
        var cs = getComputedStyle(box);
        var avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        if (avail <= 0) { return; }
        head.style.fontSize = '100px';
        var w100 = line.getBoundingClientRect().width;               // natural width at 100px (includes the tight letter-spacing)
        if (!w100) { return; }
        var full = avail / (w100 / 100 + TRACKING);                   // size that would fill the whole container width
        var size = full * SCALE;                                      // 30% smaller; the left edge stays put, the line ends earlier
        head.style.fontSize = Math.max(20, Math.min(105, size)).toFixed(2) + 'px';
    }
    fit();
    window.addEventListener('resize', function () { cancelAnimationFrame(frame); frame = requestAnimationFrame(fit); });
    window.addEventListener('load', fit);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fit); }
})();

// Contact form: sends messages through EmailJS without opening the visitor's email app.
// Configure the public values in assets/js/emailjs-config.js.
// Never put an EmailJS Private Key or an email account password in this file.
(function () {
    var form = document.getElementById('contact-form');
    if (!form) { return; }

    var config = window.EMAILJS_CONFIG || {};
    var TO = 'syedrhn0@gmail.com';
    var emailjsInitialized = false;
    var fields = [
        { el: document.getElementById('cf-name'), err: document.getElementById('cf-name-err'),
          check: function (v) { return v ? '' : 'Please enter your name.'; } },
        { el: document.getElementById('cf-email'), err: document.getElementById('cf-email-err'),
          check: function (v) { return !v ? 'Please enter your email address.' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address.'); } },
        { el: document.getElementById('cf-message'), err: document.getElementById('cf-message-err'),
          check: function (v) { return v ? '' : 'Please write a short message.'; } }
    ];
    var status = document.getElementById('cf-status');
    var button = form.querySelector('.contact-submit');
    var buttonHtml = button.innerHTML;
    var honeypot = document.getElementById('cf-company');
    var busy = false;

    function validateOne(f) {
        var msg = f.check(f.el.value.trim());
        f.err.textContent = msg;
        f.el.classList.toggle('is-invalid', !!msg);
        f.el.setAttribute('aria-invalid', msg ? 'true' : 'false');
        return !msg;
    }
    function clearErrors() {
        fields.forEach(function (f) {
            f.err.textContent = '';
            f.el.classList.remove('is-invalid');
            f.el.removeAttribute('aria-invalid');
        });
    }
    function setStatus(kind, text) {
        status.className = 'cf-status' + (kind ? ' ' + kind : '');
        status.textContent = text;
    }
    function mailtoUrl(name, email, message) {
        return 'mailto:' + TO + '?subject=' + encodeURIComponent('Portfolio enquiry from ' + name) +
            '&body=' + encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\n' + message);
    }
    function showSuccess(name) {
        setStatus('is-ok', 'Thank you, ' + name + '! Your message has been sent. I’ll get back to you soon.');
        form.reset();
        clearErrors();
    }
    function showFailure(name, email, message) {
        status.className = 'cf-status is-error';
        status.textContent = 'Sorry, your message couldn’t be sent right now. Please try again, or ';
        var a = document.createElement('a');
        a.href = mailtoUrl(name, email, message);
        a.textContent = 'send it from your email app';
        status.appendChild(a);
        status.appendChild(document.createTextNode(' instead.'));
    }
    function finishSending() {
        busy = false;
        button.disabled = false;
        button.innerHTML = buttonHtml;
        form.removeAttribute('aria-busy');
    }

    fields.forEach(function (f) {
        f.el.addEventListener('input', function () {
            if (f.el.classList.contains('is-invalid')) { validateOne(f); }
        });
        f.el.addEventListener('blur', function () {
            if (f.el.value.trim()) { validateOne(f); }
        });
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (busy) { return; }

        setStatus('', '');
        var firstBad = null;
        fields.forEach(function (f) {
            if (!validateOne(f) && !firstBad) { firstBad = f.el; }
        });
        if (firstBad) { firstBad.focus(); return; }

        var name = fields[0].el.value.trim();
        var email = fields[1].el.value.trim();
        var message = fields[2].el.value.trim();

        // Basic honeypot: quietly ignore submissions made by bots that fill the hidden field.
        if (honeypot && honeypot.value) { form.reset(); return; }

        if (!window.emailjs ||
            !config.publicKey || !config.serviceID || !config.templateID ||
            config.publicKey.indexOf('YOUR_') === 0 ||
            config.serviceID.indexOf('YOUR_') === 0 ||
            config.templateID.indexOf('YOUR_') === 0) {
            showFailure(name, email, message);
            return;
        }

        busy = true;
        button.disabled = true;
        button.textContent = 'Sending…';
        form.setAttribute('aria-busy', 'true');
        setStatus('', 'Sending your message…');

        var templateParams = {
            from_name: name,
            reply_to: email,
            message: message
        };

        try {
            if (!emailjsInitialized) {
                window.emailjs.init({
                    publicKey: config.publicKey,
                    blockHeadless: true,
                    limitRate: {
                        id: 'portfolio-contact-form',
                        throttle: 10000
                    }
                });
                emailjsInitialized = true;
            }
        } catch (error) {
            if (window.console && console.error) { console.error('EmailJS initialization error:', error); }
            showFailure(name, email, message);
            finishSending();
            return;
        }

        window.emailjs.send(config.serviceID, config.templateID, templateParams)
            .then(function () {
                showSuccess(name);
            }).catch(function (error) {
            // Keep the visitor's message in the form and offer a mail-app fallback.
            if (window.console && console.error) { console.error('EmailJS contact form error:', error); }
            showFailure(name, email, message);
        }).then(finishSending);
    });
})();

// Back to top: appears after scrolling down a little, scrolls smoothly to the top of the page.
(function () {
    var btn = document.getElementById('back-to-top');
    if (!btn) { return; }
    var SHOW_AFTER = 500, ticking = false;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function update() {
        ticking = false;
        btn.classList.toggle('is-visible', (window.pageYOffset || document.documentElement.scrollTop) > SHOW_AFTER);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    btn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        btn.blur();
    });
    update();
})();


// My Journey (same behaviour as the reference site): the first tile starts selected and the selection changes ONLY when
// a timeline item or a tile is clicked. Scrolling or hovering never changes it, and clicking does not scroll the page.
(function () {
    var section = document.getElementById('journey');
    if (!section) { return; }
    var cards = [].slice.call(section.querySelectorAll('.jr-card'));
    var items = [].slice.call(section.querySelectorAll('.jr-tl-item'));
    var reveal = [].slice.call(section.querySelectorAll('.jr-head, .jr-timeline, .jr-card'));
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function setActive(i) {
        cards.forEach(function (c, n) { c.classList.toggle('is-active', n === i); });
        items.forEach(function (t, n) {
            var on = n === i;
            t.classList.toggle('is-active', on);
            var link = t.querySelector('.jr-tl-link');
            if (link) { if (on) { link.setAttribute('aria-current', 'true'); } else { link.removeAttribute('aria-current'); } }
        });
    }

    items.forEach(function (t, n) {
        var link = t.querySelector('.jr-tl-link');
        if (link) { link.addEventListener('click', function (e) { e.preventDefault(); setActive(n); }); }
    });
    cards.forEach(function (c, n) {
        c.addEventListener('click', function () { setActive(n); });
        c.addEventListener('keydown', function (e) {
            if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); setActive(n); }
        });
    });
    setActive(0);

    // reveal on scroll
    if ('IntersectionObserver' in window && !reduceMotion.matches) {
        section.classList.add('js-ready');
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        reveal.forEach(function (el) { io.observe(el); });
    }
})();


// Certificate lightbox: clicking a certificate shows it in this same page and tab (like the reference recording).
// Closes with the round button, a click outside the panel, or Esc. The PDF link on each card is only a no-JavaScript fallback.
(function () {
    var viewport = document.getElementById('cert-marquee');
    var box = document.getElementById('cert-lightbox');
    if (!viewport || !box) { return; }
    var img = document.getElementById('cert-lightbox-img');
    var panel = document.getElementById('cert-lightbox-panel');
    var closeBtn = document.getElementById('cert-lightbox-close');
    var root = document.documentElement;
    var opener = null, restoreFocus = false, closeTimer = null, token = 0;

    function openWith(card, byKeyboard) {
        var src = card.getAttribute('data-full');
        if (!src) { return false; }
        var thumb = card.querySelector('img');
        var loader = new Image(), mine = ++token;
        loader.onload = function () {
            if (mine !== token) { return; }
            clearTimeout(closeTimer);
            img.src = src;
            img.alt = thumb ? thumb.alt.replace(/^Certificate preview:\s*/i, 'Certificate: ') : 'Certificate';
            var gap = window.innerWidth - root.clientWidth;               // keep the page from jumping when the scrollbar goes away
            if (gap > 0) { document.body.style.paddingRight = gap + 'px'; }
            root.classList.add('cert-lightbox-open');
            viewport.classList.add('is-modal');
            opener = card; restoreFocus = byKeyboard;
            box.hidden = false;
            void box.offsetWidth;                                         // let the browser paint the start state, then animate in
            box.classList.add('is-open');
            closeBtn.focus({ preventScroll: true });
        };
        loader.onerror = function () { if (mine === token) { window.location.href = card.getAttribute('href'); } };   // fallback: same-tab PDF
        loader.src = src;
        return true;
    }
    function close() {
        if (box.hidden) { return; }
        token++;
        box.classList.remove('is-open');
        closeTimer = setTimeout(function () {
            box.hidden = true; img.removeAttribute('src');
            root.classList.remove('cert-lightbox-open'); document.body.style.paddingRight = '';
            viewport.classList.remove('is-modal');
            if (restoreFocus && opener && opener.isConnected) { opener.focus({ preventScroll: true }); }
            opener = null;
        }, 260);
    }

    viewport.addEventListener('click', function (e) {
        var card = e.target.closest && e.target.closest('.cm-card');
        if (!card || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button > 0) { return; }
        if (openWith(card, e.detail === 0)) { e.preventDefault(); }
    });
    box.addEventListener('click', function (e) { if (!panel.contains(e.target) || closeBtn.contains(e.target)) { close(); } });
    document.addEventListener('keydown', function (e) {
        if (box.hidden) { return; }
        if (e.key === 'Escape') { e.preventDefault(); close(); }
        else if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); }      // the close button is the only control inside
    });
})();
