/* ===== Cybersecurity Learning Hub - Scripts ===== */

/* Button: welcome message */
function welcomeUser() {
    alert("Welcome to Cyber Security!");
}

var root = document.documentElement;
var siteHeader = document.querySelector('.site-header');
var navToggle = document.getElementById('nav-toggle');
var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
var themeToggle = document.getElementById('theme-toggle');
var themeColorMeta = document.getElementById('theme-color-meta');
var scrollProgress = document.querySelector('.scroll-progress span');
var backToTop = document.getElementById('back-to-top');
var printResume = document.getElementById('print-resume');
var welcomeButton = document.getElementById('welcome-btn');

/* ===== Theme ===== */
function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);

    if (themeToggle) {
        var isLight = theme === 'light';
        themeToggle.setAttribute('aria-pressed', String(isLight));
        themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    }

    if (themeColorMeta) {
        themeColorMeta.setAttribute('content', theme === 'light' ? '#f5f7fb' : '#0b1120');
    }

    if (persist) {
        try {
            localStorage.setItem('cyberhub-theme', theme);
        } catch (error) {
            /* Storage can be unavailable in private mode; the theme still works. */
        }
    }
}

if (themeToggle) {
    themeToggle.addEventListener('click', function () {
        var nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme, true);
    });
}

applyTheme(root.getAttribute('data-theme') || 'dark', false);

if (window.matchMedia) {
    var themeMedia = window.matchMedia('(prefers-color-scheme: light)');
    var onThemeChange = function (event) {
        var saved = null;
        try {
            saved = localStorage.getItem('cyberhub-theme');
        } catch (error) {
            saved = null;
        }
        if (!saved) applyTheme(event.matches ? 'light' : 'dark', false);
    };

    if (themeMedia.addEventListener) {
        themeMedia.addEventListener('change', onThemeChange);
    } else if (themeMedia.addListener) {
        themeMedia.addListener(onThemeChange);
    }
}

/* ===== Mobile menu: open and close ===== */
function openNav() {
    if (!siteHeader) return;
    siteHeader.classList.add('nav-open');
    if (navToggle) {
        navToggle.setAttribute('aria-expanded', 'true');
        navToggle.setAttribute('aria-label', 'Close menu');
    }
}

function closeNav() {
    if (!siteHeader) return;
    siteHeader.classList.remove('nav-open');
    if (navToggle) {
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
    }
}

function toggleNav() {
    if (!siteHeader) return;
    if (siteHeader.classList.contains('nav-open')) closeNav();
    else openNav();
}

if (navToggle) {
    navToggle.addEventListener('click', toggleNav);
}

navLinks.forEach(function (link) {
    link.addEventListener('click', closeNav);
});

document.addEventListener('click', function (event) {
    if (!siteHeader || !siteHeader.classList.contains('nav-open')) return;
    if (siteHeader.contains(event.target)) return;
    closeNav();
});

document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeNav();
});

window.addEventListener('resize', function () {
    if (window.innerWidth > 1000) closeNav();
});

/* ===== Highlight the menu link of the section currently on screen ===== */
function setActiveLink(id) {
    navLinks.forEach(function (link) {
        link.classList.toggle('active', link.hash === '#' + id);
    });
}

if ('IntersectionObserver' in window && navLinks.length) {
    var firstId = navLinks[0].hash.slice(1);
    var lastId = navLinks[navLinks.length - 1].hash.slice(1);

    var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting && window.scrollY > 10) {
                setActiveLink(entry.target.id);
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    navLinks.forEach(function (link) {
        var section = document.querySelector(link.hash);
        if (section) spy.observe(section);
    });

    window.addEventListener('scroll', function () {
        var atTop = window.scrollY < 10;
        var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        if (atTop) setActiveLink(firstId);
        else if (atBottom) setActiveLink(lastId);
    }, { passive: true });
}

/* ===== Scroll progress and back-to-top ===== */
function updateScrollUi() {
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    var progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;

    if (scrollProgress) {
        scrollProgress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, progress)) + ')';
    }

    if (backToTop) {
        backToTop.classList.toggle('visible', window.scrollY > 600);
    }
}

window.addEventListener('scroll', updateScrollUi, { passive: true });
window.addEventListener('resize', updateScrollUi);
updateScrollUi();

if (backToTop) {
    backToTop.addEventListener('click', function () {
        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
}

/* ===== Print resume ===== */
if (printResume) {
    printResume.addEventListener('click', function () {
        window.print();
    });
}

/* ===== Welcome button ===== */
if (welcomeButton) {
    welcomeButton.addEventListener('click', welcomeUser);
}

/* ===== Fade-in effect for cards and headings ===== */
var revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        });
    }, { threshold: 0.12 });

    revealItems.forEach(function (item) {
        revealObserver.observe(item);
    });
}
