// The cove under the cliffs, as the moon comes up: a moonbeam falls on Sir Pinch's rock (the focal
// point), the tide pool hides a piece of sea glass, and a plank from the first Marigold lies in the sand.
import { STAGE_HEIGHT, VIEW } from '../config.js';
import { drawPinch } from '../actors.js';
import { blobPath, brushwork, brushworkInside, glow, linearFill, paperGrain, polygon } from '../paint.js';
import { between, seeded } from '../rng.js';

const W = VIEW.width;
const HORIZON = 330;
const MOON = { x: 640, y: 110 };

function paintSkyAndSea(ctx, rand) {
  ctx.fillStyle = linearFill(ctx, 0, 0, 0, HORIZON, [[0, '#121634'], [0.6, '#33305e'], [1, '#6c5a86']]);
  ctx.fillRect(0, 0, W, HORIZON);
  for (let star = 0; star < 110; star += 1) {
    ctx.fillStyle = `rgba(255,250,230,${between(rand, 0.3, 0.9)})`;
    ctx.fillRect(rand() * W, rand() * 230, 2, 2);
  }
  glow(ctx, MOON.x, MOON.y, 220, 'rgba(200,220,255,0.8)', 0.5);
  ctx.fillStyle = '#f2efe0';
  ctx.beginPath();
  ctx.arc(MOON.x, MOON.y, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,180,200,0.35)';
  for (const [x, y, r] of [[-12, -8, 9], [14, 10, 7], [6, -16, 5]]) {
    ctx.beginPath();
    ctx.arc(MOON.x + x, MOON.y + y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = linearFill(ctx, 0, HORIZON, 0, 440, [[0, '#4a4a78'], [1, '#1b2442']]);
  ctx.fillRect(0, HORIZON, W, 120);
  brushwork(ctx, rand, { x: 580, y: HORIZON + 4, w: 120, h: 110 }, { count: 140, colors: ['#e8f0ff', '#b8c8f0', '#ffffff'], length: [12, 36], width: [2, 3], angle: 0, jitter: 0.04, alpha: [0.3, 0.8] });
  brushwork(ctx, rand, { x: 0, y: HORIZON + 4, w: W, h: 110 }, { count: 300, colors: ['#5c5f90', '#2c3a62', '#7a7aa8'], length: [20, 60], width: [2, 3], angle: 0, jitter: 0.04, alpha: [0.2, 0.45] });
}

function paintCliffs(ctx, rand) {
  // Left cliff with the steps cut back up to the harbour.
  ctx.fillStyle = '#1e1c2a';
  ctx.beginPath();
  ctx.moveTo(0, 60);
  ctx.quadraticCurveTo(160, 120, 210, 300);
  ctx.quadraticCurveTo(240, 420, 190, STAGE_HEIGHT);
  ctx.lineTo(0, STAGE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  brushwork(ctx, rand, { x: 0, y: 60, w: 250, h: 560 }, { count: 420, colors: ['#2e2a3e', '#3a3450', '#15141e', '#463e58'], length: [10, 30], width: [3, 7], angle: 1.3, jitter: 0.5, alpha: [0.3, 0.6] });
  ctx.fillStyle = '#4a4458';
  for (let step = 0; step < 6; step += 1) ctx.fillRect(10 + step * 12, 360 + step * 36, 90, 12);
  ctx.restore();
  // Right cliff, taller, with a sea arch.
  ctx.fillStyle = '#1a1826';
  ctx.beginPath();
  ctx.moveTo(W, 30);
  ctx.quadraticCurveTo(1080, 90, 1060, 260);
  ctx.quadraticCurveTo(1040, 330, 1100, 400);
  ctx.lineTo(W, 420);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  brushwork(ctx, rand, { x: 1040, y: 30, w: 240, h: 400 }, { count: 300, colors: ['#2a2638', '#352f48', '#121019'], length: [10, 30], width: [3, 7], angle: 1.6, jitter: 0.5, alpha: [0.3, 0.6] });
  ctx.restore();
}

function paintBeach(ctx, rand) {
  ctx.fillStyle = linearFill(ctx, 0, 430, 0, STAGE_HEIGHT, [[0, '#4a4060'], [0.4, '#6b5a6e'], [1, '#3a3044']]);
  polygon(ctx, [[160, 440], [W, 420], [W, STAGE_HEIGHT], [140, STAGE_HEIGHT]]);
  ctx.fill();
  brushwork(ctx, rand, { x: 160, y: 430, w: W - 160, h: 190 }, { count: 600, colors: ['#7a6a80', '#56485e', '#8e7a86', '#40364a'], length: [10, 30], width: [2, 4], angle: 0, jitter: 0.2, alpha: [0.25, 0.5] });
  // Scattered rocks.
  for (const [x, y, rx, ry] of [[300, 470, 46, 20], [1140, 500, 70, 34], [940, 460, 30, 14], [230, 590, 60, 26]]) {
    blobPath(ctx, rand, x, y, rx, ry, 0.2, 12);
    ctx.fillStyle = '#2c2838';
    ctx.fill();
    blobPath(ctx, rand, x - rx * 0.2, y - ry * 0.3, rx * 0.6, ry * 0.4, 0.2, 10);
    ctx.fillStyle = 'rgba(180,190,230,0.18)';
    ctx.fill();
  }
  // Sir Pinch's flat rock, under the moonbeam.
  blobPath(ctx, rand, 790, 548, 110, 30, 0.12, 14);
  ctx.fillStyle = '#3a3448';
  ctx.fill();
  blobPath(ctx, rand, 790, 540, 92, 18, 0.12, 14);
  ctx.fillStyle = '#5a5270';
  ctx.fill();
}

function paintTidePool(ctx, rand) {
  ctx.save();
  ctx.translate(440, 560);
  blobPath(ctx, rand, 0, 0, 104, 30, 0.1, 16);
  ctx.fillStyle = '#2a2e3e';
  ctx.fill();
  blobPath(ctx, rand, 0, 2, 92, 24, 0.08, 16);
  ctx.fillStyle = linearFill(ctx, 0, -24, 0, 24, [[0, '#4a6a9a'], [1, '#1d3150']]);
  ctx.fill();
  blobPath(ctx, rand, 0, 2, 92, 24, 0.08, 16);
  brushworkInside(ctx, rand, { x: -92, y: -22, w: 184, h: 48 }, { count: 60, colors: ['#9ec4f0', '#d0e6ff'], length: [10, 24], width: [1, 2], angle: 0, jitter: 0.1, alpha: [0.2, 0.5] });
  // An anemone sulking at the edge.
  ctx.fillStyle = '#c0507a';
  ctx.beginPath();
  ctx.arc(-70, 4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintDriftwood(ctx) {
  ctx.save();
  ctx.translate(1010, 560);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#7a6250';
  ctx.fillRect(-90, -16, 180, 30);
  ctx.fillStyle = '#5a4434';
  ctx.fillRect(-90, 8, 180, 6);
  ctx.fillStyle = '#d7c49a';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARIGOLD', -4, 6);
  ctx.textAlign = 'start';
  ctx.restore();
}

function paintBackdrop(ctx) {
  const rand = seeded(4421);
  paintSkyAndSea(ctx, rand);
  paintCliffs(ctx, rand);
  paintBeach(ctx, rand);
  paintTidePool(ctx, rand);
  paintDriftwood(ctx);
  paperGrain(ctx, rand, W, STAGE_HEIGHT);
}

function paintMoonbeam(ctx) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = linearFill(ctx, 0, 140, 0, 560, [[0, 'rgba(200,220,255,0)'], [1, 'rgba(200,220,255,0.22)']]);
  polygon(ctx, [[MOON.x + 10, 150], [MOON.x + 60, 150], [900, 556], [680, 556]]);
  ctx.fill();
  ctx.restore();
}

function paintSurf(ctx, t) {
  ctx.strokeStyle = 'rgba(220,230,255,0.55)';
  ctx.lineWidth = 3;
  for (let wave = 0; wave < 3; wave += 1) {
    const y = 436 + wave * 8 + Math.sin(t * 0.9 + wave) * 4;
    ctx.beginPath();
    for (let x = 200; x <= W; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.02 + t * 1.5 + wave) * 3);
    ctx.stroke();
  }
}

export const cove = {
  id: 'cove',
  title: 'Moonlit Cove',
  floor: { y: 592, minX: 70, maxX: 1180, scale: 1.25 },
  spawn: { x: 120, facing: 1 },
  paintBackdrop,
  paintLive(ctx, t, story) {
    const state = story.state;
    paintSurf(ctx, t);
    paintMoonbeam(ctx);
    if (!state.seaGlassTaken) glow(ctx, 470, 562, 26, 'rgba(120,255,170,1)', 0.55 + Math.sin(t * 2.5) * 0.25);
    drawPinch(ctx, 800, 540, t, state.pinch.hasSpectacles, 1.55);
  },
  hotspots(story) {
    const state = story.state;
    return [
      { id: 'harbor_path', name: 'Steps to the Harbour', verb: 'exit', label: 'Climb back to the Harbour', box: [0, 330, 110, 260], stand: 80, marker: [60, 400] },
      { id: 'tide_pool', name: state.seaGlassTaken ? 'Tide Pool' : 'Glint in the Tide Pool', verb: state.seaGlassTaken ? 'look' : 'take', box: [336, 524, 210, 74], stand: 440, marker: [470, 548] },
      { id: 'pinch', name: 'Sir Pinch', verb: 'talk', box: [710, 420, 190, 140], stand: 640, marker: [812, 428] },
      { id: 'driftwood', name: 'Driftwood Plank', verb: 'look', box: [910, 525, 200, 64], stand: 960, marker: [1010, 545] },
    ];
  },
};
