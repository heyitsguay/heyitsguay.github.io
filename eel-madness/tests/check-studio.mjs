// The animator studio (docs/specs/s01): registry coverage, the EEL_REC/ROAMERS
// record migration (values intact + knobs actually live), the ambient-spawn
// switches, adapter behavior triggers through the REAL code paths, and the
// pure knob/URL codecs. The studio's browser boot (studio.js/panel.js) is not
// imported here — everything below it is.

function makeEl() {
  return {
    attrs: {}, children: [], style: {}, dataset: {},
    setAttribute(k, v) { this.attrs[k] = v; },
    appendChild(c) { this.children.push(c); },
  };
}
const groups = {};
global.document = { createElementNS: () => makeEl() };
const svgRoot = { querySelector(sel) { return groups[sel] ||= makeEl(); } };

const { Eel, EEL_REC } = await import('../js/eel.js');
const { Critters, ROAMERS } = await import('../js/critters.js');
const { Hearts } = await import('../js/hearts.js');
const { Food } = await import('../js/food.js');
const { SPECIES, FOODS } = await import('../js/tuning.js');
const { progress } = await import('../js/progress.js');
const { registry, byId } = await import('../js/studio/adapters/index.js');
const { getPath, setPath, snapshot, encodeKnobs, decodeKnobs, recordSnippet }
  = await import('../js/studio/knobs.js');
const { parseParams, buildQuery } = await import('../js/studio/urlstate.js');

const H = 3240, dt = 1 / 60;
let fail = 0;
const check = (name, ok) => { console.log(ok ? ' ok ' : 'FAIL', name); if (!ok) fail++; };

// ---- registry coverage ------------------------------------------------------
{
  const ids = registry.map(a => a.id);
  check('registry ids are unique', new Set(ids).size === ids.length);
  const missing = Object.keys(SPECIES).filter(k => !ids.includes(k));
  check(`every species has a gallery entry (missing: ${missing.join(',') || 'none'})`,
    missing.length === 0);
  const missingFood = Object.keys(FOODS).filter(k => !ids.includes(`food-${k}`));
  check('every food item has a gallery entry', missingFood.length === 0);
  check('eel + wig + hearts + sparkles + kelp present',
    ['eel', 'wig', 'hearts', 'sparkles', 'kelp'].every(id => ids.includes(id)));
  check('adapters expose setup', registry.every(a => typeof a.setup === 'function'));
}

// ---- record migration: values intact ----------------------------------------
{
  check('EEL_REC.wave holds the shipped values',
    EEL_REC.wave.wavelengths === 1.5 && EEL_REC.wave.freqBase === 0.4
    && EEL_REC.wave.ampSlope === 16.0 && EEL_REC.wave.headwigBase === 0.06);
  check('EEL_REC.wig holds the shipped values',
    EEL_REC.wig.lenBase === 34 && EEL_REC.wig.lenStep === 7
    && EEL_REC.wig.arcStart === 45 && EEL_REC.wig.arcEnd === 155
    && EEL_REC.wig.restTau === 2.6 && EEL_REC.wig.minW === 0.3);
  check('ROAMERS exported with the shipped salmon record',
    ROAMERS.salmon.speed === 78 && ROAMERS.salmon.len === 52);
}

// ---- record knobs are LIVE (wig length reads per frame) ----------------------
{
  const eel = new Eel(svgRoot);
  eel.resize(H);
  eel.place(400, 900);
  const idle = { active: false, dirX: 0, dirY: 0, throttle: 0, mouth: false };
  const run = n => {
    for (let i = 0; i < n; i++) { eel.update(dt, idle, H); eel.render(); }
  };
  run(90);
  const damage = groups['#eel-damage'];
  const w0 = parseFloat(damage.attrs.width);
  const base = EEL_REC.wig.lenBase;
  EEL_REC.wig.lenBase = base * 2.5;
  run(240);   // let the locks relax toward the longer rest pose
  const w1 = parseFloat(damage.attrs.width);
  EEL_REC.wig.lenBase = base;
  check(`wig lenBase knob applies live (bbox ${w0.toFixed(0)} → ${w1.toFixed(0)})`,
    Number.isFinite(w0) && Number.isFinite(w1) && w1 > w0 + 25);
  run(240);   // and back — no NaN residue
  check('no NaN after knob round-trip', Number.isFinite(parseFloat(damage.attrs.width)));
}

// ---- ambient switches ---------------------------------------------------------
{
  progress.override.life = 1;   // arrival dials wide open
  const critters = new Critters(svgRoot, svgRoot);
  critters.ambient = false;
  const eel = new Eel(svgRoot);
  eel.resize(H);
  eel.place(400, 900);
  const cam = { x: -560, y: 360 };
  for (let i = 0; i < 60 * 20; i++) {
    critters.update(dt, eel, H, null, cam, 1920, 1080, []);
  }
  let alive = 0;
  for (const S of Object.values(critters.species)) {
    for (const c of S.list) if (c.alive) alive++;
  }
  check('critters.ambient=false: no tensor spawns in 20 s at full LIFE', alive === 0);

  const food = new Food(svgRoot);
  food.ambient = false;
  for (let i = 0; i < 60 * 30; i++) food.update(dt, eel, cam, 1920, H, null);
  const foodAlive = food.items.filter(it => it.alive).length
    + food.patches.filter(p => p.alive).length;
  check('food.ambient=false: no Poisson spawns in 30 s', foodAlive === 0);
}

// ---- adapters drive the real code paths ---------------------------------------
function makeCtx() {
  const g2 = {};
  const root = { querySelector(sel) { return g2[sel] ||= makeEl(); } };
  const eel = new Eel(root);
  eel.resize(H);
  const ctx = {
    eel,
    critters: new Critters(root, root),
    hearts: new Hearts(root),
    food: new Food(root),
    worldH: H,
    view: { w: 1920, h: 1080 },
    cam: { x: 0, y: 0 },
    center: { x: 240, y: 980 },
    floorAt: () => H,
    intent: null,
    resetEel(x, y) {
      eel.place(x, y);
      eel.heading = 0; eel.hx = 1; eel.hy = 0;
      eel.speed = 0; eel.speed01 = 0; eel.speedSm = 0; eel.effort = 0;
    },
    parkEel() { ctx.resetEel(ctx.center.x - 2400, ctx.center.y); },
  };
  ctx.critters.ambient = false;
  ctx.food.ambient = false;
  return ctx;
}
function runScene(ctx, adapter, st, n) {
  for (let i = 0; i < n; i++) {
    ctx.intent = { active: false, dirX: 0, dirY: 0, throttle: 0,
      mouth: false, boost: false, flare: false };
    adapter.tick?.(ctx, st, dt);
    ctx.eel.update(dt, ctx.intent, H);
    ctx.cam.x = ctx.center.x - 960;
    ctx.cam.y = Math.max(0, Math.min(ctx.center.y - 540, H - 1080));
    ctx.critters.update(dt, ctx.eel, H, null, ctx.cam, 1920, 1080, []);
    ctx.critters.render(ctx.hearts);
    ctx.food.update(dt, ctx.eel, ctx.cam, 1920, H, null);
    ctx.hearts.update(dt);
  }
}
{
  progress.override.life = 1;
  progress.override.eelMagic = 1;
  progress.override.worldMagic = 0;
  progress.override.light = 0.7;

  // a critter adapter spawns its subject and greets through respond()
  const jelly = byId('jelly');
  const ctx = makeCtx();
  const st = jelly.setup(ctx);
  check('jelly adapter spawns its subject', st.slots.length === 1 && st.slots[0].alive);
  runScene(ctx, jelly, st, 30);
  jelly.fire(ctx, st, 'greet');
  check('jelly greet response lands (heartbeat armed)', st.slots[0].beatT > 0);
  runScene(ctx, jelly, st, 60);
  check('jelly survives the scene', st.slots[0].alive
    && Number.isFinite(st.slots[0].x + st.slots[0].y));

  // octopus startle: the dart-by trips the REAL proximity check
  const octo = byId('octopus');
  const ctx2 = makeCtx();
  const st2 = octo.setup(ctx2);
  runScene(ctx2, octo, st2, 30);
  octo.fire(ctx2, st2, 'startle');
  runScene(ctx2, octo, st2, Math.round(2.6 / dt));
  check('octopus startle dodge fired (cooldown armed)', st2.slots[0].startleCd > 0);
  check('eel re-parked after the dart-by',
    Math.abs(ctx2.eel.x - (ctx2.center.x - 2400)) < 600);

  // food adapter: the drop lands centered, recycles below the view
  const toast = byId('food-toast');
  const ctx3 = makeCtx();
  const st3 = toast.setup(ctx3);
  const it = ctx3.food.items.find(i => i.alive && i.key === 'toast');
  check('food adapter drops one item at center-x',
    it && Math.abs(it.x - ctx3.center.x) < 1);
  it.y = ctx3.cam.y + 1080 + 500;   // shove it past the view bottom
  runScene(ctx3, toast, st3, 2);
  const again = ctx3.food.items.find(i => i.alive && i.key === 'toast');
  check('food adapter recycles the drop', !!again && again !== it || (again === it && again.y < 500));

  // eel adapter modes write intent; greet emits the eel heart
  const eelAd = byId('eel');
  const ctx4 = makeCtx();
  const st4 = eelAd.setup(ctx4);
  eelAd.setMode(ctx4, st4, 'cruise');
  ctx4.intent = { active: false, dirX: 0, dirY: 0, throttle: 0,
    mouth: false, boost: false, flare: false };
  eelAd.tick(ctx4, st4, dt);
  check('eel cruise mode drives intent', ctx4.intent.active && ctx4.intent.throttle > 0);
  eelAd.setHold(ctx4, st4, 'boost', true);
  eelAd.tick(ctx4, st4, dt);
  check('eel boost hold reaches intent + pins fuel',
    ctx4.intent.boost === true && ctx4.eel.stamina === 1);
  const pend0 = ctx4.hearts.pending.length;
  eelAd.fire(ctx4, st4, 'greet');
  check('eel greet emits hearts', ctx4.hearts.pending.length > pend0);
}

// ---- pure codecs ---------------------------------------------------------------
{
  const obj = { wig: { lenBase: 34, thick: 1 } };
  setPath(obj, 'wig.lenBase', 40);
  check('setPath/getPath round-trip', getPath(obj, 'wig.lenBase') === 40);

  const rec = { id: 'eel', obj, baseline: snapshot(obj),
    fields: [{ path: 'wig.lenBase' }, { path: 'wig.thick' }] };
  setPath(obj, 'wig.thick', 1.35);
  const enc = encodeKnobs([rec]);
  check('encodeKnobs emits only diffs', enc === 'eel.wig.thick=1.35');
  const dec = decodeKnobs(enc);
  check('decodeKnobs round-trips', dec.length === 1 && dec[0].rec === 'eel'
    && dec[0].path === 'wig.thick' && dec[0].value === 1.35);
  check('decodeKnobs drops junk', decodeKnobs('nonsense,,x=,a.b=2').length === 1);

  const snip = recordSnippet('EEL_REC.wig', obj.wig);
  check('recordSnippet is bare-key JS', snip.includes('lenBase: 40') && !snip.includes('"lenBase"'));

  const q = buildQuery({ asset: 'octopus', anim: 'startle', speed: 0.25, zoom: 1.5,
    backdrop: false, knobs: 'eel.wig.thick=1.35',
    env: { light: 0.45, life: 0.2, worldMagic: 0, eelMagic: 1, love: 0 } });
  const back = parseParams(`?${q}`);
  check('URL state round-trips', back.asset === 'octopus' && back.anim === 'startle'
    && back.speed === 0.25 && back.zoom === 1.5 && back.backdrop === false
    && back.knobs.length === 1 && back.knobs[0].value === 1.35);
}

process.exit(fail ? 1 : 0);
