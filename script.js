// Theme switching, and the effect that belongs to each theme.
// theme.js already picked and applied a theme before first paint.

const { themes, pick, apply, loadFont, loadSheet, ready } = window.SiteTheme;
const root = document.documentElement;
const stage = document.getElementById('stage');
const menu = document.getElementById('theme-menu');
const choices = menu.querySelectorAll('[data-set-theme]');

// --- Effects. Each one returns a function that removes it. ---

const effects = {
  async noir(el) {
    const { mountChrome } = await import('./lib/chrome.js');
    return mountChrome(el, getComputedStyle(root).getPropertyValue('--bg').trim());
  },
  async nomad(el) {
    const [{ mountGlobe }, land] = await Promise.all([
      import('./lib/globe.js'),
      fetch('assets/land.json').then((r) => r.json()),
    ]);
    return mountGlobe(el, {
      land,
      start: -35,
      stops: [
        { lng: 91.74, lat: 26.14, color: '#e08c3f' }, // Guwahati
        { lng: -73.57, lat: 45.5, color: '#5a8fd9' }, // Montreal
        { lng: -79.38, lat: 43.65, color: '#c2694f' }, // Toronto
      ],
    });
  },
};

let stop = null;
let run = 0;

async function startEffect() {
  const id = ++run;
  stop?.();
  stop = null;
  stage.replaceChildren();
  const effect = effects[root.dataset.theme];
  if (!effect) return;
  try {
    const end = await effect(stage);
    // The visitor changed theme while this one loaded.
    if (id === run) stop = end;
    else end();
  } catch (e) {
    console.warn('Decoration did not load:', e); // the page works without it
  }
}

// --- Switching ---

function markCurrent() {
  for (const b of choices) b.setAttribute('aria-pressed', b.dataset.setTheme === root.dataset.theme);
}

let request = 0;
let curtain = Promise.resolve(); // the transition that is playing, if any

async function transition(name) {
  const swap = () => {
    apply(name);
    markCurrent();
    scrollTo(0, 0);
    startEffect();
  };
  try {
    const { playCurtainsTransition } = await import('./lib/curtains.js');
    await playCurtainsTransition(themes[name].curtain, swap);
  } catch {
    if (root.dataset.theme !== name) swap();
  }
}

// The newest request wins. A request that is replaced while it waits does nothing.
async function switchTo(name) {
  const id = ++request;
  try {
    // The stylesheet must be ready before data-theme changes. Wait for the font, but not for long.
    await Promise.all([
      loadSheet(name),
      Promise.race([loadFont(name), new Promise((r) => setTimeout(r, 900))]),
    ]);
  } catch (e) {
    console.warn('Theme did not load:', e); // the page keeps the theme it has
    return;
  }
  await curtain;
  if (id !== request || name === root.dataset.theme) return;
  curtain = transition(name);
}

document.getElementById('theme-shuffle').addEventListener('click', () => switchTo(pick()));
for (const b of choices) {
  b.addEventListener('click', () => {
    menu.hidePopover();
    switchTo(b.dataset.setTheme);
  });
}

// --- Aurora: the light on the glass follows the pointer ---

addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !root.dataset.theme.startsWith('aurora')) return;
  for (const el of document.querySelectorAll('.hero, .work-card, .link-card, .project-card')) {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }
}, { passive: true });

markCurrent();
// If the first stylesheet failed, try another theme.
ready.then(() => { if (!run) startEffect(); }, () => { if (!request) switchTo(pick()); });
