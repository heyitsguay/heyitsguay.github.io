# The Reboot — concept & decisions (2026-07-11)

Distilled from the design conversations following Matt's direction notes in
[12-new-revamp-notes.md](12-new-revamp-notes.md). This **supersedes the
docs/11 overhaul direction** (tunnels / light management — judged not to go
far enough) and **revises docs/12's own framing in one important way**: the
goal is not to restore a diminished world, it is to **build a new one**.

Status: concept, not a spec. Items marked **(locked)** are agreed
direction; items marked *(open)* are not. Everything else is working
consensus. **All concrete mechanics named here are examples unless marked
locked** — Matt: "i'm speaking in examples, please don't overfit to their
particulars."

## Keep the engine, retire the game

**Kept** — the "engine", what makes this a reboot rather than a restart:
the SVG animation + photoreal-static-asset combo, the VFX emphasis,
procedural terrain/flora/fauna, the eel's movement feel, and the emphasis
on relationships between the Eel and NPCs.

**Retired**: the falling-food loop and the dark→vibrant *restoration*
reward arc (playtesters got dumped into a dark empty sea with no context —
only the maker knew what was coming). Also dropped **(locked)**: tunneling
as a mechanic and all deformable terrain. World edits are limited to
placing flora and items, plus a repair/build mechanic for structures with
as little crafting grind as possible.

## The story beneath (never stated in-game)

The world seemed perfect, ticking along like clockwork — but hidden deep in
the workings was a fatal flaw: the design never accounted for an unknown
force lying dormant in the world. At the grand moment everything had been
building toward, when everything should have lined up, the force surged and
the workings shattered — destroyed, irreparably. **Nobody did anything
wrong. It's not anyone's fault.** The protagonist's quest is not to put
things back together; it is to create something new while coming to terms
with the loss of everything that came before.

**Delivery rule (locked):** this is *never* explained in-game in these
terms — no clockwork cosmology, no lore naming the theme. The story is
encoded in mechanics and art direction; legible-to-everyone versions
(grief-stuck enemies etc.) were explicitly rejected as too on-the-nose.

## Surface arc

1. **The hometown** — a finite bespoke intro level: the old world at its
   peak. Beautiful, power-rich, engaging from the first second; showcases
   the aesthetic ceiling (the current game's max-level vibrancy is the
   reference point) and establishes character, world, and story.
2. **The shattering** — *played, not narrated* **(locked)**: a set piece
   where the surge destroys the old world. CA-driven destruction (see the
   growth automaton below) ideally carries much of it, 1:1 with formation —
   but it will almost certainly need additional set work behind the
   scenes; the automaton is a lever, not the whole set piece. The eel
   loses nearly everything, including power efficacy — the weak start is
   diegetic, not tutorial convention.
3. **The main world** — infinite, procedural, diminished but not drab: raw
   material, not a dimmed goal state. The goal is forming new connections
   in new places to grow a **new** world — never salvaging the old one.

## The force, surges, and manifestations

- An unknown **force** exists in the world; its **field surges**
  unpredictably. Surges destroy old-world structures and drive the game's
  chaotic hazards.
- **Manifestations** — the "enemies", examples only: player/NPC/building-
  seeking energy blobs or bolts pouring out of chaotic discharge areas;
  entity-like things that hide and pop out as the player passes. Plus the
  usual static and repeating dynamic hazards of a deft-maneuvering game.
- **Surge magnitudes**: tiers of surge size — big/medium/small, though
  never posed as such in-game — each with **distinct manifestations**,
  named in-world such that characters only ever talk about one at a time.
  Small-surge manifestations are the early game.
- **Moral register (locked): the force and its manifestations are not
  evil** — they wreak havoc all the same. Neutrality cuts both ways: a
  high-tier player still destroys seeker blobs, and it's no more good or
  bad than spraying water on a balloon to stop static shocks. The
  destroy-vs-understand distinction lives in how the player deals with the
  **sources** — and it is **not a single simple binary choice**.

## Progression — offensive diminishment, tiered endings

- The progression fantasy is **offense, not defense (locked)**: the
  capacity to diminish larger and larger surges — through destruction or
  through understanding. There is no surge-*resistance* track.
- **Two play paths, both complete games** (the design challenge: each must
  be fun, achievable, and rewarding on its own):
  - **Destruction** — a full power progression that must feel cool.
    Sketches: basic projectiles; a physics-y **axe head on a rope tied to
    the tail tip** that the eel learns to whip around in the quasi-physics
    sim; a sprint boost that shatters certain things; more, no doubt.
  - **Understanding** (higher tier) — coming to understand, redirect, and
    control the force, at great challenge and peril. Redirected surge
    energy acts as "magic" for one aspect of the eel's powers. These
    powers are optional but must contribute meaningfully — the
    "ooh, I really needed one of these" feeling.
  - Destruction powers stay useful even on a high-tier run.
- **The understanding path is an exploration drive** (working sketch,
  still being fleshed out): hunting hidden doors within reach of currently
  available powers — and later returning to earlier areas with new powers —
  meeting Character NPCs along the way who give information and maybe
  other things too. Talking with characters across levels, finding hidden
  things, doing things. **Never** a find-the-ancient-prophecy drive (see
  the lore philosophy below).
- **The understand/destroy discovery repeats per magnitude**: doing the
  right things early teaches you the secret that the small manifestations
  can be *controlled* rather than just destroyed — but that has no bearing
  on how you handle the medium ones (players will get the hint that they
  should poke around there too). Everyone in-world knows the manifestations
  are connected — the secrecy lives in the exploration and relationship
  arcs, not the taxonomy. Each layer should open **from a place where the
  player didn't know secrets existed** — or thought they'd found them all
  and were at the bottom: subtle details about the world, revealed after
  reaching some secret checkpoint, open up new paths or deeper depths
  overlooked along the way. This is what "not a single binary choice"
  means in practice. Tier choices should also come down to good puzzle
  solving / maneuvering / fighting; tier paths to be fleshed out later
  *(open)*.
- **A web, not a line**: progression is not linear in door-depth.
  Destruction-path players still find secrets and go past depth 1 — they
  just don't get certain powers or (presumably) access certain secrets.
- **Tiers, not choices (locked)**: the destruction arc is the default
  ending; understanding is the true/higher ending gated behind depth of
  exploration. No explicit choice prompt — a choice UI would surface the
  theme we're keeping buried. The lore that reveals secret doors is the
  same lore that teaches the force can be understood.
- Endings sketch *(open on specifics)*: destruction knocks the force back
  into its resting state **for an unknown time**; understanding integrates
  it. This is the theme told mechanically — in-game it's just what happens.

## Verbs

- **Movement mastery stays the core skill** — the wiggle is still the game.
  Hazards, doors, and manifestations should all reward deft maneuvering.
- **Flare = discharge/grounding** against field energy. One power idea, could be more to come in keeping with our narrative/aesthetic.
- Destruction kit: see above (examples, not spec).
- The greet/LOVE lineage carries forward: relationships with fauna and
  eel-style NPCs remain an engine pillar; winning over species one at a
  time with relationship depth unlocking assistance is still on the table
  (docs/12).
- *(open)* Bestiary rule of thumb: each manifestation type is defined by
  **which verb beats it** — design them together.

## Death economy — the soul

Standard modern-platformer shell: health + checkpoints/saves. The twist
**(locked as direction)**: **dying costs you your "soul"** — without it,
every power drops to its weakest flicker: still enough to check an
environmental-barrier box (so traversal gating can never soft-lock and no
reachability solver is needed) but doing next to nothing otherwise, until
the soul is retrieved. Inventory-light throughout.

## World structure

- **Infinite procedural main world** (the docs/09 machinery is the seed):
  seeded generation + a **database of player edits and events**, probably
  x-indexed *(open to better schemes)*. Double down on spatially-varying
  spawn patterns: structures and abstract changes at a location strongly
  influence the spawning, state, and health of local flora and fauna.
- **A deeper sea**: the world grows along the depth axis. **Floating
  structures** occupy different depth bands (cute bobbing animations) and
  give eel-style NPCs places to inhabit.
- **Finite side levels** entered from the main world — hidden spaces with
  rewards and challenges; the hometown is the first.
- **Doors within doors** — the secret-density taxonomy **(locked as a
  model)**:
  1. obvious entrances;
  2. not-so-obvious but telegraphed — can still be plot-essential; these
     teach players to hunt for secrets;
  3. conditional — open only when conditions are met or powers are used.
     Includes **surge-opened doors (locked)**: passages that open only
     *during* a surge, so the hazard doubles as a key and the player
     learns to swim toward danger;
  4. truly secret — easter eggs.
  5. maybe some very rare effects like level A -> level B -> A -> B etc. in what looks like progress, but all you can really do is back out the way you came.
  Lore progressively helps reveal the more secret doors.
- **Two official lock types** for conditional/secret doors: **power gates**
  (you lack the ability) and **knowledge gates** (you lack the perception —
  a revelation elsewhere teaches you to read a detail that was always
  there). Knowledge gates compose with re-encounter: after the revelation,
  every recurring instance of the template becomes a door you'd been
  swimming past all game.
- **"Door" is not used literally as a door in this document** — in-world gateway vocabulary, mix of entrance locations as rendered.
  *(open)*: eddies that catch and carry, dilating apertures in floating
  structures (including parts that don't look like entrances), gaps in
  kelp root-knots, fracture seams in old-world ruins.
- **Durable note (2026-07-11, not committed)**: the doors could relate to
  the fracturing itself — doors as passages into **different worlds that
  emerged since the shattering**. It also carries the fiction: why else
  would a little hole in building ruins in the ocean lead to a *different*
  ocean? Down the line, some of those worlds may obey **different sim laws
  than others**. Nothing to act on now, but avoid choices that would make
  this very difficult later — keep sim/world rules and parameters scopable
  per-level rather than baked in as globals.
- **Plane semantics**: buildings are often — but not always — in the plane
  just behind the foreground, not colliding with the eel; foreground
  collidable structures also exist.
- **Rich conditional spawn logic**: the doors-in-doors world has nooks and
  crannies where interesting characters can hide — plan for generation
  predicates well beyond bands/hotspots, e.g. "Character X spawns only in
  a depth-3 room accessed from depth-2 using power Y, after the player has
  met game condition Z." Not just characters — buildings and other
  spawnables too. (The docs/09 spawn-record scheme is the seed; it gains a
  conditional dimension over door-depth, powers, flags, relationships.)
- **Levels track their door-depth (locked)**: every level records how many
  doors deep it sits, so depth can drive rules and content down the road.
- **Re-encounter over backtrack**: rather than relying on literal returns,
  gated content *recurs* — the next time you see a building with that
  little tower window you've noticed since the beginning of the game,
  *now* you can enter it. Recurring gate templates let forward motion do
  the work of backtracking. Some checkpointing or fast travel is fine if
  there's a sensible in-world reason; NPC-given directions are possible
  but risk confusing in an infinite world.
- **Infinity is optional**: if the infinite main world ends up a hindrance
  rather than a benefit, make it finite — generate until all needed
  elements have been placed, then truncate at some distance. Keep worldgen
  and persistence decisions compatible with both.

## Characters, lore, and relationships

- **The challenge register is not all action-violence-high-concept**: lean
  into the chaos the shattering and its surges cause. Alongside surge
  hazards, quieter work — e.g. helping friendly fish by spending time
  repairing their buildings — is a first-class challenge type (the
  repair/build mechanic above is the hook).
- **From meters to a network**: the current game's simple fish-relationship
  mechanic evolves into something deeper. Despite the procedural world,
  generation must guarantee that a **network of relationships (or
  potential relationships) between fleshed-out, specific "hero" Character
  NPCs, the player, and each other** is possible within the generated
  world. The cast is authored; placement is procedural and conditional.
- **Lore philosophy (locked as direction)**: no searching for old notes or
  prophecies — **this is new and it is happening now**. Lore is
  information you get by interacting with the characters you meet.
  Characters may need their relationship with the Eel improved before
  they'll talk, and **different approaches to interacting with a character
  can yield different information** — notably about whether a surge can be
  understood and controlled.
- **Dialogue (locked as direction)**: every character gets an articulable
  jaw like the eel's, and the talk animation is a little jaw motion plus
  body bobbing. On top of that, a fairly standard dialog-tree setup:
  player response options, with relationships (and maybe items)
  influencing which options are available.
- **Species favor** *(direction)*: hero Characters act as ambassadors —
  winning over Character X is a route to species X's favor (recruit them
  on sight, they do stuff for you). But population-level deeds still play
  in too: the greet mechanic, or doing something that alters a species'
  abstract spawner so more are produced. Both channels feed favor.
- **Information redundancy (locked as a guardrail)**: different approaches
  change *which* character tells you and *which* door you're pointed at —
  never *whether* the knowledge is reachable. Fragments overlap across the
  character network, and conditional spawning can place another knower
  further along when one was missed.

## The two aesthetics (load-bearing)

| | Old world | New world |
|---|---|---|
| Language | symmetric, geometric, composed, crystalline | organic, emergent, asymmetric, grown |
| Under surge | **brittle** — shatters | **flexible** — bends |
| Reads as | what was lost | what couldn't have existed before |

Both must be beautiful. The split is not just visual contrast — it is *why*
the new world can exist where the old one couldn't survive, and it encodes
the story without a word of lore. The flourishing new world must never read
as the old one restored.

**Growth automaton**: old-world elements form via 2D crystal-growth
cellular automata (or similar) for a dynamic formation aesthetic; the
shattering re-runs the automaton with altered parameters, so alteration/
destruction corresponds 1:1 with formation. (Expected to mutate during
polish.)

**Perf rule change (locked)**: the docs/03 ban on GL textures/framebuffers
is relaxed — there is room in the budget for a few basic texture buffers
and their shaders. Profile as we go; mid-range-phone 60 fps still rules.

## Production

- **Bottleneck #1: SVG assets & animations** — their look and motion
  dictate the cast, which dictates the story. Decision **(locked)**: keep
  the procedural SVG pipeline. Established tools (Rive et al.) solve human
  GUI authoring of keyframe/state-machine animation — not LLM-in-the-loop,
  simulation-driven motion — and would add a third rendering context
  outside the veil lighting authority (docs/03).
- **The animator studio** — an in-game review harness ("Storybook for
  creatures"): browse assets, trigger behaviors, inspect under different
  conditions, to give precise iteration feedback. Matt's initial spec is
  the problem statement, not the design — XY-reframes welcome. The spec
  lives at [specs/s01-animator-studio.md](specs/s01-animator-studio.md);
  it is the reboot's first build task.
- **Characters as parameter records** (paper-doll model): a species = a
  generator function + a record (spine length, width profile, palette,
  pattern, accessory anchors). The wig is the prototype accessory.
- **Procedural production is allowed to be messy (locked)**: it's fine for
  worldgen to be a procedure with many distinct contributions and one-off
  logic arrangements rather than one elegant system.
- **Bottleneck #2 (lesser): a level editor** for bespoke side levels —
  shaping each rendered plane's floor, placing flora/fauna/spawners,
  tweaking generative parameters *(open, deferred)*.

## What survives from docs/11

The docs/11 *direction* is superseded, but some of its material remains
reference: the mobile-control learnings (joystick shipped; the tap gesture
is free; the button budget is full at three), the carry/push mechanic on
emergent collision physics, and the follower-volley and ore-fuel sketches.
Re-evaluate each against the reboot before reuse.

## Open questions

1. What "everything breaks" looks like concretely — the shattering set
   piece's content and beats.
2. Tier paths: how the per-magnitude understand/destroy arcs concretely
   play out — what "doing the right things" is at each layer.
3. The shape of the cast (next conversation): hero count, species spread,
   roles.
4. The bestiary: manifestation types × the verbs that beat them.
5. In-world gateway vocabulary — final forms.
6. The cast: which specific NPCs, which relationships, and what "Get Home"
   resolves to (a new home built — never the old regained).
7. Health/damage details; harshness tuning around soul loss.
8. The level editor approach ([specs/s09](specs/s09-level-editor.md)).

## Process

The big-picture round closed 2026-07-11. Build planning lives in
[14-reboot-plan.md](14-reboot-plan.md): the upcoming work is parsed into
individual specs under `docs/specs/`, tackled sequentially (reread and
update each spec before starting it), beginning with the animator studio.

**Next design conversation with Matt: the shape of the cast** — how many
hero Characters, their species spread, their roles (lore-holders,
ambassadors, door-pointers, power-teachers?). Its output feeds the
studio's asset list, dialogue content, and the relationships spec. It can
run alongside the studio build.
