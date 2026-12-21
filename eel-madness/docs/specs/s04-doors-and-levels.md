# s04 — Doors & levels framework

Status: **mostly ready**; surge-door specifics reference s06 concepts but
the framework doesn't need them to exist. Reread docs/13 "World structure"
first — Matt has been editing the door taxonomy directly.

## Goal

The structural skeleton of the reboot: **levels** (the infinite main world
as the root level + finite side levels) and **doors** between them.

## Scope

1. **Level container**: a level = seeded worldgen params + placed content
   + **scoped rules**. Every sim/world parameter a level might vary must
   be read through the level's record, never from a global (docs/13
   durable note: worlds behind doors may one day obey different sim laws).
   Levels record their **door-depth** (locked) — how many doors deep they
   sit.
2. **Door model**: a door = in-world presentation (never literally a door:
   eddies, dilating apertures, root-knot gaps, fracture seams) + a **lock**
   + a destination. Lock types: none (obvious), telegraphed, conditional —
   **power gates** and **knowledge gates** (perception unlocked by a
   revelation elsewhere) and **surge-opened** (open only during a surge;
   stub until s06) — and secret. Support the rare A→B→A→B false-progress
   loop (docs/13 taxonomy item 5).
3. **Re-encounter templates**: gates are *templates* that recur in the
   procedural world, so forward motion does the work of backtracking —
   once you can open the tower-window building, every future instance
   opens. A registry of gate templates with spawn predicates.
4. **Conditional spawn predicates**: extend the docs/09 spawn-record
   scheme with a predicate dimension — door-depth, player powers, flags,
   relationships ("Character X spawns only in a depth-3 room accessed
   from depth-2 using power Y, after condition Z"). Same condition
   vocabulary as dialogue options (s02). Applies to characters, buildings,
   any spawnable.
5. **Transitions**: enter/exit flow, camera handoff, what persists across
   the boundary (progression yes, spawned critters no), and hooks for s05
   persistence.
6. **Collision for structures**: static structure collision against the
   spine sim — foreground structures collide; the plane just behind the
   foreground usually doesn't (docs/13 plane semantics). Validate feel
   early with a crude test level; this is the framework's main risk.

## Tests

`tests/check-doors.mjs`: door lock predicates, level-depth bookkeeping,
scoped-rule lookup (a level overriding a sim param without leaking
globally), spawn-predicate evaluation.

## Open

- Gateway visual vocabulary final forms (docs/13, open).
- Checkpoint/fast-travel presentation (fine if in-world sensible).
- Whether the main world stays infinite — build truncation-compatible
  (docs/13 "Infinity is optional").
