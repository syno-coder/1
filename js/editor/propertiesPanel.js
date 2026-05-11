// =========================================
// AZEEL STUDIO — Properties Panel
// =========================================

import { STATE, getSelected, updateObject } from './state.js';
import { renderAll } from './canvasEngine.js';
import { pushHistory } from './history.js';
import { debounce } from './utils.js';

const FONTS = [
  'Plus Jakarta Sans', 'Syne', 'Arial', 'Georgia',
  'Courier New', 'Trebuchet MS', 'Impact', 'Verdana',
  'Times New Roman', 'Comic Sans MS', 'Palatino'
];

export function refreshPropsPanel() {
  const content = document.getElementById('propsContent');
  if (!content) return;
  const tab = document.querySelector('.props-tab.active')?.dataset?.tab;
  if (tab === 'layers') return;

  const sel = getSelected();
  if (!sel) {
    renderNoSelection(content);
    return;
  }

  switch (sel.type) {
    case 'text': renderTextProps(content, sel); break;
    case 'image':
    case 'background': renderImageProps(content, sel); break;
    case 'shape': renderShapeProps(content, sel); break;
    case 'sticker': renderStickerProps(content, sel); break;
    default: renderGenericProps(content, sel);
  }
}

function renderNoSelection(container) {
  container.innerHTML = '';
  const empty = document.createElement('div');
  empty.className = 'empty-state';
  empty.innerHTML = `
    <svg width="40" height="40" fill="none" viewBox="0 0 40 40"><path d="M10 10h20v20H10z" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2"/><path d="M20 16v8M16 20h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
    <h4>Nothing selected</h4>
    <p>Click an object on the canvas to edit its properties</p>
  `;
  container.appendChild(empty);
}

function renderGenericProps(container, obj) {
  container.innerHTML = '';
  appendTransformProps(container, obj);
  appendAlignmentProps(container, obj);
  appendVisibilityProps(container, obj);
}

function renderTextProps(container, obj) {
  container.innerHTML = '';
  const style = obj.style || {};

  // Text content
  group(container, 'Content', () => {
    const ta = propTextarea(obj.text || '', (v) => {
      updateObject(obj.id, { text: v.replace(/[<>]/g, '') });
      renderAll();
    });
    container.lastChild.appendChild(ta);
  });

  // Font
  group(container, 'Font', () => {
    const sel = document.createElement('select');
    sel.className = 'prop-select';
    FONTS.forEach(f => {
      const o = document.createElement('option');
      o.value = f; o.textContent = f;
      if (f === style.fontFamily) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => {
      updateStyle(obj, { fontFamily: sel.value });
    });
    const g = container.lastChild;
    g.appendChild(sel);

    const row = document.createElement('div');
    row.className = 'prop-row';
    row.style.marginTop = '6px';
    row.appendChild(propNumber('Size', style.fontSize || 48, 8, 300, v => updateStyle(obj, { fontSize: v })));
    row.appendChild(propSelect('Weight', ['300','400','500','600','700','800','900'], style.fontWeight || '700', v => updateStyle(obj, { fontWeight: v })));
    g.appendChild(row);

    const row2 = document.createElement('div');
    row2.className = 'prop-row';
    row2.style.marginTop = '6px';
    row2.appendChild(propSelect('Align', ['left','center','right'], style.align || 'center', v => updateStyle(obj, { align: v })));
    row2.appendChild(propNumber('Spacing', style.letterSpacing || 0, -10, 50, v => updateStyle(obj, { letterSpacing: v })));
    g.appendChild(row2);
  });

  // Color & Effects
  group(container, 'Color', () => {
    const g = container.lastChild;
    const row = document.createElement('div');
    row.className = 'prop-row';
    row.appendChild(propColor('Fill', style.color || '#ffffff', v => updateStyle(obj, { color: v })));
    const gradToggle = propCheckbox('Gradient', style.gradient || false, v => updateStyle(obj, { gradient: v }));
    row.appendChild(gradToggle);
    g.appendChild(row);

    if (style.gradient) {
      const row2 = document.createElement('div');
      row2.className = 'prop-row';
      row2.style.marginTop = '6px';
      row2.appendChild(propColor('Color 2', style.color2 || '#A78BFA', v => updateStyle(obj, { color2: v })));
      g.appendChild(row2);
    }
  });

  group(container, 'Effects', () => {
    const g = container.lastChild;
    g.appendChild(propRange('Stroke', style.strokeWidth || 0, 0, 20, v => updateStyle(obj, { strokeWidth: v })));
    g.appendChild(propColor('Stroke Color', style.strokeColor || '#000', v => updateStyle(obj, { strokeColor: v })));
    g.appendChild(propRange('Shadow Blur', style.shadowBlur || 0, 0, 40, v => updateStyle(obj, { shadowBlur: v })));
    g.appendChild(propColor('Shadow Color', style.shadowColor || 'rgba(0,0,0,0.8)', v => updateStyle(obj, { shadowColor: v })));
    g.appendChild(propRange('Glow', style.glowBlur || 0, 0, 60, v => updateStyle(obj, { glowBlur: v })));
    g.appendChild(propColor('Glow Color', style.glowColor || '#22D3EE', v => updateStyle(obj, { glowColor: v })));
  });

  group(container, 'Background', () => {
    const g = container.lastChild;
    g.appendChild(propColor('BG Color', style.bgColor || '', v => updateStyle(obj, { bgColor: v || '' })));
    g.appendChild(propRange('BG Padding', style.bgPadding || 0, 0, 40, v => updateStyle(obj, { bgPadding: v })));
    g.appendChild(propRange('BG Radius', style.bgRadius || 0, 0, 40, v => updateStyle(obj, { bgRadius: v })));
  });

  appendTransformProps(container, obj);
  appendAlignmentProps(container, obj);
  appendVisibilityProps(container, obj);
}

function renderImageProps(container, obj) {
  container.innerHTML = '';
  const adj = obj.adjustments || { brightness: 0, contrast: 0, saturation: 0, blur: 0, vignette: 0 };

  group(container, 'Adjustments', () => {
    const g = container.lastChild;
    const resetBtn = document.createElement('button');
    resetBtn.className = 'prop-btn';
    resetBtn.textContent = 'Reset All';
    resetBtn.style.width = '100%';
    resetBtn.style.marginBottom = '8px';
    resetBtn.addEventListener('click', () => {
      updateObject(obj.id, { adjustments: { brightness: 0, contrast: 0, saturation: 0, blur: 0, vignette: 0, opacity: 1 } });
      pushHistory('reset adjustments');
      renderAll();
      refreshPropsPanel();
    });
    g.appendChild(resetBtn);

    g.appendChild(propRange('Brightness', adj.brightness || 0, -100, 100, v => updateAdj(obj, 'brightness', v)));
    g.appendChild(propRange('Contrast', adj.contrast || 0, -100, 100, v => updateAdj(obj, 'contrast', v)));
    g.appendChild(propRange('Saturation', adj.saturation || 0, -100, 100, v => updateAdj(obj, 'saturation', v)));
    g.appendChild(propRange('Blur', adj.blur || 0, 0, 20, v => updateAdj(obj, 'blur', v)));
    g.appendChild(propRange('Vignette', adj.vignette || 0, 0, 1, v => updateAdj(obj, 'vignette', v), 0.01));
  });

  appendTransformProps(container, obj);
  appendAlignmentProps(container, obj);
  appendVisibilityProps(container, obj);
}

function renderShapeProps(container, obj) {
  container.innerHTML = '';
  const style = obj.style || {};

  group(container, 'Fill', () => {
    const g = container.lastChild;
    const row = document.createElement('div');
    row.className = 'prop-row';
    row.appendChild(propColor('Color', style.color || '#22D3EE', v => updateStyle(obj, { color: v })));
    row.appendChild(propCheckbox('Gradient', style.gradient || false, v => updateStyle(obj, { gradient: v })));
    g.appendChild(row);
    if (style.gradient) {
      const row2 = document.createElement('div');
      row2.className = 'prop-row';
      row2.style.marginTop = '6px';
      row2.appendChild(propColor('Color 2', style.color2 || '#A78BFA', v => updateStyle(obj, { color2: v })));
      g.appendChild(row2);
    }
  });

  group(container, 'Border', () => {
    const g = container.lastChild;
    g.appendChild(propRange('Width', style.borderWidth || 0, 0, 30, v => updateStyle(obj, { borderWidth: v })));
    g.appendChild(propColor('Color', style.borderColor || '#ffffff', v => updateStyle(obj, { borderColor: v })));
    if (obj.shape === 'rounded-rect') {
      g.appendChild(propRange('Radius', style.radius || 16, 0, 100, v => updateStyle(obj, { radius: v })));
    }
  });

  appendTransformProps(container, obj);
  appendAlignmentProps(container, obj);
  appendVisibilityProps(container, obj);
}

function renderStickerProps(container, obj) {
  container.innerHTML = '';
  appendTransformProps(container, obj);
  appendVisibilityProps(container, obj);
}

function appendTransformProps(container, obj) {
  group(container, 'Transform', () => {
    const g = container.lastChild;
    const row1 = document.createElement('div'); row1.className = 'prop-row';
    row1.appendChild(propNumber('X', Math.round(obj.x), -9999, 9999, v => { updateObject(obj.id, {x:v}); renderAll(); }));
    row1.appendChild(propNumber('Y', Math.round(obj.y), -9999, 9999, v => { updateObject(obj.id, {y:v}); renderAll(); }));
    g.appendChild(row1);

    const row2 = document.createElement('div'); row2.className = 'prop-row'; row2.style.marginTop = '6px';
    row2.appendChild(propNumber('W', Math.round(obj.width), 1, 9999, v => { updateObject(obj.id, {width:v}); renderAll(); }));
    row2.appendChild(propNumber('H', Math.round(obj.height), 1, 9999, v => { updateObject(obj.id, {height:v}); renderAll(); }));
    g.appendChild(row2);

    const row3 = document.createElement('div'); row3.className = 'prop-row'; row3.style.marginTop = '6px';
    row3.appendChild(propNumber('Rotate', Math.round(obj.rotation || 0), -360, 360, v => { updateObject(obj.id, {rotation:v}); renderAll(); }));
    row3.appendChild(propRange('Opacity', obj.opacity !== undefined ? obj.opacity : 1, 0, 1, v => { updateObject(obj.id, {opacity:v}); renderAll(); }, 0.01));
    g.appendChild(row3);
  });
}

function appendAlignmentProps(container, obj) {
  group(container, 'Align to Canvas', () => {
    const g = container.lastChild;
    const row = document.createElement('div'); row.className = 'prop-btn-row';
    const aligns = [
      { label: '←', title: 'Left', fn: () => { updateObject(obj.id, {x:0}); renderAll(); pushHistory('align'); } },
      { label: '→', title: 'Right', fn: () => { updateObject(obj.id, {x:STATE.canvasWidth-obj.width}); renderAll(); pushHistory('align'); } },
      { label: '↑', title: 'Top', fn: () => { updateObject(obj.id, {y:0}); renderAll(); pushHistory('align'); } },
      { label: '↓', title: 'Bottom', fn: () => { updateObject(obj.id, {y:STATE.canvasHeight-obj.height}); renderAll(); pushHistory('align'); } },
      { label: '↔', title: 'Center H', fn: () => { updateObject(obj.id, {x:(STATE.canvasWidth-obj.width)/2}); renderAll(); pushHistory('align'); } },
      { label: '↕', title: 'Center V', fn: () => { updateObject(obj.id, {y:(STATE.canvasHeight-obj.height)/2}); renderAll(); pushHistory('align'); } },
    ];
    aligns.forEach(a => {
      const btn = document.createElement('button');
      btn.className = 'prop-btn'; btn.title = a.title; btn.textContent = a.label;
      btn.addEventListener('click', a.fn);
      row.appendChild(btn);
    });
    g.appendChild(row);
  });
}

function appendVisibilityProps(container, obj) {
  group(container, 'Layer', () => {
    const g = container.lastChild;
    const row = document.createElement('div'); row.className = 'prop-btn-row';

    const visBtn = document.createElement('button');
    visBtn.className = 'prop-btn' + (obj.visible ? ' active' : '');
    visBtn.innerHTML = `<svg width="14" height="14" fill="none" viewBox="0 0 14 14"><ellipse cx="7" cy="7" rx="5" ry="3.5" stroke="currentColor" stroke-width="1.2"/><circle cx="7" cy="7" r="1.5" fill="currentColor"/></svg> Visible`;
    visBtn.addEventListener('click', () => { updateObject(obj.id, {visible:!obj.visible}); renderAll(); refreshPropsPanel(); });

    const lockBtn = document.createElement('button');
    lockBtn.className = 'prop-btn' + (obj.locked ? ' active' : '');
    lockBtn.innerHTML = `<svg width="14" height="14" fill="none" viewBox="0 0 14 14"><rect x="2" y="6" width="10" height="7" rx="1" stroke="currentColor" stroke-width="1.2"/><path d="M4 6V4a3 3 0 016 0v2" stroke="currentColor" stroke-width="1.2"/></svg> Lock`;
    lockBtn.addEventListener('click', () => { updateObject(obj.id, {locked:!obj.locked}); refreshPropsPanel(); });

    const dupBtn = document.createElement('button');
    dupBtn.className = 'prop-btn';
    dupBtn.innerHTML = `<svg width="14" height="14" fill="none" viewBox="0 0 14 14"><rect x="4" y="4" width="8" height="8" rx="1" stroke="currentColor" stroke-width="1.2"/><path d="M2 10V3a1 1 0 011-1h7" stroke="currentColor" stroke-width="1.2"/></svg>`;
    dupBtn.title = 'Duplicate';
    dupBtn.addEventListener('click', () => {
      const { duplicateObject: dup } = STATE; // use imported
      import('./state.js').then(({ duplicateObject }) => {
        const n = duplicateObject(obj.id);
        STATE.selectedId = n.id;
        import('./history.js').then(({ pushHistory: ph }) => ph('duplicate'));
        import('./canvasEngine.js').then(({ renderAll: ra }) => ra());
        import('./layersPanel.js').then(({ refreshLayersPanel: rl }) => rl());
        refreshPropsPanel();
      });
    });

    row.appendChild(visBtn);
    row.appendChild(lockBtn);
    row.appendChild(dupBtn);
    g.appendChild(row);
  });
}

// =========================================
// PROP ELEMENTS
// =========================================
function group(container, label, fn) {
  const wrap = document.createElement('div');
  wrap.className = 'prop-group';
  const lbl = document.createElement('span');
  lbl.className = 'prop-label';
  lbl.textContent = label;
  wrap.appendChild(lbl);
  container.appendChild(wrap);
  fn();
}

function propNumber(label, value, min, max, onChange) {
  const wrap = document.createElement('div');
  wrap.style.flex = '1';
  const lbl = document.createElement('div');
  lbl.style.cssText = 'font-size:0.6rem;color:var(--text3);margin-bottom:3px;font-weight:600';
  lbl.textContent = label;
  const input = document.createElement('input');
  input.type = 'number';
  input.className = 'prop-input';
  input.value = value;
  input.min = min; input.max = max;
  input.style.width = '100%';
  input.addEventListener('input', debounce(() => {
    onChange(parseFloat(input.value) || 0);
    pushHistory('property change');
  }, 200));
  wrap.appendChild(lbl);
  wrap.appendChild(input);
  return wrap;
}

function propRange(label, value, min, max, onChange, step = 1) {
  const wrap = document.createElement('div');
  wrap.style.marginBottom = '8px';
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;justify-content:space-between;margin-bottom:4px';
  const lbl = document.createElement('span');
  lbl.style.cssText = 'font-size:0.65rem;color:var(--text3);font-weight:600';
  lbl.textContent = label;
  const val = document.createElement('span');
  val.style.cssText = 'font-size:0.65rem;color:var(--text2)';
  val.textContent = typeof value === 'number' ? (step < 1 ? value.toFixed(2) : Math.round(value)) : value;
  row.appendChild(lbl); row.appendChild(val);
  const range = document.createElement('input');
  range.type = 'range'; range.className = 'prop-range';
  range.min = min; range.max = max; range.step = step; range.value = value;
  range.addEventListener('input', () => {
    const v = parseFloat(range.value);
    val.textContent = step < 1 ? v.toFixed(2) : Math.round(v);
    onChange(v);
    renderAll();
  });
  range.addEventListener('change', () => pushHistory('property change'));
  wrap.appendChild(row);
  wrap.appendChild(range);
  return wrap;
}

function propColor(label, value, onChange) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;gap:3px;flex:1';
  const lbl = document.createElement('div');
  lbl.style.cssText = 'font-size:0.6rem;color:var(--text3);font-weight:600';
  lbl.textContent = label;
  const input = document.createElement('input');
  input.type = 'color';
  input.className = 'prop-color';
  // Handle rgba/hex conversion
  try {
    if (value && value.startsWith('#') && value.length >= 7) input.value = value.substring(0,7);
    else if (value && value.startsWith('rgba')) input.value = '#ffffff';
    else input.value = value || '#ffffff';
  } catch(e) { input.value = '#ffffff'; }
  input.addEventListener('input', () => { onChange(input.value); renderAll(); });
  input.addEventListener('change', () => pushHistory('color change'));
  wrap.appendChild(lbl); wrap.appendChild(input);
  return wrap;
}

function propSelect(label, options, value, onChange) {
  const wrap = document.createElement('div');
  wrap.style.flex = '1';
  const lbl = document.createElement('div');
  lbl.style.cssText = 'font-size:0.6rem;color:var(--text3);margin-bottom:3px;font-weight:600';
  lbl.textContent = label;
  const sel = document.createElement('select');
  sel.className = 'prop-select';
  options.forEach(o => {
    const opt = document.createElement('option');
    opt.value = o; opt.textContent = o;
    if (o === value || o === String(value)) opt.selected = true;
    sel.appendChild(opt);
  });
  sel.addEventListener('change', () => { onChange(sel.value); renderAll(); pushHistory('property change'); });
  wrap.appendChild(lbl); wrap.appendChild(sel);
  return wrap;
}

function propCheckbox(label, checked, onChange) {
  const wrap = document.createElement('label');
  wrap.style.cssText = 'display:flex;align-items:center;gap:5px;cursor:pointer;font-size:0.75rem;color:var(--text2);flex-shrink:0;margin-top:16px';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => { onChange(input.checked); renderAll(); refreshPropsPanel(); pushHistory('toggle'); });
  wrap.appendChild(input);
  wrap.appendChild(document.createTextNode(label));
  return wrap;
}

function propTextarea(value, onChange) {
  const ta = document.createElement('textarea');
  ta.className = 'prop-input';
  ta.style.cssText = 'width:100%;min-height:60px;resize:vertical;line-height:1.4';
  ta.value = value;
  ta.setAttribute('autocomplete', 'off');
  ta.setAttribute('spellcheck', 'false');
  ta.addEventListener('input', debounce(() => {
    onChange(ta.value);
    pushHistory('text edit');
  }, 300));
  return ta;
}

function updateStyle(obj, styleProps) {
  updateObject(obj.id, { style: { ...obj.style, ...styleProps } });
  renderAll();
}

function updateAdj(obj, key, value) {
  updateObject(obj.id, { adjustments: { ...(obj.adjustments || {}), [key]: value } });
  renderAll();
}

// Init props panel tabs
export function initPropsPanel() {
  document.querySelectorAll('.props-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.props-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const which = tab.dataset.tab;
      if (which === 'layers') {
        import('./layersPanel.js').then(({ refreshLayersPanel }) => refreshLayersPanel());
      } else {
        refreshPropsPanel();
      }
    });
  });
  refreshPropsPanel();
}
