/* ===== Cybersecurity Learning Hub - Scripts ===== */

/* Button: welcome message */
function welcomeUser() {
    alert("Welcome to Cyber Security!");
}

/* Mobile menu: open and close */
const siteHeader = document.querySelector('.site-header');
const navToggle = document.querySelector('.nav-toggle');
const navLinks = Array.from(document.querySelectorAll('.nav-link'));

function toggleNav() {
    const isOpen = siteHeader.classList.toggle('nav-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
}

function closeNav() {
    siteHeader.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
}

navLinks.forEach(function (link) {
    link.addEventListener('click', closeNav);
});

document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeNav();
});

window.addEventListener('resize', function () {
    if (window.innerWidth > 760) closeNav();
});

/* Highlight the menu link of the section currently on screen */
function setActiveLink(id) {
    navLinks.forEach(function (link) {
        link.classList.toggle('active', link.hash === '#' + id);
    });
}

if ('IntersectionObserver' in window) {
    const firstId = navLinks[0].hash.slice(1);
    const lastId = navLinks[navLinks.length - 1].hash.slice(1);

    const spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            // At the very top of the page the first section is always the active one
            if (entry.isIntersecting && window.scrollY > 10) setActiveLink(entry.target.id);
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    navLinks.forEach(function (link) {
        const section = document.querySelector(link.hash);
        if (section) spy.observe(section);
    });

    // On very tall screens the first or last section may never reach the middle
    window.addEventListener('scroll', function () {
        const atTop = window.scrollY < 10;
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        if (atTop) setActiveLink(firstId);
        else if (atBottom) setActiveLink(lastId);
    }, { passive: true });
}

/* Fade-in effect for cards and headings */
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(function (entries) {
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
