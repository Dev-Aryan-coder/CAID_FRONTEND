import { motionOn } from './motion';

/** A soft circle that spreads from where a button is pressed. One listener serves every button. */
export function startRipples() {
  document.addEventListener('pointerdown', (e) => {
    const button = e.target.closest?.('button');
    if (!motionOn() || !button || button.disabled || e.button !== 0) return;
    const box = button.getBoundingClientRect();
    if (box.width > window.innerWidth * 0.9 && box.height > 200) return; // full-screen backdrops

    // The ripple lives outside React, clipped to the button's shape.
    const clip = document.createElement('div');
    clip.className = 'ripple';
    Object.assign(clip.style, {
      left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`,
      borderRadius: getComputedStyle(button).borderRadius,
    });
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    const circle = document.createElement('i');
    Object.assign(circle.style, { left: `${x - reach}px`, top: `${y - reach}px`, width: `${reach * 2}px`, height: `${reach * 2}px` });
    clip.append(circle);
    (button.closest('dialog') || document.body).append(clip);
    circle.addEventListener('animationend', () => clip.remove());
    setTimeout(() => clip.remove(), 900);
  }, { passive: true });
}
