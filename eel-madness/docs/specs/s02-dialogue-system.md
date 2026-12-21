# s02 — Dialogue system

Status: **engine buildable now; content blocked** on the cast-shape
conversation. Reread docs/13 "Characters, lore, and relationships" before
starting; update this spec against it.

## Decisions already made (docs/13, locked as direction)

- **Every character gets an articulable jaw** like the eel's; the talk
  animation is a little **jaw motion + body bobbing**.
- On top: a **fairly standard dialog-tree** setup — player response
  options, with **relationships (and maybe items) influencing which
  options are available**.
- Lore philosophy: information comes from talking to characters — never
  found notes/prophecies. Characters may require a relationship level
  before talking at all. Different approaches can yield different
  information, but the **information-redundancy guardrail** applies:
  approaches change *who tells you*, never *whether it's reachable*.

## Scope

1. **Tree data format**: plain JS/JSON records — nodes (speaker line),
   options (text + availability predicate over relationship level, flags,
   items + effects: set flag, adjust relationship, grant thing, reveal
   knowledge). Predicates should share vocabulary with the conditional
   spawn system (s04) — one condition language, two consumers.
2. **Runtime**: enter/advance/choose/exit; pauses or restricts play while
   talking (decide with Matt); emits effects to game state.
3. **Presentation**: text UI + the talking animation (jaw + bob) on the
   speaking character. **Open with Matt**: speech bubble in-world vs
   boxed UI panel; text pacing (typewriter?); how player options render
   on mobile.
4. **Jaw convention**: the paper-doll record (s01) grows a standard jaw
   joint/anchor so any species can talk. The eel already has the deep-
   hinged jaw; generalize the idea, not the geometry.
5. **A test character**: one throwaway NPC with a small tree exercising
   gating (an option that appears only above a relationship level), for
   the studio gallery and a `tests/check-dialogue.mjs` suite (tree
   traversal, predicate gating, effect emission — headless).

## Not in scope

Actual cast writing (blocked on cast conversation); localization; audio.
