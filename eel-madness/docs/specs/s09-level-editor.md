# s09 — Level editor

Status: **DEFERRED** until s04 (doors & levels) exists — the editor edits
what s04 defines. Docs/13 calls this bottleneck #2 (lesser).

## Goal sketch

An editor mode for authoring bespoke finite side levels (the hometown
first): shaping each rendered plane's floor, placing flora/fauna/spawners
and abstract records (spawn predicates, door placements), and tweaking a
level's generative parameters. Output = a level record consumable by the
s04 loader — the editor writes data, never code.

## Notes for whoever specs this properly

- Likely shares chassis with the animator studio (s01): separate entry
  point, adapters, URL-addressable state, copy-record export. Evaluate
  extending the studio before building a second tool.
- Floor shaping = control points per plane, not freehand terrain
  (deformable terrain is dropped; docs/13).
- Matt hand-tunes constants — the export format must be human-editable.
