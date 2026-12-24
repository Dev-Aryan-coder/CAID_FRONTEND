import { motionOn } from './motion';

/** Controls the loading screen in index.html. It opens once the logo is drawn and the first data has arrived. */
const DRAW_MS = 1900; // time the logo needs to finish drawing
const LONGEST_MS = 7000; // never keep someone waiting longer than this
const OPEN_MS = 800;

const splash = document.getElementById('splash');
const root = document.getElementById('root');
const GESTURES = ['pointerdown', 'wheel', 'touchmove', 'keydown'];
const calm = !motionOn();
let opened = false;

function show(text, amount) {
  if (opened || !splash) return;
  splash.querySelector('.middle p').textContent = text;
  splash.querySelector('.bar i').style.transform = `scaleX(${amount})`;
}

function open() {
  if (opened || !splash) return;
  opened = true;
  GESTURES.forEach((name) => window.removeEventListener(name, open));
  root.inert = false;
  splash.classList.add('open');
  setTimeout(() => splash.remove(), calm ? 250 : OPEN_MS);
}

if (splash) {
  root.inert = true;
  show('Connecting to the backend', 0.45);
  GESTURES.forEach((name) => window.addEventListener(name, open, { passive: true }));
  setTimeout(open, LONGEST_MS);
}

/** Call when the first data has loaded, or when loading failed and the page explains why. */
export function finishSplash(text) {
  show(text, 1);
  // performance.now() counts from when the page began to load, which is when the logo began to draw.
  setTimeout(open, calm ? 0 : Math.max(350, DRAW_MS - performance.now()));
}
