// Wren's pockets: what each object is called, what she says when she looks at it, how its icon is
// drawn, and the wooden strip along the bottom of the screen that holds them.
import { STAGE_HEIGHT, VIEW, font } from './config.js';
import { glow, linearFill, outlinedText, roundedRect } from './paint.js';

export const ITEMS = {
  keeper_key: { name: "Keeper's Key", look: "Hollis's brass key to the lighthouse. He trusted me with it. Mostly." },
  matches_damp: { name: 'Damp Matches', look: 'A box of matches, soggy from my coat pocket. They would only fizzle.' },
  matches_dry: { name: 'Dry Matches', look: 'Toasted by the smokehouse embers. Dry enough to strike!' },
  sea_glass: { name: 'Sea Glass', look: 'A green pebble of sea glass, worn smooth as a sweet. It catches every scrap of light.' },
  spectacles: { name: "Oona's Spectacles", look: 'Gold-rimmed and slightly crab-smudged.' },
  oil_tin: { name: 'Lamp Oil', look: 'The last tin of lamp oil in Gull\'s End. Heavy, and it sloshes.' },
  rag: { name: 'Polishing Cloth', look: 'Soft, a bit oily, smells of brass polish and kippers.' },
};

const SLOT = { size: 74, gap: 12, first: 372, top: STAGE_HEIGHT + 15 };

function drawIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  if (id === 'keeper_key') {
    ctx.strokeStyle = '#e0b84a';
    ctx.fillStyle = '#e0b84a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-12, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillRect(-2, -3, 30, 6);
    ctx.fillRect(18, 3, 5, 9);
    ctx.fillRect(25, 3, 4, 6);
  } else if (id === 'matches_damp' || id === 'matches_dry') {
    ctx.fillStyle = id === 'matches_dry' ? '#d0462e' : '#6e7f96';
    roundedRect(ctx, -22, -14, 44, 28, 4);
    ctx.fill();
    ctx.fillStyle = '#f3e3c0';
    ctx.fillRect(-22, -4, 44, 8);
    ctx.fillStyle = '#7a4a2a';
    for (let match = 0; match < 3; match += 1) ctx.fillRect(-12 + match * 9, -26, 4, 14);
    ctx.fillStyle = id === 'matches_dry' ? '#ff6a3a' : '#5a6a80';
    for (let match = 0; match < 3; match += 1) ctx.fillRect(-13 + match * 9, -29, 6, 6);
    if (id === 'matches_damp') {
      ctx.fillStyle = '#8fd0ff';
      for (const [x, y] of [[20, -20], [26, -8], [-26, 14]]) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else glow(ctx, -4, -28, 18, 'rgba(255,160,80,1)', 0.7);
  } else if (id === 'sea_glass') {
    ctx.fillStyle = '#5fd39a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 15, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(-6, -5, 6, 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, 0, 0, 30, 'rgba(120,255,180,1)', 0.35);
  } else if (id === 'spectacles') {
    ctx.strokeStyle = '#e6c463';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-14, 0, 12, 0, Math.PI * 2);
    ctx.moveTo(26, 0);
    ctx.arc(14, 0, 12, 0, Math.PI * 2);
    ctx.moveTo(-2, -2);
    ctx.quadraticCurveTo(0, -6, 2, -2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(200,235,255,0.4)';
    ctx.beginPath();
    ctx.arc(-14, 0, 10, 0, Math.PI * 2);
    ctx.arc(14, 0, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'oil_tin') {
    ctx.fillStyle = '#3f7a5a';
    roundedRect(ctx, -18, -20, 36, 42, 5);
    ctx.fill();
    ctx.fillStyle = '#e8d38a';
    ctx.fillRect(-18, -6, 36, 12);
    ctx.fillStyle = '#2a2a2a';
    ctx.font = font(9, 700);
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, 4);
    ctx.fillStyle = '#9aa0a8';
    ctx.fillRect(8, -30, 6, 12);
    ctx.fillRect(10, -34, 14, 5);
  } else if (id === 'rag') {
    ctx.fillStyle = '#d8c8ae';
    ctx.beginPath();
    ctx.moveTo(-22, -10);
    ctx.quadraticCurveTo(0, -24, 22, -12);
    ctx.lineTo(18, 16);
    ctx.quadraticCurveTo(0, 6, -20, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,80,50,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(16, -4);
    ctx.moveTo(-14, 8);
    ctx.lineTo(14, 6);
    ctx.stroke();
  }
  ctx.restore();
}

export { drawIcon as drawItemIcon };

/** Where each slot of the strip is, for drawing and for clicks. */
export function slotRect(index) {
  return { x: SLOT.first + index * (SLOT.size + SLOT.gap), y: SLOT.top, w: SLOT.size, h: SLOT.size };
}

/** The index of the slot under (x, y), or -1. */
export function slotAt(items, x, y) {
  for (let index = 0; index < items.length; index += 1) {
    const r = slotRect(index);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return index;
  }
  return -1;
}

/** The wooden strip: the night's goal on the left, the objects in their slots, the controls on the right. */
export function drawInventoryStrip(ctx, items, selected, hovered, goal) {
  const top = STAGE_HEIGHT;
  ctx.fillStyle = linearFill(ctx, 0, top, 0, VIEW.height, [[0, '#4a3020'], [1, '#2a1a10']]);
  ctx.fillRect(0, top, VIEW.width, VIEW.height - top);
  ctx.fillStyle = '#7a5434';
  ctx.fillRect(0, top, VIEW.width, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, top + 5, VIEW.width, 3);

  ctx.font = font(15, 700);
  ctx.fillStyle = '#e8c98a';
  ctx.fillText('TONIGHT', 24, top + 34);
  ctx.font = font(19, 600);
  ctx.fillStyle = '#fff1d6';
  const words = goal.split(' ');
  const half = Math.ceil(words.length / 2);
  ctx.fillText(words.slice(0, half).join(' '), 24, top + 60);
  ctx.fillText(words.slice(half).join(' '), 24, top + 84);

  for (let index = 0; index < 8; index += 1) {
    const r = slotRect(index);
    const id = items[index];
    roundedRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = id === selected ? '#8a5a2a' : index === hovered && id ? '#5e3e26' : '#3a2416';
    ctx.fill();
    ctx.strokeStyle = id === selected ? '#ffd35c' : '#6a4a30';
    ctx.lineWidth = id === selected ? 4 : 2;
    ctx.stroke();
    if (id) drawIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2);
  }

  ctx.font = font(14, 600);
  ctx.fillStyle = '#d9c3a0';
  ctx.textAlign = 'right';
  ctx.fillText('Click: walk, use, talk', VIEW.width - 22, top + 32);
  ctx.fillText('Right-click: look at', VIEW.width - 22, top + 54);
  ctx.fillText('Tab: show hotspots', VIEW.width - 22, top + 76);
  ctx.textAlign = 'start';

  if (hovered >= 0 && items[hovered]) {
    const r = slotRect(hovered);
    ctx.font = font(17, 700);
    ctx.textAlign = 'center';
    outlinedText(ctx, ITEMS[items[hovered]].name, r.x + r.w / 2, r.y - 10, '#fff1d6');
    ctx.textAlign = 'start';
  }
}
