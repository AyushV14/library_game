import { SPRITE_KEY, FRAME_COLS, IDLE_COL, ROW } from '../entities/Player.js';

// Phaser concept: animations are scene-wide named sequences of frame indices
// from a texture. `generateFrameNumbers({ start, end })` builds that list.
// Once registered, any sprite using the same texture can `.anims.play(key)`.
// We register them once when the scene starts.

const WALK_FPS = 8;

export function registerPlayerAnimations(scene) {
  for (const [direction, row] of Object.entries(ROW)) {
    // Walk cycle: columns 1-8 of the row (column 0 is the idle pose).
    scene.anims.create({
      key: `walk-${direction}`,
      frames: scene.anims.generateFrameNumbers(SPRITE_KEY, {
        start: row * FRAME_COLS + 1,
        end: row * FRAME_COLS + 8,
      }),
      frameRate: WALK_FPS,
      repeat: -1,
    });

    scene.anims.create({
      key: `idle-${direction}`,
      frames: [{ key: SPRITE_KEY, frame: row * FRAME_COLS + IDLE_COL }],
      frameRate: 1,
    });
  }
}

export function playMovementAnimation(player, isMoving) {
  const key = (isMoving ? 'walk-' : 'idle-') + player.facing;
  // play(key, ignoreIfPlaying=true) skips re-binding when the same anim is already running.
  player.anims.play(key, true);
}
