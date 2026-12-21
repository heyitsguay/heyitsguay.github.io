// The studio panel (docs/specs/s01): plain DOM controls beside the stage.
// Dumb on purpose — studio.js owns all state; this module only builds
// controls and reports interactions through the hooks object.

import { getPath } from './knobs.js';

const $ = id => document.getElementById(id);

const SPEEDS = [0.1, 0.25, 0.5, 1];
const LIGHT_PRESETS = [['bright', 0.9], ['mid', 0.45], ['deep', 0.12]];
const ENV_AXES = [
  ['light', 'light'], ['life', 'life'], ['worldMagic', 'world magic'],
  ['eelMagic', 'eel magic'], ['love', 'love'],
];

export function initPanel(hooks) {
  const assetSel = $('asset-select');
  const behaviorBox = $('behavior-btns');
  const pauseBtn = $('t-pause');
  const speedSeg = $('speed-seg');
  const envBox = $('env-sliders');
  const knobBox = $('knob-recs');
  const noteEl = $('studio-note');
  const envInputs = {};

  // ---- assets --------------------------------------------------------------
  function setAssets(list, currentId) {
    assetSel.innerHTML = '';
    const groups = {};
    for (const a of list) {
      if (!groups[a.group]) {
        groups[a.group] = document.createElement('optgroup');
        groups[a.group].label = a.group;
        assetSel.appendChild(groups[a.group]);
      }
      const o = document.createElement('option');
      o.value = a.id;
      o.textContent = a.label;
      groups[a.group].appendChild(o);
    }
    assetSel.value = currentId;
  }
  assetSel.addEventListener('change', () => hooks.onAsset(assetSel.value));

  // ---- behaviors -----------------------------------------------------------
  const behaviorBtns = {};
  function setBehaviors(behaviors, active) {
    behaviorBox.innerHTML = '';
    for (const k in behaviorBtns) delete behaviorBtns[k];
    if (!behaviors.length) {
      behaviorBox.innerHTML = '<span class="empty">env-only asset — use the sliders</span>';
      return;
    }
    for (const b of behaviors) {
      const btn = document.createElement('button');
      btn.textContent = b.label;
      btn.dataset.kind = b.kind;
      behaviorBtns[b.id] = btn;
      if (b.kind === 'mode') {
        btn.classList.toggle('on', active.mode === b.id);
        btn.addEventListener('click', () => hooks.onMode(b.id));
      } else if (b.kind === 'hold') {
        btn.classList.toggle('on', !!(active.holds && active.holds[b.id]));
        btn.addEventListener('click', () => {
          const held = !btn.classList.contains('on');
          btn.classList.toggle('on', held);
          hooks.onHold(b.id, held);
        });
      } else {
        btn.addEventListener('click', () => hooks.onFire(b.id));
      }
      behaviorBox.appendChild(btn);
    }
  }
  function reflectMode(id) {
    for (const [bid, btn] of Object.entries(behaviorBtns)) {
      if (btn.dataset.kind === 'mode') btn.classList.toggle('on', bid === id);
    }
  }

  // ---- time ----------------------------------------------------------------
  pauseBtn.addEventListener('click', () => hooks.onPause());
  $('t-step').addEventListener('click', () => hooks.onStep());
  const speedBtns = [];
  for (const s of SPEEDS) {
    const btn = document.createElement('button');
    btn.textContent = `${s}×`;
    btn.addEventListener('click', () => hooks.onSpeed(s));
    speedSeg.appendChild(btn);
    speedBtns.push([s, btn]);
  }
  function setTime(speed, paused) {
    pauseBtn.classList.toggle('on', paused);
    pauseBtn.firstChild.textContent = paused ? 'Play ' : 'Pause ';
    for (const [s, btn] of speedBtns) btn.classList.toggle('on', !paused && s === speed);
  }

  // ---- environment ---------------------------------------------------------
  for (const [axis, label] of ENV_AXES) {
    const row = document.createElement('div');
    row.className = 'env-row';
    const lab = document.createElement('label');
    lab.textContent = label;
    const range = document.createElement('input');
    range.type = 'range';
    range.min = 0; range.max = 1; range.step = 0.01;
    const out = document.createElement('output');
    range.addEventListener('input', () => {
      out.value = (+range.value).toFixed(2);
      hooks.onEnv(axis, +range.value);
    });
    row.append(lab, range, out);
    envBox.appendChild(row);
    envInputs[axis] = { range, out };
  }
  function setEnv(values) {
    for (const [axis, v] of Object.entries(values)) {
      const e = envInputs[axis];
      if (!e) continue;
      e.range.value = v;
      e.out.value = (+v).toFixed(2);
    }
  }
  for (const [label, v] of LIGHT_PRESETS) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.addEventListener('click', () => hooks.onEnv('light', v));
    $('light-presets').appendChild(btn);
  }

  const zoomRow = document.createElement('div');
  zoomRow.className = 'env-row';
  const zoomLab = document.createElement('label');
  zoomLab.textContent = 'zoom';
  const zoomRange = document.createElement('input');
  zoomRange.type = 'range';
  zoomRange.min = 0.4; zoomRange.max = 2.5; zoomRange.step = 0.05;
  const zoomOut = document.createElement('output');
  zoomRange.addEventListener('input', () => {
    zoomOut.value = (+zoomRange.value).toFixed(2);
    hooks.onZoom(+zoomRange.value);
  });
  zoomRow.append(zoomLab, zoomRange, zoomOut);
  $('zoom-row').appendChild(zoomRow);
  function setZoom(v) {
    zoomRange.value = v;
    zoomOut.value = (+v).toFixed(2);
  }

  const backdropChk = $('backdrop-chk');
  backdropChk.addEventListener('change', () => hooks.onBackdrop(backdropChk.checked));
  function setBackdrop(b) { backdropChk.checked = b; }

  // ---- knobs -----------------------------------------------------------------
  const knobInputs = [];   // [{rec, path, range, num}]
  function setKnobs(records) {
    knobBox.innerHTML = '';
    knobInputs.length = 0;
    if (!records.length) {
      knobBox.innerHTML = '<span class="empty">no parameter record yet '
        + '(module constants) — migrate opportunistically</span>';
      return;
    }
    for (const r of records) {
      const det = document.createElement('details');
      det.open = true;
      const sum = document.createElement('summary');
      const title = document.createElement('span');
      title.textContent = r.label;
      const copy = document.createElement('button');
      copy.textContent = 'copy record';
      copy.addEventListener('click', e => {
        e.preventDefault();
        hooks.onCopyRecord(r.id);
      });
      sum.append(title, copy);
      det.appendChild(sum);
      for (const f of r.fields) {
        const row = document.createElement('div');
        row.className = 'knob-row';
        const lab = document.createElement('label');
        lab.textContent = f.label || f.path;
        lab.title = `${r.id}.${f.path}`;
        const range = document.createElement('input');
        range.type = 'range';
        range.min = f.min; range.max = f.max; range.step = f.step;
        const num = document.createElement('input');
        num.type = 'number';
        num.min = f.min; num.max = f.max; num.step = f.step;
        const v = getPath(r.obj, f.path);
        range.value = v; num.value = v;
        range.addEventListener('input', () => {
          num.value = range.value;
          hooks.onKnob(r.id, f.path, +range.value);
        });
        num.addEventListener('input', () => {
          if (!Number.isFinite(+num.value)) return;
          range.value = num.value;
          hooks.onKnob(r.id, f.path, +num.value);
        });
        row.append(lab, range, num);
        det.appendChild(row);
        knobInputs.push({ rec: r.id, path: f.path, range, num });
      }
      knobBox.appendChild(det);
    }
  }
  // push record values back into the inputs (URL overrides, reset)
  function refreshKnobs(records) {
    for (const k of knobInputs) {
      const r = records.find(rr => rr.id === k.rec);
      if (!r) continue;
      const v = getPath(r.obj, k.path);
      k.range.value = v;
      k.num.value = v;
    }
  }

  // ---- share -----------------------------------------------------------------
  $('copy-url').addEventListener('click', () => hooks.onCopyUrl());
  $('reset-knobs').addEventListener('click', () => hooks.onResetKnobs());

  let noteT = 0;
  function note(msg) {
    noteEl.textContent = msg;
    clearTimeout(noteT);
    noteT = setTimeout(() => { noteEl.textContent = ''; }, 4000);
  }

  return {
    setAssets, setBehaviors, reflectMode, setTime, setEnv, setZoom,
    setBackdrop, setKnobs, refreshKnobs, note,
  };
}
