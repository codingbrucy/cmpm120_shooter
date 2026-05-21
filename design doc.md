# Airplanes vs Ducks — Design Document

**Author:** Bruce Ning

## Description of Game and Theme

*Airplanes vs Ducks* is a vertically-scrolling fixed-shooter gallery game in the spirit of *Galaga* and *1942*, but with a lighthearted barnyard-meets-aviation theme. The player pilots a small propeller airplane defending the skies from waves of mischievous ducks who have learned to dive-bomb aircraft and spit projectiles back at the pilot. The mood is cartoonish and playful — bright pixel-art skies, quacking enemies, and a plucky little plane darting back and forth at the bottom of the screen.

Narratively, the game frames the player as a rookie pilot earning their wings by clearing wave after wave of increasingly clever flocks. Yellow ducks are the common rank-and-file: slow, predictable, and easy to pick off. Brown ducks are the veteran troublemakers: faster, more aggressive, and weave in sinusoidal patterns that make them tricky to line up. The pilot must survive as long as possible, racking up points and collecting power-ups dropped by downed ducks.

## Asset Packs

**Artwork (Kenney):**
- **Kenney Pixel Shmup** — used for the player's airplane sprite and projectile sprites (bullets fired upward by the player).
- **Kenney Shooting Gallery** — used for the duck enemy sprites (yellow and brown variants), HUD heart icons for the lives display, and incidental UI elements.

**Audio:**
- Kenney's free SFX packs (e.g., *Kenney Interface Sounds* and *Kenney Impact Sounds*) for shooting, hits, explosions, power-up pickups, and UI clicks.
- Background music will be a looping royalty-free chiptune track (Kenney *Music Loops* pack or a CC0 alternative from OpenGameArt) to fit the cheerful pixel-art tone.

**Manually-created assets:**
- A simple scrolling cloud/sky background tile (a couple of soft white cloud blobs on a blue gradient) to give a sense of motion behind the static gallery action.
- A small "rapid fire" power-up icon (a stylized lightning bolt) since neither Kenney pack has one that matches the aesthetic exactly.


## Wave Description

A typical wave begins with a 2-second pause showing the wave number, then a fixed group of enemies spawn just above the top edge of the screen. Wave 1 sends five yellow ducks descending in a straight line; Wave 2 mixes three yellow ducks with two brown sinusoidal weavers; Wave 3 escalates to a 2-yellow / 4-brown formation with steeper weaves. While descending, each duck fires periodic projectiles downward at the player. The wave ends when every duck has been destroyed or has flown off the bottom of the screen, at which point the wave counter advances and a new formation spawns after a short pause. The wave list cycles, so once Wave 3 clears the game returns to Wave 1 (with the player's score and lives intact), allowing endless play with steadily increasing pressure as the player gets deeper.

## Scoring System

- **Yellow Duck destroyed:** +100 points
- **Brown Duck destroyed:** +250 points (worth more because they're faster and weave unpredictably)
- Points are only awarded when an enemy is hit by a player projectile; ducks that fly off the bottom of the screen award nothing.
- The score persists across waves and is only reset when the player loses all lives and restarts the game from the Game Over screen.

## Health System

- The player begins each run with **3 hearts** (lives), with a hard maximum of **5 hearts**.
- The player **loses one heart** when:
  - Hit by an enemy projectile, OR
  - Collides directly with an enemy duck.
- On taking damage, the player becomes **invulnerable for 2 seconds** (sprite flashes) to prevent multi-hit chains from the same swarm.
- The player **gains one heart** by picking up a **Health power-up** (drops from a destroyed duck with a small random chance), up to the 5-heart cap.
- When hearts reach 0, the game transitions to the **Game Over** scene.

## Level Reset

When all enemies in a wave have been destroyed or have exited the screen, the `WaveManager` increments the wave counter and a 2-second "Wave Cleared" pause plays before the next formation spawns. The player keeps their current score, lives, and any active power-ups during this transition — only the enemy group is reset. If the player loses their final heart, the entire run resets: the Game Over scene displays the final score and a prompt to restart, and pressing the restart key reinitializes the `GameScene` from scratch (score back to 0, lives back to 3, wave counter back to 0, all power-ups cleared). The wave list cycles indefinitely, so reaching the end of the defined waves simply loops back to Wave 1 without ending the run.

## Bonus Element Features

- **Power-up drops:** Destroyed ducks have a ~15% chance to drop a power-up that falls toward the player. Two types:
  - **Health (+1 heart)** — restores one heart up to the max of 5.
  - **Rapid Fire** — temporarily reduces the player's fire cooldown from 300ms to 120ms for 5 seconds.
- **Multiple enemy movement patterns** — linear vs. sinusoidal paths, fulfilling the "varied enemy behavior" bonus.
- **Scrolling parallax background** — a slow-moving cloud layer behind the action to add visual depth.
- **Wave-cleared banner + sound cue** — small polish element giving feedback between waves.
