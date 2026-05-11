import Phaser from 'phaser';
import { CONFIG } from '../logic/constants.js';
import { ASSETS } from '../assets.js';
import { WaveManager } from '../logic/WaveManager.js';
import { calculateScore } from '../logic/scoring.js';
import { canFire } from '../logic/combat.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    // Dynamic scrolling background
    this.createBackground();

    // Game state
    this.score = 0;
    this.lives = CONFIG.PLAYER.INITIAL_LIVES;
    this.isInvulnerable = false;
    this.lastFireTime = 0;
    this.waveTransitioning = false;
    this.rapidFireActive = false;

    // Wave manager
    this.waveManager = new WaveManager();

    // Create power-up textures
    this.createPowerUpTextures();

    // Player setup
    this.player = this.physics.add.sprite(
      CONFIG.CANVAS_WIDTH / 2,
      CONFIG.PLAYER.Y_POSITION,
      ASSETS.PLAYER
    );
    this.player.setCollideWorldBounds(true);
    this.player.body.allowGravity = false;

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.fireKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Player bullets group
    this.playerBullets = this.physics.add.group({
      defaultKey: ASSETS.BULLET_PLAYER,
      maxSize: 20,
      allowGravity: false,
    });

    // Enemy bullets group
    this.enemyBullets = this.physics.add.group({
      defaultKey: ASSETS.SHOT_BROWN,
      maxSize: 30,
      allowGravity: false,
    });

    // Enemies group
    this.enemies = this.physics.add.group({
      allowGravity: false,
    });

    // Power-ups group
    this.powerUps = this.physics.add.group({
      allowGravity: false,
    });

    // Track active enemy data (type, fire timers)
    this.enemyData = new Map();

    // Collision: player bullets hit enemies
    this.physics.add.overlap(
      this.playerBullets,
      this.enemies,
      this.onBulletHitEnemy,
      null,
      this
    );

    // Collision: enemy bullets hit player
    this.physics.add.overlap(
      this.enemyBullets,
      this.player,
      this.onEnemyBulletHitPlayer,
      null,
      this
    );

    // Collision: player picks up power-ups
    this.physics.add.overlap(
      this.player,
      this.powerUps,
      this.onPlayerPickupPowerUp,
      null,
      this
    );

    // Start first wave
    this.startNextWave();
  }

  update(time, delta) {
    if (!this.player.active) return;

    const deltaSec = delta / 1000;

    // Update background
    this.updateBackground(deltaSec);

    // Player movement (horizontal only)
    if (this.cursors.left.isDown && !this.cursors.right.isDown) {
      this.player.setVelocityX(-CONFIG.PLAYER.SPEED);
    } else if (this.cursors.right.isDown && !this.cursors.left.isDown) {
      this.player.setVelocityX(CONFIG.PLAYER.SPEED);
    } else {
      this.player.setVelocityX(0);
    }

    // Enforce fixed Y position
    this.player.y = CONFIG.PLAYER.Y_POSITION;
    this.player.body.velocity.y = 0;

    // Player firing
    const cooldown = this.rapidFireActive
      ? CONFIG.PLAYER.FIRE_COOLDOWN_POWERED
      : CONFIG.PLAYER.FIRE_COOLDOWN;
    if (this.fireKey.isDown && canFire(this.lastFireTime, time, cooldown)) {
      this.firePlayerBullet();
      this.lastFireTime = time;
    }

    // Enemy firing (tweens handle movement, we just handle shooting)
    this.enemies.getChildren().forEach((enemy) => {
      if (!enemy.active) return;

      const data = this.enemyData.get(enemy);
      if (!data) return;

      if (canFire(data.lastFireTime, time, data.fireCooldown)) {
        this.fireEnemyBullet(enemy, data);
        data.lastFireTime = time;
      }
    });

    // Deactivate player bullets that leave the screen
    this.playerBullets.getChildren().forEach((bullet) => {
      if (bullet.active && bullet.y < -20) {
        bullet.setActive(false).setVisible(false);
        bullet.body.stop();
      }
    });

    // Deactivate enemy bullets that leave the screen
    this.enemyBullets.getChildren().forEach((bullet) => {
      if (bullet.active && bullet.y > CONFIG.CANVAS_HEIGHT + 20) {
        bullet.setActive(false).setVisible(false);
        bullet.body.stop();
      }
    });

    // Deactivate power-ups that leave the screen
    this.powerUps.getChildren().forEach((pu) => {
      if (pu.active && pu.y > CONFIG.CANVAS_HEIGHT + 20) {
        pu.setActive(false).setVisible(false);
        pu.body.stop();
      }
    });

    // Check if wave is cleared
    if (!this.waveTransitioning) {
      this.checkWaveCleared();
    }
  }

  firePlayerBullet() {
    const bullet = this.playerBullets.get(this.player.x, this.player.y - 20);
    if (!bullet) return;

    bullet.setActive(true).setVisible(true);
    bullet.body.enable = true;
    bullet.setVelocityY(CONFIG.PROJECTILE.PLAYER_SPEED);
    bullet.setVelocityX(0);
  }

  fireEnemyBullet(enemy, data) {
    const textureKey = data.type === 'brown' ? ASSETS.SHOT_BROWN : ASSETS.SHOT_YELLOW;
    const bullet = this.enemyBullets.get(enemy.x, enemy.y + 20, textureKey);
    if (!bullet) return;

    bullet.setActive(true).setVisible(true);
    bullet.body.enable = true;
    bullet.setVelocityY(CONFIG.PROJECTILE.ENEMY_SPEED);
    bullet.setVelocityX(0);
  }

  onBulletHitEnemy(bullet, enemy) {
    bullet.setActive(false).setVisible(false);
    bullet.body.stop();

    const data = this.enemyData.get(enemy);
    const enemyType = data ? data.type : 'yellow';

    const ex = enemy.x;
    const ey = enemy.y;

    this.deactivateEnemy(enemy);
    this.maybeDropPowerUp(ex, ey);

    this.score = calculateScore(this.score, enemyType);
    this.events.emit('scoreChanged', this.score);
  }

  onEnemyBulletHitPlayer(player, bullet) {
    bullet.setActive(false).setVisible(false);
    bullet.body.stop();
    this.playerTakeDamage();
  }

  playerTakeDamage() {
    if (this.isInvulnerable) return;

    this.lives -= 1;
    this.events.emit('livesChanged', this.lives);

    if (this.lives <= 0) {
      this.gameOver();
      return;
    }

    this.startInvulnerability();
  }

  startInvulnerability() {
    this.isInvulnerable = true;

    this.tweens.add({
      targets: this.player,
      alpha: 0.3,
      duration: 150,
      yoyo: true,
      repeat: Math.floor(CONFIG.PLAYER.INVULNERABILITY_DURATION / 300) - 1,
    });

    this.time.delayedCall(CONFIG.PLAYER.INVULNERABILITY_DURATION, () => {
      this.isInvulnerable = false;
      this.player.setAlpha(1);
    });
  }

  deactivateEnemy(enemy) {
    enemy.setActive(false).setVisible(false);
    if (enemy.body) {
      enemy.body.stop();
      enemy.body.enable = false;
    }
    // Kill any tweens on this enemy
    this.tweens.killTweensOf(enemy);
    const data = this.enemyData.get(enemy);
    if (data) {
      this.enemyData.delete(enemy);
    }
  }

  maybeDropPowerUp(x, y) {
    if (Math.random() > CONFIG.POWERUP.DROP_CHANCE) return;

    const roll = Math.random();
    const type = roll < CONFIG.POWERUP.HEALTH_WEIGHT ? 'health' : 'rapid_fire';
    const textureKey = type === 'health' ? 'powerup_health' : 'powerup_rapid';

    const powerUp = this.powerUps.create(x, y, textureKey);
    powerUp.body.allowGravity = false;
    powerUp.setVelocityY(CONFIG.POWERUP.FALL_SPEED);
    powerUp.setData('type', type);
  }

  onPlayerPickupPowerUp(player, powerUp) {
    const type = powerUp.getData('type');
    powerUp.setActive(false).setVisible(false);
    powerUp.body.stop();
    powerUp.body.enable = false;

    if (type === 'health') {
      if (this.lives < CONFIG.PLAYER.MAX_LIVES) {
        this.lives += 1;
        this.events.emit('livesChanged', this.lives);
      }
    } else if (type === 'rapid_fire') {
      this.activateRapidFire();
    }
  }

  activateRapidFire() {
    this.rapidFireActive = true;
    this.events.emit('powerUpActive', 'rapid_fire');

    if (this.rapidFireTimer) {
      this.rapidFireTimer.remove();
    }

    this.rapidFireTimer = this.time.delayedCall(CONFIG.POWERUP.RAPID_FIRE_DURATION, () => {
      this.rapidFireActive = false;
      this.events.emit('powerUpExpired');
    });
  }

  createPowerUpTextures() {
    if (this.textures.exists('powerup_health')) return;

    const healthGfx = this.make.graphics({ x: 0, y: 0, add: false });
    healthGfx.fillStyle(0x22cc44, 1);
    healthGfx.fillCircle(12, 12, 11);
    healthGfx.fillStyle(0xffffff, 1);
    healthGfx.fillRect(9, 6, 6, 12);
    healthGfx.fillRect(6, 9, 12, 6);
    healthGfx.generateTexture('powerup_health', 24, 24);
    healthGfx.destroy();

    const rapidGfx = this.make.graphics({ x: 0, y: 0, add: false });
    rapidGfx.fillStyle(0xffcc00, 1);
    rapidGfx.fillCircle(12, 12, 11);
    rapidGfx.fillStyle(0x000000, 1);
    rapidGfx.fillTriangle(12, 4, 7, 13, 13, 13);
    rapidGfx.fillTriangle(11, 11, 17, 11, 12, 20);
    rapidGfx.generateTexture('powerup_rapid', 24, 24);
    rapidGfx.destroy();
  }

  checkWaveCleared() {
    const activeEnemies = this.enemies.getChildren().filter((e) => e.active);
    if (activeEnemies.length === 0) {
      this.waveTransitioning = true;
      this.time.delayedCall(CONFIG.WAVE.LEVEL_CLEAR_PAUSE, () => {
        this.waveManager.nextWave();
        this.startNextWave();
        this.waveTransitioning = false;
      });
    }
  }

  startNextWave() {
    const waveDef = this.waveManager.getWaveDefinition(this.waveManager.getCurrentWaveNumber());

    waveDef.enemies.forEach((enemyDef, index) => {
      const textureKey = enemyDef.type === 'brown' ? ASSETS.DUCK_BROWN : ASSETS.DUCK_YELLOW;
      const enemy = this.enemies.create(enemyDef.spawnX, enemyDef.spawnY, textureKey);
      enemy.body.allowGravity = false;
      enemy.body.enable = true;

      const typeConfig = enemyDef.type === 'brown' ? CONFIG.ENEMY.BROWN : CONFIG.ENEMY.YELLOW;

      // Store enemy data for firing logic
      this.enemyData.set(enemy, {
        type: enemyDef.type,
        fireCooldown: typeConfig.FIRE_COOLDOWN,
        lastFireTime: 0,
      });

      // Use Phaser tweens for path movement
      if (enemyDef.pathType === 'linear') {
        // Linear path: tween from spawn to end position
        const dx = enemyDef.pathParams.endX - enemyDef.spawnX;
        const dy = enemyDef.pathParams.endY - enemyDef.spawnY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const duration = (distance / typeConfig.SPEED) * 1000;

        this.tweens.add({
          targets: enemy,
          x: enemyDef.pathParams.endX,
          y: enemyDef.pathParams.endY,
          duration: duration,
          ease: 'Linear',
          delay: index * 150, // Stagger enemy entries
          onComplete: () => {
            // Hold at final position (enemy stays and keeps firing)
          },
        });
      } else if (enemyDef.pathType === 'sinusoidal') {
        // Sinusoidal path: tween Y downward + oscillate X with a separate tween
        const descentDistance = enemyDef.pathParams.descentDistance;
        const duration = (descentDistance / typeConfig.SPEED) * 1000;
        const amplitude = enemyDef.pathParams.amplitude || CONFIG.ENEMY.BROWN.AMPLITUDE;
        const frequency = enemyDef.pathParams.frequency || CONFIG.ENEMY.BROWN.FREQUENCY;

        // Vertical descent tween
        this.tweens.add({
          targets: enemy,
          y: enemyDef.spawnY + descentDistance,
          duration: duration,
          ease: 'Linear',
          delay: index * 150,
        });

        // Horizontal oscillation tween (yoyo back and forth)
        const oscillationDuration = duration / (frequency * 2);
        this.tweens.add({
          targets: enemy,
          x: enemyDef.spawnX + amplitude,
          duration: oscillationDuration,
          ease: 'Sine.easeInOut',
          yoyo: true,
          repeat: -1,
          delay: index * 150,
        });
      }
    });
  }

  gameOver() {
    this.tweens.killAll();
    this.player.setActive(false).setVisible(false);

    this.time.delayedCall(500, () => {
      this.scene.stop('UIScene');
      this.scene.start('GameOverScene', { score: this.score });
    });
  }

  createBackground() {
    const skyGraphics = this.add.graphics();
    skyGraphics.setDepth(-10);
    const bands = 16;
    const bandHeight = CONFIG.CANVAS_HEIGHT / bands;
    for (let i = 0; i < bands; i++) {
      const t = i / bands;
      const r = Math.floor(100 + (26 - 100) * t);
      const g = Math.floor(180 + (26 - 180) * t);
      const b = Math.floor(255 + (60 - 255) * t);
      const color = (r << 16) | (g << 8) | b;
      skyGraphics.fillStyle(color, 1);
      skyGraphics.fillRect(0, i * bandHeight, CONFIG.CANVAS_WIDTH, bandHeight + 1);
    }

    this.clouds = [];
    for (let i = 0; i < 8; i++) {
      this.spawnCloud(true);
    }
  }

  spawnCloud(randomY = false) {
    const x = Phaser.Math.Between(20, CONFIG.CANVAS_WIDTH - 20);
    const y = randomY
      ? Phaser.Math.Between(-50, CONFIG.CANVAS_HEIGHT)
      : Phaser.Math.Between(-120, -40);
    const scale = Phaser.Math.FloatBetween(0.5, 1.5);
    const speed = 20 + scale * 15;
    const alpha = 0.2 + (1 - scale / 1.5) * 0.3;

    const cloud = this.add.graphics();
    cloud.setDepth(-5);
    cloud.fillStyle(0xffffff, alpha);
    const w = 40 * scale;
    const h = 20 * scale;
    cloud.fillEllipse(0, 0, w, h);
    cloud.fillEllipse(-w * 0.3, 2, w * 0.7, h * 0.8);
    cloud.fillEllipse(w * 0.3, 2, w * 0.7, h * 0.8);
    cloud.setPosition(x, y);

    this.clouds.push({ graphic: cloud, speed, scale });
  }

  updateBackground(deltaSec) {
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const cloud = this.clouds[i];
      cloud.graphic.y += cloud.speed * deltaSec;

      if (cloud.graphic.y > CONFIG.CANVAS_HEIGHT + 60) {
        cloud.graphic.destroy();
        this.clouds.splice(i, 1);
        this.spawnCloud(false);
      }
    }
  }
}
