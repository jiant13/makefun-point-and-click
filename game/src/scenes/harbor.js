// The harbour at Gull's End at dusk: the lighthouse on its cliff is the focal point, the low sun
// sinks behind the sea, Oona mends her net on the dock and the smokehouse glows. After the lamp is
// lit the same harbour turns to night, swept by the beam, with the Marigold coming in to dock.
import { STAGE_HEIGHT, VIEW } from '../config.js';
import { drawFerry, drawOona } from '../actors.js';
import { blobPath, brushwork, brushworkInside, glow, linearFill, paperGrain, polygon, radialFill } from '../paint.js';
import { seeded } from '../rng.js';

const W = VIEW.width;
const HORIZON = 300;
const LAMP = { x: 196, y: 112 };

function paintSky(ctx, rand) {
  ctx.fillStyle = linearFill(ctx, 0, 0, 0, HORIZON, [[0, '#262451'], [0.45, '#7a3f74'], [0.78, '#d9707a'], [1, '#f8b77c']]);
  ctx.fillRect(0, 0, W, HORIZON);
  glow(ctx, 880, 292, 260, 'rgba(255,190,120,0.9)', 0.55);
  ctx.fillStyle = '#ffe3a6';
  ctx.beginPath();
  ctx.arc(880, 298, 34, Math.PI, 0);
  ctx.fill();
  // Long dusk clouds, lit from below.
  for (const [x, y, w] of [[360, 120, 420], [760, 70, 360], [1040, 170, 300], [520, 210, 260]]) {
    brushwork(ctx, rand, { x, y, w, h: 26 }, { count: 90, colors: ['#f6a3a0', '#c4709a', '#ffd0a0', '#8a4a80'], length: [30, 80], width: [3, 7], alpha: [0.15, 0.4] });
  }
  // The far headland.
  ctx.fillStyle = '#3d3360';
  ctx.beginPath();
  ctx.moveTo(1010, HORIZON);
  ctx.quadraticCurveTo(1120, 250, 1280, 262);
  ctx.lineTo(1280, HORIZON);
  ctx.closePath();
  ctx.fill();
}

function paintSea(ctx, rand) {
  ctx.fillStyle = linearFill(ctx, 0, HORIZON, 0, 500, [[0, '#d98a86'], [0.25, '#6e5585'], [1, '#22385a']]);
  ctx.fillRect(0, HORIZON, W, 220);
  // The sun's path on the water.
  brushwork(ctx, rand, { x: 830, y: HORIZON + 4, w: 100, h: 180 }, { count: 160, colors: ['#ffd9a0', '#ffc080', '#fff0c8'], length: [14, 40], width: [2, 4], angle: 0, jitter: 0.05, alpha: [0.25, 0.7] });
  brushwork(ctx, rand, { x: 0, y: HORIZON + 6, w: W, h: 200 }, { count: 420, colors: ['#8c6b9e', '#4d4f80', '#b47a92', '#2f4a72'], length: [20, 60], width: [2, 4], angle: 0, jitter: 0.04, alpha: [0.2, 0.45] });
}

function paintCliffAndLighthouse(ctx, rand) {
  // The cliff the lighthouse stands on.
  ctx.fillStyle = '#2c2a3a';
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.quadraticCurveTo(120, 230, 250, 300);
  ctx.quadraticCurveTo(330, 360, 340, 470);
  ctx.lineTo(340, STAGE_HEIGHT);
  ctx.lineTo(0, STAGE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  brushwork(ctx, rand, { x: 0, y: 230, w: 350, h: 390 }, { count: 500, colors: ['#3e3a52', '#4a3f4f', '#23222e', '#5a4a5a', '#36463e'], length: [8, 26], width: [3, 7], angle: 1.2, jitter: 0.5, alpha: [0.3, 0.6] });
  brushwork(ctx, rand, { x: 0, y: 240, w: 300, h: 40 }, { count: 120, colors: ['#4f6b45', '#3c5a3a', '#6c8a50'], length: [6, 14], width: [3, 5], angle: -1.4, jitter: 0.4, alpha: [0.5, 0.8] });
  ctx.restore();

  // The tower, tapered, banded red and white.
  const base = 470;
  const top = 132;
  const tower = [[160, base], [232, base], [214, top], [178, top]];
  polygon(ctx, tower);
  ctx.fillStyle = '#efe6dc';
  ctx.fill();
  ctx.save();
  polygon(ctx, tower);
  ctx.clip();
  ctx.fillStyle = '#b8423a';
  for (let band = 0; band < 3; band += 1) ctx.fillRect(140, top + 40 + band * 110, 120, 50);
  ctx.fillStyle = linearFill(ctx, 160, 0, 232, 0, [[0, 'rgba(255,200,170,0.35)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(20,10,40,0.45)']]);
  ctx.fillRect(140, top, 120, base - top);
  ctx.restore();

  // Gallery, lantern room and cap.
  ctx.fillStyle = '#2a2632';
  ctx.fillRect(166, top - 6, 60, 8);
  ctx.strokeStyle = '#2a2632';
  ctx.lineWidth = 2;
  for (let post = 0; post < 7; post += 1) {
    ctx.beginPath();
    ctx.moveTo(168 + post * 9, top - 6);
    ctx.lineTo(168 + post * 9, top - 18);
    ctx.stroke();
  }
  ctx.fillRect(164, top - 20, 64, 3);
  ctx.fillStyle = '#3c4258';
  ctx.fillRect(180, top - 44, 32, 38);
  ctx.fillStyle = '#b8423a';
  ctx.beginPath();
  ctx.moveTo(174, top - 44);
  ctx.quadraticCurveTo(196, top - 74, 218, top - 44);
  ctx.closePath();
  ctx.fill();

  // The door at the tower's foot and the stone steps up from the dock.
  ctx.fillStyle = '#5a3a24';
  ctx.beginPath();
  ctx.moveTo(182, base);
  ctx.lineTo(182, base - 44);
  ctx.quadraticCurveTo(196, base - 62, 210, base - 44);
  ctx.lineTo(210, base);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d6a64a';
  ctx.beginPath();
  ctx.arc(205, base - 22, 2.5, 0, Math.PI * 2);
  ctx.fill();
  for (let step = 0; step < 5; step += 1) {
    ctx.fillStyle = step % 2 === 0 ? '#5d5866' : '#4d4856';
    ctx.fillRect(170 + step * 16, base + step * 18, 70, 18);
  }
}

function paintDock(ctx, rand) {
  // Water under and in front of the dock.
  ctx.fillStyle = '#1c2b46';
  ctx.fillRect(330, 500, W - 330, STAGE_HEIGHT - 500);
  // The boardwalk, planks running away from us.
  ctx.fillStyle = '#7b5636';
  polygon(ctx, [[250, 520], [W, 512], [W, STAGE_HEIGHT], [230, STAGE_HEIGHT]]);
  ctx.fill();
  ctx.save();
  polygon(ctx, [[250, 520], [W, 512], [W, STAGE_HEIGHT], [230, STAGE_HEIGHT]]);
  ctx.clip();
  for (let row = 0; row < 7; row += 1) {
    const y = 520 + row * 15;
    ctx.fillStyle = row % 2 === 0 ? 'rgba(60,36,20,0.35)' : 'rgba(170,120,80,0.18)';
    ctx.fillRect(230, y, W, 2);
  }
  brushwork(ctx, rand, { x: 230, y: 515, w: W - 230, h: 100 }, { count: 520, colors: ['#8e6644', '#5e3f26', '#a37a52', '#6d4b2e'], length: [20, 60], width: [2, 4], angle: 0, jitter: 0.03, alpha: [0.25, 0.5] });
  ctx.restore();
  ctx.fillStyle = '#3d2817';
  ctx.fillRect(230, 512, W - 230, 8);
}

function paintSmokehouse(ctx, rand) {
  const x = 990;
  const y = 360;
  ctx.fillStyle = '#4a3a3a';
  ctx.fillRect(x + 10, y + 40, 150, 118);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 10, y + 40, 150, 118);
  ctx.clip();
  brushwork(ctx, rand, { x: x + 10, y: y + 40, w: 150, h: 118 }, { count: 160, colors: ['#5d4646', '#3a2b2e', '#6e5050'], length: [20, 50], width: [3, 6], angle: Math.PI / 2, jitter: 0.05, alpha: [0.3, 0.6] });
  ctx.restore();
  ctx.fillStyle = '#2b3348';
  polygon(ctx, [[x - 6, y + 46], [x + 85, y], [x + 176, y + 46]]);
  ctx.fill();
  ctx.fillStyle = '#3a2a28';
  ctx.fillRect(x + 120, y - 14, 18, 40);
  // A door ajar, with ember light inside.
  ctx.fillStyle = '#1d1214';
  ctx.fillRect(x + 62, y + 84, 46, 74);
  ctx.fillStyle = radialFill(ctx, x + 85, y + 130, 4, 50, [[0, '#ffb35a'], [0.6, '#b44a20'], [1, '#1d1214']]);
  ctx.fillRect(x + 66, y + 88, 30, 70);
  glow(ctx, x + 82, y + 130, 90, 'rgba(255,140,60,0.9)', 0.45);
  // Kippers hung on a line by the door.
  ctx.strokeStyle = '#2a2020';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 70);
  ctx.lineTo(x + 58, y + 70);
  ctx.stroke();
  for (let fish = 0; fish < 3; fish += 1) {
    ctx.fillStyle = '#c98a4a';
    ctx.beginPath();
    ctx.ellipse(x + 22 + fish * 14, y + 84, 4, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintFurniture(ctx) {
  // The ferry board and bell post.
  ctx.fillStyle = '#3d2817';
  ctx.fillRect(426, 420, 8, 100);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(386, 420, 88, 40);
  ctx.strokeStyle = '#3d2817';
  ctx.lineWidth = 3;
  ctx.strokeRect(386, 420, 88, 40);
  ctx.fillStyle = '#3d2817';
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FERRY', 430, 436);
  ctx.fillText('MARIGOLD', 430, 452);
  ctx.fillStyle = '#c6993a';
  ctx.beginPath();
  ctx.moveTo(430, 398);
  ctx.quadraticCurveTo(416, 400, 418, 418);
  ctx.lineTo(442, 418);
  ctx.quadraticCurveTo(444, 400, 430, 398);
  ctx.fill();

  // The steps down to the cove, and their sign.
  ctx.fillStyle = '#5d5866';
  for (let step = 0; step < 4; step += 1) ctx.fillRect(1206 + step * 8, 470 + step * 22, 80, 12);
  ctx.fillStyle = '#e8dcc0';
  polygon(ctx, [[1196, 410], [1262, 410], [1276, 424], [1262, 438], [1196, 438]]);
  ctx.fill();
  ctx.fillStyle = '#3d2817';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('COVE', 1230, 429);
  ctx.textAlign = 'start';
}

/** The parts of the harbour that never move, painted once. */
function paintBackdrop(ctx) {
  const rand = seeded(1207);
  paintSky(ctx, rand);
  paintSea(ctx, rand);
  paintDock(ctx, rand);
  paintCliffAndLighthouse(ctx, rand);
  paintSmokehouse(ctx, rand);
  paintFurniture(ctx);
  paperGrain(ctx, rand, W, STAGE_HEIGHT);
}

function paintGulls(ctx, t) {
  ctx.strokeStyle = 'rgba(30,24,50,0.8)';
  ctx.lineWidth = 2.5;
  for (let gull = 0; gull < 3; gull += 1) {
    const x = ((t * (22 + gull * 7) + gull * 400) % 1500) - 100;
    const y = 120 + gull * 40 + Math.sin(t * 1.3 + gull) * 10;
    const flap = Math.sin(t * 6 + gull * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 14, y - flap);
    ctx.quadraticCurveTo(x - 6, y - 8, x, y);
    ctx.quadraticCurveTo(x + 6, y - 8, x + 14, y - flap);
    ctx.stroke();
  }
}

function paintSmoke(ctx, t) {
  for (let puff = 0; puff < 6; puff += 1) {
    const life = (t * 0.25 + puff / 6) % 1;
    ctx.fillStyle = `rgba(200,190,210,${0.35 * (1 - life)})`;
    ctx.beginPath();
    ctx.arc(1119 + Math.sin(life * 6 + puff) * 10 + life * 30, 344 - life * 160, 10 + life * 26, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintLanterns(ctx, t) {
  for (const x of [560, 900]) {
    ctx.fillStyle = '#2a1d14';
    ctx.fillRect(x - 3, 430, 6, 86);
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(x - 8, 418, 16, 16);
    glow(ctx, x, 426, 70, 'rgba(255,190,100,0.9)', 0.45 + Math.sin(t * 3 + x) * 0.05);
  }
}

/** Night after the lamp is lit: darkness over the dusk, the swinging beam and the ferry coming home. */
function paintNight(ctx, t, story) {
  ctx.fillStyle = 'rgba(8,14,40,0.62)';
  ctx.fillRect(0, 0, W, STAGE_HEIGHT);
  const sweep = Math.sin(t * 0.7) * 0.5 + 0.15;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(LAMP.x, LAMP.y);
  ctx.rotate(sweep);
  ctx.fillStyle = linearFill(ctx, 0, 0, 1300, 0, [[0, 'rgba(255,240,180,0.85)'], [0.5, 'rgba(255,220,150,0.25)'], [1, 'rgba(255,220,150,0)']]);
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(1400, -150);
  ctx.lineTo(1400, 150);
  ctx.lineTo(0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  glow(ctx, LAMP.x, LAMP.y, 140, 'rgba(255,240,190,1)', 0.9);
  const arrival = Math.min(1, story.endingTime / 6);
  drawFerry(ctx, 1180 - arrival * 280, 330 + arrival * 140, 0.6 + arrival * 0.9, true);
  paintLanterns(ctx, t);
}

export const harbor = {
  id: 'harbor',
  title: "The Harbour at Gull's End",
  floor: { y: 568, minX: 250, maxX: 1235, scale: 1.22 },
  spawn: { x: 520, facing: 1 },
  paintBackdrop,
  paintLive(ctx, t, story) {
    const state = story.state;
    if (!state.ending) {
      paintGulls(ctx, t);
      drawFerry(ctx, 640 + Math.sin(t * 0.05) * 20, 300, 0.28, true);
      paintSmoke(ctx, t);
      paintLanterns(ctx, t);
    } else paintNight(ctx, t, state);
    drawOona(ctx, 752, 556, t, state.oona.hasSpectacles, 1.25);
  },
  hotspots(story) {
    const state = story.state;
    return [
      { id: 'lighthouse_door', name: 'Lighthouse Door', verb: state.doorUnlocked ? 'exit' : 'use', label: state.doorUnlocked ? 'Climb to the Lamp Room' : null, box: [160, 400, 90, 80], stand: 268, marker: [196, 446] },
      { id: 'ferry_board', name: 'Ferry Board', verb: 'look', box: [392, 392, 76, 128], stand: 470, marker: [430, 440] },
      { id: 'oona', name: 'Oona', verb: 'talk', box: [690, 320, 130, 240], stand: 628, marker: [752, 318] },
      { id: 'smokehouse', name: 'Smokehouse', verb: 'use', box: [990, 350, 176, 170], stand: 1040, marker: [1075, 470] },
      { id: 'cove_path', name: 'Steps to the Cove', verb: 'exit', label: 'Go down to the Cove', box: [1190, 400, 90, 180], stand: 1232, marker: [1232, 425] },
    ];
  },
};
