// The adapter registry (docs/specs/s01): every reviewable asset, in gallery
// order. Adapters are the ONLY per-asset studio code — keep them thin.
//
// Adapter contract (all hooks optional except id/label/group/setup):
//   defaults: { zoom?, env?: {axis: 0..1} }   applied on select (URL wins)
//   setup(ctx) → state          place the subject; set ctx.center
//   behaviors: [{id, label, kind: 'mode'|'hold'|'trigger'}]
//   setMode(ctx, st, id) / setHold(ctx, st, id, held) / fire(ctx, st, id)
//   tick(ctx, st, dt)           per-frame drive/upkeep; may write ctx.intent
//   camTarget(ctx, st) → {x,y}  camera anchor (default: ctx.center)
//   records(st) → [{id, label, obj, snippetName, fields:[{path,label,min,max,step}]}]

import { makeEelAdapter } from './eel.js';
import { critterAdapters } from './critters.js';
import { heartsAdapter, sparklesAdapter, foodAdapters, kelpAdapter } from './misc.js';

export const registry = [
  makeEelAdapter({ id: 'eel', label: 'The Eel', zoom: 1 }),
  makeEelAdapter({ id: 'wig', label: 'Wig (close-up)', zoom: 2 }),
  ...critterAdapters,
  heartsAdapter,
  sparklesAdapter,
  ...foodAdapters,
  kelpAdapter,
];

export const byId = id => registry.find(a => a.id === id);
