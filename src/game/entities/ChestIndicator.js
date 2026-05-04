import Phaser from 'phaser';

// A floating "!" with a soft gold glow that bobs above the chest. Drawn only
// while the chest hasn't been opened. Three concurrent tweens give it a
// life-of-its-own feel without needing a particle system:
//   1. Vertical bob (yoyo)
//   2. Scale + alpha pulse on the glow
//   3. A faint outer halo that breathes more slowly than the glow
//
// Built as a Container so all parts move/destroy together.

export class ChestIndicator {
  constructor(scene, x, y) {
    this.scene = scene;
    this.baseY = y;

    this.container = scene.add.container(x, y).setDepth(900);

    // Outer halo — large soft gold disk, subtle.
    this.halo = scene.add.graphics();
    this.halo.fillStyle(0xf0c060, 0.18);
    this.halo.fillCircle(0, 0, 22);
    this.container.add(this.halo);

    // Inner glow — brighter, smaller, pulses in counterpoint to the halo.
    this.glow = scene.add.graphics();
    this.glow.fillStyle(0xffe080, 0.55);
    this.glow.fillCircle(0, 0, 12);
    this.container.add(this.glow);

    // Exclamation mark itself — Cinzel-ish look via Phaser's bitmap font fallback.
    this.mark = scene.add.text(0, 0, '!', {
      fontFamily: 'Cinzel, Georgia, serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#fff5d0',
      stroke: '#3a2210',
      strokeThickness: 3,
    }).setOrigin(0.5, 0.55);
    this.container.add(this.mark);

    // Vertical bob.
    this.bobTween = scene.tweens.add({
      targets: this.container,
      y: y - 5,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Inner glow pulse — opacity + scale.
    this.pulseTween = scene.tweens.add({
      targets: this.glow,
      alpha: { from: 0.55, to: 0.9 },
      scale: { from: 1, to: 1.25 },
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Outer halo — slower breath, offset phase.
    this.haloTween = scene.tweens.add({
      targets: this.halo,
      alpha: { from: 0.18, to: 0.4 },
      scale: { from: 0.9, to: 1.4 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  // Soft fade + pop, then destroy. Used when the chest is opened.
  hide() {
    if (this.destroyed) return;
    this.destroyed = true;

    [this.bobTween, this.pulseTween, this.haloTween].forEach((t) => t?.stop());

    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      scale: 1.6,
      duration: 360,
      ease: 'Quad.easeOut',
      onComplete: () => this.container?.destroy(),
    });
  }
}
