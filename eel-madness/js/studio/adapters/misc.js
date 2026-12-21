// The remaining gallery entries (docs/specs/s01): hearts, glow-layer FX,
// food items, and the kelp-forest backdrop preset.

import { FOODS } from '../../tuning.js';

// ---- Hearts: the pooled emitter, one trigger per pattern ------------------
const HEART_FIELDS = [
  { path: 'size', label: 'size', min: 4, max: 30, step: 0.5 },
  { path: 'count', label: 'count', min: 1, max: 14, step: 1 },
  { path: 'spread', label: 'spread', min: 4, max: 80, step: 1 },
  { path: 'delay', label: 'delay', min: 0, max: 1, step: 0.02 },
];

export const heartsAdapter = {
  id: 'hearts', label: 'Hearts', group: 'FX',
  defaults: { env: { light: 0.35 } },   // they shine above the veil — show that
  setup(ctx) {
    ctx.center = { x: 240, y: 900 };
    ctx.parkEel();
    return { rec: { size: 12, count: 5, spread: 20, delay: 0.08 } };
  },
  behaviors: ['single', 'scatter', 'ring', 'fan'].map(p => ({
    id: p, label: p, kind: 'trigger',
  })),
  fire(ctx, st, id) {
    ctx.hearts.emit(ctx.center.x, ctx.center.y,
      { color: '#ff9db8', pattern: id, ...st.rec });
  },
  records(st) {
    return [{
      id: 'heart', label: 'Emit spec', obj: st.rec,
      snippetName: 'heartSpec', fields: HEART_FIELDS,
    }];
  },
};

// ---- Sparkles, plankton & fairies: dial-driven glow-layer populations ------
export const sparklesAdapter = {
  id: 'sparkles', label: 'Sparkles & fairies', group: 'FX',
  // worldMagic drives every population here; deep + dim so the glow reads
  defaults: { env: { worldMagic: 1, light: 0.3 } },
  setup(ctx) {
    ctx.center = { x: 240, y: 2050 };   // deep enough for plankton (docs/07)
    ctx.parkEel();
    return {};
  },
  behaviors: [{ id: 'burst', label: 'Level-up burst', kind: 'trigger' }],
  fire(ctx, st, id) {
    if (id === 'burst') {
      ctx.sparkles.burst(ctx.center.x, ctx.center.y - 60, [0.55, 0.5, 0.95], 20);
    }
  },
  records() { return []; },
};

// ---- Food: one entry per FOODS key; drops fall through a surface camera ----
function makeFoodAdapter(key) {
  const drop = (ctx, st) => {
    const cfg = FOODS[key];
    // through the real spawner (grade roll, entry speed, plop arming), then
    // recentered so it falls down the middle of the view
    for (let tries = 0; tries < 4; tries++) {
      ctx.food.spawnOne(key, cfg, ctx.eel,
        { x: ctx.center.x - ctx.view.w / 2, y: 0 }, ctx.view.w);
      const pool = cfg.patch ? ctx.food.patches : ctx.food.items;
      const it = pool.find(i => i.alive && i.key === key);
      if (!it) continue;   // random x landed in the eel-clearance ring — retry
      it.x = ctx.center.x;
      if (st.grade) it.grade = st.grade;
      return;
    }
  };
  return {
    id: `food-${key}`, label: key, group: 'Food',
    defaults: { env: { light: 0.8 } },
    setup(ctx) {
      // camera pinned to the surface: items enter with their real splash
      ctx.center = { x: 240, y: 0 };
      ctx.parkEel();
      const st = { grade: 'common' };
      drop(ctx, st);
      return st;
    },
    behaviors: [
      { id: 'drop', label: 'Drop again', kind: 'trigger' },
      { id: 'common', label: 'common', kind: 'trigger' },
      { id: 'rare', label: 'rare (buzz)', kind: 'trigger' },
      { id: 'legendary', label: 'legendary (throb)', kind: 'trigger' },
    ],
    fire(ctx, st, id) {
      if (id !== 'drop') st.grade = id;
      this.clearKey(ctx);
      drop(ctx, st);
    },
    clearKey(ctx) {
      const cfg = FOODS[key];
      for (const it of ctx.food.items) if (it.alive && it.key === key) ctx.food.despawn(it);
      for (const p of ctx.food.patches) if (p.alive && p.key === key) ctx.food.despawnPatch(p);
    },
    tick(ctx, st, dt) {
      if (dt <= 0) return;
      // recycle: past the view bottom → a fresh drop, so the fall loops
      const cfg = FOODS[key];
      const pool = cfg.patch ? ctx.food.patches : ctx.food.items;
      let live = 0;
      for (const it of pool) {
        if (!it.alive || it.key !== key) continue;
        if (it.y > ctx.cam.y + ctx.view.h + 120) {
          if (cfg.patch) ctx.food.despawnPatch(it); else ctx.food.despawn(it);
        } else live++;
      }
      if (!live) drop(ctx, st);
    },
    camTarget(ctx) { return ctx.center; },
    records() { return []; },
  };
}

export const foodAdapters = Object.keys(FOODS).map(makeFoodAdapter);

// ---- Kelp forest: a backdrop viewing preset (the strands are GL geometry;
// LIFE densifies them, LIGHT lights them — both are the env sliders) --------
export const kelpAdapter = {
  id: 'kelp', label: 'Kelp forest (backdrop)', group: 'Environment',
  defaults: { env: { life: 1, light: 0.7 }, zoom: 0.85 },
  setup(ctx) {
    ctx.center = { x: 240, y: ctx.worldH };   // camera clamps to the seafloor
    ctx.parkEel();
    return {};
  },
  behaviors: [],
  records() { return []; },
};
