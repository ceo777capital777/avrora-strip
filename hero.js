const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileNavigation = window.matchMedia('(max-width: 800px)');
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('#site-nav');
const entranceAnimations = [];

function setMenuOpen(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'false');
});
siteNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenuOpen(false);
});
mobileNavigation.addEventListener('change', () => setMenuOpen(false));

document.addEventListener('click', (event) => {
  if (!event.target.closest('.header')) setMenuOpen(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

function animateEntrance() {
  const appear = [{ opacity: 0 }, { opacity: 1 }];
  const rise = [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }];
  const sequence = [
    ['.header .brand, .header nav, .header-book, .menu-toggle', appear, 0, 620],
    ['.hero-badge', [
      { opacity: 0, clipPath: 'inset(0 50% round 100px)' },
      { opacity: 1, clipPath: 'inset(0 0 round 100px)' },
    ], 250, 650],
    ['.hero-title-line > span', [{ transform: 'translateY(101%)' }, { transform: 'none' }], 480, 730, 90],
    ['.hero .intro', rise, 910, 600],
    ['.hero .actions .button', rise, 1110, 650, 140],
  ];

  for (const [selector, frames, delay, duration, stagger = 0] of sequence) {
    document.querySelectorAll(selector).forEach((element, index) => {
      entranceAnimations.push(element.animate(frames, {
        duration,
        delay: delay + index * stagger,
        easing: 'cubic-bezier(.22, 1, .36, 1)',
        fill: 'backwards',
      }));
    });
  }
}

if (!motionPreference.matches) animateEntrance();
motionPreference.addEventListener('change', () => {
  if (motionPreference.matches) {
    for (const animation of entranceAnimations) animation.cancel();
  }
});
