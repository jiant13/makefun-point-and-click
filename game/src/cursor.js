// The pointer draws itself so it can say what a click will do: an eye to look, a speech bubble
// to talk, an open hand to use or take, an arrow out of an exit, or the object Wren is holding.
import { drawItemIcon } from './inventory.js';

export function drawCursor(ctx, x, y, kind, item) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#141018';
  if (item) {
    ctx.translate(14, 14);
    ctx.scale(0.8, 0.8);
    drawItemIcon(ctx, item, 0, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#ffd35c';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'talk') {
    ctx.fillStyle = '#ff9fb4';
    ctx.beginPath();
    ctx.ellipse(10, -4, 18, 13, 0, 0, Math.PI * 2);
    ctx.moveTo(0, 6);
    ctx.lineTo(-4, 16);
    ctx.lineTo(8, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#141018';
    for (let dot = 0; dot < 3; dot += 1) ctx.fillRect(2 + dot * 7, -6, 3, 3);
  } else if (kind === 'look') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3a6ad0';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141018';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'use' || kind === 'take') {
    ctx.fillStyle = kind === 'take' ? '#ffe08a' : '#f6d2b0';
    ctx.beginPath();
    ctx.moveTo(-8, 16);
    ctx.lineTo(-10, -2);
    for (let finger = 0; finger < 4; finger += 1) {
      const fx = -8 + finger * 6;
      ctx.lineTo(fx, -14 + Math.abs(finger - 1.5) * 3);
      ctx.lineTo(fx + 4, -14 + Math.abs(finger - 1.5) * 3);
      ctx.lineTo(fx + 4, -4);
    }
    ctx.lineTo(14, 0);
    ctx.lineTo(20, -6);
    ctx.lineTo(20, 4);
    ctx.lineTo(10, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'exit') {
    ctx.fillStyle = '#9fe0ff';
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.lineTo(4, -6);
    ctx.lineTo(4, -14);
    ctx.lineTo(18, 0);
    ctx.lineTo(4, 14);
    ctx.lineTo(4, 6);
    ctx.lineTo(-14, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#fff4dc';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 22);
    ctx.lineTo(6, 16);
    ctx.lineTo(11, 26);
    ctx.lineTo(15, 24);
    ctx.lineTo(10, 15);
    ctx.lineTo(18, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
