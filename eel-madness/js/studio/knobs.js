// Knob plumbing for the animator studio (docs/specs/s01): dotted-path access
// into parameter records, baseline snapshots + diff encoding for URL sharing,
// and the "copy record" snippet. Pure module — no DOM, testable headless.

export const getPath = (obj, path) =>
  path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);

export function setPath(obj, path, v) {
  const ks = path.split('.');
  let o = obj;
  for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
  o[ks[ks.length - 1]] = v;
}

// Deep numeric snapshot — records are plain nested objects of numbers.
export const snapshot = obj => JSON.parse(JSON.stringify(obj));

// Records carry {id, obj, baseline, fields:[{path}]}. Only values that moved
// off the baseline encode, so shared URLs stay short.
export function encodeKnobs(records) {
  const parts = [];
  for (const r of records) {
    for (const f of r.fields) {
      const v = getPath(r.obj, f.path);
      const b = getPath(r.baseline, f.path);
      if (typeof v === 'number' && v !== b) {
        parts.push(`${r.id}.${f.path}=${+v.toFixed(4)}`);
      }
    }
  }
  return parts.join(',');
}

// "recId.dotted.path=value,…" → [{rec, path, value}]; junk entries drop out.
export function decodeKnobs(s) {
  const out = [];
  for (const pair of String(s || '').split(',')) {
    const eq = pair.lastIndexOf('=');
    if (eq <= 0) continue;
    const key = pair.slice(0, eq);
    const value = parseFloat(pair.slice(eq + 1));
    const dot = key.indexOf('.');
    if (dot <= 0 || !Number.isFinite(value)) continue;
    out.push({ rec: key.slice(0, dot), path: key.slice(dot + 1), value });
  }
  return out;
}

// A paste-ready JS block of the record's current values, for feedback like
// "use this wig": bare keys, 2-space indent, house comment-free literal.
export function recordSnippet(name, obj) {
  const json = JSON.stringify(obj, null, 2)
    .replace(/"([A-Za-z_$][\w$]*)":/g, '$1:');
  return `${name} = ${json};`;
}
