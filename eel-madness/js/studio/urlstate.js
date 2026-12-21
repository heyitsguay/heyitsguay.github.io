// URL-addressable studio state (docs/specs/s01): any view can be pasted into
// a feedback message. The five progression axes ride the SAME params the game
// already parses (?light=…, docs/08 previews) — progress.js reads them on
// studio.html for free; this module only round-trips the studio's own state.
// Pure module — no DOM at import, testable headless.

import { decodeKnobs } from './knobs.js';

// lowercase param → progress axis (mirrors progress.js URL_KEYS)
export const AXIS_KEYS = {
  light: 'light', life: 'life', worldmagic: 'worldMagic',
  eelmagic: 'eelMagic', love: 'love',
};

export function parseParams(search) {
  const q = new URLSearchParams(search);
  const st = {};
  if (q.has('asset')) st.asset = q.get('asset');
  if (q.has('anim')) st.anim = q.get('anim');
  if (q.has('speed')) {
    const v = parseFloat(q.get('speed'));
    if (Number.isFinite(v) && v >= 0) st.speed = v;
  }
  if (q.has('zoom')) {
    const v = parseFloat(q.get('zoom'));
    if (Number.isFinite(v) && v > 0) st.zoom = v;
  }
  if (q.has('backdrop')) st.backdrop = q.get('backdrop') !== '0';
  if (q.has('k')) st.knobs = decodeKnobs(q.get('k'));
  return st;
}

// env: {axis: 0..1}; knobs: pre-encoded diff string ('' = none).
export function buildQuery({ asset, anim, speed, zoom, backdrop, knobs, env }) {
  const q = new URLSearchParams();
  if (asset) q.set('asset', asset);
  if (anim) q.set('anim', anim);
  for (const [key, axis] of Object.entries(AXIS_KEYS)) {
    if (env && env[axis] !== undefined) q.set(key, +env[axis].toFixed(3));
  }
  if (speed !== undefined && speed !== 1) q.set('speed', speed);
  if (zoom !== undefined && Math.abs(zoom - 1) > 1e-9) q.set('zoom', +zoom.toFixed(2));
  if (backdrop === false) q.set('backdrop', '0');
  if (knobs) q.set('k', knobs);
  return q.toString();
}
