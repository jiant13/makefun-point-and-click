// The game itself, apart from drawing: which screen is up, where Wren is going, what the pointer
// is over, and how clicks and keys become walking, talking, using and looking. The story decides
// what each action means; this file decides when it happens.
import { STAGE_HEIGHT } from './config.js';
import { createDialogue } from './dialogue.js';
import { slotAt, ITEMS } from './inventory.js';
import { playSound, wakeAudio } from './audio.js';
import { SCENES } from './scenes/index.js';
import { createStory, freshState } from './story.js';
import { createWalker } from './walker.js';

/** Where Wren appears when she arrives in a scene from another. */
const ENTRANCES = {
  'harbor>lamproom': { x: 210, facing: 1 },
  'lamproom>harbor': { x: 268, facing: 1 },
  'harbor>cove': { x: 120, facing: 1 },
  'cove>harbor': { x: 1180, facing: -1 },
};

/** Spots Wren can reach with the E key: the nearest one within this many pixels. */
const KEY_REACH = 170;

export function createGame() {
  const dialogue = createDialogue();
  const wren = createWalker(SCENES.harbor.spawn.x, SCENES.harbor.spawn.facing);
  const timers = [];

  const game = {
    mode: 'title',
    t: 0,
    sceneAge: 0,
    endAge: 0,
    fade: 0,
    travelling: null,
    selected: null,
    hoverSpot: null,
    hoverSlot: -1,
    showHotspots: false,
    dialogue,
    wren,
    story: null,
    announce: () => {},
    get state() {
      return this.story.state;
    },
    get scene() {
      return SCENES[this.story.state.scene];
    },
    hotspots() {
      return this.scene.hotspots(this.story);
    },
    hotspotAt(x, y) {
      if (y > STAGE_HEIGHT) return null;
      const spots = this.hotspots();
      for (let index = spots.length - 1; index >= 0; index -= 1) {
        const [bx, by, bw, bh] = spots[index].box;
        if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) return spots[index];
      }
      return null;
    },
    later(seconds, run) {
      timers.push({ at: this.t + seconds, run });
    },
    reset(state = freshState()) {
      dialogue.clear();
      timers.length = 0;
      this.selected = null;
      this.story = createStory(api, state);
      const scene = SCENES[state.scene];
      wren.place(scene.spawn.x, scene.spawn.facing);
      this.sceneAge = 0;
      this.fade = 0;
      this.travelling = null;
    },
    /** Starts a fade out, a change of scene, and a fade back in. */
    travel(sceneId, entrance = null, after = null) {
      const from = this.story.state.scene;
      this.travelling = { sceneId, entrance: entrance ?? ENTRANCES[`${from}>${sceneId}`] ?? SCENES[sceneId].spawn, after };
    },
    update(dt, input) {
      this.t += dt;
      this.sceneAge += dt;
      if (this.mode === 'play') this.state.playTime += dt;
      if (this.mode === 'end') this.endAge += dt;
      if (this.state.ending) this.state.endingTime += dt;

      for (let index = timers.length - 1; index >= 0; index -= 1) {
        if (timers[index].at <= this.t) timers.splice(index, 1)[0].run();
      }

      if (this.travelling) {
        this.fade += dt * 4;
        if (this.fade >= 1) {
          const { sceneId, entrance, after } = this.travelling;
          this.travelling = null;
          this.story.state.scene = sceneId;
          wren.place(entrance.x, entrance.facing);
          this.sceneAge = 0;
          if (after) after();
        }
      } else this.fade = Math.max(0, this.fade - dt * 3);

      for (const event of input.drain()) this.handle(event);

      const free = this.mode === 'play' && !dialogue.busy && !this.travelling;
      if (free && input.isHeld('arrowleft', 'a')) wren.walkTo(wren.x - 60);
      else if (free && input.isHeld('arrowright', 'd')) wren.walkTo(wren.x + 60);
      this.showHotspots = this.mode === 'play' && input.isHeld('tab');

      const mouse = input.mouse;
      this.hoverSpot = this.mode === 'play' && !dialogue.choosing && mouse.inside ? this.hotspotAt(mouse.x, mouse.y) : null;
      this.hoverSlot = this.mode === 'play' && mouse.inside ? slotAt(this.state.inventory, mouse.x, mouse.y) : -1;

      wren.update(dt, this.scene.floor, () => playSound('step'));
      dialogue.update(dt);
    },
    handle(event) {
      if (event.type === 'click') wakeAudio();
      if (this.mode === 'title') {
        if (event.type === 'click' || event.key === 'Enter' || event.key === ' ') this.begin();
        return;
      }
      if (this.mode === 'end') {
        if (this.endAge > 1.5 && (event.type === 'click' || event.key === 'Enter')) {
          this.reset();
          this.begin();
        }
        return;
      }
      if (this.travelling) return;
      if (event.type === 'key') this.handleKey(event.key);
      else this.handleClick(event);
    },
    begin() {
      this.mode = 'play';
      this.sceneAge = 0;
      dialogue.say('wren', "The lamp's dark and Hollis is away. The Marigold is due at lamp-lighting... that's me, then.");
    },
    handleKey(key) {
      if (dialogue.choosing) {
        const number = Number(key);
        if (number >= 1 && number <= 9) dialogue.pick(0, 0, number - 1);
        return;
      }
      if (dialogue.busy) {
        if (key === ' ' || key === 'Enter' || key === 'Escape') dialogue.advance();
        return;
      }
      const slot = Number(key);
      if (slot >= 1 && slot <= 8 && this.state.inventory[slot - 1]) {
        const item = this.state.inventory[slot - 1];
        this.selected = this.selected === item ? null : item;
        return;
      }
      if (key === 'Escape') this.selected = null;
      if (key === 'e' || key === 'E' || key === 'Enter') {
        let nearest = null;
        for (const spot of this.hotspots()) {
          const distance = Math.abs(spot.stand - wren.x);
          if (distance <= KEY_REACH && (nearest === null || distance < Math.abs(nearest.stand - wren.x))) nearest = spot;
        }
        if (nearest) this.useSpot(nearest);
      }
    },
    handleClick(event) {
      const { x, y } = event;
      if (dialogue.choosing) {
        dialogue.pick(x, y);
        return;
      }
      // While a line is up, the pockets still answer, a click on a hotspot skips ahead and acts at
      // once, and any other click moves the talk along.
      if (dialogue.busy && y <= STAGE_HEIGHT) {
        const spot = dialogue.covers(x, y) ? null : this.hotspotAt(x, y);
        if (spot === null || event.button === 'right') {
          dialogue.advance();
          return;
        }
        dialogue.skipLines();
        if (dialogue.busy || this.travelling) return;
      }
      if (y > STAGE_HEIGHT) {
        const slot = slotAt(this.state.inventory, x, y);
        const item = slot >= 0 ? this.state.inventory[slot] : null;
        if (item === null) this.selected = null;
        else if (event.button === 'right') this.story.lookAtItem(item);
        else if (this.selected === null) this.selected = item;
        else if (this.selected === item) this.selected = null;
        else {
          this.story.combine(this.selected, item);
          this.selected = null;
        }
        return;
      }
      const spot = this.hotspotAt(x, y);
      if (event.button === 'right') {
        if (this.selected) this.selected = null;
        else if (spot) {
          wren.stop();
          if (Math.abs(spot.marker[0] - wren.x) > 4) wren.facing = spot.marker[0] > wren.x ? 1 : -1;
          this.story.look(spot.id);
        }
        return;
      }
      if (spot) this.useSpot(spot);
      else wren.walkTo(x);
    },
    /** Walk to a hotspot and use it, with the selected object if there is one. */
    useSpot(spot) {
      const item = this.selected;
      this.selected = null;
      wren.walkTo(spot.stand, () => this.story.interact(spot.id, item), spot.marker[0]);
    },
    beginEnding() {
      this.later(1.6, () =>
        this.travel('harbor', { x: 600, facing: 1 }, () => {
          this.state.ending = true;
          this.state.endingTime = 0;
          dialogue.say('narrator', 'The great lamp blazes. Its beam sweeps the dark water...');
          dialogue.then(() => playSound('horn'));
          dialogue.say('narrator', '...and out on the swell, the Marigold turns gently for home.');
          for (const [who, text] of this.story.endingLines()) dialogue.say(who, text);
          dialogue.then(() => {
            this.mode = 'end';
            this.endAge = 0;
          });
        }),
      );
    },
    endSummary() {
      const { oona, pinch } = this.state;
      const minutes = Math.max(1, Math.round(this.state.playTime / 60));
      const remembered = oona.promised ? 'a promise kept' : oona.kind ? 'a kind word' : oona.cheeky ? 'a cheeky joke' : 'a quiet helper';
      const pinched = pinch.poked > 0 ? `${pinch.poked} snatch${pinch.poked > 1 ? 'es' : ''} and a pinch` : 'a fair trade, no fingers lost';
      return [`The Marigold is home safe after ${minutes} minute${minutes > 1 ? 's' : ''} of your night.`, `Oona remembers ${remembered}.`, `Sir Pinch remembers ${pinched}.`];
    },
  };

  const api = {
    say: (who, text) => dialogue.say(who, text),
    choose: (options) => dialogue.choose(options),
    then: (run) => dialogue.then(run),
    gain(id) {
      if (!game.state.inventory.includes(id)) game.state.inventory.push(id);
      game.announce(`You now have: ${ITEMS[id].name}`);
    },
    lose(id) {
      game.state.inventory = game.state.inventory.filter((item) => item !== id);
      if (game.selected === id) game.selected = null;
    },
    travel: (sceneId) => game.travel(sceneId),
    sound: (name) => playSound(name),
    beginEnding: () => game.beginEnding(),
  };

  game.reset();
  return game;
}
