// The people (and the crab) of Gull's End, drawn from shapes so each reads by silhouette:
// Wren's wide yellow sou'wester, Oona's round shawl and bun over her net, Sir Pinch's striped shell
// and stolen spectacles, and the little ferry Marigold on the horizon.
import { glow, groundShadow, roundedRect } from './paint.js';

const WREN = {
  coat: '#f2b81c',
  coatShade: '#c98a0f',
  coatLight: '#ffe07a',
  boots: '#2b2430',
  skin: '#f0c7a0',
  hair: '#7a3b22',
  scarf: '#2f8f8a',
};

/**
 * Wren, the apprentice keeper, standing with feet at (x, y). `facing` is 1 (right) or -1 (left),
 * `stride` is the walk cycle in radians (0 when standing), `scale` sizes her for the scene's depth.
 */
export function drawWren(ctx, x, y, facing, stride, scale = 1, reach = 0) {
  const swing = Math.sin(stride) * 9;
  const bob = Math.abs(Math.sin(stride)) * 3;
  groundShadow(ctx, x, y + 2, 40 * scale, 9 * scale, 0.45);
  ctx.save();
  ctx.translate(x, y - bob * scale);
  ctx.scale(facing * scale, scale);

  // Boots and legs.
  ctx.fillStyle = WREN.boots;
  roundedRect(ctx, -14 + swing * 0.6, -26, 13, 26, 4);
  ctx.fill();
  roundedRect(ctx, 2 - swing * 0.6, -26, 13, 26, 4);
  ctx.fill();
  ctx.fillRect(-16 + swing * 0.6, -6, 18, 6);
  ctx.fillRect(1 - swing * 0.6, -6, 18, 6);

  // The back arm, behind the coat.
  ctx.save();
  ctx.translate(-12, -98);
  ctx.rotate(0.15 - swing * 0.03);
  ctx.fillStyle = WREN.coatShade;
  roundedRect(ctx, -7, 0, 14, 46, 7);
  ctx.fill();
  ctx.restore();

  // The oilskin coat, flaring at the hem.
  ctx.beginPath();
  ctx.moveTo(-20, -108);
  ctx.quadraticCurveTo(-30, -60, -34, -28);
  ctx.lineTo(32, -28);
  ctx.quadraticCurveTo(28, -60, 20, -108);
  ctx.closePath();
  ctx.fillStyle = WREN.coat;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = WREN.coatShade;
  ctx.fillRect(-40, -110, 22, 90);
  ctx.fillStyle = WREN.coatLight;
  ctx.globalAlpha = 0.6;
  ctx.fillRect(10, -106, 6, 70);
  ctx.restore();
  ctx.fillStyle = '#7a4a10';
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.arc(4, -92 + index * 20, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // The front arm, reaching out when she uses something.
  ctx.save();
  ctx.translate(14, -100);
  ctx.rotate(-0.1 + swing * 0.03 - reach * 1.2);
  ctx.fillStyle = WREN.coat;
  roundedRect(ctx, -7, 0, 14, 46, 7);
  ctx.fill();
  ctx.fillStyle = WREN.skin;
  ctx.beginPath();
  ctx.arc(0, 48, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Scarf, head and hair.
  ctx.fillStyle = WREN.scarf;
  roundedRect(ctx, -16, -114, 34, 10, 5);
  ctx.fill();
  ctx.fillRect(-14, -108, 8, 18);
  ctx.fillStyle = WREN.skin;
  ctx.beginPath();
  ctx.arc(3, -128, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = WREN.hair;
  ctx.beginPath();
  ctx.arc(-4, -128, 15, Math.PI * 0.55, Math.PI * 1.45);
  ctx.fill();
  ctx.fillStyle = '#2a1a1a';
  ctx.beginPath();
  ctx.arc(11, -130, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(230,110,110,0.5)';
  ctx.beginPath();
  ctx.arc(10, -121, 4, 0, Math.PI * 2);
  ctx.fill();

  // The sou'wester: a dome and a brim that sweeps long down the back of her neck.
  ctx.fillStyle = WREN.coat;
  ctx.beginPath();
  ctx.ellipse(1, -140, 19, 14, 0, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(26, -139);
  ctx.quadraticCurveTo(4, -146, -22, -138);
  ctx.quadraticCurveTo(-38, -128, -36, -112);
  ctx.quadraticCurveTo(-24, -122, -10, -132);
  ctx.quadraticCurveTo(10, -134, 26, -139);
  ctx.fill();
  ctx.strokeStyle = WREN.coatShade;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(1, -140, 19, 14, 0, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

/**
 * Oona Penhallow, the net-mender, sitting on her crate with feet at (x, y). Without her
 * spectacles she squints; `t` moves her netting needle.
 */
export function drawOona(ctx, x, y, t, hasSpectacles, scale = 1) {
  groundShadow(ctx, x, y + 2, 70 * scale, 12 * scale, 0.45);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Her crate.
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(-42, -46, 84, 46);
  ctx.strokeStyle = '#4a311d';
  ctx.lineWidth = 3;
  ctx.strokeRect(-42, -46, 84, 46);
  ctx.beginPath();
  ctx.moveTo(-42, -23);
  ctx.lineTo(42, -23);
  ctx.stroke();

  // The net across her lap, spilling to the planks.
  ctx.strokeStyle = 'rgba(214,196,150,0.85)';
  ctx.lineWidth = 1.5;
  for (let index = 0; index < 9; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-30 + index * 9, -70);
    ctx.quadraticCurveTo(-10 + index * 12, -20, 30 + index * 10, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-34, -66 + index * 8);
    ctx.quadraticCurveTo(20, -50 + index * 8, 90, -6 + index * 1);
    ctx.stroke();
  }

  // Body: a round plum shawl over a dark skirt.
  ctx.fillStyle = '#3a2a3e';
  roundedRect(ctx, -34, -70, 68, 30, 12);
  ctx.fill();
  ctx.fillStyle = '#8b3f6b';
  ctx.beginPath();
  ctx.ellipse(0, -96, 40, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a85582';
  ctx.beginPath();
  ctx.ellipse(10, -104, 22, 24, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5e2547';
  ctx.lineWidth = 2;
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-30 + index * 14, -66);
    ctx.lineTo(-26 + index * 14, -58);
    ctx.stroke();
  }

  // Hands at work with the netting needle.
  const needle = Math.sin(t * 3) * 6;
  ctx.fillStyle = '#e8b896';
  ctx.beginPath();
  ctx.arc(-14 + needle, -72, 7, 0, Math.PI * 2);
  ctx.arc(16 - needle, -74, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9b27a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14 + needle, -72);
  ctx.lineTo(4 + needle, -84);
  ctx.stroke();

  // Head, hair bun and face.
  ctx.fillStyle = '#e8b896';
  ctx.beginPath();
  ctx.arc(0, -142, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9c4cf';
  ctx.beginPath();
  ctx.arc(0, -150, 19, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-6, -166, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a2a';
  ctx.lineWidth = 2;
  if (hasSpectacles) {
    ctx.strokeStyle = '#d8b35a';
    ctx.beginPath();
    ctx.arc(-7, -141, 6, 0, Math.PI * 2);
    ctx.arc(9, -141, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#2a1a1a';
    ctx.beginPath();
    ctx.arc(-7, -141, 2, 0, Math.PI * 2);
    ctx.arc(9, -141, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-12, -141);
    ctx.lineTo(-3, -140);
    ctx.moveTo(4, -140);
    ctx.lineTo(13, -141);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a4a4a';
  ctx.beginPath();
  ctx.arc(1, -131, 5, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Sir Pinch, a hermit crab with a whelk shell, on his rock with feet at (x, y). He wears Oona's
 * spectacles until Wren trades for them; `t` clacks his claws.
 */
export function drawPinch(ctx, x, y, t, wearsSpectacles, scale = 1) {
  const clack = Math.max(0, Math.sin(t * 5)) * 0.35;
  groundShadow(ctx, x, y + 2, 56 * scale, 10 * scale, 0.5);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Legs.
  ctx.strokeStyle = '#b8401e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-6 + index * 8, -18);
    ctx.lineTo(-22 + index * 4, -2);
    ctx.moveTo(10 + index * 6, -18);
    ctx.lineTo(30 + index * 6, -2);
    ctx.stroke();
  }

  // The whelk shell, spiralled and striped.
  ctx.fillStyle = '#e9d3b0';
  ctx.beginPath();
  ctx.ellipse(-14, -44, 40, 32, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a3633a';
  ctx.lineWidth = 4;
  for (let ring = 0; ring < 4; ring += 1) {
    ctx.beginPath();
    ctx.ellipse(-20 + ring * 4, -48 + ring * 2, 32 - ring * 8, 24 - ring * 6, -0.4, 0.2, Math.PI * 1.7);
    ctx.stroke();
  }

  // Body and claws.
  ctx.fillStyle = '#e0562b';
  ctx.beginPath();
  ctx.ellipse(22, -26, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const [cx, cy, size] of [[44, -34, 16], [40, -12, 11]]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#ef6a35';
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c4431f';
    ctx.rotate(-clack);
    ctx.beginPath();
    ctx.ellipse(size * 0.7, -size * 0.25, size * 0.6, size * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Eye stalks, with the spectacles perched across them.
  ctx.strokeStyle = '#c4431f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(22, -36);
  ctx.lineTo(18, -62);
  ctx.moveTo(30, -36);
  ctx.lineTo(36, -62);
  ctx.stroke();
  ctx.fillStyle = '#1b1420';
  ctx.beginPath();
  ctx.arc(18, -64, 5, 0, Math.PI * 2);
  ctx.arc(36, -64, 5, 0, Math.PI * 2);
  ctx.fill();
  if (wearsSpectacles) {
    ctx.strokeStyle = '#e6c463';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(18, -64, 9, 0, Math.PI * 2);
    ctx.moveTo(45, -64);
    ctx.arc(36, -64, 9, 0, Math.PI * 2);
    ctx.moveTo(27, -64);
    ctx.lineTo(27, -64);
    ctx.stroke();
    ctx.fillStyle = 'rgba(200,235,255,0.35)';
    ctx.beginPath();
    ctx.arc(18, -64, 8, 0, Math.PI * 2);
    ctx.arc(36, -64, 8, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, 40, -68, 10, 'rgba(255,255,230,0.9)', 0.6 + Math.sin(t * 2) * 0.3);
  } else {
    // His prize now: the sea glass, held up to the moon in his big claw.
    ctx.fillStyle = '#5fd39a';
    ctx.beginPath();
    ctx.ellipse(52, -52, 9, 7, 0.4, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, 52, -52, 22, 'rgba(120,255,180,1)', 0.55 + Math.sin(t * 2) * 0.2);
  }
  ctx.restore();
}

/** The ferry Marigold: a small steamer with a lit wheelhouse, sized by `scale`. */
export function drawFerry(ctx, x, y, scale, lightsOn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#20232f';
  ctx.beginPath();
  ctx.moveTo(-60, -10);
  ctx.lineTo(60, -10);
  ctx.lineTo(48, 8);
  ctx.lineTo(-52, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2d3142';
  ctx.fillRect(-30, -30, 44, 20);
  ctx.fillRect(18, -44, 8, 34);
  ctx.fillStyle = '#c24a3a';
  ctx.fillRect(18, -48, 8, 6);
  ctx.fillStyle = lightsOn ? '#ffd98a' : '#5b5f70';
  for (let index = 0; index < 4; index += 1) ctx.fillRect(-26 + index * 10, -24, 6, 6);
  ctx.restore();
  if (lightsOn) glow(ctx, x - 6 * scale, y - 20 * scale, 40 * scale, 'rgba(255,200,120,0.8)', 0.5);
}
