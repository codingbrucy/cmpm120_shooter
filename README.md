# Airplanes vs Ducks

**Author:** Bruce Ning

## How to Run

```
npm install
npm run dev
```

## File Structure

```
index.html
src/
├── main.js              # Phaser game config + entry point
├── assets.js            # Asset key constants + file paths
├── logic/
│   ├── constants.js     # Game configuration values
│   ├── scoring.js       # Score calculation
│   ├── combat.js        # Fire cooldown, damage logic
│   └── WaveManager.js   # Wave definitions + progression
└── scenes/
    ├── BootScene.js     # Asset loading
    ├── GameScene.js     # Core gameplay
    ├── UIScene.js       # HUD (score + hearts)
    └── GameOverScene.js # Game over + restart
assets/
├── kenney_pixel-shmup/      # Player airplane + projectile sprites
└── kenney_shooting-gallery/ # Duck enemies + HUD assets
```
