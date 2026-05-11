import Phaser from 'phaser';
import { CONFIG } from '../logic/constants.js';

export class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  create() {
    // Generate heart textures if not already created
    this.createHeartTextures();

    // Score display
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      font: '18px monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    });

    // Power-up indicator
    this.powerUpText = this.add.text(16, 42, '', {
      font: '14px monospace',
      color: '#ffff00',
      stroke: '#000000',
      strokeThickness: 2,
    });

    // Lives display (hearts)
    this.lifeIcons = [];
    this.maxLives = CONFIG.PLAYER.MAX_LIVES;
    for (let i = 0; i < this.maxLives; i++) {
      const icon = this.add.image(
        CONFIG.CANVAS_WIDTH - 20 - i * 26,
        20,
        'heart_full'
      );
      icon.setScale(1);
      if (i >= CONFIG.PLAYER.INITIAL_LIVES) {
        icon.setTexture('heart_empty');
      }
      this.lifeIcons.push(icon);
    }

    // Listen to GameScene events
    const gameScene = this.scene.get('GameScene');
    gameScene.events.on('scoreChanged', this.updateScore, this);
    gameScene.events.on('livesChanged', this.updateLives, this);
    gameScene.events.on('powerUpActive', this.showPowerUp, this);
    gameScene.events.on('powerUpExpired', this.hidePowerUp, this);
  }

  createHeartTextures() {
    if (this.textures.exists('heart_full')) return;

    // Full heart (red)
    const fullGraphics = this.make.graphics({ x: 0, y: 0, add: false });
    fullGraphics.fillStyle(0xff2255, 1);
    this.drawHeart(fullGraphics, 10, 10, 8);
    fullGraphics.generateTexture('heart_full', 20, 20);
    fullGraphics.destroy();

    // Empty heart (dark outline)
    const emptyGraphics = this.make.graphics({ x: 0, y: 0, add: false });
    emptyGraphics.fillStyle(0x333333, 0.5);
    this.drawHeart(emptyGraphics, 10, 10, 8);
    emptyGraphics.generateTexture('heart_empty', 20, 20);
    emptyGraphics.destroy();
  }

  drawHeart(graphics, cx, cy, size) {
    // Draw a heart shape using bezier-like curves approximated with arcs
    const s = size;
    graphics.fillCircle(cx - s * 0.3, cy - s * 0.2, s * 0.45);
    graphics.fillCircle(cx + s * 0.3, cy - s * 0.2, s * 0.45);
    // Triangle bottom
    graphics.fillTriangle(
      cx - s * 0.7, cy,
      cx + s * 0.7, cy,
      cx, cy + s * 0.7
    );
  }

  updateScore(score) {
    this.scoreText.setText(`Score: ${score}`);
  }

  updateLives(lives) {
    this.lifeIcons.forEach((icon, index) => {
      if (index < lives) {
        icon.setTexture('heart_full');
      } else {
        icon.setTexture('heart_empty');
      }
    });
  }

  showPowerUp(type) {
    if (type === 'rapid_fire') {
      this.powerUpText.setText('⚡ RAPID FIRE');
    }
  }

  hidePowerUp() {
    this.powerUpText.setText('');
  }
}
