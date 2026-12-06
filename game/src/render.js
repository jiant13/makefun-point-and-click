// Draws one frame of the game in layers: the painted backdrop, the scene's living parts and its
// people, Wren, the hotspot markers, dialogue, the inventory strip, the action label and pointer,
// then the title, closing card or fade on top.
import { STAGE_HEIGHT, VIEW } from './config.js';
import { drawWren } from './actors.js';
import { drawCursor } from './cursor.js';
import { actionLabel, drawActionLabel, drawEndCard, drawFade, drawHotspotMarkers, drawPlaceName, drawTitle } from './hud.js';
import { ITEMS, drawInventoryStrip } from './inventory.js';
import { backdropFor } from './scenes/index.js';

/** The cursor's look and the label beside it, from what is under the pointer. */
function pointerIntent(game, mouse) {
  if (game.mode !== 'play') return { kind: 'arrow', label: null };
  if (game.dialogue.choosing) return { kind: 'talk', label: null };
  const spot = game.hoverSpot;
  if (spot) return { kind: spot.verb, label: actionLabel(spot, game.selected) };
  const slotItem = game.hoverSlot >= 0 ? game.state.inventory[game.hoverSlot] : null;
  if (slotItem && game.selected && slotItem !== game.selected) return { kind: 'use', label: `Use ${ITEMS[game.selected].name} with ${ITEMS[slotItem].name}` };
  if (mouse.y < STAGE_HEIGHT && game.selected) return { kind: 'arrow', label: `Use ${ITEMS[game.selected].name} on...` };
  return { kind: 'arrow', label: null };
}

export function drawFrame(ctx, game, mouse, view) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#05060c';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.offsetX, view.offsetY);

  const scene = game.scene;
  const story = game.story;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VIEW.width, STAGE_HEIGHT);
  ctx.clip();
  ctx.drawImage(backdropFor(scene), 0, 0);
  scene.paintLive(ctx, game.t, story);
  if (game.mode !== 'title') {
    drawWren(ctx, game.wren.x, scene.floor.y, game.wren.facing, game.wren.stride, scene.floor.scale ?? 1, game.wren.reach);
  }
  if (game.mode === 'play' && !story.state.ending) {
    drawHotspotMarkers(ctx, game.hotspots(), game.t, game.showHotspots, game.hoverSpot ? game.hoverSpot.id : null);
  }
  if (game.mode === 'play') drawPlaceName(ctx, scene.title, game.sceneAge);
  ctx.restore();

  drawInventoryStrip(ctx, story.state.inventory, game.selected, game.hoverSlot, story.goal());
  game.dialogue.draw(ctx, mouse);

  const intent = pointerIntent(game, mouse);
  if (intent.label && mouse.inside) drawActionLabel(ctx, intent.label, mouse.x, mouse.y);

  if (game.mode === 'title') drawTitle(ctx, game.t);
  if (game.mode === 'end') drawEndCard(ctx, game.t, game.endSummary());
  drawFade(ctx, game.fade);
  if (mouse.inside) drawCursor(ctx, mouse.x, mouse.y, intent.kind, game.mode === 'play' ? game.selected : null);
}
