# s03 — Growth automaton prototype

Status: **ready to prototype**; independent of everything else. Reread
docs/13 "The two aesthetics" first.

## Goal

A standalone demo of **old-world structure formation via 2D crystal-growth
cellular automata (or similar)** — and its inverse: re-running with
altered parameters so alteration/destruction corresponds **1:1 with
formation**. This is the visual backbone of the old-world aesthetic
(symmetric, geometric, composed, crystalline — brittle) and the primary
lever for the shattering set piece (which will also need bespoke set work
on top — the automaton is a lever, not the whole show).

## Deliverable

A demo page (`prototypes/growth.html` or similar, outside the game's load
path): grow a structure, then shatter it, with parameter controls. Plus a
short findings section appended to this spec: perf numbers, which
automaton family won, what the shatter parameterization is.

## Constraints & notes

- The GL texture/framebuffer ban is **relaxed** (docs/13): a few basic
  texture buffers + shaders are budgeted. Evaluate both implementations:
  coarse-grid CPU automaton rendered as geometry vs GPU texture ping-pong.
  Formation can run at worldgen time (grow-then-freeze) for most
  structures — per-frame animation only needs to be affordable during
  formation/shatter moments.
- Target: mid-range phone 60 fps during the effect; profile and record.
- Candidate automata: DLA, Eden growth, anisotropic snowflake-style
  (Reiter), or a hybrid; pick for *aesthetic control* (symmetry,
  crystalline facets) over physical fidelity. Cute > accurate applies to
  minerals too.
- Output must composite with the world: veil lighting authority applies
  (docs/03); emissive shards go on the glow layer.

## Open

- How grown structures become collidable geometry (feeds s04).
- Whether shatter debris is simulated, particle-faked, or both by size.
