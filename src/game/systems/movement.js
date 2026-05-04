import { PLAYER_SPEED } from '../entities/Player.js';
import { playMovementAnimation } from './animations.js';

// Phaser concept: a "Cursors" object is just a bundle of Key objects for the
// arrow keys. We add WASD as a second set so both bindings drive the same
// player. Movement is velocity-based on the arcade physics body — Phaser
// integrates position automatically each frame, so we just set velocity in
// the scene's update() and clear it when no key is held.

export function createInputBindings(scene) {
  return {
    cursors: scene.input.keyboard.createCursorKeys(),
    wasd: scene.input.keyboard.addKeys({
      up: 'W', down: 'S', left: 'A', right: 'D',
    }),
  };
}

export function updatePlayerMovement(player, bindings) {
  const { cursors, wasd } = bindings;

  const left = cursors.left.isDown || wasd.left.isDown;
  const right = cursors.right.isDown || wasd.right.isDown;
  const up = cursors.up.isDown || wasd.up.isDown;
  const down = cursors.down.isDown || wasd.down.isDown;

  let vx = 0;
  let vy = 0;
  if (left) vx -= 1;
  if (right) vx += 1;
  if (up) vy -= 1;
  if (down) vy += 1;

  // Normalize so diagonal movement isn't faster than cardinal.
  if (vx !== 0 && vy !== 0) {
    const inv = 1 / Math.sqrt(2);
    vx *= inv;
    vy *= inv;
  }

  player.setVelocity(vx * PLAYER_SPEED, vy * PLAYER_SPEED);

  // Update facing based on dominant input axis. Vertical wins ties.
  if (vy !== 0) player.facing = vy < 0 ? 'up' : 'down';
  else if (vx !== 0) player.facing = vx < 0 ? 'left' : 'right';

  const isMoving = vx !== 0 || vy !== 0;
  playMovementAnimation(player, isMoving);
}
