import Phaser from 'phaser';
import { phaserConfig } from './config.js';

// Phaser's Game constructor immediately creates a canvas and starts the boot
// pipeline. We don't want that until the player clicks "Start Reading", so
// the game lives behind this lazy starter. Subsequent calls return the same
// instance — there is only ever one game.
let game = null;

export function startGame() {
  if (game) return game;
  game = new Phaser.Game(phaserConfig);
  return game;
}

// Tear the game down completely so a subsequent startGame() boots fresh —
// player back at spawn, animations reset, listeners cleaned up.
export function stopGame() {
  if (!game) return;
  game.destroy(true, false);
  game = null;
}

export function isGameStarted() {
  return game !== null;
}
