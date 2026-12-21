// Eel adapter (docs/specs/s01): drives the real Eel through scripted intent —
// the same struct input.js produces — so every behavior reviewed here is the
// shipping code path. Knobs bind to EEL_REC (js/eel.js), the prototype
// parameter record.

import { EEL_REC } from '../../eel.js';
import { EEL_HEART } from '../../tuning.js';

const WAVE_FIELDS = [
  { path: 'wavelengths', label: 'wavelengths', min: 0.5, max: 3, step: 0.05 },
  { path: 'freqBase', label: 'freq idle', min: 0, max: 1.5, step: 0.01 },
  { path: 'freqSlope', label: 'freq slope', min: 0, max: 6, step: 0.05 },
  { path: 'ampBase', label: 'amp idle', min: 0, max: 6, step: 0.1 },
  { path: 'ampSlope', label: 'amp slope', min: 0, max: 40, step: 0.5 },
  { path: 'envHead', label: 'env head', min: 0, max: 1, step: 0.01 },
  { path: 'envExp', label: 'env exp', min: 0.5, max: 3, step: 0.05 },
  { path: 'headwigBase', label: 'headwig idle', min: 0, max: 0.3, step: 0.005 },
  { path: 'headwigSlope', label: 'headwig slope', min: 0, max: 0.5, step: 0.005 },
];

const WIG_FIELDS = [
  { path: 'lenBase', label: 'lock length', min: 8, max: 80, step: 1 },
  { path: 'lenStep', label: 'length step', min: 0, max: 20, step: 0.5 },
  { path: 'thick', label: 'thickness', min: 0.2, max: 4, step: 0.05 },
  { path: 'thickVar', label: 'thick var', min: 0, max: 3, step: 0.05 },
  { path: 'arcStart', label: 'arc start°', min: 0, max: 120, step: 1 },
  { path: 'arcEnd', label: 'arc end°', min: 90, max: 200, step: 1 },
  { path: 'ovalRa', label: 'oval r along', min: 6, max: 26, step: 0.5 },
  { path: 'ovalRb', label: 'oval r up', min: 3, max: 20, step: 0.5 },
  { path: 'rootProud', label: 'root proud', min: 0, max: 3, step: 0.05 },
  { path: 'restTau', label: 'rest τ', min: 0.3, max: 8, step: 0.1 },
  { path: 'liftBase', label: 'lift', min: 0, max: 1, step: 0.01 },
  { path: 'swayBeat', label: 'sway beat', min: 0, max: 60, step: 0.5 },
  { path: 'swayBeatSlope', label: 'beat slope', min: 0, max: 80, step: 0.5 },
  { path: 'swayBeatFreq', label: 'beat freq', min: 0.2, max: 4, step: 0.05 },
  { path: 'swaySlow', label: 'sway slow', min: 0, max: 40, step: 0.5 },
  { path: 'swaySlowF', label: 'slow freq', min: 0.05, max: 2, step: 0.01 },
  { path: 'shoulder', label: 'shoulder', min: 0.05, max: 0.9, step: 0.01 },
  { path: 'rootW', label: 'root width', min: 0.1, max: 1, step: 0.01 },
  { path: 'tipExp', label: 'tip taper', min: 0.2, max: 3, step: 0.05 },
  { path: 'minW', label: 'min width', min: 0, max: 2, step: 0.05 },
];

// One factory, two gallery entries: the whole eel, and the wig close-up.
export function makeEelAdapter({ id, label, zoom = 1 }) {
  return {
    id, label, group: 'Eel',
    defaults: { zoom, env: { eelMagic: 1 } },   // powers unlocked for review

    setup(ctx) {
      ctx.center = { x: 240, y: 980 };
      ctx.resetEel(ctx.center.x, ctx.center.y);
      return { mode: 'idle', holds: { boost: false, flare: false, mouth: false }, a: 0 };
    },

    behaviors: [
      { id: 'idle', label: 'Idle', kind: 'mode' },
      { id: 'cruise', label: 'Cruise', kind: 'mode' },
      { id: 'circle', label: 'Circle', kind: 'mode' },
      { id: 'boost', label: 'Boost', kind: 'hold' },
      { id: 'flare', label: 'Flare', kind: 'hold' },
      { id: 'mouth', label: 'Mouth', kind: 'hold' },
      { id: 'greet', label: 'Greet', kind: 'trigger' },
      { id: 'excite', label: 'Excite', kind: 'trigger' },
    ],

    setMode(ctx, st, mode) { st.mode = mode; },
    setHold(ctx, st, hold, held) { st.holds[hold] = held; },
    fire(ctx, st, id) {
      if (id === 'greet') {
        ctx.hearts.emit(ctx.eel.x + ctx.eel.hx * 6, ctx.eel.y - 18, EEL_HEART);
        ctx.critters.greet(ctx.eel, ctx.hearts);
      } else if (id === 'excite') {
        ctx.eel.excite(0.6);
      }
    },

    tick(ctx, st, dt) {
      const i = ctx.intent;
      if (st.mode === 'cruise') {
        i.active = true; i.dirX = 1; i.dirY = 0; i.throttle = 0.55;
      } else if (st.mode === 'circle') {
        st.a += dt * 1.1;   // the steering target orbits; the eel arcs after it
        i.active = true; i.dirX = Math.cos(st.a); i.dirY = Math.sin(st.a);
        i.throttle = 0.6;
      }
      i.boost = st.holds.boost;
      i.flare = st.holds.flare;
      i.mouth = st.holds.mouth;
      // workbench fuel: pinned while held, so a long look never runs dry —
      // release the button to review the ease-out/recharge
      if (st.holds.boost) ctx.eel.stamina = 1;
      if (st.holds.flare) ctx.eel.lightStam = 1;
    },

    camTarget(ctx) { return { x: ctx.eel.x, y: ctx.eel.y }; },

    records() {
      return [
        { id: 'wave', label: 'Wave & wiggle', obj: EEL_REC.wave,
          snippetName: 'EEL_REC.wave', fields: WAVE_FIELDS },
        { id: 'wig', label: 'Wig', obj: EEL_REC.wig,
          snippetName: 'EEL_REC.wig', fields: WIG_FIELDS },
      ];
    },
  };
}
