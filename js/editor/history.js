// =========================================
// AZEEL STUDIO — History (Undo/Redo)
// =========================================

import { getSnapshot, restoreSnapshot, STATE } from './state.js';
import { renderAll } from './canvasEngine.js';
import { refreshLayersPanel } from './layersPanel.js';
import { refreshPropsPanel } from './propertiesPanel.js';
import { showToast } from './utils.js';

const MAX_HISTORY = 50;
let history = [];
let historyIndex = -1;

export function pushHistory(label = '') {
  // Remove any forward history
  if (historyIndex < history.length - 1) {
    history = history.slice(0, historyIndex + 1);
  }
  history.push({ snapshot: getSnapshot(), label });
  if (history.length > MAX_HISTORY) history.shift();
  historyIndex = history.length - 1;
  updateHistoryButtons();
}

export function undo() {
  if (historyIndex <= 0) { showToast('Nothing to undo', 'info'); return; }
  historyIndex--;
  restoreSnapshot(history[historyIndex].snapshot);
  renderAll();
  refreshLayersPanel();
  refreshPropsPanel();
  updateHistoryButtons();
  showToast('Undo', 'info');
}

export function redo() {
  if (historyIndex >= history.length - 1) { showToast('Nothing to redo', 'info'); return; }
  historyIndex++;
  restoreSnapshot(history[historyIndex].snapshot);
  renderAll();
  refreshLayersPanel();
  refreshPropsPanel();
  updateHistoryButtons();
  showToast('Redo', 'info');
}

function updateHistoryButtons() {
  const btnUndo = document.getElementById('btnUndo');
  const btnRedo = document.getElementById('btnRedo');
  if (btnUndo) btnUndo.disabled = historyIndex <= 0;
  if (btnRedo) btnRedo.disabled = historyIndex >= history.length - 1;
}

export function initHistory() {
  pushHistory('init');
  // Wire up buttons
  document.getElementById('btnUndo')?.addEventListener('click', undo);
  document.getElementById('btnRedo')?.addEventListener('click', redo);

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    if (mod && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
  });
}

export function clearHistory() {
  history = [];
  historyIndex = -1;
  pushHistory('init');
}
