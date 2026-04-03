# Courier Coil

## Elevator Pitch

`Courier Coil` is a fast browser arcade game built on Snake-like movement, but with a stronger push-your-luck loop.
You play as a rogue data-serpent stealing packets from a neon grid and cashing them in at relay towers before your trail becomes impossible to manage.

The hook is simple:

- collecting packets makes you stronger and more valuable
- carrying more packets makes navigation riskier
- banking at a relay scores your haul and compresses your tail back to a safer size
- every successful delivery raises the sector threat level

This keeps the clean readability of the current Snake prototype while adding decision-making beyond "stay alive as long as possible."

## Why This Fits The Current Project

The existing codebase already has the right foundation:

- grid movement
- queued turns
- food pickup and growth
- collision rules
- pause and restart handling
- headless tests around the core simulation

That makes Snake a good prototype base, but not a strong final product on its own.
`Courier Coil` keeps the parts that already work and adds a clearer fantasy, a scoring reason to take risks, and a structure for progression.

## Player Fantasy

You are a smugglers' courier weaving through a hostile city grid.
Each run is about grabbing more stolen packets than feels safe, making it back to a relay alive, and deciding whether to push deeper for a bigger payout.

## Core Design Pillars

1. Readable at a glance: the board should be understandable in under two seconds.
2. Risk creates score: the best scores come from staying in danger longer, not from passive survival.
3. Short runs, clean restarts: a failed run should make the player want one more attempt immediately.
4. Rules first, effects second: simulation should stay easy to test even when presentation gets richer.

## Player Verbs

- move
- collect
- route
- bank
- upgrade
- survive

## Core Loop

### Moment-To-Moment Loop

1. Move through the grid and collect data packets.
2. Each packet adds score potential, increases carried payload, and lengthens the trail.
3. Decide whether to keep pushing for a higher multiplier or return to a relay tower.
4. Deliver the payload at the relay to bank points and compress the trail back to its safe core.
5. React to a harder board state as security level increases.

### Sector Loop

1. Spawn in a sector with a relay, a few static blockers, and packet spawns.
2. Complete deliveries to fill a sector quota.
3. Each delivery increases threat:
   - more blockers wake up
   - moving sentries appear
   - packet routes become tighter
4. Hit the quota to open the exit gate.
5. Pick one upgrade and move to the next sector.

### Session Loop

1. Start a run with a basic courier build.
2. Clear 3 to 5 sectors in about 8 to 12 minutes.
3. Stack temporary upgrades during the run.
4. Lose the run on collision.
5. Keep high score and unlock cosmetic or starting-loadout rewards later if we want light meta progression.

## The Main Twist

Classic Snake only asks, "How long can you last?"

`Courier Coil` asks:

- "How much can you carry before you bank?"
- "Can you route back through your own mess?"
- "Is one more packet worth the new sentry that will spawn after delivery?"

That decision point is the heart of the game and should stay visible in every build.

## Failure States

- collision with wall
- collision with your own trail
- collision with a sentry or hazard
- optional late-game failure: sector lockdown timer if pacing needs more pressure

For the first playable version, we should only ship the first three.

## Scoring And Progression

### Score Model

- each packet collected adds `payload`
- each banked delivery scores `payload x sector multiplier`
- delivering with a larger payload gives better score efficiency
- unbanked payload is lost on death

### Progression Model

Use run-based upgrades first, not permanent RPG progression.
That keeps scope small and the arcade identity clear.

Example upgrades:

- `Magnet Coil`: nearby packets drift toward the head
- `Coolant Veins`: threat rises more slowly after deliveries
- `Relay Echo`: first packet after a delivery is worth double
- `Buffer Shell`: survive one hazard hit per sector
- `Tight Corners`: slightly more forgiving turn timing

## Vertical Slice Scope

The first strong version should include only the systems needed to prove the loop:

### Must Have

- grid movement and queued turns
- packets instead of food
- relay delivery zone
- score banking
- trail compression after delivery
- sector quota
- one hazard type beyond walls and self-collision
- upgrade choice between sectors
- pause, restart, and game-over flow

### Nice To Have Later

- multiple hazard families
- alternate sector layouts
- combo deliveries
- daily challenge seed
- leaderboard or ghost replay

## Recommended Stack

Use the Game Studio default 2D path:

- `Phaser 3` for the playfield and animation layer
- `DOM UI` for HUD, pause menu, upgrade picks, and onboarding text
- plain JavaScript simulation modules so gameplay rules stay testable without rendering

The current repo's DOM-grid Snake can still serve as the logic prototype, but Phaser should be the production runtime once we move beyond planning.

## Architecture Plan

Follow a split like this:

```text
src/
  game/
    simulation/
      state.js
      systems/
        movement.js
        packets.js
        delivery.js
        hazards.js
        progression.js
      rules/
        collision.js
    content/
      sectors.js
      upgrades.js
    input/
      actions.js
      bindings.js
    assets/
      manifest.js
  phaser/
    scenes/
      BootScene.js
      MenuScene.js
      SectorScene.js
    adapters/
      sceneBridge.js
  ui/
    hud/
    overlays/
```

### State Ownership

- simulation owns snake position, payload, quota, hazards, score, and sector state
- Phaser scenes own sprites, effects, camera, and transitions
- DOM owns score readout, tutorial text, pause flow, and upgrade cards

## Input Map

- `move-up`
- `move-down`
- `move-left`
- `move-right`
- `pause`
- `confirm`
- `restart`

Keyboard should be primary.
Touch buttons can stay for mobile, just like the current prototype.

## UI Surface

Keep the board visually spare and let the HUD carry the dense information.

HUD should show:

- banked score
- current payload
- sector quota progress
- threat level
- current upgrade list or active bonuses

Overlay surfaces:

- start screen with 2-line pitch
- pause menu
- sector-clear upgrade picker
- game-over summary with best score and sector reached

## Art And Audio Direction

Start with clean abstract shapes, not character art.

- dark grid background
- bright relay towers
- packet pickups with a strong glow color
- sentries as clear geometric enemies
- restrained scanline and pulse effects

Audio target:

- one pickup sound
- one bank/delivery sound
- one failure sting
- a looping low-key synth bed

## Testing Plan

Keep the current strength of the project: headless rules tests.

Add tests for:

- delivery banking score correctly
- trail compression after delivery
- quota completion opening the exit
- hazard movement and collision
- upgrade effects changing simulation state as intended

Manual playtest checklist:

- are deliveries exciting or just mandatory chores?
- does banking happen often enough to create tension?
- does the first hazard make the board more interesting instead of just more crowded?
- can a new player understand score, payload, and quota in the first 30 seconds?

## Implementation Order

1. Refactor the current Snake logic into explicit simulation modules.
2. Add `payload`, `relay`, and `bank delivery` rules while keeping the board abstract.
3. Add trail compression and quota progression.
4. Add one hazard type, likely a simple lane patrol.
5. Add sector transitions and one upgrade choice.
6. Move rendering into Phaser once the loop feels good in tests and quick play sessions.

## Success Criteria

The concept is working if:

- players understand the bank-or-push decision quickly
- most deaths feel self-authored instead of random
- a single run produces a memorable "I got greedy" story
- the second sector already feels meaningfully harder than the first

If those things are not true, we should simplify before adding more content.
