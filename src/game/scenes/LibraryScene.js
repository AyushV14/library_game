import Phaser from 'phaser';
import { Player, SPRITE_KEY, FRAME_WIDTH, FRAME_HEIGHT } from '../entities/Player.js';
import { createInputBindings, updatePlayerMovement } from '../systems/movement.js';
import { registerPlayerAnimations } from '../systems/animations.js';
import { createInteractionSystem } from '../systems/interactions.js';
import { eventBus } from '../eventBus.js';
import { ChestIndicator } from '../entities/ChestIndicator.js';

// Indicator anchor — directly above the chest (chest is roughly map x=480-540, y=190-260).
const CHEST_INDICATOR = { x: 511, y: 200 };

const TILEMAP_KEY = 'library_main';
const TILESET_IMAGE_KEY = 'libassetpack';
const TILESET_JSON_KEY = 'libassetpack_tsj';
const TILEMAP_RAW_KEY = 'library_main_raw';

// Spawn in the gap above the C-table — the entry opening between the two
// desk arms, so the player starts at the doorway, not already seated.
const PLAYER_SPAWN = { x: 275, y: 215 };

const physicsDebug = new URLSearchParams(window.location.search).get('debug') === 'physics';

// Tiled rectangles to drop. The Tiled file fills in the entire interior of the
// C-table, but we want the player to be able to walk inside it. Match by exact
// (x, y) so we don't accidentally remove a different rect.
const TILED_RECTS_TO_SKIP = [
  { x: 223, y: 261 }, // C-table interior
];

// Extra collision rectangles the Tiled file is missing.
const COLLISION_PATCHES = [
  // Reading table top edge between the chairs.
  { x: 386, y: 466, w: 162, h: 14 },
];

export class LibraryScene extends Phaser.Scene {
  constructor() {
    super('LibraryScene');
  }

  preload() {
    this.load.image(TILESET_IMAGE_KEY, '/assets/tiles/libassetpack-tiled.png');
    // The .tmj references an external .tsj — Phaser doesn't follow that on its own,
    // so we load both as JSON and merge them into a single tilemap definition below.
    this.load.json(TILEMAP_RAW_KEY, '/assets/tiles/library_main.tmj');
    this.load.json(TILESET_JSON_KEY, '/assets/tiles/libassetpack-tiled.tsj');
    this.load.spritesheet(SPRITE_KEY, '/assets/character/SpriteSheet.png', {
      frameWidth: FRAME_WIDTH,
      frameHeight: FRAME_HEIGHT,
    });
  }

  create() {
    const rawMap = this.cache.json.get(TILEMAP_RAW_KEY);
    const tilesetJson = this.cache.json.get(TILESET_JSON_KEY);

    const inlinedMap = {
      ...rawMap,
      tilesets: rawMap.tilesets.map((ts) =>
        ts.source ? { ...tilesetJson, firstgid: ts.firstgid } : ts
      ),
    };

    // Register the merged tilemap under a fresh key so Phaser's tilemap loader picks it up.
    this.cache.tilemap.add(TILEMAP_KEY, { format: Phaser.Tilemaps.Formats.TILED_JSON, data: inlinedMap });

    const map = this.make.tilemap({ key: TILEMAP_KEY });
    const tileset = map.addTilesetImage(tilesetJson.name, TILESET_IMAGE_KEY);

    if (!tileset) {
      console.error(`Tileset "${tilesetJson.name}" failed to attach.`);
      return;
    }

    // Render every tile layer dynamically — layer names contain spaces and slashes
    // (e.g. "Chair / boxes") so we don't hardcode them.
    for (const layerData of map.layers) {
      const layer = map.createLayer(layerData.name, tileset, 0, 0);
      if (!layer) console.warn(`Failed to create layer: ${layerData.name}`);
    }

    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.centerOn(map.widthInPixels / 2, map.heightInPixels / 2);

    // Constrain physics to the map so the player can't walk off-canvas.
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

    this.player = new Player(this, PLAYER_SPAWN.x, PLAYER_SPAWN.y);
    this.inputBindings = createInputBindings(this);
    registerPlayerAnimations(this);

    this.buildCollisionsFromTiled(map);
    this.interactions = createInteractionSystem(this, this.player);

    // Freeze the player while a React overlay is open so the character doesn't
    // wander, and so E/Enter/Esc don't bleed into the game while typing.
    this.overlayOpen = false;
    eventBus.on('overlay:open', this.onOverlayOpen);
    eventBus.on('overlay:close', this.onOverlayClose);

    // Chest indicator — fresh on every page load. Hidden for the rest of the
    // session once the player opens the note, but never persisted, so a
    // refresh always brings it back.
    this.chestIndicator = new ChestIndicator(this, CHEST_INDICATOR.x, CHEST_INDICATOR.y);
    eventBus.on('chest:opened', this.onChestOpened);
  }

  onChestOpened = () => {
    this.chestIndicator?.hide();
    this.chestIndicator = null;
  };

  onOverlayOpen = () => {
    this.overlayOpen = true;
    this.player?.setVelocity(0, 0);
    if (this.player) this.player.anims.play(`idle-${this.player.facing}`, true);

    // Phaser registers every addKey/createCursorKeys key as a "capture" and
    // calls preventDefault() on its keydown. While an input is focused that
    // swallows W/A/S/D/Space/arrows so they never reach the input. Clearing
    // captures + disabling the global manager fully hands the keyboard back
    // to the browser. We restore both on close.
    const kb = this.input?.keyboard;
    if (kb) {
      kb.enabled = false;
      kb.clearCaptures?.();
      if (kb.manager) kb.manager.enabled = false;
    }
  };

  onOverlayClose = () => {
    this.overlayOpen = false;
    const kb = this.input?.keyboard;
    if (kb) {
      kb.enabled = true;
      // Re-arm the captures we use during gameplay so arrow keys don't
      // scroll the page while the player walks around.
      kb.addCapture?.('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE,E,ENTER');
      if (kb.manager) kb.manager.enabled = true;
    }
  };

  update() {
    if (!this.player) return;
    if (this.overlayOpen) {
      this.player.setVelocity(0, 0);
      this.player.syncShadow();
      return;
    }
    updatePlayerMovement(this.player, this.inputBindings);
    this.player.syncShadow();
    this.interactions.update();
  }

  // Read the "Collisions" object layer from the .tmj and turn each rectangle
  // into a static physics body. Phaser concept: a static group is a bunch of
  // bodies that never move and the physics engine treats them as immovable
  // walls. The visible Image inside each one is invisible (alpha 0); only its
  // body matters. Using zones with manual bodies would also work but a static
  // image group is the simplest setup.
  buildCollisionsFromTiled(map) {
    const layer = map.getObjectLayer('Collisions');
    if (!layer) {
      console.warn('No "Collisions" object layer found in tilemap.');
      return;
    }

    const group = this.physics.add.staticGroup();

    // Use Rectangle game objects rather than texture-less Images. Reason:
    // StaticBody.refreshBody() reads the gameObject's display size to set
    // the body bounds — with a null texture, displayWidth defaults to ~32,
    // so every body collapsed to 32×32 regardless of the Tiled rect size.
    // Rectangle objects have a real display size matching what we asked for,
    // so the body comes out correct.
    const addRect = (x, y, w, h) => {
      if (w <= 0 || h <= 0) return;
      const rect = this.add.rectangle(x + w / 2, y + h / 2, w, h);
      rect.setVisible(false);
      this.physics.add.existing(rect, true); // true = static body
      group.add(rect);
    };

    for (const obj of layer.objects) {
      const skip = TILED_RECTS_TO_SKIP.some(
        (s) => Math.round(s.x) === Math.round(obj.x) && Math.round(s.y) === Math.round(obj.y)
      );
      if (skip) continue;
      addRect(obj.x, obj.y, obj.width, obj.height);
    }
    for (const p of COLLISION_PATCHES) addRect(p.x, p.y, p.w, p.h);

    this.physics.add.collider(this.player, group);
    this.collisionGroup = group;

    if (physicsDebug) this.physics.world.createDebugGraphic();
  }
}
