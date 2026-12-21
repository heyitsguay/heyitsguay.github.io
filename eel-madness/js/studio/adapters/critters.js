// Critter adapters (docs/specs/s01): one factory covers every species. Spawns
// go through the real per-species spawners, greet responses through
// critters.respond(), and startle/flee through an actual eel dart-by — the
// studio never fakes a code path the game wouldn't run.

import { ROAMERS } from '../../critters.js';

// Common knob fields for the roamer records (paper-doll trio, docs/13) —
// every field here is read per frame, so edits land live. N is structural.
const ROAMER_FIELDS = [
  { path: 'len', label: 'body length', min: 20, max: 260, step: 1 },
  { path: 'speed', label: 'cruise speed', min: 20, max: 300, step: 1 },
  { path: 'dart', label: 'dart speed', min: 50, max: 400, step: 5 },
  { path: 'turn', label: 'turn rate', min: 0.5, max: 5, step: 0.05 },
  { path: 'wave', label: 'wave amp', min: 0, max: 6, step: 0.1 },
  { path: 'waveF', label: 'wave freq', min: 1, max: 15, step: 0.1 },
  { path: 'fleeR', label: 'flee radius', min: 0, max: 400, step: 5 },
  { path: 'fleeS', label: 'flee spook', min: 0, max: 2, step: 0.05 },
];

// Per-species gallery definitions. depthFrac places the subject in its home
// band; floorOff anchors off the terrain instead (seahorses live low, on
// kelp). count > 1 spawns a small group so flocking/schooling reads.
const DEFS = [
  { id: 'minnow', label: 'Minnows (school)', count: 8, depthFrac: 0.18,
    list: c => c.minnows, spawn: (c, s, x, y, wH) => c.spawnMinnow(s, x, y, wH),
    flee: true },
  { id: 'reef', label: 'Reef fish', count: 4, depthFrac: 0.24,
    list: c => c.reefs, spawn: (c, s, x, y) => c.spawnReef(s, x, y), flee: true },
  { id: 'jelly', label: 'Jellyfish', count: 1, depthFrac: 0.62,
    list: c => c.jellies, spawn: (c, s, x, y) => c.spawnJelly(s, x, y),
    env: { light: 0.35 } },
  { id: 'seahorse', label: 'Seahorse', count: 1, floorOff: 320,
    list: c => c.seahorses, spawn: (c, s, x, y) => c.spawnSeahorse(s, x, y) },
  { id: 'octopus', label: 'Octopus', count: 1, depthFrac: 0.45,
    list: c => c.octos, spawn: (c, s, x, y) => c.spawnOcto(s, x, y),
    startle: true, spurt: true },
  { id: 'giantOcto', label: 'Giant octopus', count: 1, depthFrac: 0.85,
    list: c => c.giants, spawn: (c, s, x, y) => c.spawnOcto(s, x, y),
    spurt: true, env: { light: 0.25 } },
  { id: 'angler', label: 'Anglerfish', count: 1, depthFrac: 0.88,
    list: c => c.anglers, spawn: (c, s, x, y) => c.spawnAngler(s, x, y),
    env: { light: 0.15 } },
  { id: 'salmon', label: 'Salmon (shoal)', count: 5, depthFrac: 0.3,
    roamer: true, flee: true },
  { id: 'barracuda', label: 'Barracuda', count: 2, depthFrac: 0.25,
    roamer: true, flee: true },
  { id: 'swordfish', label: 'Swordfish', count: 1, depthFrac: 0.2, roamer: true },
];

const DASH_T = 2.4;   // s — the startle/flee dart-by's whole arc

function subjectDepth(ctx, def) {
  const floor = ctx.floorAt(240);
  if (def.floorOff) return floor - def.floorOff;
  return Math.min(Math.max(def.depthFrac * ctx.worldH, 140), floor - 120);
}

function spawnGroup(ctx, def, st) {
  const list = def.roamer
    ? ctx.critters.roamers.find(r => r.key === def.id).list
    : def.list(ctx.critters);
  const vis = def.roamer ? ctx.critters.roamers.find(r => r.key === def.id).vis : null;
  st.vis = vis;
  st.slots = [];
  for (let i = 0; i < def.count; i++) {
    const slot = list.find(s => !s.alive && !st.slots.includes(s));
    if (!slot) break;
    // a loose golden-angle scatter so groups start as a group, not a stack
    const a = i * 2.4, r = i === 0 ? 0 : 60 + i * 26;
    const x = ctx.center.x + Math.cos(a) * r;
    const y = ctx.center.y + Math.sin(a) * r * 0.6;
    if (def.roamer) ctx.critters.spawnRoamer(slot, vis, x, y);
    else def.spawn(ctx.critters, slot, x, y, ctx.worldH);
    st.slots.push(slot);
  }
}

function makeCritterAdapter(def) {
  return {
    id: def.id, label: def.label, group: 'Creatures',
    defaults: { env: def.env || {} },

    setup(ctx) {
      const st = { def, slots: [], dash: null };
      ctx.center = { x: 240, y: 0 };
      ctx.center.y = subjectDepth(ctx, def);
      spawnGroup(ctx, def, st);
      ctx.parkEel();
      return st;
    },

    behaviors: [
      { id: 'greet', label: 'Greet response', kind: 'trigger' },
      ...(def.spurt ? [{ id: 'spurt', label: 'Jet spurt', kind: 'trigger' }] : []),
      ...(def.startle || def.flee
        ? [{ id: 'startle', label: def.startle ? 'Startle (dart-by)' : 'Flee (dart-by)',
            kind: 'trigger' }] : []),
      { id: 'respawn', label: 'Respawn', kind: 'trigger' },
    ],

    fire(ctx, st, id) {
      if (id === 'greet') {
        for (const s of st.slots) {
          if (s.alive) ctx.critters.respond(def.id, s, ctx.hearts, true, st.vis);
        }
      } else if (id === 'spurt') {
        for (const s of st.slots) if (s.alive) s.jetT = 0;
      } else if (id === 'startle') {
        st.dash = { t: 0 };
      } else if (id === 'respawn') {
        for (const s of st.slots) if (s.alive) ctx.critters.hide(s);
        spawnGroup(ctx, def, st);
      }
    },

    tick(ctx, st, dt) {
      // The dart-by: the REAL eel sprints past the subject so flee/startle run
      // the shipping proximity checks — primed to full speed so one pass is
      // always over threshold, then parked again offstage.
      if (st.dash) {
        const first = st.dash.t === 0;
        st.dash.t += dt;
        const s0 = st.slots.find(s => s.alive);
        if (first && s0) {
          ctx.resetEel(s0.x - 420, s0.y + 24);
          ctx.eel.effort = 1;
          ctx.eel.speed = 380; ctx.eel.speed01 = 1; ctx.eel.speedSm = 1;
        }
        ctx.intent.active = true;
        ctx.intent.dirX = 1; ctx.intent.dirY = 0;
        ctx.intent.throttle = 1;
        if (st.dash.t > DASH_T || !s0) {
          st.dash = null;
          ctx.parkEel();
        }
      }
      // Subjects that despawn (offscreen retire, cull) come back — the studio
      // holds its subject on stage.
      if (dt > 0 && !st.dash) {
        const anchor = st.slots.find(s => s.alive) || ctx.center;
        for (const s of st.slots) {
          if (s.alive) continue;
          const x = anchor.x + (Math.random() - 0.5) * 120;
          const y = anchor.y + (Math.random() - 0.5) * 80;
          if (def.roamer) ctx.critters.spawnRoamer(s, st.vis, x, y);
          else def.spawn(ctx.critters, s, x, y, ctx.worldH);
        }
      }
    },

    camTarget(ctx, st) {
      const s0 = st.slots.find(s => s.alive);
      return s0 ? { x: s0.x, y: s0.y } : ctx.center;
    },

    records() {
      if (!def.roamer) return [];
      return [{
        id: def.id, label: `${def.label} record`, obj: ROAMERS[def.id],
        snippetName: `ROAMERS.${def.id}`, fields: ROAMER_FIELDS,
      }];
    },
  };
}

export const critterAdapters = DEFS.map(makeCritterAdapter);
