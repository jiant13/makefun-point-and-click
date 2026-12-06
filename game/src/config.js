// Shared numbers for Gull's End: the fixed logical canvas, the stage above the inventory strip,
// pacing, and the colour each speaker's lines are written in.

export const VIEW = { width: 1280, height: 720 };

/** The painted scene fills the canvas above the inventory strip. */
export const STAGE_HEIGHT = 616;

/** Wren's walking speed in logical pixels a second: brisk, so walking never feels like waiting. */
export const WALK_SPEED = 330;

/** Dialogue types out this many characters a second; a click shows the rest at once. */
export const TYPE_SPEED = 75;

/** How long a finished line stays up before moving on by itself: a base plus a little per character. */
export const LINE_HOLD_BASE = 1.4;
export const LINE_HOLD_PER_CHAR = 0.035;

export const SPEAKERS = {
  wren: { name: 'Wren', color: '#ffd35c' },
  oona: { name: 'Oona', color: '#ff9fb4' },
  pinch: { name: 'Sir Pinch', color: '#ff8a5c' },
  log: { name: "Hollis's Log", color: '#e8d9b0' },
  narrator: { name: '', color: '#cfe6ff' },
};

export const FONT_FAMILY = '"Trebuchet MS", "Segoe UI", "Helvetica Neue", Arial, sans-serif';
export const SERIF_FAMILY = 'Georgia, "Times New Roman", serif';

export function font(size, weight = 600, family = FONT_FAMILY) {
  return `${weight} ${size}px ${family}`;
}
