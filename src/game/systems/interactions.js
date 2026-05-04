import { INTERACTION_ZONES } from '../interactionZones.js';
import { eventBus } from '../eventBus.js';
import { FRAME_HEIGHT, PLAYER_SCALE } from '../entities/Player.js';

// The interaction system runs every frame. It keeps track of which zone
// (if any) the player is standing inside, shows a "Press E" prompt above
// the player while in range, and emits an `interact` event on E press.
//
// Zones are simple AABBs in tilemap coords. We test the player's *feet*
// position (the bottom-center of the sprite) since that's what visually
// reads as "where they are standing".

export function createInteractionSystem(scene, player) {
  const promptText = scene.add.text(0, 0, '', {
    fontFamily: 'Georgia, serif',
    fontSize: '11px',
    color: '#f5e9d3',
    backgroundColor: 'rgba(40, 26, 16, 0.92)',
    padding: { x: 6, y: 3 },
  })
    .setOrigin(0.5, 1)
    .setDepth(2000)
    .setVisible(false);

  // Optional debug rendering — yellow rectangles for each zone.
  const debugZones = new URLSearchParams(window.location.search).get('debug') === 'zones'
    || new URLSearchParams(window.location.search).get('debug') === 'physics';
  if (debugZones) {
    const g = scene.add.graphics();
    g.lineStyle(1, 0xffcc33, 0.9);
    for (const z of INTERACTION_ZONES) g.strokeRect(z.x, z.y, z.w, z.h);
  }

  let activeZone = null;

  const fire = (event) => {
    if (scene.overlayOpen) return;
    if (!activeZone) return;
    // Stop the same keystroke from leaking into the React input that's about
    // to mount (e.g. typing "e" into the search field as soon as it opens).
    event?.preventDefault?.();
    eventBus.emit('interact', { id: activeZone.id, label: activeZone.label });
  };
  scene.input.keyboard.on('keydown-E', fire);
  scene.input.keyboard.on('keydown-ENTER', fire);

  return {
    update() {
      const feetX = player.x;
      const feetY = player.y + (FRAME_HEIGHT * PLAYER_SCALE) / 2 - 2;

      activeZone = null;
      for (const z of INTERACTION_ZONES) {
        if (feetX >= z.x && feetX <= z.x + z.w && feetY >= z.y && feetY <= z.y + z.h) {
          activeZone = z;
          break;
        }
      }

      if (activeZone) {
        promptText.setText(`Press E — ${activeZone.label}`);
        promptText.setPosition(player.x, player.y - (FRAME_HEIGHT * PLAYER_SCALE) / 2 - 4);
        promptText.setVisible(true);
      } else {
        promptText.setVisible(false);
      }
    },
  };
}
