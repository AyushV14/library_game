import Phaser from 'phaser';

// Phaser concept note: a "spritesheet" in Phaser is just an image plus a frame
// grid. Phaser slices it lazily — getting the grid right is purely a data config:
// { frameWidth, frameHeight, margin, spacing }. Nothing about the PNG itself
// changes. This scene lets us tune those numbers live and confirm each cell
// isolates exactly one character frame.

const SHEET_KEY = 'character_sheet';
const PREVIEW_FRAMES_KEY = 'character_preview';

export class SpriteCalibrationScene extends Phaser.Scene {
  constructor() {
    super('SpriteCalibrationScene');
  }

  preload() {
    // Load as a plain image so we can draw it ourselves with overlaid grid.
    this.load.image(SHEET_KEY, '/assets/character/SpriteSheet.png');
  }

  create() {
    // Discovered via pixel-scan of SpriteSheet.png: cells are 23×36 with no
    // margin/spacing. 9 rows × 9 cols = 81 frames. The readme claimed 8 rows
    // (8 directions) but the file actually has 9 — likely an extra direction
    // or duplicate. We'll figure out which rows we need in the next step.
    this.params = { frameWidth: 23, frameHeight: 36, margin: 0, spacing: 0 };
    this.previewRow = 0;
    this.previewCol = 0;

    const sheet = this.textures.get(SHEET_KEY).getSourceImage();
    this.sheetW = sheet.width;
    this.sheetH = sheet.height;

    const sheetScale = 3;
    this.sheetX = 20;
    this.sheetY = 80;

    this.add.image(this.sheetX, this.sheetY, SHEET_KEY)
      .setOrigin(0, 0)
      .setScale(sheetScale);

    this.sheetScale = sheetScale;
    this.gridGraphics = this.add.graphics();
    this.previewImage = this.add.image(0, 0, SHEET_KEY).setVisible(false);

    this.headerText = this.add.text(20, 10, '', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#f5e9d3',
      backgroundColor: '#1a1410',
      padding: { x: 6, y: 4 },
    });

    this.helpText = this.add.text(20, this.sheetY + this.sheetH * sheetScale + 12,
      'Q/A: frameWidth ±   W/S: frameHeight ±   E/D: margin ±   R/F: spacing ±\n' +
      'Arrows: select row/col for preview (drawn on right at 6x)',
      { fontFamily: 'monospace', fontSize: '11px', color: '#c8a26a' }
    );

    this.input.keyboard.on('keydown', (ev) => this.onKey(ev));
    this.redraw();
  }

  onKey(ev) {
    const k = ev.key.toLowerCase();
    const p = this.params;
    if (k === 'q') p.frameWidth--;
    else if (k === 'a') p.frameWidth++;
    else if (k === 'w') p.frameHeight--;
    else if (k === 's') p.frameHeight++;
    else if (k === 'e') p.margin = Math.max(0, p.margin - 1);
    else if (k === 'd') p.margin++;
    else if (k === 'r') p.spacing = Math.max(0, p.spacing - 1);
    else if (k === 'f') p.spacing++;
    else if (ev.key === 'ArrowLeft') this.previewCol = Math.max(0, this.previewCol - 1);
    else if (ev.key === 'ArrowRight') this.previewCol++;
    else if (ev.key === 'ArrowUp') this.previewRow = Math.max(0, this.previewRow - 1);
    else if (ev.key === 'ArrowDown') this.previewRow++;
    else return;
    this.redraw();
  }

  redraw() {
    const { frameWidth, frameHeight, margin, spacing } = this.params;
    const cols = Math.floor((this.sheetW - margin + spacing) / (frameWidth + spacing));
    const rows = Math.floor((this.sheetH - margin + spacing) / (frameHeight + spacing));

    this.headerText.setText(
      `frameWidth=${frameWidth}  frameHeight=${frameHeight}  margin=${margin}  spacing=${spacing}` +
      `   →  ${cols} cols × ${rows} rows  (target: 9 × 9)` +
      `   |   preview: row=${this.previewRow} col=${this.previewCol}`
    );

    const g = this.gridGraphics;
    g.clear();
    g.lineStyle(1, 0x00ff88, 0.85);

    const sx = this.sheetX;
    const sy = this.sheetY;
    const sc = this.sheetScale;

    for (let c = 0; c < cols; c++) {
      const x = sx + (margin + c * (frameWidth + spacing)) * sc;
      g.strokeRect(x, sy + margin * sc, frameWidth * sc, rows * (frameHeight + spacing) * sc - spacing * sc);
    }
    for (let r = 0; r < rows; r++) {
      const y = sy + (margin + r * (frameHeight + spacing)) * sc;
      g.strokeRect(sx + margin * sc, y, cols * (frameWidth + spacing) * sc - spacing * sc, frameHeight * sc);
    }

    // Highlight the selected preview cell in red on the sheet.
    g.lineStyle(2, 0xff3344, 1);
    const hx = sx + (margin + this.previewCol * (frameWidth + spacing)) * sc;
    const hy = sy + (margin + this.previewRow * (frameHeight + spacing)) * sc;
    g.strokeRect(hx, hy, frameWidth * sc, frameHeight * sc);

    // Render an enlarged preview of the selected cell on the right.
    this.renderPreview();
  }

  renderPreview() {
    if (this.textures.exists(PREVIEW_FRAMES_KEY)) {
      this.textures.remove(PREVIEW_FRAMES_KEY);
    }
    const { frameWidth, frameHeight, margin, spacing } = this.params;
    this.textures.addSpriteSheet(PREVIEW_FRAMES_KEY, this.textures.get(SHEET_KEY).getSourceImage(), {
      frameWidth, frameHeight, margin, spacing,
    });

    const cols = Math.floor((this.sheetW - margin + spacing) / (frameWidth + spacing));
    const frameIndex = this.previewRow * cols + this.previewCol;

    const previewX = this.sheetX + this.sheetW * this.sheetScale + 40;
    const previewY = this.sheetY;
    const previewScale = 6;

    this.previewImage.setTexture(PREVIEW_FRAMES_KEY, frameIndex)
      .setOrigin(0, 0)
      .setPosition(previewX, previewY)
      .setScale(previewScale)
      .setVisible(true);

    if (this.previewBorder) this.previewBorder.destroy();
    this.previewBorder = this.add.graphics();
    this.previewBorder.lineStyle(1, 0xff3344, 1);
    this.previewBorder.strokeRect(previewX, previewY, frameWidth * previewScale, frameHeight * previewScale);

    if (this.previewLabel) this.previewLabel.destroy();
    this.previewLabel = this.add.text(previewX, previewY + frameHeight * previewScale + 8,
      `frame index ${frameIndex}\n(row ${this.previewRow}, col ${this.previewCol})`,
      { fontFamily: 'monospace', fontSize: '11px', color: '#f5e9d3' }
    );
  }
}
