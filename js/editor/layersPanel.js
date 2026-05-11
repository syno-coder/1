// =========================================
// AZEEL STUDIO — Layers Panel
// =========================================

import { STATE, updateObject, removeObject, duplicateObject } from './state.js';
import { renderAll } from './canvasEngine.js';
import { pushHistory } from './history.js';
import { refreshPropsPanel } from './propertiesPanel.js';
import { showToast } from './utils.js';

const TYPE_ICONS = {
  background: `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><rect x="1" y="1" width="10" height="10" rx="1" stroke="currentColor" stroke-width="1.2" fill="currentColor" opacity=".3"/></svg>`,
  image: `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><rect x="1" y="1" width="10" height="10" rx="1" stroke="currentColor" stroke-width="1.2"/><path d="M1 9l3-3 2 2 2-3 3 4H1z" fill="currentColor" opacity=".5"/></svg>`,
  text: `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><path d="M2 3h8M6 3v6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  shape: `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8" rx="1" stroke="currentColor" stroke-width="1.2"/></svg>`,
  sticker: `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><path d="M6 1l1.3 2.7 3 .4-2.2 2.1.5 3L6 7.75 3.4 9.2l.5-3L1.7 4.1l3-.4L6 1z" stroke="currentColor" stroke-width="1.1"/></svg>`
};

let dragSrcIdx = null;

export function refreshLayersPanel() {
  const tab = document.querySelector('.props-tab.active')?.dataset?.tab;
  if (tab !== 'layers') return;

  const container = document.getElementById('propsContent');
  if (!container) return;
  container.innerHTML = '';

  // Add layer buttons
  const toolbar = document.createElement('div');
  toolbar.style.cssText = 'display:flex;gap:4px;margin-bottom:8px';

  const addTextBtn = mkLayerBtn(
    `<svg width="14" height="14" fill="none" viewBox="0 0 14 14"><path d="M2 3h10M7 3v8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    'Add Text', () => {
      import('./canvasEngine.js').then(({ addText }) => {
        addText();
        document.querySelector('.props-tab[data-tab="layers"]')?.click();
      });
    }
  );

  const deleteAllBtn = mkLayerBtn(
    `<svg width="14" height="14" fill="none" viewBox="0 0 14 14"><path d="M2 4h10M5 4V2h4v2M5 6v5M9 6v5M3 4l1 8h6l1-8" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>`,
    'Clear All', () => {
      if (confirm('Clear all layers?')) {
        STATE.objects = [];
        STATE.selectedId = null;
        pushHistory('clear all');
        renderAll();
        refreshLayersPanel();
        refreshPropsPanel();
      }
    }
  );
  deleteAllBtn.style.marginLeft = 'auto';

  toolbar.appendChild(addTextBtn);
  toolbar.appendChild(deleteAllBtn);
  container.appendChild(toolbar);

  if (STATE.objects.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.innerHTML = `
      <svg width="32" height="32" fill="none" viewBox="0 0 32 32"><path d="M4 12l12-8 12 8-12 8-12-8z" stroke="currentColor" stroke-width="1.5"/><path d="M4 18l12 8 12-8" stroke="currentColor" stroke-width="1.5"/></svg>
      <h4>No layers yet</h4>
      <p>Add text, images, or shapes to begin</p>`;
    container.appendChild(empty);
    return;
  }

  // Layers list (reversed — top layers first)
  const reversed = [...STATE.objects].reverse();
  reversed.forEach((obj, revIdx) => {
    const realIdx = STATE.objects.length - 1 - revIdx;
    const item = createLayerItem(obj, realIdx);
    container.appendChild(item);
  });
}

function createLayerItem(obj, idx) {
  const item = document.createElement('div');
  item.className = 'layer-item' + (STATE.selectedId === obj.id ? ' selected' : '');
  item.dataset.id = obj.id;
  item.draggable = true;

  // Thumbnail
  const thumb = document.createElement('div');
  thumb.className = 'layer-thumb';
  thumb.innerHTML = TYPE_ICONS[obj.type] || TYPE_ICONS.shape;

  // Name (editable)
  const name = document.createElement('div');
  name.className = 'layer-name';
  name.textContent = obj.name || obj.type;
  name.title = 'Double-click to rename';
  name.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    const input = document.createElement('input');
    input.value = obj.name || '';
    input.className = 'prop-input';
    input.style.cssText = 'font-size:0.7rem;padding:2px 6px;height:24px;flex:1';
    name.replaceWith(input);
    input.focus();
    input.select();
    const done = () => {
      const safe = input.value.replace(/[<>]/g, '').trim() || obj.type;
      updateObject(obj.id, { name: safe });
      input.replaceWith(name);
      name.textContent = safe;
      pushHistory('rename');
    };
    input.addEventListener('blur', done);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(); if (e.key === 'Escape') input.replaceWith(name); });
  });

  // Actions
  const actions = document.createElement('div');
  actions.className = 'layer-actions';

  // Visibility
  const visBtn = document.createElement('button');
  visBtn.className = 'layer-btn' + (obj.visible ? ' active' : '');
  visBtn.title = obj.visible ? 'Hide' : 'Show';
  visBtn.innerHTML = obj.visible
    ? `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><ellipse cx="6" cy="6" rx="4" ry="2.5" stroke="currentColor" stroke-width="1.1"/><circle cx="6" cy="6" r="1.2" fill="currentColor"/></svg>`
    : `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><path d="M2 2l8 8M4 3.5C4.7 3.2 5.3 3 6 3c2.2 0 4 1.3 4 3S8.2 9 6 9c-.7 0-1.3-.2-1.9-.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>`;
  visBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    updateObject(obj.id, { visible: !obj.visible });
    renderAll();
    refreshLayersPanel();
  });

  // Lock
  const lockBtn = document.createElement('button');
  lockBtn.className = 'layer-btn' + (obj.locked ? ' active' : '');
  lockBtn.title = obj.locked ? 'Unlock' : 'Lock';
  lockBtn.innerHTML = `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><rect x="2" y="6" width="8" height="5" rx="1" stroke="currentColor" stroke-width="1.1"/><path d="M4 6V4a2 2 0 014 0v2" stroke="currentColor" stroke-width="1.1"/></svg>`;
  lockBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    updateObject(obj.id, { locked: !obj.locked });
    refreshLayersPanel();
  });

  // Delete
  const delBtn = document.createElement('button');
  delBtn.className = 'layer-btn';
  delBtn.title = 'Delete';
  delBtn.innerHTML = `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><path d="M2 3h8M4 3V2h4v1M4 4.5v4M8 4.5v4M2.5 3l.7 7h5.6l.7-7" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>`;
  delBtn.style.color = 'var(--text3)';
  delBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    removeObject(obj.id);
    pushHistory('delete layer');
    renderAll();
    refreshLayersPanel();
    refreshPropsPanel();
  });

  // Move up/down buttons
  const upBtn = document.createElement('button');
  upBtn.className = 'layer-btn';
  upBtn.title = 'Move Up';
  upBtn.innerHTML = `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><path d="M6 9V3M3 6l3-3 3 3" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>`;
  upBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    import('./state.js').then(({ moveLayer }) => {
      moveLayer(obj.id, 'up');
      pushHistory('reorder');
      renderAll();
      refreshLayersPanel();
    });
  });

  const downBtn = document.createElement('button');
  downBtn.className = 'layer-btn';
  downBtn.title = 'Move Down';
  downBtn.innerHTML = `<svg width="12" height="12" fill="none" viewBox="0 0 12 12"><path d="M6 3v6M3 6l3 3 3-3" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>`;
  downBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    import('./state.js').then(({ moveLayer }) => {
      moveLayer(obj.id, 'down');
      pushHistory('reorder');
      renderAll();
      refreshLayersPanel();
    });
  });

  actions.appendChild(upBtn);
  actions.appendChild(downBtn);
  actions.appendChild(visBtn);
  actions.appendChild(lockBtn);
  actions.appendChild(delBtn);

  item.appendChild(thumb);
  item.appendChild(name);
  item.appendChild(actions);

  // Click to select
  item.addEventListener('click', () => {
    STATE.selectedId = obj.id;
    renderAll();
    refreshLayersPanel();
    // Switch to properties tab
    const propTab = document.querySelector('.props-tab[data-tab="properties"]');
    if (propTab) {
      document.querySelectorAll('.props-tab').forEach(t => t.classList.remove('active'));
      propTab.classList.add('active');
    }
    refreshPropsPanel();
  });

  // Drag reorder
  item.addEventListener('dragstart', (e) => {
    dragSrcIdx = idx;
    item.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });
  item.addEventListener('dragend', () => { item.classList.remove('dragging'); });
  item.addEventListener('dragover', (e) => { e.preventDefault(); item.style.borderColor = 'rgba(34,211,238,0.5)'; });
  item.addEventListener('dragleave', () => { item.style.borderColor = ''; });
  item.addEventListener('drop', (e) => {
    e.preventDefault();
    item.style.borderColor = '';
    if (dragSrcIdx === null || dragSrcIdx === idx) return;
    const moved = STATE.objects.splice(dragSrcIdx, 1)[0];
    STATE.objects.splice(idx, 0, moved);
    dragSrcIdx = null;
    pushHistory('reorder layers');
    renderAll();
    refreshLayersPanel();
  });

  return item;
}

function mkLayerBtn(icon, label, fn) {
  const btn = document.createElement('button');
  btn.className = 'prop-btn';
  btn.style.cssText = 'flex:0;padding:5px 8px;font-size:0.7rem;display:flex;align-items:center;gap:4px';
  btn.innerHTML = icon;
  btn.title = label;
  btn.addEventListener('click', fn);
  return btn;
}

export function initLayersPanel() {
  // Handled by props tab click
}
