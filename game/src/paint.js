// Brush helpers that give the scenes their painted look: soft gradients, wobbly organic shapes,
// layered short strokes and a light paper grain. Everything takes a seeded random source, so a
// scene painted twice is the same picture.
import { between, pickFrom } from './rng.js';

export function makeLayer(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function linearFill(ctx, x0, y0, x1, y1, stops) {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export function radialFill(ctx, x, y, inner, outer, stops) {
  const gradient = ctx.createRadialGradient(x, y, inner, x, y, outer);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

/** A round light that fades to nothing: lamps, windows, the low sun. */
export function glow(ctx, x, y, radius, color, strength = 1) {
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = radialFill(ctx, x, y, 0, radius, [[0, color], [1, 'rgba(0,0,0,0)']]);
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

/** An irregular closed outline around (cx, cy): rocks, bushes, cliff faces. */
export function blobPath(ctx, rand, cx, cy, rx, ry, wobble = 0.18, points = 14) {
  const ring = [];
  for (let index = 0; index < points; index += 1) {
    const angle = (index / points) * Math.PI * 2;
    const scale = 1 + between(rand, -wobble, wobble);
    ring.push([cx + Math.cos(angle) * rx * scale, cy + Math.sin(angle) * ry * scale]);
  }
  ctx.beginPath();
  for (let index = 0; index < points; index += 1) {
    const [x0, y0] = ring[index];
    const [x1, y1] = ring[(index + 1) % points];
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    if (index === 0) ctx.moveTo(mx, my);
    else ctx.quadraticCurveTo(x0, y0, mx, my);
  }
  const [fx, fy] = ring[0];
  const [sx, sy] = ring[1];
  ctx.quadraticCurveTo(fx, fy, (fx + sx) / 2, (fy + sy) / 2);
  ctx.closePath();
}

export function polygon(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], index) => (index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}

/**
 * Lays many short, slightly transparent strokes over an area, each in one of `colors`, all
 * leaning along `angle`: the brushwork that turns a flat fill into paint.
 */
export function brushwork(ctx, rand, area, options) {
  const { count, colors, length = [10, 26], width = [2, 5], angle = 0, jitter = 0.35, alpha = [0.18, 0.4] } = options;
  ctx.save();
  ctx.lineCap = 'round';
  for (let index = 0; index < count; index += 1) {
    const x = area.x + rand() * area.w;
    const y = area.y + rand() * area.h;
    const size = between(rand, length[0], length[1]);
    const tilt = angle + between(rand, -jitter, jitter);
    ctx.strokeStyle = pickFrom(rand, colors);
    ctx.globalAlpha = between(rand, alpha[0], alpha[1]);
    ctx.lineWidth = between(rand, width[0], width[1]);
    ctx.beginPath();
    ctx.moveTo(x - (Math.cos(tilt) * size) / 2, y - (Math.sin(tilt) * size) / 2);
    ctx.lineTo(x + (Math.cos(tilt) * size) / 2, y + (Math.sin(tilt) * size) / 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Brushwork kept inside the current path: call after building a path, it clips to it. */
export function brushworkInside(ctx, rand, area, options) {
  ctx.save();
  ctx.clip();
  brushwork(ctx, rand, area, options);
  ctx.restore();
}

/** A faint speckle over the whole picture, like paint on rough paper. */
export function paperGrain(ctx, rand, width, height, amount = 2600) {
  ctx.save();
  for (let index = 0; index < amount; index += 1) {
    const light = rand() > 0.5;
    ctx.fillStyle = light ? 'rgba(255,240,220,0.05)' : 'rgba(10,10,30,0.06)';
    ctx.fillRect(rand() * width, rand() * height, between(rand, 1, 3), between(rand, 1, 3));
  }
  ctx.restore();
}

/** A soft dark ellipse under a figure or object standing on the ground. */
export function groundShadow(ctx, x, y, rx, ry, alpha = 0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = radialFill(ctx, 0, 0, 0, rx, [[0, `rgba(0,0,0,${alpha})`], [1, 'rgba(0,0,0,0)']]);
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A rounded rectangle path. */
export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Wraps `text` to lines no wider than `maxWidth` in the context's current font. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** Text with a dark outline, readable over any part of a painting. */
export function outlinedText(ctx, text, x, y, fill, outline = 'rgba(8,10,20,0.92)', width = 5) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = outline;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}
