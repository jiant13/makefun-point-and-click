// Boots Gull's End: fits the 1280x720 picture to the window, wires input, and runs the frame
// loop. With ?shot=<name> it stages one screenshot scene instead and holds it still.
import { VIEW } from './config.js';
import { createGame } from './game.js';
import { createInput } from './input.js';
import { drawFrame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('stage');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const view = { scale: 1, offsetX: 0, offsetY: 0 };

function fit() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(window.innerWidth * ratio));
  canvas.height = Math.max(1, Math.round(window.innerHeight * ratio));
  view.scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  view.offsetX = (canvas.width - VIEW.width * view.scale) / 2;
  view.offsetY = (canvas.height - VIEW.height * view.scale) / 2;
}

fit();
window.addEventListener('resize', fit);

const game = createGame();
game.announce = (text) => {
  status.textContent = text;
};

const shot = new URLSearchParams(window.location.search).get('shot');

if (shot) {
  const mouse = stageShot(shot, game);
  game.hoverSpot = game.hotspotAt(mouse.x, mouse.y);
  game.showHotspots = true;
  const still = () => drawFrame(ctx, game, mouse, view);
  still();
  window.addEventListener('resize', still);
} else {
  const input = createInput(canvas, view);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.update(dt, input);
    drawFrame(ctx, game, input.mouse, view);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
