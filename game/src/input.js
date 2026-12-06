// Mouse and keyboard, turned into logical-canvas coordinates and a short list of named events the
// game reads each frame: clicks (left or right), keys pressed, and the walk keys held down.
import { VIEW } from './config.js';

export function createInput(canvas, view) {
  const mouse = { x: VIEW.width / 2, y: VIEW.height / 2, inside: false };
  const events = [];
  const held = new Set();

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width / view.scale - view.offsetX / view.scale,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height / view.scale - view.offsetY / view.scale,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    Object.assign(mouse, toLogical(event), { inside: true });
  });
  canvas.addEventListener('pointerleave', () => {
    mouse.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event);
    Object.assign(mouse, point, { inside: true });
    events.push({ type: 'click', button: event.button === 2 ? 'right' : 'left', x: point.x, y: point.y });
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') event.preventDefault();
    if (!event.repeat) events.push({ type: 'key', key: event.key });
    held.add(event.key.toLowerCase());
  });
  window.addEventListener('keyup', (event) => held.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => held.clear());

  return {
    mouse,
    /** The events since the last frame, oldest first. */
    drain() {
      return events.splice(0, events.length);
    },
    isHeld(...keys) {
      return keys.some((key) => held.has(key.toLowerCase()));
    },
  };
}
