# The Reboot — plan & spec index (2026-07-11)

Companion to [13-reboot-concept.md](13-reboot-concept.md) — read that
first; it is the concept & decisions doc and the source of truth for
design intent. This doc parses the reboot into **individual specs under
`docs/specs/`**, ordered so each can be tackled by an agent starting from
scratch. **Before starting any spec, reread it and update it** against
docs/13 and whatever design conversations have happened since — several
specs are explicitly blocked on conversations with Matt and say so.

## Where things stand (context-clear snapshot)

- The big-picture design round closed 2026-07-11; decisions live in
  docs/13. Matt edits these docs directly between sessions — treat his
  edits as intentional and current.
- The shipped falling-food game stays playable and untouched-in-behavior
  until the reboot deliberately replaces it. `tests/run.sh` stays green.
- **Next design conversation with Matt: the shape of the cast** — hero
  Character count, species spread, roles (lore-holders, ambassadors,
  door-pointers, power-teachers?). Runs fine alongside build task 1.
- **s01 (the animator studio) v1 is built** — `studio.html` + `js/studio/`,
  decisions recorded in the spec. Next build task once Matt has passed it:
  s02's dialogue engine (content still waits on the cast conversation).

## Build sequence

| # | Spec | Status | Blocked on |
|---|---|---|---|
| 1 | [s01-animator-studio.md](specs/s01-animator-studio.md) | **v1 built** (2026-07-11), awaiting Matt's manual pass | — |
| 2 | [s02-dialogue-system.md](specs/s02-dialogue-system.md) | engine buildable; content blocked | cast-shape conversation (content only) |
| 3 | [s03-growth-automaton.md](specs/s03-growth-automaton.md) | ready to prototype | — |
| 4 | [s04-doors-and-levels.md](specs/s04-doors-and-levels.md) | mostly ready | surge-door specifics reference s06 |
| 5 | [s05-world-persistence.md](specs/s05-world-persistence.md) | ready to detail | — |
| 6 | [s06-surges-and-manifestations.md](specs/s06-surges-and-manifestations.md) | blocked | bestiary×verbs + tier-path conversations |
| 7 | [s07-relationships-and-favor.md](specs/s07-relationships-and-favor.md) | blocked | cast-shape conversation |
| 8 | [s08-hometown-and-shattering.md](specs/s08-hometown-and-shattering.md) | blocked | cast + s02 + s03 + s04 |
| 9 | [s09-level-editor.md](specs/s09-level-editor.md) | deferred | s04 |

1–5 is the intended working order. s03 (the automaton prototype) is
fully independent and can be slotted anywhere; it's a good
parallel/palate-cleanser task. 6–8 unblock as the remaining design
conversations close.

## Remaining design conversations (with Matt — not agent tasks)

1. **Cast shape** *(next)* — count, species spread, roles; unblocks s07
   and s02 content, and defines the studio's asset roadmap.
2. **Bestiary × verbs** — manifestation types per surge magnitude and the
   verbs that beat them; unblocks s06.
3. **Tier paths** — how the per-magnitude understand/destroy arcs
   concretely play out; what "doing the right things" is at each layer.
4. **Endings** — specifics of the default (destruction) vs true
   (understanding) endings.
5. **Health/damage details** — harshness tuning around the soul economy.

## Ground rules for spec work

- Follow `CLAUDE.md` — docs first, `tests/run.sh` before handing back,
  a manual-test checklist for Matt with every change, no browser
  launching, stay in `eel-madness/`.
- New mechanics get a `tests/check-<name>.mjs` suite.
- Don't break the shipped game: reboot code should stay out of the current
  game's load path until deliberately integrated.
- Matt speaks in examples — mechanics named in specs are illustrative
  unless docs/13 marks them locked. When intent is ambiguous, ask him.
- Keep sim/world rules and parameters scopable per-level, never baked-in
  globals (docs/13 durable note: worlds behind doors may one day run on
  different sim laws).
