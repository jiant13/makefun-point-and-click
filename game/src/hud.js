// Everything drawn over the painting that is not dialogue or inventory: the action label that
// follows the pointer, the glowing markers on hotspots, the place name on arrival, the title
// screen and the closing card.
import { STAGE_HEIGHT, VIEW, font, SERIF_FAMILY } from './config.js';
import { ITEMS } from './inventory.js';
import { glow, linearFill, outlinedText, roundedRect } from './paint.js';

const VERB_WORDS = { talk: 'Talk to', use: 'Use', take: 'Pick up', look: 'Look at', exit: 'Go to' };

/** The words for what a click would do right now. */
export function actionLabel(hotspot, item) {
  if (item) return `Use ${ITEMS[item].name} on ${hotspot.name}`;
  if (hotspot.label) return hotspot.label;
  return `${VERB_WORDS[hotspot.verb] ?? 'Use'} ${hotspot.name}`;
}

/** A soft pulsing ring on each hotspot, so the scene shows what can be used. */
export function drawHotspotMarkers(ctx, hotspots, t, strong, hoveredId) {
  for (const spot of hotspots) {
    const [x, y] = spot.marker;
    const pulse = 0.5 + Math.sin(t * 3 + x * 0.01) * 0.5;
    const hovered = spot.id === hoveredId;
    glow(ctx, x, y, hovered ? 46 : 30, 'rgba(255,230,150,1)', (strong ? 0.45 : 0.18) + pulse * 0.15 + (hovered ? 0.3 : 0));
    ctx.save();
    ctx.strokeStyle = `rgba(255,236,170,${strong || hovered ? 0.95 : 0.45})`;
    ctx.lineWidth = hovered ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 12 + pulse * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,250,220,${strong || hovered ? 1 : 0.6})`;
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (strong && !hovered) {
      ctx.font = font(18, 700);
      const half = ctx.measureText(spot.name).width / 2;
      const labelX = Math.min(VIEW.width - half - 10, Math.max(half + 10, x));
      ctx.textAlign = 'center';
      outlinedText(ctx, spot.name, labelX, y - 22, '#fff1c8');
      ctx.textAlign = 'start';
    }
  }
}

/** The action label beside the pointer: "Talk to Oona", "Use Sea Glass on Sir Pinch". */
export function drawActionLabel(ctx, text, x, y) {
  ctx.save();
  ctx.font = font(22, 700);
  const width = ctx.measureText(text).width;
  const left = Math.min(VIEW.width - width - 30, Math.max(14, x - width / 2));
  const top = Math.max(16, y - 64);
  roundedRect(ctx, left - 12, top - 26, width + 24, 36, 12);
  ctx.fillStyle = 'rgba(12,14,28,0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,211,92,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(text, left, top);
  ctx.restore();
}

/** The place name that fades in when Wren arrives somewhere. */
export function drawPlaceName(ctx, title, age) {
  if (age > 2.4) return;
  const alpha = Math.min(1, age * 3, (2.4 - age) * 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `italic 700 34px ${SERIF_FAMILY}`;
  ctx.textAlign = 'center';
  outlinedText(ctx, title, VIEW.width / 2, STAGE_HEIGHT - 40, '#fff4dc', 'rgba(10,8,20,0.85)', 6);
  ctx.restore();
}

export function drawFade(ctx, amount) {
  if (amount <= 0) return;
  ctx.fillStyle = `rgba(6,6,14,${Math.min(1, amount)})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

/** The title screen, over the harbour painting. */
export function drawTitle(ctx, t) {
  ctx.fillStyle = linearFill(ctx, 0, 0, 0, VIEW.height, [[0, 'rgba(10,10,30,0.15)'], [0.6, 'rgba(10,10,30,0.55)'], [1, 'rgba(10,10,30,0.85)']]);
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `italic 800 84px ${SERIF_FAMILY}`;
  outlinedText(ctx, "Gull's End", VIEW.width / 2, 250, '#ffe2a0', 'rgba(20,10,30,0.9)', 10);
  ctx.font = font(30, 600);
  outlinedText(ctx, 'The Lamp Must Burn', VIEW.width / 2, 300, '#ffd0c0');
  ctx.font = font(22, 600);
  outlinedText(ctx, "The keeper's away, the lamp is dark, and the night ferry is coming in.", VIEW.width / 2, 400, '#f0e6ff');
  ctx.globalAlpha = 0.6 + Math.sin(t * 3) * 0.4;
  ctx.font = font(28, 800);
  outlinedText(ctx, 'Click to begin', VIEW.width / 2, 480, '#ffd35c');
  ctx.restore();
}

/** The closing card once the Marigold is safe. */
export function drawEndCard(ctx, t, summary) {
  ctx.fillStyle = 'rgba(8,10,26,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `italic 800 64px ${SERIF_FAMILY}`;
  outlinedText(ctx, 'The lamp burns on.', VIEW.width / 2, 230, '#ffe2a0', 'rgba(20,10,30,0.9)', 8);
  ctx.font = font(26, 600);
  summary.forEach((line, index) => outlinedText(ctx, line, VIEW.width / 2, 310 + index * 40, '#f0e6ff'));
  ctx.globalAlpha = 0.6 + Math.sin(t * 3) * 0.4;
  ctx.font = font(26, 800);
  outlinedText(ctx, 'Click to play again', VIEW.width / 2, 540, '#ffd35c');
  ctx.restore();
}
