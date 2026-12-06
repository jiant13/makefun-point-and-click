// The screenshot scenes behind ?shot=harbor|cove|lamp|night. Each one plays the story forward
// through the real rules (the same story calls a player's clicks make), then holds a moment: Wren
// in place, a line of dialogue up, the pointer over a hotspot, so the frame shows the game as it
// really plays.

/** Plays `steps` (hotspot id and object, or null) through the story, skipping every line. */
function playThrough(game, steps) {
  for (const [spot, item] of steps) {
    game.story.interact(spot, item);
    while (game.dialogue.busy) {
      if (game.dialogue.choosing) game.dialogue.pick(0, 0, 0);
      else game.dialogue.advance(), game.dialogue.advance();
    }
  }
}

function settle(game, sceneId, wrenX, facing, t) {
  game.travelling = null;
  game.fade = 0;
  game.state.scene = sceneId;
  game.wren.place(wrenX, facing);
  game.sceneAge = 5;
  game.t = t;
  game.mode = 'play';
}

/** Sets the game up for the named shot and returns where the pointer rests. */
export function stageShot(name, game) {
  game.reset();
  const mouse = { x: 0, y: 0, inside: true };
  if (name === 'cove') {
    playThrough(game, [['oona', null], ['cove_path', null], ['tide_pool', null]]);
    settle(game, 'cove', 630, 1, 7.3);
    game.state.pinch.met = true;
    game.selected = 'sea_glass';
    game.dialogue.say('wren', 'Sir Pinch, I will trade you this sea glass for those spectacles. Deal?');
    Object.assign(mouse, { x: 812, y: 500 });
  } else if (name === 'lamp') {
    playThrough(game, [['oona', null], ['smokehouse', 'matches_damp'], ['tide_pool', null], ['pinch', 'sea_glass'], ['oona', 'spectacles'], ['lighthouse_door', 'keeper_key'], ['rag_hook', null], ['burner', 'oil_tin']]);
    settle(game, 'lamproom', 520, 1, 3.1);
    game.state.playTime = 540;
    game.selected = 'rag';
    game.dialogue.say('wren', 'Oil in. Now this salt-crusted lens. Round and round with the cloth...');
    Object.assign(mouse, { x: 650, y: 250 });
  } else if (name === 'night') {
    playThrough(game, [['oona', null], ['smokehouse', 'matches_damp'], ['tide_pool', null], ['pinch', 'sea_glass'], ['oona', 'spectacles'], ['lighthouse_door', 'keeper_key'], ['rag_hook', null], ['burner', 'oil_tin'], ['lens', 'rag']]);
    game.state.lamp.lit = true;
    game.state.inventory = game.state.inventory.filter((item) => item !== 'matches_dry');
    settle(game, 'harbor', 600, 1, 2.2);
    game.state.ending = true;
    game.state.endingTime = 4.2;
    const [who, text] = game.story.endingLines()[0];
    game.dialogue.say(who, text);
    Object.assign(mouse, { x: 742, y: 470 });
  } else {
    game.state.oona.met = true;
    game.state.inventory.push('sea_glass');
    settle(game, 'harbor', 622, 1, 4.6);
    game.dialogue.say('oona', "Who's that? A yellow blur in a yellow hat... Wren, is it? I can't see a thing without my spectacles.");
    Object.assign(mouse, { x: 432, y: 470 });
  }
  game.dialogue.finishTyping();
  return mouse;
}
