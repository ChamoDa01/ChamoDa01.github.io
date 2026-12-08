/*=====================================================================
  Chamoda Pramudika — Portfolio scripts
=====================================================================*/
(function () {
    'use strict';

    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /*==================== THEME ====================*/
    const root = document.documentElement;
    const themeButton = $('#theme-button');

    themeButton?.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('selected-theme', next); } catch (e) { /* storage unavailable */ }
    });

    /*==================== MOBILE MENU ====================*/
    const navMenu = $('#nav-menu');
    const navToggle = $('#nav-toggle');

    const setMenu = (open) => {
        navMenu.classList.toggle('is-open', open);
        navToggle.setAttribute('aria-expanded', String(open));
    };

    navToggle?.addEventListener('click', () => setMenu(!navMenu.classList.contains('is-open')));
    $$('.nav__link').forEach((link) => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('is-open') && !navMenu.contains(e.target) && !navToggle.contains(e.target)) {
            setMenu(false);
        }
    });

    /*==================== SCROLL: HEADER, PROGRESS, SCROLL-UP ====================*/
    const header = $('#header');
    const progress = $('#progress');
    const scrollUp = $('#scroll-up');
    let ticking = false;

    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        header.classList.toggle('is-scrolled', y > 20);
        scrollUp.classList.toggle('is-visible', y > 600);
        progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();

    /*==================== ACTIVE NAV LINK ====================*/
    const navLinks = $$('.nav__link');
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            navLinks.forEach((l) => l.classList.toggle('active-link', l.getAttribute('href') === `#${id}`));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('section[id]').forEach((s) => sectionObserver.observe(s));

    /*==================== SCROLL REVEAL ====================*/
    const finishReveal = (el) => {
        // Drop the reveal attribute once shown so hover transforms work normally.
        el.removeAttribute('data-reveal');
        el.classList.remove('is-revealed');
        el.style.removeProperty('--d');
    };

    const reveal = (el) => {
        el.classList.add('is-revealed');
        const delay = parseFloat(getComputedStyle(el).transitionDelay) * 1000 || 0;
        setTimeout(() => finishReveal(el), 900 + delay);
    };

    const revealEls = $$('[data-reveal]');
    if (reduceMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach(finishReveal);
    } else {
        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                reveal(entry.target);
                obs.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach((el) => revealObserver.observe(el));
    }

    // Stagger cards in grids that don't declare their own reveal
    const staggerGroup = (selector) => {
        $$(selector).forEach((el, i) => {
            if (el.hasAttribute('data-reveal')) return;
            el.setAttribute('data-reveal', 'up');
            el.style.setProperty('--d', `${(i % 3) * 90}ms`);
        });
    };

    /*==================== COUNTERS ====================*/
    const animateCount = (el) => {
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const pad = parseInt(el.dataset.pad || '0', 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1400;
        const start = performance.now();

        const format = (v) => {
            let s = v.toFixed(decimals);
            if (pad && !decimals) s = s.padStart(pad, '0');
            return s + suffix;
        };

        const step = (now) => {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = format(target * eased);
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    if (!reduceMotion && 'IntersectionObserver' in window) {
        const countObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCount(entry.target);
                obs.unobserve(entry.target);
            });
        }, { threshold: 0.6 });
        $$('[data-count]').forEach((el) => countObserver.observe(el));
    }

    /*==================== TYPING EFFECT ====================*/
    const typed = $('#typed');
    if (typed && !reduceMotion) {
        let words = [];
        try { words = JSON.parse(typed.dataset.words); } catch (e) { words = []; }
        if (words.length > 1) {
            let w = 0;
            let c = words[0].length;
            let deleting = true;
            const tick = () => {
                const word = words[w];
                c += deleting ? -1 : 1;
                typed.textContent = word.slice(0, c);
                let wait = deleting ? 45 : 85;
                if (!deleting && c === word.length) { deleting = true; wait = 2000; }
                else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; wait = 350; }
                setTimeout(tick, wait);
            };
            setTimeout(tick, 2400);
        }
    }

    /*==================== JOURNEY TABS ====================*/
    const tabButtons = $$('.tabs__btn');
    tabButtons.forEach((btn) => {
        btn.setAttribute('aria-selected', String(btn.classList.contains('is-active')));
        btn.addEventListener('click', () => {
            tabButtons.forEach((b) => {
                b.classList.toggle('is-active', b === btn);
                b.setAttribute('aria-selected', String(b === btn));
            });
            $$('.tab-panel').forEach((p) => p.classList.toggle('is-active', p.id === btn.dataset.tab));
        });
    });

    /*==================== PROJECTS: LOAD MORE ====================*/
    const INITIAL = 6;
    const STEP = 3;
    const projects = $$('#projects-grid .project');
    const loadMore = $('#load-more');
    const loadMoreLabel = loadMore?.querySelector('span');
    let shown = Math.min(INITIAL, projects.length);

    const renderProjects = (animateFrom = -1) => {
        projects.forEach((p, i) => {
            const visible = i < shown;
            p.classList.toggle('is-hidden', !visible);
            if (visible && animateFrom >= 0 && i >= animateFrom) {
                finishReveal(p);
                p.style.setProperty('--d', `${(i - animateFrom) * 90}ms`);
                p.classList.remove('is-entering');
                void p.offsetWidth; // restart animation
                p.classList.add('is-entering');
            }
        });
        if (!loadMore) return;
        loadMore.hidden = projects.length <= INITIAL;
        const allShown = shown >= projects.length;
        loadMore.classList.toggle('is-less', allShown);
        loadMoreLabel.textContent = allShown ? 'Show less' : `Load more projects (${projects.length - shown})`;
    };

    loadMore?.addEventListener('click', () => {
        if (shown >= projects.length) {
            shown = INITIAL;
            renderProjects();
            $('#projects').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
        } else {
            const from = shown;
            shown = Math.min(shown + STEP, projects.length);
            renderProjects(from);
        }
    });

    // Initial project cards reveal with a stagger (only the visible ones)
    staggerGroup('#projects-grid .project');
    renderProjects();
    if (!reduceMotion && 'IntersectionObserver' in window) {
        const projObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                reveal(entry.target);
                obs.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        projects.forEach((p) => projObserver.observe(p));
    } else {
        projects.forEach(finishReveal);
    }

    /*==================== CARD SPOTLIGHT ====================*/
    $$('.spotlight').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });

    /*==================== FOOTER YEAR ====================*/
    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();

    /*==================== CONTACT FORM (EmailJS) ====================*/
    const form = $('#contact-form');
    const status = $('#form-status');
    const submitBtn = $('#submit-btn');

    const setStatus = (msg, type) => {
        status.textContent = msg;
        status.className = `form-status ${type ? `is-${type}` : ''}`;
    };

    if (form) {
        if (window.emailjs) emailjs.init('1N2vDZjN2lLcFeK9G');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!window.emailjs) {
                setStatus('Messaging is unavailable right now. Please email me directly.', 'error');
                return;
            }
            submitBtn.classList.add('is-loading');
            setStatus('Sending...', '');

            emailjs.send('service_wns7mgp', 'template_qu2k9lq', {
                from_name: $('#name').value,
                from_email: $('#email').value,
                project: $('#project').value,
                message: $('#message').value,
            })
                .then(() => {
                    setStatus('Thanks! Your message has been sent.', 'success');
                    form.reset();
                })
                .catch((err) => {
                    console.error('EmailJS error:', err);
                    setStatus('Something went wrong. Please try again or email me directly.', 'error');
                })
                .finally(() => submitBtn.classList.remove('is-loading'));
        });
    }
})();
