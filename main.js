const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Theme: circular reveal through the View Transitions API ---------- */
const themeToggle = document.querySelector('#theme-toggle');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function updateThemeButton() {
  const isDark = root.dataset.theme === 'dark';
  const label = 'Switch to ' + (isDark ? 'light' : 'dark') + ' mode';
  themeToggle.setAttribute('aria-label', label);
  themeToggle.setAttribute('title', label);
  themeColorMeta.setAttribute('content', isDark ? '#101011' : '#ffffff');
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch {}
  updateThemeButton();
}

themeToggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  if (!document.startViewTransition || reduceMotion.matches) { applyTheme(next); return; }
  const rect = themeToggle.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const transition = document.startViewTransition(() => applyTheme(next));
  transition.ready.then(() => {
    root.animate(
      { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
      { duration: 520, easing: 'cubic-bezier(.2, .6, .2, 1)', pseudoElement: '::view-transition-new(root)' }
    );
  }).catch(() => {});
});
updateThemeButton();
themeToggle.hidden = false;

/* ---------- Navigation: active section + sliding indicator ---------- */
const navLinks = document.querySelector('.nav-links');
const navIndicator = document.querySelector('.nav-indicator');
const navigationLinks = [...document.querySelectorAll('.nav-links a')];
const linkedSections = navigationLinks.map(link => document.querySelector(link.hash));

function moveIndicator() {
  if (!navIndicator) return;
  const active = navLinks.querySelector('a[aria-current="location"]');
  if (!active) return;
  navIndicator.style.width = active.offsetWidth + 'px';
  navIndicator.style.transform = 'translateX(' + active.offsetLeft + 'px)';
}

function updateNavigation() {
  let activeSection = linkedSections[0];
  for (const section of linkedSections) {
    if (section.getBoundingClientRect().top <= 150) activeSection = section;
  }
  if (window.innerHeight + window.scrollY >= root.scrollHeight - 8) {
    activeSection = linkedSections[linkedSections.length - 1];
  }
  for (const link of navigationLinks) {
    if (link.hash === '#' + activeSection.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  moveIndicator();
}

/* ---------- Scroll state: reading progress + back to top ---------- */
const progress = document.querySelector('.reading-progress');
const backToTop = document.querySelector('.back-to-top');

function updateScrollState() {
  const max = root.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  if (progress) progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  if (backToTop) backToTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.9);
}

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  });
}

let updatePending = false;
window.addEventListener('scroll', () => {
  if (updatePending) return;
  updatePending = true;
  requestAnimationFrame(() => {
    updateNavigation();
    updateScrollState();
    updatePending = false;
  });
}, { passive: true });
window.addEventListener('resize', () => { updateNavigation(); updateScrollState(); });
window.addEventListener('load', () => { updateNavigation(); updateScrollState(); });
updateNavigation();
updateScrollState();

/* ---------- Scroll reveal: each section child fades up once ---------- */
const revealTargets = [...document.querySelectorAll('section > *')];

function reveal(el, delay) {
  if (el.classList.contains('is-visible')) return;
  el.style.transitionDelay = delay + 'ms';
  el.classList.add('is-visible');
  el.addEventListener('transitionend', () => { el.style.transitionDelay = ''; }, { once: true });
}

if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const index = [...entry.target.parentElement.children].indexOf(entry.target);
      reveal(entry.target, Math.min(index * 70, 280));
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });

  const onScreen = [];
  for (const el of revealTargets) {
    el.classList.add('will-reveal');
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) onScreen.push(el);
    else observer.observe(el);
  }

  // Commit the hidden state, then fade in whatever is already on screen,
  // right after the profile entrance.
  void document.body.offsetHeight;
  for (const el of onScreen) {
    const index = [...el.parentElement.children].indexOf(el);
    reveal(el, 380 + Math.min(index * 70, 280));
  }

  // Safety net: anything already in view is shown even if the observer misbehaves.
  setTimeout(() => {
    for (const el of document.querySelectorAll('.will-reveal:not(.is-visible)')) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible');
    }
  }, 4000);
}

/* ---------- Quick actions: copy email, print ---------- */
const toast = document.querySelector('.toast');
let toastTimer = 0;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      showToast('Email copied');
    } catch {
      const field = document.createElement('textarea');
      field.value = value;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      field.remove();
      showToast(copied ? 'Email copied' : value);
    }
  });
}

const printButton = document.querySelector('[data-print]');
if (printButton) printButton.addEventListener('click', () => window.print());
