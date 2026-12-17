const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileNavigation = window.matchMedia('(max-width: 800px)');
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('#site-nav');
const solarVideo = document.querySelector('#solar-video');
const motionControl = document.querySelector('.motion-control');
const entranceAnimations = [];
let frameCallback;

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

function updateMotionButton() {
  motionControl.classList.toggle('is-paused', solarVideo.paused);
  motionControl.setAttribute('aria-label', solarVideo.paused
    ? 'Включить анимацию фона'
    : 'Приостановить анимацию фона');
}

function revealVideo() {
  frameCallback = undefined;
  if (motionPreference.matches || !solarVideo.hasAttribute('src')) return;
  solarVideo.classList.add('is-visible');
  motionControl.hidden = false;
  updateMotionButton();
}

solarVideo.addEventListener('playing', () => {
  updateMotionButton();
  if (solarVideo.classList.contains('is-visible')) return;
  if (typeof solarVideo.requestVideoFrameCallback === 'function') {
    frameCallback = solarVideo.requestVideoFrameCallback(revealVideo);
  } else {
    revealVideo();
  }
});
solarVideo.addEventListener('pause', updateMotionButton);

function syncMotionPreference() {
  if (motionPreference.matches) {
    for (const animation of entranceAnimations) animation.cancel();
    if (frameCallback !== undefined) {
      solarVideo.cancelVideoFrameCallback(frameCallback);
      frameCallback = undefined;
    }
    motionControl.hidden = true;
    solarVideo.classList.remove('is-visible');
    if (solarVideo.hasAttribute('src')) {
      solarVideo.pause();
      solarVideo.removeAttribute('src');
      solarVideo.load();
    }
  } else {
    solarVideo.src = solarVideo.dataset.src;
    solarVideo.muted = true;
    solarVideo.play().catch(() => {});
  }
}

motionControl.addEventListener('click', () => {
  if (solarVideo.paused) solarVideo.play().catch(() => {});
  else solarVideo.pause();
});

if (!motionPreference.matches) animateEntrance();
syncMotionPreference();
motionPreference.addEventListener('change', syncMotionPreference);
