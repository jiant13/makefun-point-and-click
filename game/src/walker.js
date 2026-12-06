// Wren on her feet: walking along the scene's floor toward a spot, turning to face what she is
// about to use, and doing the queued action the moment she arrives.
import { WALK_SPEED } from './config.js';

export function createWalker(x, facing) {
  return {
    x,
    facing,
    stride: 0,
    target: null,
    arrive: null,
    reach: 0,
    /** Walk to `x`, then call `arrive` (if given) facing `faceX`. A new order replaces the old one. */
    walkTo(targetX, arrive = null, faceX = null) {
      this.target = targetX;
      this.arrive = arrive ? { run: arrive, faceX } : null;
      if (Math.abs(targetX - this.x) > 2) this.facing = targetX > this.x ? 1 : -1;
    },
    stop() {
      this.target = null;
      this.arrive = null;
    },
    place(x, facing) {
      this.x = x;
      this.facing = facing;
      this.stop();
    },
    get walking() {
      return this.target !== null;
    },
    update(dt, floor, onStep) {
      this.reach = Math.max(0, this.reach - dt * 3);
      if (this.target === null) {
        this.stride = 0;
        return;
      }
      const goal = Math.min(floor.maxX, Math.max(floor.minX, this.target));
      const distance = goal - this.x;
      const step = WALK_SPEED * dt;
      if (Math.abs(distance) <= step) {
        this.x = goal;
        this.target = null;
        this.stride = 0;
        const arrive = this.arrive;
        this.arrive = null;
        if (arrive) {
          if (arrive.faceX !== null && Math.abs(arrive.faceX - this.x) > 4) this.facing = arrive.faceX > this.x ? 1 : -1;
          this.reach = 1;
          arrive.run();
        }
        return;
      }
      this.facing = distance > 0 ? 1 : -1;
      this.x += Math.sign(distance) * step;
      const before = Math.floor(this.stride / Math.PI);
      this.stride += dt * 11;
      if (Math.floor(this.stride / Math.PI) !== before && onStep) onStep();
    },
  };
}
