// The animator studio (docs/specs/s01): a separate entry point that imports
// the game's modules and reviews one asset at a time — behaviors on demand,
// time control, live knobs, URL-addressable state. ZERO game code runs from
// here; the game never loads this directory.
//
// Environment state rides progress.override (the house URL-preview mechanism,
// docs/08): the env sliders write overrides, progress never persists them,
// and ?light=…&life=… work on studio.html exactly like in the game.

import { Eel, flarePulseEnv } from '../eel.js';
import { Critters } from '../critters.js';
import { Hearts } from '../hearts.js';
import { Sparkles, EelHalo } from '../sparkles.js';
import { Food } from '../food.js';
import { Water } from '../water.js';
import { Veil } from '../veil.js';
import { progress } from '../progress.js';
import { DIALS, EEL_LIGHT, lightParams } from '../tuning.js';
import { clamp, lerp, expApproach } from '../math.js';
import { mainFloorY } from '../worldgen.js';
import { registry, byId } from './adapters/index.js';
import { initPanel } from './panel.js';
import { snapshot, getPath, setPath, encodeKnobs, recordSnippet } from './knobs.js';
import { parseParams, buildQuery, AXIS_KEYS } from './urlstate.js';

const WORLD_H = 3240;      // the game's water column (main.js)
const CAM_TAU = 0.3;
const DPR_MAX = 2;
const DT_MAX = 0.05;
const PARK = 2400;         // px left of center where the eel waits offstage
const ENV_DEFAULTS = { light: 0.7, life: 0.35, worldMagic: 0, eelMagic: 1, love: 0 };

// ---- stage -----------------------------------------------------------------
const svg = document.getElementById('eel-layer');
const glowSvg = document.getElementById('glow-layer');
const waterCanvas = document.getElementById('water');
const water = new Water(waterCanvas);
const eel = new Eel(svg);
const food = new Food(svg);
const hearts = new Hearts(glowSvg);
const critters = new Critters(svg, glowSvg);
const sparkles = new Sparkles(glowSvg);
const eelHalo = new EelHalo(glowSvg);
critters.ambient = false;   // subjects are placed by hand (docs/specs/s01)
food.ambient = false;

// ---- studio state ------------------------------------------------------------
const url0 = parseParams(location.search);
const S = {
  adapter: null, aState: null, records: [],
  anim: null,               // last behavior engaged (for the shared URL)
  speed: url0.speed !== undefined ? (url0.speed || 1) : 1,
  paused: url0.speed === 0,
  stepQueue: 0,
  zoom: url0.zoom || 1,
  backdrop: url0.backdrop !== false,
};

// env: progress already parsed URL axis params into overrides; remember which
// axes the URL pinned (they beat adapter defaults on boot), fill the rest
const urlAxes = new Set(Object.keys(progress.override));
for (const axis of Object.keys(ENV_DEFAULTS)) {
  if (!(axis in progress.override)) progress.override[axis] = ENV_DEFAULTS[axis];
}
const envValues = () => {
  const out = {};
  for (const axis of Object.values(AXIS_KEYS)) out[axis] = progress.override[axis];
  return out;
};

const view = { w: 0, h: 0 };
const cam = { x: 0, y: 0 };
let veil = null;
const floorAt = x => mainFloorY(x, view.h, WORLD_H);

const ctx = {
  eel, critters, hearts, sparkles, food, water,
  worldH: WORLD_H, view, cam, floorAt,
  center: { x: 240, y: 980 },
  intent: null,
  resetEel(x, y) {
    eel.place(x, y);
    eel.heading = 0; eel.hx = 1; eel.hy = 0;
    eel.speed = 0; eel.speed01 = 0; eel.speedSm = 0; eel.effort = 0;
    eel.mouth = 0; eel.excite01 = 0;
    eel.boostOn = false; eel.boost01 = 0; eel.stamina = 1;
    eel.flareOn = false; eel.flare01 = 0; eel.lightStam = 1; eel.pulseT = -1;
  },
  parkEel() {
    ctx.resetEel(ctx.center.x - PARK, clamp(ctx.center.y, 100, WORLD_H - 100));
  },
};

// ---- resize / zoom -----------------------------------------------------------
let W = 0, H = 0;
function resize() {
  W = window.innerWidth;
  H = window.innerHeight;
  view.w = W / S.zoom;
  view.h = H / S.zoom;
  const dpr = Math.min(window.devicePixelRatio || 1, DPR_MAX);
  eel.resize(WORLD_H);
  water.resize(view.w, view.h, dpr * S.zoom, WORLD_H);
  // the veil's element height bakes the zoom in — rebuild on every change
  veil = new Veil(document.getElementById('veil'), WORLD_H, S.zoom);
  snapCam();
}
window.addEventListener('resize', resize);

function camGoal() {
  const t = (S.adapter && S.adapter.camTarget && S.adapter.camTarget(ctx, S.aState))
    || ctx.center;
  return [t.x - view.w / 2, clamp(t.y - view.h / 2, 0, Math.max(0, WORLD_H - view.h))];
}
function snapCam() {
  const [tx, ty] = camGoal();
  cam.x = tx; cam.y = ty;
}

// ---- asset selection -----------------------------------------------------------
const baselines = new WeakMap();   // record obj → pristine snapshot

function clearStage() {
  critters.clear();
  food.clear();
  hearts.clear();
  sparkles.clear();
}

function selectAsset(id, opts = {}) {
  const adapter = byId(id) || registry[0];
  clearStage();
  S.adapter = adapter;
  S.anim = null;
  if (adapter.defaults) {
    if (adapter.defaults.zoom !== undefined && !opts.keepZoom) {
      S.zoom = adapter.defaults.zoom;
      panel.setZoom(S.zoom);
    }
    for (const [axis, v] of Object.entries(adapter.defaults.env || {})) {
      if (!opts.skipEnvAxes || !opts.skipEnvAxes.has(axis)) progress.override[axis] = v;
    }
    panel.setEnv(envValues());
  }
  S.aState = adapter.setup(ctx);
  S.records = (adapter.records && adapter.records(S.aState)) || [];
  // baseline = the record's PRISTINE values, captured on first sight this
  // session — knob edits keep encoding into the URL across asset switches
  // (EEL_REC is shared by the eel and wig entries), and "reset knobs" always
  // means the shipped values
  for (const r of S.records) {
    if (!baselines.has(r.obj)) baselines.set(r.obj, snapshot(r.obj));
    r.baseline = baselines.get(r.obj);
  }
  if (opts.knobs) {
    for (const k of opts.knobs) {
      const r = S.records.find(rr => rr.id === k.rec);
      if (r && r.fields.some(f => f.path === k.path)) setPath(r.obj, k.path, k.value);
    }
  }
  resize();   // applies any new zoom + snaps the camera
  panel.setBehaviors(adapter.behaviors || [], S.aState || {});
  panel.setKnobs(S.records);
  syncUrl();
}

// a behavior named in the URL replays after the scene settles
function applyAnim(id) {
  const b = (S.adapter.behaviors || []).find(bb => bb.id === id);
  if (!b) return;
  S.anim = id;
  if (b.kind === 'mode') {
    S.adapter.setMode(ctx, S.aState, id);
    panel.reflectMode(id);
  } else if (b.kind === 'hold') {
    S.adapter.setHold(ctx, S.aState, id, true);
    panel.setBehaviors(S.adapter.behaviors, S.aState);
  } else {
    setTimeout(() => S.adapter.fire(ctx, S.aState, id), 600);
  }
}

// ---- URL sync ------------------------------------------------------------------
let urlT = 0;
function writeUrlNow() {
  const q = buildQuery({
    asset: S.adapter.id,
    anim: S.anim,
    speed: S.paused ? 0 : S.speed,
    zoom: S.zoom,
    backdrop: S.backdrop,
    knobs: encodeKnobs(S.records),
    env: envValues(),
  });
  try {
    history.replaceState(null, '', `${location.pathname}?${q}`);
  } catch { /* file:// contexts refuse replaceState — the copy button loses
               live sync there, nothing else breaks */ }
}
function syncUrl() {
  clearTimeout(urlT);
  urlT = setTimeout(writeUrlNow, 250);
}

function copyText(text, label) {
  const done = () => panel.note(`${label} copied`);
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => prompt(label, text));
  else prompt(label, text);
}

// ---- panel ---------------------------------------------------------------------
const panel = initPanel({
  onAsset: id => selectAsset(id),
  onMode: id => {
    S.adapter.setMode?.(ctx, S.aState, id);
    S.anim = id === 'idle' ? null : id;
    panel.reflectMode(id);
    syncUrl();
  },
  onHold: (id, held) => {
    S.adapter.setHold?.(ctx, S.aState, id, held);
    S.anim = held ? id : null;
    syncUrl();
  },
  onFire: id => {
    S.adapter.fire?.(ctx, S.aState, id);
    S.anim = id;
    syncUrl();
  },
  onPause: togglePause,
  onStep: step,
  onSpeed: v => {
    S.speed = v;
    S.paused = false;
    panel.setTime(S.speed, S.paused);
    syncUrl();
  },
  onEnv: (axis, v) => {
    progress.override[axis] = v;
    panel.setEnv({ [axis]: v });
    syncUrl();
  },
  onZoom: v => {
    S.zoom = v;
    resize();
    syncUrl();
  },
  onBackdrop: b => {
    S.backdrop = b;
    waterCanvas.style.visibility = b ? '' : 'hidden';
    syncUrl();
  },
  onKnob: (rec, path, v) => {
    const r = S.records.find(rr => rr.id === rec);
    if (r) setPath(r.obj, path, v);
    syncUrl();
  },
  onCopyRecord: recId => {
    const r = S.records.find(rr => rr.id === recId);
    if (r) copyText(recordSnippet(r.snippetName || r.id, r.obj), `${r.label} record`);
  },
  onResetKnobs: () => {
    for (const r of S.records) {
      for (const f of r.fields) setPath(r.obj, f.path, getPath(r.baseline, f.path));
    }
    panel.refreshKnobs(S.records);
    syncUrl();
  },
  onCopyUrl: () => { writeUrlNow(); copyText(location.href, 'URL'); },
});

function togglePause() {
  S.paused = !S.paused;
  panel.setTime(S.speed, S.paused);
  syncUrl();
}
function step() {
  if (!S.paused) togglePause();
  S.stepQueue++;
}
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') { e.preventDefault(); togglePause(); }
  else if (e.key === '.') step();
});

// ---- boot ------------------------------------------------------------------
// URL-pinned axes beat adapter env defaults on the initial load only; after
// that, switching assets applies its defaults (jump to the angler → the deep).
panel.setAssets(registry, url0.asset || 'eel');
panel.setTime(S.speed, S.paused);
panel.setEnv(envValues());
panel.setZoom(S.zoom);
panel.setBackdrop(S.backdrop);
if (!S.backdrop) waterCanvas.style.visibility = 'hidden';
resize();   // views/veil exist before the first setup reads them
selectAsset(url0.asset || 'eel',
  { knobs: url0.knobs, keepZoom: url0.zoom !== undefined, skipEnvAxes: urlAxes });
panel.refreshKnobs(S.records);
panel.setEnv(envValues());
if (url0.anim) applyAnim(url0.anim);

// ---- the loop ----------------------------------------------------------------
let lastLight = -1, lastLife = -1;
let last = performance.now();
function frame(now) {
  let dt = Math.min((now - last) / 1000, DT_MAX);
  last = now;
  let simDt = S.paused ? 0 : dt * S.speed;
  if (S.stepQueue > 0) { simDt = 1 / 60; S.stepQueue--; }

  // the adapter drives the scene: intent for the eel, upkeep for subjects
  ctx.intent = { active: false, dirX: 0, dirY: 0, throttle: 0,
    mouth: false, boost: false, flare: false };
  S.adapter.tick?.(ctx, S.aState, simDt);

  eel.update(simDt, ctx.intent, WORLD_H, floorAt);
  critters.update(simDt, eel, WORLD_H, water, cam, view.w, view.h,
    food.positions(), floorAt);
  food.update(simDt, eel, cam, view.w, WORLD_H, water);
  hearts.update(simDt);
  sparkles.update(simDt, cam, view.w, view.h, eel, WORLD_H);

  // camera eases in REAL time — pan/zoom stay alive while the sim is frozen
  const [tx, ty] = camGoal();
  cam.x = expApproach(cam.x, tx, dt, CAM_TAU);
  cam.y = expApproach(cam.y, ty, dt, CAM_TAU);
  const vb = `${cam.x.toFixed(1)} ${cam.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}`;
  svg.setAttribute('viewBox', vb);
  glowSvg.setAttribute('viewBox', vb);

  // lighting: one authority, same as main.js (docs/03)
  const light = progress.value('light');
  if (Math.abs(light - lastLight) > 0.001) {
    water.setLight(lightParams(light));
    lastLight = light;
  }
  const life = progress.value('life');
  if (Math.abs(life - lastLife) > 0.002) {
    water.setLife(life);
    lastLife = life;
  }

  // the eel light's veil hole + halo (docs/10), zoom-aware like main.js
  const lightDial = progress.dial(DIALS.eelLight);
  const pulseEnv = flarePulseEnv(eel.pulseU);
  let hole = null;
  let holeRWorld = 0;
  if (lightDial > 0) {
    holeRWorld = (EEL_LIGHT.R_BASE + EEL_LIGHT.R_RAMP * lightDial)
      * (1 + (EEL_LIGHT.FLARE_R - 1) * eel.flare01
         + (EEL_LIGHT.PULSE_R - 1) * pulseEnv);
    const ambient = EEL_LIGHT.HOLE_BASE + EEL_LIGHT.HOLE_RAMP * lightDial;
    hole = {
      x: (eel.x - cam.x) * S.zoom,
      y: eel.y * S.zoom,
      r: holeRWorld * S.zoom,
      a: lerp(lerp(ambient, EEL_LIGHT.FLARE_HOLE, eel.flare01),
              EEL_LIGHT.PULSE_HOLE, pulseEnv),
    };
  }
  veil.update(cam.y, light, hole);

  if (S.backdrop) water.update(simDt, eel, cam);
  eel.render();
  critters.render(hearts);
  food.render();
  hearts.render();
  sparkles.render();
  eelHalo.render(eel, eel.flare01, holeRWorld, eel.pulseU);
  if (S.backdrop) water.render(cam);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
