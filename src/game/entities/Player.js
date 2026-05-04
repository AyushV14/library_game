import Phaser from 'phaser';

// Sprite sheet layout, decoded via pixel-scan of SpriteSheet.png:
//   209 × 326, 9 cols × 9 rows, each cell 23 × 36, no margin or spacing.
// Each row is one facing direction. Column 0 of each row is the idle frame;
// columns 1-8 are the walk cycle. The mapping below is a guess — confirm and
// adjust the row indices in Phase 4 when wiring animations.
export const SPRITE_KEY = 'character';
export const FRAME_WIDTH = 23;
export const FRAME_HEIGHT = 36;
export const FRAME_COLS = 9;
export const IDLE_COL = 0;

// Direction → row mapping. Row 0 = forward/down (confirmed visually).
// Left/right were swapped relative to my initial guess; fixed below.
// Up still TBD — verify after this fix.
export const ROW = {
  down: 0,
  up: 4,
  left: 6,
  right: 2,
};

// Sprite is ~21px content in a 23px frame — at 1× it reads as tiny next to
// 24px tiles. Bump the display scale so the character feels proportionate
// to the furniture, without making the collision body change.
export const PLAYER_SCALE = 1.5;
export const PLAYER_SPEED = 130;

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, SPRITE_KEY, ROW.down * FRAME_COLS + IDLE_COL);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(PLAYER_SCALE);

    // Feet-only collision body. Set in source-image units; Phaser scales it
    // along with the sprite. Player stands close to furniture without their
    // head clipping.
    this.body.setSize(FRAME_WIDTH - 6, 8).setOffset(3, FRAME_HEIGHT - 8);
    this.setCollideWorldBounds(true);
    this.facing = 'down';

    // The player character is Sneha — referenced by name in the note and
    // the welcome page of the instructions.
    this.name = 'Sneha';

    // Soft elliptical drop shadow. It's a separate Ellipse game object with a
    // lower depth than the player, so it always renders underneath the feet.
    // We move it manually each frame in syncShadow() since it's not parented.
    this.shadow = scene.add.ellipse(x, y, 18, 6, 0x000000, 0.35).setDepth(this.depth - 1);
  }

  syncShadow() {
    if (!this.shadow) return;
    // Anchor under the feet — sprite origin is centered, so feet are at y + half-height.
    this.shadow.setPosition(this.x, this.y + (FRAME_HEIGHT * PLAYER_SCALE) / 2 - 2);
  }

  preDestroy() {
    this.shadow?.destroy();
    super.preDestroy?.();
  }
}
