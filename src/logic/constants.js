export const CONFIG = {
  CANVAS_WIDTH: 720,
  CANVAS_HEIGHT: 960,

  PLAYER: {
    SPEED: 200,                      // pixels per second
    Y_POSITION: 880,                 // fixed Y near bottom
    FIRE_COOLDOWN: 300,              // ms between shots
    FIRE_COOLDOWN_POWERED: 120,      // ms between shots when powered up
    INVULNERABILITY_DURATION: 2000,  // ms
    INITIAL_LIVES: 3,
    MAX_LIVES: 5,                    // maximum hearts
  },

  PROJECTILE: {
    PLAYER_SPEED: -400,   // pixels/sec (negative = upward)
    ENEMY_SPEED: 200,     // pixels/sec (positive = downward)
  },

  ENEMY: {
    YELLOW: {
      SPEED: 60,            // path traversal speed (pixels/sec)
      FIRE_COOLDOWN: 2500,  // ms between shots
      POINTS: 100,
    },
    BROWN: {
      SPEED: 90,            // path traversal speed (pixels/sec)
      FIRE_COOLDOWN: 1500,  // ms between shots
      POINTS: 250,
      AMPLITUDE: 60,        // sinusoidal wave amplitude (pixels)
      FREQUENCY: 2,         // oscillations per path length
    },
  },

  WAVE: {
    LEVEL_CLEAR_PAUSE: 2000,  // ms between waves
  },

  POWERUP: {
    DROP_CHANCE: 0.15,          // 15% chance an enemy drops something
    HEALTH_WEIGHT: 0.4,        // 40% of drops are health
    RAPID_FIRE_WEIGHT: 0.6,    // 60% of drops are rapid fire
    FALL_SPEED: 120,            // pixels/sec downward
    RAPID_FIRE_DURATION: 5000,  // ms of rapid fire effect
  },
};
