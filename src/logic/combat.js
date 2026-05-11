/**
 * Determine if an entity can fire based on cooldown.
 * @param {number} lastFireTime - Timestamp of last fire (ms)
 * @param {number} currentTime - Current timestamp (ms)
 * @param {number} cooldown - Minimum time between shots (ms)
 * @returns {boolean} True if enough time has elapsed to fire again
 */
export function canFire(lastFireTime, currentTime, cooldown) {
  return (currentTime - lastFireTime) >= cooldown;
}

/**
 * Determine if player should take damage (not invulnerable).
 * @param {boolean} isInvulnerable - Whether player is currently invulnerable
 * @returns {boolean} True if damage should be applied
 */
export function shouldTakeDamage(isInvulnerable) {
  return !isInvulnerable;
}

/**
 * Calculate new lives after taking damage.
 * @param {number} currentLives - Current number of lives
 * @returns {number} New lives count (minimum 0)
 */
export function applyDamage(currentLives) {
  return Math.max(0, currentLives - 1);
}

/**
 * Check if game should end.
 * @param {number} lives - Current lives
 * @returns {boolean} True if lives have reached zero
 */
export function isGameOver(lives) {
  return lives <= 0;
}
