// Every place Wren can stand, by id, and a cache of each one's painted backdrop.
import { STAGE_HEIGHT, VIEW } from '../config.js';
import { makeLayer } from '../paint.js';
import { cove } from './cove.js';
import { harbor } from './harbor.js';
import { lamproom } from './lamproom.js';

export const SCENES = { harbor, cove, lamproom };

const backdrops = new Map();

/** The scene's unchanging backdrop, painted the first time it is asked for. */
export function backdropFor(scene) {
  let layer = backdrops.get(scene.id);
  if (layer === undefined) {
    layer = makeLayer(VIEW.width, STAGE_HEIGHT);
    scene.paintBackdrop(layer.getContext('2d'));
    backdrops.set(scene.id, layer);
  }
  return layer;
}
