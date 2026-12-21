# s01 — The animator studio

Status: **v1 built (2026-07-11), awaiting Matt's manual pass.** Decisions made
while building are recorded in "Decisions" at the bottom; the acceptance
checklist below is the manual pass.

## Why

The reboot's #1 bottleneck is SVG asset/animation creation (docs/13). The
pipeline is procedural code, iterated by Matt giving feedback to the LLM —
so the tool we need is not an editor but a **review harness**: a place
where every asset can be viewed in isolation, its behaviors triggered on
demand, its parameters adjusted live, and any exact state shared back as
feedback ("look at `?asset=octopus&anim=greet&light=3` — the far arm pops").
Think **Storybook, but for creatures**. It also becomes the natural
regression checklist for manual testing, and it drives the
character-parameter-record convention the paper-doll system needs.

Matt's original framing (docs/12) said "no need to edit in this view" —
superseded by conversation: Matt already tunes constants by hand, so
**live knobs that write back to savable records are in scope**. He has
explicitly invited XY-reframes on this spec; improve it where you see a
better shape, and note what you changed.

## Shape

- **Separate entry point**: `studio.html` + `js/studio/` importing the
  existing modules (eel, critters, water, sparkles, hearts, food, tuning).
  Zero studio code in the game's load path; the game must be bit-identical
  in behavior. No build step, vanilla ES modules, same as everything else.
- **Desktop-first dev tool.** Mobile shouldn't crash but isn't a target.
  Perf rules are relaxed here (it's a workbench, not the game) — but note
  in the UI when something would exceed game budgets.
- Where a module doesn't expose what the studio needs (instantiating one
  critter directly, forcing a behavior state), prefer **small additive
  exports** over restructuring. `tests/run.sh` green throughout.

## Features — v1

1. **Gallery**: a list of every reviewable asset — the eel, each critter
   species, wig, hearts, sparkles/fairies, food items, kelp types.
   Selecting one instantiates it alone in a viewport over the water
   backdrop.
2. **Behavior triggers**: per-asset buttons for its states (idle swim,
   dart, greet response, startle, follow, eat, flare reaction…). Needs a
   small per-asset adapter registry (`js/studio/adapters/`) mapping
   display name → setup/trigger functions. Adapters are the only per-asset
   studio code; keep them thin.
3. **Time controls**: pause, slow-motion (0.1×/0.25×/0.5×), frame-step.
   These matter most for animation feedback — build them early.
4. **Live parameter knobs**: sliders/inputs generated from the asset's
   parameter record; edits apply live. A **"copy record"** button exports
   current values as a paste-ready JS/JSON snippet. Where an asset still
   uses top-of-file constants instead of a record, the adapter may expose
   a curated subset — full record migration is opportunistic, per asset,
   not a precondition.
5. **Environment controls**: light level / veil state and palette
   selection (from tuning.js), backdrop on/off, camera zoom. An asset
   reviewed only in bright water ships veil/darkness bugs — this toggle is
   load-bearing, not a nicety.
6. **URL-addressable state**: asset, behavior, light, speed, and (where
   practical) knob overrides encoded in query params, so any state can be
   pasted into a feedback message. House precedent: the progression
   preview params.

## v2 candidates (do not build in v1)

- Side-by-side A/B of two parameter records (paper-doll variant compare).
- Reference-image slot (photo beside/behind the viewport).
- Onion-skin ghosting of recent frames.
- A "new species" scaffold generator once the record convention is firm.

## Character parameter records (the data model this drives)

Direction from docs/13: a species = a generator function + a record —
spine length/segment count, width profile, palette, pattern params,
accessory anchor points. The wig is the prototype accessory (spine-anchored,
own physics). The studio should establish the record convention with the
eel + one or two critters, then grow it asset-by-asset. Records live near
their species code; the studio reads/writes them via the adapters.

## Acceptance (Matt's manual checklist ships with the PR)

- Open `studio.html`: gallery renders, eel idles in the viewport.
- Trigger at least: eel greet, eel flare, one critter's greet-response,
  octopus startle.
- Slow-mo + frame-step work; wiggle looks right stepped frame by frame.
- Drag a wig knob → visible live change; "copy record" round-trips.
- Veil toggle: view the same asset at bright / mid / deep light.
- Copy the URL, open in a new tab → identical state.
- `tests/run.sh` green; the game itself unchanged.

## Decisions (v1, 2026-07-11)

The open choices, resolved while building:

- **Panel layout**: a fixed right-side panel (`studio.css`) floating over the
  game's own fullscreen layer stack — the stage IS the game's DOM (docs/04),
  so nothing fights the engine's window-size assumptions. `#studio-panel
  [hidden]` has its display guard.
- **Knob-override URL encoding**: full values, not presets — one `k=` param of
  comma-joined `recordId.dotted.path=value` pairs, encoding only diffs from
  the record's baseline so shared URLs stay short. The five progression axes
  ride the game's existing preview params (`?light=…`), which `progress.js`
  already parses on any page — the env sliders just write `progress.override`.
- **Record convention established by**: the eel (`EEL_REC` in `js/eel.js` —
  wave/wiggle + wig feel constants migrated to an exported record read
  per-frame, so knobs land live) and the roamer trio (`ROAMERS` in
  `js/critters.js` was already the paper-doll record shape; now exported).
  Octopus/jelly/etc. migrate opportunistically, per asset.
- **Isolation** (additive, game-default unchanged): `Critters.ambient` and
  `Food.ambient` flags (false in the studio = no tensor/Poisson spawns);
  subjects are placed through the real per-species spawners.
- **Honest triggers**: greet responses go through `critters.respond()`; the
  octopus startle / fish flee run the shipping proximity checks — the real
  eel darts past the subject, primed to speed, then parks offstage (~2400 px
  left of the scene). `EEL_HEART` moved from main.js to tuning.js so both
  entry points emit the same greet signature.
- **Time**: pause / 0.1× / 0.25× / 0.5× / 1× + frame-step (space / `.`);
  `speed=0` in a URL means paused. The camera eases in real time so pan/zoom
  stay alive while the sim is frozen.
- **Budget notes**: v1 carries a static "workbench, not the game" footnote
  only; per-knob budget warnings can come with v2 if wanted.
- Tests: `tests/check-studio.mjs` (registry coverage, record-migration guard,
  live-knob proof, ambient switches, adapter triggers, codec round-trips);
  `tests/run.sh` syntax pass now walks `js/` recursively.

Known v1 gaps (deliberate, revisit on feedback): "kelp types" is one
kelp-forest backdrop preset (LIFE/LIGHT sliders do the varying — per-type
isolation needs water.js surgery); the seahorse pair vignette and the minnow
feast aren't triggerable yet; boost/flare holds pin their stamina full while
held (release to review drain/ease-out).
