import Phaser from 'phaser';
import { CONFIG } from '../logic/constants.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  init(data) {
    this.finalScore = data.score || 0;
  }

  create() {
    const centerX = CONFIG.CANVAS_WIDTH / 2;
    const centerY = CONFIG.CANVAS_HEIGHT / 2;

    // Game Over text
    this.add.text(centerX, centerY - 80, 'GAME OVER', {
      font: '48px monospace',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Final score
    this.add.text(centerX, centerY, `Score: ${this.finalScore}`, {
      font: '24px monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    // Restart prompt
    const restartText = this.add.text(centerX, centerY + 80, 'Press SPACE to restart', {
      font: '18px monospace',
      color: '#aaaaaa',
    }).setOrigin(0.5);

    // Blink the restart text
    this.tweens.add({
      targets: restartText,
      alpha: 0.3,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // Listen for restart
    this.input.keyboard.once('keydown-SPACE', () => {
      this.scene.stop('GameOverScene');
      this.scene.start('GameScene');
      this.scene.start('UIScene');
    });
  }
}
