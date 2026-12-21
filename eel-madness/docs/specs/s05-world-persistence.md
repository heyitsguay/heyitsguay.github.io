# s05 — World persistence (the edit & event database)

Status: **ready to detail**. Reread docs/13 "World structure" first.

## Goal

Seeded generation gives every location a deterministic baseline; this
layer records **how the player and events have changed it**: repairs,
placed flora/items, built structures, opened doors, met characters,
relationship states, spawner alterations (species favor deeds), soul
location, checkpoints.

## Shape

- **Overlay model**: worldgen computes the baseline; persistence stores
  sparse diffs keyed by chunk/x + a **stable intra-chunk id** (probably
  x-indexed — docs/13 leaves the scheme open to better suggestions).
  Levels key their own namespaces (door-depth-aware), so side-level state
  and main-world state don't collide.
- **Storage**: localStorage now (house precedent: progression axes), with
  a schema **version field from day one** and an export/import path (the
  save will outlive many schema changes during development).
- **Event log vs state snapshot**: prefer current-state snapshots per key
  (simpler, bounded) over append-only logs; record *why* only where a
  mechanic needs history (e.g. relationship arcs may care about firsts).
- Must work identically whether the main world stays infinite or gets
  truncated (docs/13).

## Tests

`tests/check-persistence.mjs`: overlay round-trip (edit → serialize →
regenerate chunk → edit reapplied), namespace isolation between levels,
schema-version migration stub.

## Open

- Exact key scheme (needs s04's level/chunk identity to settle).
- Quota strategy if localStorage fills (cap + prune-farthest?).
