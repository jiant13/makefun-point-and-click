// The conversation box at the top of the screen: lines type out in the speaker's colour, move on by
// themselves once read (or at a click), and a choice waits with numbered answers.
import { LINE_HOLD_BASE, LINE_HOLD_PER_CHAR, SPEAKERS, TYPE_SPEED, VIEW, font } from './config.js';
import { roundedRect, wrapText } from './paint.js';

/** Set right of centre, so the lighthouse on the harbour's left stays in view while people talk. */
const BOX = { x: 300, y: 16, w: VIEW.width - 360 };
const LINE_HEIGHT = 32;

export function createDialogue() {
  const queue = [];
  let current = null;
  let shown = 0;
  let held = 0;
  let choiceRects = [];
  let drawnHeight = 0;

  function next() {
    current = null;
    while (queue.length > 0) {
      const entry = queue.shift();
      if (entry.kind === 'do') {
        entry.run();
        continue;
      }
      current = entry;
      shown = 0;
      held = 0;
      return;
    }
  }

  return {
    say(who, text) {
      queue.push({ kind: 'line', who, text });
      if (current === null) next();
    },
    /** Runs `run` once every line queued before it has been read. */
    then(run) {
      queue.push({ kind: 'do', run });
      if (current === null) next();
    },
    /** Waits for the player to pick one of `options`, each { text, run }. */
    choose(options) {
      queue.push({ kind: 'choice', options });
      if (current === null) next();
    },
    get busy() {
      return current !== null;
    },
    get choosing() {
      return current !== null && current.kind === 'choice';
    },
    /** Shows the line in full at once: for the screenshot scenes. */
    finishTyping() {
      if (current && current.kind === 'line') shown = current.text.length;
    },
    update(dt) {
      if (current === null || current.kind !== 'line') return;
      if (shown < current.text.length) shown = Math.min(current.text.length, shown + TYPE_SPEED * dt);
      else {
        held += dt;
        if (held >= LINE_HOLD_BASE + current.text.length * LINE_HOLD_PER_CHAR) next();
      }
    },
    /**
     * Skips every queued line, still doing what they lead up to (an object handed over), and stops
     * at a choice if one is waiting: so a player who clicks on to the next thing never waits.
     */
    skipLines() {
      while (current !== null && current.kind === 'line') next();
    },
    /** Whether (x, y) is on the box as last drawn. */
    covers(x, y) {
      return current !== null && x >= BOX.x && x <= BOX.x + BOX.w && y >= BOX.y && y <= BOX.y + drawnHeight;
    },
    /** A click or key: show the rest of the line, or move on. */
    advance() {
      if (current === null || current.kind !== 'line') return;
      if (shown < current.text.length) shown = current.text.length;
      else next();
    },
    /** Picks the choice under (x, y), or the numbered one; returns whether one was picked. */
    pick(x, y, number = -1) {
      if (current === null || current.kind !== 'choice') return false;
      let index = number;
      if (index < 0) index = choiceRects.findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
      const option = current.options[index];
      if (option === undefined) return false;
      next();
      option.run();
      return true;
    },
    hoveredChoice(x, y) {
      return choiceRects.findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    },
    clear() {
      queue.length = 0;
      current = null;
    },
    draw(ctx, mouse) {
      if (current === null) return;
      ctx.save();
      if (current.kind === 'line') {
        const speaker = SPEAKERS[current.who] ?? SPEAKERS.narrator;
        ctx.font = font(26, 600);
        const lines = wrapText(ctx, current.text, BOX.w - 60);
        const height = 30 + lines.length * LINE_HEIGHT + (speaker.name ? 30 : 4);
        drawnHeight = height;
        roundedRect(ctx, BOX.x, BOX.y, BOX.w, height, 16);
        ctx.fillStyle = 'rgba(12,14,28,0.84)';
        ctx.fill();
        ctx.strokeStyle = speaker.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        let y = BOX.y + 36;
        if (speaker.name) {
          ctx.font = font(20, 800);
          ctx.fillStyle = speaker.color;
          ctx.fillText(speaker.name.toUpperCase(), BOX.x + 30, y);
          y += 32;
        }
        ctx.font = font(26, 600);
        ctx.fillStyle = current.who === 'narrator' ? '#e6f0ff' : '#fff7e6';
        let budget = Math.floor(shown);
        for (const line of lines) {
          if (budget <= 0) break;
          ctx.fillText(line.slice(0, budget), BOX.x + 30, y);
          budget -= line.length + 1;
          y += LINE_HEIGHT;
        }
      } else {
        const options = current.options;
        const height = 26 + options.length * 46;
        drawnHeight = height;
        roundedRect(ctx, BOX.x, BOX.y, BOX.w, height, 16);
        ctx.fillStyle = 'rgba(12,14,28,0.9)';
        ctx.fill();
        ctx.strokeStyle = SPEAKERS.wren.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        choiceRects = options.map((_, index) => ({ x: BOX.x + 14, y: BOX.y + 14 + index * 46, w: BOX.w - 28, h: 42 }));
        const hover = mouse ? this.hoveredChoice(mouse.x, mouse.y) : -1;
        options.forEach((option, index) => {
          const r = choiceRects[index];
          if (index === hover) {
            roundedRect(ctx, r.x, r.y, r.w, r.h, 10);
            ctx.fillStyle = 'rgba(255,211,92,0.18)';
            ctx.fill();
          }
          ctx.font = font(23, 700);
          ctx.fillStyle = SPEAKERS.wren.color;
          ctx.fillText(`${index + 1}.`, r.x + 16, r.y + 29);
          ctx.font = font(23, 600);
          ctx.fillStyle = index === hover ? '#ffffff' : '#f3e6cc';
          ctx.fillText(option.text, r.x + 50, r.y + 29);
        });
      }
      ctx.restore();
    },
  };
}
