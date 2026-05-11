import { CONFIG } from './constants.js';

/**
 * Get point value for a given enemy type.
 * @param {'yellow' | 'brown'} enemyType
 * @returns {number}
 */
export function getPointsForType(enemyType) {
  if (enemyType === 'yellow') return CONFIG.ENEMY.YELLOW.POINTS;
  if (enemyType === 'brown') return CONFIG.ENEMY.BROWN.POINTS;
  return 0;
}

/**
 * Calculate new score after destroying an enemy.
 * @param {number} currentScore - Current score (non-negative integer)
 * @param {'yellow' | 'brown'} enemyType - Type of enemy destroyed
 * @returns {number} Updated score
 */
export function calculateScore(currentScore, enemyType) {
  return currentScore + getPointsForType(enemyType);
}
