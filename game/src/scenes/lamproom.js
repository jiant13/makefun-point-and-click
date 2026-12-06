// The lamp room at the top of the tower: the great lamp and its beehive lens stand at the centre
// (the focal point), the wide window shows the Marigold's lights drawing nearer, Hollis's log lies
// open on the desk and the polishing cloth hangs on its hook.
import { STAGE_HEIGHT, VIEW } from '../config.js';
import { drawFerry } from '../actors.js';
import { brushwork, glow, linearFill, paperGrain, polygon, radialFill, roundedRect } from '../paint.js';
import { seeded } from '../rng.js';

const W = VIEW.width;
const LENS = { x: 640, y: 270, w: 150, h: 200 };

function paintRoom(ctx, rand) {
  // Curved stone wall.
  ctx.fillStyle = linearFill(ctx, 0, 0, W, 0, [[0, '#2a2636'], [0.5, '#4a4258'], [1, '#2a2636']]);
  ctx.fillRect(0, 0, W, STAGE_HEIGHT);
  brushwork(ctx, rand, { x: 0, y: 0, w: W, h: 380 }, { count: 500, colors: ['#5a5068', '#3a3448', '#6a5e74'], length: [20, 50], width: [4, 8], angle: 0, jitter: 0.1, alpha: [0.15, 0.35] });
  // The great window, a band of evening sea and sky.
  ctx.save();
  roundedRect(ctx, 90, 70, W - 180, 260, 18);
  ctx.clip();
  ctx.fillStyle = linearFill(ctx, 0, 70, 0, 330, [[0, '#2a2a5a'], [0.55, '#9a5a7a'], [0.7, '#e3967e'], [0.72, '#5a5a8a'], [1, '#26365a']]);
  ctx.fillRect(90, 70, W - 180, 260);
  brushwork(ctx, rand, { x: 90, y: 260, w: W - 180, h: 70 }, { count: 220, colors: ['#7a7aa8', '#3a4a72', '#c98a92'], length: [20, 60], width: [2, 3], angle: 0, jitter: 0.04, alpha: [0.25, 0.5] });
  ctx.restore();
  // Window mullions.
  ctx.fillStyle = '#1e1a26';
  for (let bar = 0; bar <= 6; bar += 1) ctx.fillRect(90 + bar * ((W - 180) / 6) - 5, 66, 10, 268);
  ctx.fillRect(86, 66, W - 172, 10);
  ctx.fillRect(86, 326, W - 172, 10);
  // Wood panelling and floor.
  ctx.fillStyle = '#5b3a26';
  ctx.fillRect(0, 380, W, 140);
  for (let panel = 0; panel < 12; panel += 1) {
    ctx.strokeStyle = 'rgba(30,16,8,0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10 + panel * 106, 396, 90, 108);
  }
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(0, 520, W, STAGE_HEIGHT - 520);
  brushwork(ctx, rand, { x: 0, y: 520, w: W, h: 96 }, { count: 300, colors: ['#4a2e1e', '#2c1a10', '#5a3a26'], length: [30, 80], width: [2, 4], angle: 0, jitter: 0.03, alpha: [0.3, 0.5] });
}

function paintStairs(ctx) {
  ctx.fillStyle = '#120d12';
  ctx.beginPath();
  ctx.ellipse(110, 560, 90, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3a30';
  for (let step = 0; step < 4; step += 1) {
    ctx.beginPath();
    ctx.ellipse(110, 556 + step * 6, 78 - step * 14, 22 - step * 4, 0, Math.PI * 1.1, Math.PI * 1.9);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#6a5444';
    ctx.stroke();
  }
  ctx.fillStyle = '#2a2026';
  ctx.fillRect(28, 430, 8, 130);
  ctx.fillRect(28, 430, 160, 6);
}

function paintDesk(ctx) {
  ctx.fillStyle = '#6e4a30';
  ctx.fillRect(190, 440, 190, 20);
  ctx.fillRect(200, 460, 14, 90);
  ctx.fillRect(356, 460, 14, 90);
  // The open log.
  ctx.fillStyle = '#efe2c0';
  polygon(ctx, [[222, 436], [284, 428], [284, 440], [222, 444]]);
  ctx.fill();
  polygon(ctx, [[284, 428], [346, 436], [346, 444], [284, 440]]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(80,60,40,0.6)';
  ctx.lineWidth = 1;
  for (let line = 0; line < 3; line += 1) {
    ctx.beginPath();
    ctx.moveTo(230, 434 + line * 3);
    ctx.lineTo(278, 430 + line * 3);
    ctx.moveTo(290, 430 + line * 3);
    ctx.lineTo(338, 434 + line * 3);
    ctx.stroke();
  }
  // A candle stub.
  ctx.fillStyle = '#f0e6d0';
  ctx.fillRect(356, 412, 10, 26);
}

function paintBackdrop(ctx) {
  const rand = seeded(9003);
  paintRoom(ctx, rand);
  paintStairs(ctx);
  paintDesk(ctx);
  paperGrain(ctx, rand, W, STAGE_HEIGHT);
}

/** The beehive lens: rings of glass, crusted with salt until Wren cleans it, blazing once lit. */
function paintLamp(ctx, t, lamp) {
  const { x, y, w, h } = LENS;
  // Brass pedestal and burner.
  ctx.fillStyle = '#8a6a2a';
  polygon(ctx, [[x - 60, 560], [x + 60, 560], [x + 34, 380], [x - 34, 380]]);
  ctx.fill();
  ctx.fillStyle = linearFill(ctx, x - 60, 0, x + 60, 0, [[0, 'rgba(255,230,150,0.35)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.35)']]);
  polygon(ctx, [[x - 60, 560], [x + 60, 560], [x + 34, 380], [x - 34, 380]]);
  ctx.fill();
  ctx.fillStyle = '#b08a3a';
  ctx.fillRect(x - 70, 552, 140, 12);
  // Oil gauge on the pedestal.
  ctx.fillStyle = '#20160e';
  ctx.fillRect(x - 10, 440, 20, 70);
  ctx.fillStyle = lamp.oiled ? '#e0b040' : '#3a2a18';
  ctx.fillRect(x - 6, lamp.oiled ? 448 : 500, 12, lamp.oiled ? 58 : 6);

  // The lens itself.
  ctx.save();
  roundedRect(ctx, x - w / 2, y - h / 2, w, h, 40);
  ctx.clip();
  ctx.fillStyle = lamp.lit ? '#fff4c8' : '#7ea2b8';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  for (let ring = 0; ring < 9; ring += 1) {
    const ry = y - h / 2 + 10 + ring * 21;
    ctx.fillStyle = lamp.lit ? 'rgba(255,200,90,0.55)' : 'rgba(220,240,255,0.45)';
    ctx.fillRect(x - w / 2, ry, w, 6);
    ctx.fillStyle = 'rgba(20,40,60,0.25)';
    ctx.fillRect(x - w / 2, ry + 6, w, 4);
  }
  ctx.fillStyle = linearFill(ctx, x - w / 2, 0, x + w / 2, 0, [[0, 'rgba(255,255,255,0.35)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.3)']]);
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  if (!lamp.lensClean) {
    // A crust of salt in blotches.
    const rand = seeded(77);
    for (let blot = 0; blot < 60; blot += 1) {
      ctx.fillStyle = `rgba(235,232,220,${0.35 + rand() * 0.4})`;
      ctx.beginPath();
      ctx.arc(x - w / 2 + rand() * w, y - h / 2 + rand() * h, 6 + rand() * 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.strokeStyle = '#b08a3a';
  ctx.lineWidth = 6;
  roundedRect(ctx, x - w / 2, y - h / 2, w, h, 40);
  ctx.stroke();
  ctx.fillStyle = '#b08a3a';
  ctx.fillRect(x - 40, y - h / 2 - 22, 80, 18);
  ctx.beginPath();
  ctx.arc(x, y - h / 2 - 22, 16, Math.PI, 0);
  ctx.fill();
  if (lamp.lit) glow(ctx, x, y, 420, 'rgba(255,230,160,1)', 0.85 + Math.sin(t * 8) * 0.05);
}

function paintRagHook(ctx, taken) {
  ctx.fillStyle = '#2a2026';
  ctx.fillRect(1036, 400, 24, 8);
  ctx.beginPath();
  ctx.arc(1048, 412, 6, 0, Math.PI);
  ctx.fill();
  if (taken) return;
  ctx.fillStyle = '#c8b8a0';
  polygon(ctx, [[1030, 412], [1068, 412], [1074, 470], [1058, 462], [1044, 476], [1026, 466]]);
  ctx.fill();
  ctx.fillStyle = 'rgba(90,70,50,0.35)';
  ctx.fillRect(1034, 430, 36, 4);
  ctx.fillRect(1032, 446, 38, 4);
}

export const lamproom = {
  id: 'lamproom',
  title: 'The Lamp Room',
  floor: { y: 592, minX: 140, maxX: 1200, scale: 1.3 },
  spawn: { x: 200, facing: 1 },
  paintBackdrop,
  paintLive(ctx, t, story) {
    const state = story.state;
    const approach = Math.min(1, story.minutesPlayed() / 12);
    drawFerry(ctx, 1000 - approach * 160, 300, 0.22 + approach * 0.25, true);
    paintLamp(ctx, t, state.lamp);
    paintRagHook(ctx, state.ragTaken);
    // Candlelight on the desk.
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.ellipse(361, 406, 4, 8 + Math.sin(t * 9) * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, 361, 410, 110, 'rgba(255,190,110,0.9)', 0.45);
    if (!state.lamp.lit) ctx.fillStyle = radialFill(ctx, 640, 300, 200, 900, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(5,5,20,0.45)']]);
    if (!state.lamp.lit) ctx.fillRect(0, 0, W, STAGE_HEIGHT);
  },
  hotspots(story) {
    const state = story.state;
    return [
      { id: 'stairs', name: 'Spiral Stairs', verb: 'exit', label: 'Go down to the Harbour', box: [20, 500, 190, 90], stand: 170, marker: [110, 540] },
      { id: 'logbook', name: "Hollis's Log", verb: 'look', label: "Read Hollis's Log", box: [190, 400, 190, 60], stand: 300, marker: [284, 420] },
      { id: 'lens', name: 'Beehive Lens', verb: 'use', box: [560, 160, 160, 220], stand: 560, marker: [640, 200] },
      { id: 'burner', name: 'Great Lamp', verb: 'use', box: [570, 380, 140, 180], stand: 720, marker: [640, 470] },
      { id: 'window', name: 'Window', verb: 'look', box: [760, 80, 420, 240], stand: 860, marker: [960, 160] },
      { id: 'rag_hook', name: state.ragTaken ? 'Empty Hook' : 'Polishing Cloth', verb: state.ragTaken ? 'look' : 'take', box: [1010, 392, 80, 92], stand: 1000, marker: [1050, 440] },
    ];
  },
};
