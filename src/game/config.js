import Phaser from 'phaser';
import { LibraryScene } from './scenes/LibraryScene.js';
import { SpriteCalibrationScene } from './scenes/SpriteCalibrationScene.js';

// Match the Tiled map dimensions (23×26 tiles @ 24px) so the entire library
// is visible at once. No camera follow needed — the player roams within the view.
export const GAME_WIDTH = 552;
export const GAME_HEIGHT = 624;

// Append ?debug=sprite to the URL to launch the calibration scene instead.
const debugMode = new URLSearchParams(window.location.search).get('debug');
const useSpriteDebug = debugMode === 'sprite';

const debugDims = { width: 1100, height: 700 };

export const phaserConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: useSpriteDebug ? debugDims.width : GAME_WIDTH,
  height: useSpriteDebug ? debugDims.height : GAME_HEIGHT,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#1a1410',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: 0 }, debug: false },
  },
  scene: [useSpriteDebug ? SpriteCalibrationScene : LibraryScene],
};
