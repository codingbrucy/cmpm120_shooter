import { CONFIG } from './constants.js';

/**
 * Predefined wave definitions.
 * Each wave is an array of enemy descriptors.
 */
const WAVES = [
  // Wave 1: 5 yellow ducks in a line, linear descent
  {
    enemies: [
      { type: 'yellow', spawnX: 120, spawnY: -40, pathType: 'linear', pathParams: { endX: 120, endY: 750 } },
      { type: 'yellow', spawnX: 240, spawnY: -40, pathType: 'linear', pathParams: { endX: 240, endY: 750 } },
      { type: 'yellow', spawnX: 360, spawnY: -40, pathType: 'linear', pathParams: { endX: 360, endY: 750 } },
      { type: 'yellow', spawnX: 480, spawnY: -40, pathType: 'linear', pathParams: { endX: 480, endY: 750 } },
      { type: 'yellow', spawnX: 600, spawnY: -40, pathType: 'linear', pathParams: { endX: 600, endY: 750 } },
    ],
  },
  // Wave 2: 3 yellow + 2 brown ducks, mixed paths
  {
    enemies: [
      { type: 'yellow', spawnX: 150, spawnY: -40, pathType: 'linear', pathParams: { endX: 150, endY: 720 } },
      { type: 'yellow', spawnX: 360, spawnY: -40, pathType: 'linear', pathParams: { endX: 360, endY: 720 } },
      { type: 'yellow', spawnX: 570, spawnY: -40, pathType: 'linear', pathParams: { endX: 570, endY: 720 } },
      { type: 'brown', spawnX: 240, spawnY: -60, pathType: 'sinusoidal', pathParams: { amplitude: 80, frequency: 2, descentDistance: 780 } },
      { type: 'brown', spawnX: 480, spawnY: -60, pathType: 'sinusoidal', pathParams: { amplitude: 80, frequency: 2, descentDistance: 780 } },
    ],
  },
  // Wave 3: 2 yellow + 4 brown ducks, more sinusoidal
  {
    enemies: [
      { type: 'yellow', spawnX: 180, spawnY: -40, pathType: 'linear', pathParams: { endX: 300, endY: 750 } },
      { type: 'yellow', spawnX: 540, spawnY: -40, pathType: 'linear', pathParams: { endX: 420, endY: 750 } },
      { type: 'brown', spawnX: 100, spawnY: -50, pathType: 'sinusoidal', pathParams: { amplitude: 100, frequency: 3, descentDistance: 800 } },
      { type: 'brown', spawnX: 280, spawnY: -70, pathType: 'sinusoidal', pathParams: { amplitude: 70, frequency: 2, descentDistance: 800 } },
      { type: 'brown', spawnX: 460, spawnY: -50, pathType: 'sinusoidal', pathParams: { amplitude: 90, frequency: 2.5, descentDistance: 800 } },
      { type: 'brown', spawnX: 620, spawnY: -70, pathType: 'sinusoidal', pathParams: { amplitude: 80, frequency: 3, descentDistance: 800 } },
    ],
  },
];

/**
 * Check if all enemies in a list are inactive (wave cleared).
 * @param {Array<{active: boolean}>} enemies
 * @returns {boolean}
 */
export function isWaveCleared(enemies) {
  if (!enemies || enemies.length === 0) return true;
  return enemies.every((e) => !e.active);
}

export class WaveManager {
  constructor() {
    this.currentWave = 0;
  }

  /**
   * Get the wave definition for a given wave number.
   * Cycles through defined waves if waveNumber exceeds available definitions.
   * @param {number} waveNumber - 0-indexed wave number
   * @returns {object} Wave definition with enemies array
   */
  getWaveDefinition(waveNumber) {
    const index = waveNumber % WAVES.length;
    return WAVES[index];
  }

  /**
   * Get the number of enemies in a wave definition.
   * @param {object} waveDefinition
   * @returns {number}
   */
  getEnemyCount(waveDefinition) {
    if (!waveDefinition || !waveDefinition.enemies) return 0;
    return waveDefinition.enemies.length;
  }

  /**
   * Advance to the next wave and return the new wave number.
   * @returns {number} New current wave number
   */
  nextWave() {
    this.currentWave += 1;
    return this.currentWave;
  }

  /**
   * Reset wave manager to initial state.
   */
  reset() {
    this.currentWave = 0;
  }

  /**
   * Get current wave number.
   * @returns {number}
   */
  getCurrentWaveNumber() {
    return this.currentWave;
  }
}
