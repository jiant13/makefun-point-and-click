// What happens in Gull's End: every hotspot's answer to a look, a use, a word or an object, the
// three-step puzzle to relight the lamp, and what Oona and Sir Pinch remember of how Wren treated them.
import { ITEMS } from './inventory.js';

export const GOAL_LINES = {
  start: 'Relight the lighthouse before the ferry Marigold comes in.',
  oil: "Find Oona's spectacles so she'll part with the lamp oil.",
  ready: 'Oil the lamp, clean the lens, strike a dry match.',
  done: "The lamp at Gull's End burns again.",
};

export function freshState() {
  return {
    scene: 'harbor',
    inventory: ['keeper_key', 'matches_damp'],
    doorUnlocked: false,
    seaGlassTaken: false,
    ragTaken: false,
    readLog: false,
    oona: { met: false, talks: 0, promised: false, kind: false, cheeky: false, hasSpectacles: false },
    pinch: { met: false, poked: 0, hasSpectacles: true },
    lamp: { oiled: false, lensClean: false, lit: false },
    ending: false,
    endingTime: 0,
    playTime: 0,
  };
}

/**
 * The story over a game `api`: say(who, text), choose(options), then(fn), gain(id), lose(id),
 * travel(sceneId), sound(name) and beginEnding().
 */
export function createStory(api, state = freshState()) {
  const { say, choose, then, gain, lose, travel, sound } = api;
  const has = (id) => state.inventory.includes(id);
  const oona = state.oona;
  const pinch = state.pinch;
  const lamp = state.lamp;

  function goal() {
    if (state.ending) return GOAL_LINES.done;
    if (!has('oil_tin') && !lamp.oiled && oona.met) return GOAL_LINES.oil;
    if (lamp.oiled || has('oil_tin')) return GOAL_LINES.ready;
    return GOAL_LINES.start;
  }

  // ---- Oona: she remembers whether Wren promised, was kind, or was cheeky, and says so. ----

  function offerPromise() {
    choose([
      {
        text: "I'll find your spectacles. I promise.",
        run() {
          oona.promised = true;
          say('oona', "A promise to an old woman is a heavy thing, Wren. I'll hold you to it.");
        },
      },
      {
        text: "I'll have a look about.",
        run() {
          say('oona', "Look about quick, then. The Marigold won't wait for a dawdler.");
        },
      },
    ]);
  }

  function meetOona() {
    oona.met = true;
    say('oona', "Who's that? A yellow blur in a yellow hat... Wren, is it?");
    choose([
      {
        text: "The lamp's out, Oona. Hollis says you keep the spare oil.",
        run() {
          say('oona', "The last tin in Gull's End. But I don't hand lamp oil to a blur.");
          say('oona', 'Somebody took my spectacles while I dozed. All I heard was click, click, click.');
          offerPromise();
        },
      },
      {
        text: 'You look like you have lost something.',
        run() {
          oona.kind = true;
          say('oona', 'Bless you, at least one of us has eyes. My spectacles! Gone while I dozed.');
          say('oona', "Something went click, click, click. Find them and the oil's yours.");
          offerPromise();
        },
      },
      {
        text: 'Nice net. Knitting a hammock for a whale?',
        run() {
          oona.cheeky = true;
          say('oona', "Cheek! You're Hollis's apprentice, right enough.");
          say('oona', 'No spectacles, no lamp oil. Something went click, click, click, and they were gone.');
          offerPromise();
        },
      },
    ]);
  }

  function talkToOona() {
    if (state.ending) {
      say('oona', 'Look at that beam! Go on, wave to the Marigold.');
      return;
    }
    if (oona.hasSpectacles) {
      say('oona', lamp.lit ? 'Bright as noon!' : "Go on, keeper. The Marigold can't steer by moonlight.");
      return;
    }
    if (!oona.met) {
      meetOona();
      return;
    }
    oona.talks += 1;
    if (oona.promised && oona.cheeky) say('oona', 'Back already, hammock critic? You promised me my eyes.');
    else if (oona.promised) say('oona', 'Back already? You promised me my eyes, Wren. I remember promises.');
    else if (oona.cheeky) say('oona', 'Come to mock my hammock again? Spectacles first, jokes after.');
    else say('oona', 'Still a blur. Still no spectacles.');
    if (oona.talks >= 2 || has('sea_glass')) say('oona', 'Click, click, I said. Clickers live down in the cove, among the rocks.');
  }

  function giveOonaSpectacles() {
    lose('spectacles');
    oona.hasSpectacles = true;
    sound('chime');
    say('oona', 'My eyes! Oh... you are smaller than your voice.');
    if (oona.promised) say('oona', 'And you kept your promise. Hollis will hear of it.');
    if (oona.cheeky) say('oona', 'I suppose the hammock remark is forgiven. Mostly.');
    if (pinch.poked > 0) say('oona', 'Why is your thumb pinched red? Never mind. I can guess.');
    say('oona', 'Here. The last tin of lamp oil. Go and light us up, keeper.');
    then(() => {
      gain('oil_tin');
      sound('pickup');
    });
  }

  // ---- Sir Pinch: a hermit crab with a weakness for anything that shines. ----

  function talkToPinch() {
    if (!pinch.hasSpectacles) {
      say('pinch', 'Click-click.');
      say('narrator', 'Sir Pinch admires his sea glass in the moonlight. He seems very content.');
      return;
    }
    if (!pinch.met) {
      pinch.met = true;
      say('narrator', "A hermit crab the size of a teapot, wearing gold spectacles across his eye stalks.");
      say('wren', "Those are Oona's spectacles! Give them back, you little thief.");
      say('pinch', 'CLACK.');
    } else if (pinch.poked > 0) say('narrator', 'Sir Pinch keeps one claw raised, watching your fingers.');
    choose([
      {
        text: 'Snatch the spectacles.',
        run() {
          pinch.poked += 1;
          sound('clack');
          say('pinch', 'CLACK!');
          say('wren', pinch.poked > 1 ? 'OW! Again! I deserved that one.' : 'OW! Fine. Keep your claws to yourself.');
        },
      },
      {
        text: 'Ask him nicely.',
        run() {
          say('pinch', 'Click.');
          say('narrator', 'He polishes the lenses on his shell. They are the shiniest thing he owns, and he knows it.');
          say('wren', 'He likes shiny things. Maybe he would trade for something shinier.');
        },
      },
      { text: 'Leave him be.', run() {} },
    ]);
  }

  function tradeWithPinch() {
    lose('sea_glass');
    pinch.hasSpectacles = false;
    sound('clack');
    say('narrator', 'Sir Pinch weighs the sea glass in one claw. Then, very carefully, he sets the spectacles on the rock.');
    say('pinch', 'Click!');
    say('wren', 'Pleasure doing business, Sir Pinch.');
    then(() => {
      gain('spectacles');
      sound('pickup');
    });
  }

  // ---- The lamp room: oil, lens, flame, in that order. ----

  function useBurner(item) {
    if (item === 'oil_tin') {
      lose('oil_tin');
      lamp.oiled = true;
      sound('glug');
      say('wren', 'Glug, glug, glug... The reservoir is full.');
      if (!lamp.lensClean) say('wren', 'Now that salty lens.');
      return;
    }
    if (item === 'matches_damp') {
      sound('fizzle');
      say('wren', 'Fssst. Too damp. I need to dry them somewhere warm.');
      return;
    }
    if (item === 'matches_dry') {
      if (!lamp.oiled) {
        say('wren', 'No oil, no flame. Oona has the last tin.');
        return;
      }
      if (!lamp.lensClean) {
        say('wren', 'Lit behind that salt crust, the beam would never reach the sea. The lens first.');
        return;
      }
      lose('matches_dry');
      lamp.lit = true;
      sound('whoosh');
      say('wren', 'Oil in. Lens clean. Matches dry. Here goes...');
      then(() => api.beginEnding());
      return;
    }
    if (item) {
      say('wren', `The lamp doesn't need ${ITEMS[item].name.toLowerCase()}.`);
      return;
    }
    if (!lamp.oiled) say('wren', "The reservoir's bone dry. The lamp needs oil before anything else.");
    else if (!lamp.lensClean) say('wren', 'Oiled and ready, but the lens is crusted with salt.');
    else say('wren', 'Ready. All it needs is a flame.');
  }

  function useLens(item) {
    if (item === 'rag') {
      if (lamp.lensClean) {
        say('wren', 'Any cleaner and the gulls would fly into it.');
        return;
      }
      lamp.lensClean = true;
      sound('wipe');
      say('wren', 'Round and round and round... There. Clear as a raindrop.');
      return;
    }
    if (item) {
      say('wren', "That won't clean a lens.");
      return;
    }
    if (lamp.lensClean) say('wren', 'Hundreds of glass rings, all clean. They will throw the light for miles.');
    else say('wren', 'Salt-crusted. I can\'t clean it with my sleeve; I need a proper cloth.');
  }

  const interactions = {
    lighthouse_door(item) {
      if (item === 'keeper_key' && !state.doorUnlocked) {
        state.doorUnlocked = true;
        sound('unlock');
        say('wren', "Hollis's key. Stiff as a frozen hinge... there!");
        then(() => travel('lamproom'));
        return;
      }
      if (state.doorUnlocked) {
        travel('lamproom');
        return;
      }
      if (item) say('wren', "That won't open a lighthouse door.");
      else say('wren', 'Locked. Hollis left me his key for exactly this.');
    },
    ferry_board() {
      say('narrator', 'FERRY MARIGOLD, DUE AT LAMP-LIGHTING. She steers home by the lighthouse.');
    },
    oona(item) {
      if (item === 'spectacles') giveOonaSpectacles();
      else if (item === 'matches_damp') say('oona', "Damp as a herring. Try the smokehouse. It's warm as August in there.");
      else if (item === 'sea_glass') say('oona', oona.hasSpectacles ? 'Pretty.' : "Something green? Can't see a thing. If it's shiny, though, the crabs will want it.");
      else if (item === 'keeper_key') say('oona', "Hollis's key. Mind you don't lose it the way I lost my eyes.");
      else if (item === 'oil_tin') say('oona', 'In the lamp with it, child, not in my lap.');
      else if (item) say('oona', "I don't need that, dear.");
      else talkToOona();
    },
    smokehouse(item) {
      if (item === 'matches_damp') {
        lose('matches_damp');
        sound('sizzle');
        say('wren', "I'll prop the box by the embers for a minute...");
        say('wren', 'Warm, crackly and dry!');
        then(() => {
          gain('matches_dry');
          sound('pickup');
        });
      } else if (item) say('wren', 'No need to smoke that.');
      else say('wren', "The smokehouse. Embers still glowing from the afternoon's kippers. Lovely and warm in there.");
    },
    cove_path() {
      travel('cove');
    },
    harbor_path() {
      travel('harbor');
    },
    tide_pool(item) {
      if (item) {
        say('wren', 'The anemone does not want that.');
        return;
      }
      if (state.seaGlassTaken) {
        say('wren', 'Cold water, a sulking anemone, and no more sea glass.');
        return;
      }
      state.seaGlassTaken = true;
      sound('splash');
      say('wren', 'Sea glass! Worn smooth as a sweet. It glows green in the moonlight.');
      then(() => {
        gain('sea_glass');
        sound('pickup');
      });
    },
    pinch(item) {
      if (item === 'sea_glass' && pinch.hasSpectacles) tradeWithPinch();
      else if (item && pinch.hasSpectacles) say('narrator', "Sir Pinch looks at it and yawns. It doesn't shine.");
      else if (item) say('pinch', 'Click.');
      else talkToPinch();
    },
    driftwood() {
      say('wren', 'A plank from an old wreck, with painted letters: MARIGOLD.');
      say('wren', 'The first Marigold went down on a night the lamp was dark. Not tonight.');
    },
    stairs() {
      travel('harbor');
    },
    logbook() {
      state.readLog = true;
      say('log', 'Lens salted up again. Wipe it before lighting, or the beam goes nowhere.');
      say('log', 'Spare oil: Oona keeps it. Be polite. She remembers EVERYTHING.');
      say('log', 'Matches: keep them DRY. Wren, that means not in your coat pocket.');
    },
    lens: useLens,
    burner: useBurner,
    window() {
      say('wren', "Out on the dark water, the Marigold's lights. She's getting close, and steering blind.");
    },
    rag_hook(item) {
      if (state.ragTaken || item) {
        say('wren', 'Just a hook.');
        return;
      }
      state.ragTaken = true;
      say('wren', "Hollis's polishing cloth. Smells of brass and kippers.");
      then(() => {
        gain('rag');
        sound('pickup');
      });
    },
  };

  const looks = {
    lighthouse_door: () => say('wren', state.doorUnlocked ? 'Open. A hundred and twelve steps up to the lamp.' : 'The lighthouse door. Locked, and the lamp up top is dark.'),
    oona: () => say('wren', oona.hasSpectacles ? 'Oona, spectacles on, finally looking at me properly.' : 'Oona Penhallow, mending nets by feel and squinting at everything.'),
    smokehouse: () => say('wren', 'The smokehouse. Warm embers inside, and the smell of kippers.'),
    pinch: () => say('wren', pinch.hasSpectacles ? 'A hermit crab in gold spectacles. Very distinguished. Very stolen.' : 'Sir Pinch, a crab of taste, with his sea glass.'),
    tide_pool: () => say('wren', state.seaGlassTaken ? 'A cold little tide pool.' : 'Something green glints at the bottom of the tide pool.'),
    lens: () => useLens(null),
    burner: () => useBurner(null),
    rag_hook: () => say('wren', state.ragTaken ? 'An empty hook.' : 'A polishing cloth on a hook.'),
  };

  return {
    state,
    goal,
    minutesPlayed: () => state.playTime / 60,
    interact(hotspotId, item) {
      const handler = interactions[hotspotId];
      if (handler) handler(item);
    },
    look(hotspotId) {
      if (looks[hotspotId]) looks[hotspotId]();
      else if (interactions[hotspotId] && hotspotId !== 'cove_path' && hotspotId !== 'harbor_path' && hotspotId !== 'stairs') interactions[hotspotId](null);
      else say('wren', 'That way leads on.');
    },
    lookAtItem(item) {
      say('wren', ITEMS[item].look);
    },
    combine(first, second) {
      const pair = [first, second].sort().join('+');
      if (pair === 'matches_damp+rag') say('wren', 'Drying them on an oily rag? That is how lighthouses burn down.');
      else say('wren', "Those don't go together.");
    },
    /** Oona's last word, made from everything she remembers. */
    endingLines() {
      const lines = [];
      if (oona.promised && oona.cheeky) lines.push(['oona', 'A promise kept and a joke forgiven. You will make a keeper yet, Wren.']);
      else if (oona.promised) lines.push(['oona', 'You promised and you delivered. Hollis will hear of it from me.']);
      else if (oona.kind) lines.push(['oona', "A kind word and a lit lamp. That's all a harbour ever needs."]);
      else if (oona.cheeky) lines.push(['oona', 'Not bad for a hammock critic. Not bad at all.']);
      else lines.push(['oona', 'Well. You found my eyes and lit the lamp. Not bad for a blur.']);
      if (pinch.poked > 0) lines.push(['wren', 'Next time I visit the cove, I am wearing gloves.']);
      return lines;
    },
  };
}
