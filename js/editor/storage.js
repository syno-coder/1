// =========================================
// AZEEL STUDIO — Storage & Autosave
// =========================================

import { STATE, getSnapshot, restoreSnapshot } from './state.js';
import { renderAll, updateCanvasDisplay } from './canvasEngine.js';
import { pushHistory } from './history.js';
import { refreshLayersPanel } from './layersPanel.js';
import { refreshPropsPanel } from './propertiesPanel.js';
import { showToast } from './utils.js';

const STORAGE_KEY = 'azeel_autosave';
const RESTORE_PROMPT_KEY = 'azeel_has_save';
let autosaveInterval = null;

export function initStorage() {
  checkForSavedProject();
  startAutosave();
  bindStorageEvents();
}

function checkForSavedProject() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    const data = JSON.parse(saved);
    if (!data || !data.objects) return;

    // Show restore prompt
    showRestorePrompt(data);
  } catch (e) {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function showRestorePrompt(data) {
  const time = data.savedAt ? new Date(data.savedAt).toLocaleString() : 'Unknown';

  const modal = document.createElement('div');
  modal.style.cssText = `
    position:fixed;inset:0;z-index:5000;background:rgba(0,0,0,0.7);backdrop-filter:blur(8px);
    display:flex;align-items:center;justify-content:center;padding:20px;
  `;
  modal.innerHTML = `
    <div style="background:var(--card);border:1px solid var(--border2);border-radius:20px;padding:32px;max-width:400px;width:100%;box-shadow:var(--shadow-lg);text-align:center">
      <div style="width:56px;height:56px;border-radius:14px;background:rgba(34,211,238,0.1);border:1px solid rgba(34,211,238,0.2);display:flex;align-items:center;justify-content:center;margin:0 auto 20px">
        <svg width="28" height="28" fill="none" viewBox="0 0 28 28"><path d="M14 4v16M7 12l7-8 7 8" stroke="#22D3EE" stroke-width="1.5" stroke-linecap="round"/><path d="M4 22h20" stroke="#22D3EE" stroke-width="1.5" stroke-linecap="round"/></svg>
      </div>
      <h3 style="font-family:'Syne',sans-serif;font-size:1.2rem;font-weight:800;margin-bottom:8px">Restore Project?</h3>
      <p style="color:var(--text2);font-size:0.85rem;margin-bottom:6px">We found a saved project:</p>
      <p style="color:var(--text3);font-size:0.75rem;margin-bottom:24px">Last saved: ${time}<br>${data.objects?.length || 0} objects</p>
      <div style="display:flex;gap:8px;justify-content:center">
        <button id="discardSave" style="padding:10px 20px;border-radius:9px;background:var(--bg2);border:1px solid var(--border2);color:var(--text2);font-weight:600;font-size:0.875rem;cursor:pointer;font-family:inherit">
          Start Fresh
        </button>
        <button id="restoreSave" style="padding:10px 20px;border-radius:9px;background:linear-gradient(135deg,#22D3EE,#A78BFA);color:#000;font-weight:700;font-size:0.875rem;cursor:pointer;border:none;font-family:inherit">
          Restore
        </button>
      </div>
    </div>`;

  document.body.appendChild(modal);

  modal.querySelector('#restoreSave').addEventListener('click', () => {
    restoreProject(data);
    document.body.removeChild(modal);
    showToast('Project restored!', 'success');
  });

  modal.querySelector('#discardSave').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    document.body.removeChild(modal);
  });
}

function restoreProject(data) {
  try {
    STATE.objects = data.objects || [];
    STATE.canvasWidth = data.canvasWidth || 1280;
    STATE.canvasHeight = data.canvasHeight || 720;
    STATE.objectCounter = data.objectCounter || 0;
    STATE.projectName = data.projectName || 'Untitled Design';
    STATE.selectedId = null;

    const canvas = document.getElementById('mainCanvas');
    if (canvas) { canvas.width = STATE.canvasWidth; canvas.height = STATE.canvasHeight; }

    updateCanvasDisplay();
    renderAll();
    refreshLayersPanel();
    refreshPropsPanel();
    pushHistory('restore');
  } catch (e) {
    showToast('Failed to restore project', 'error');
  }
}

export function saveProject() {
  try {
    const data = {
      version: '1.0',
      savedAt: Date.now(),
      projectName: STATE.projectName,
      canvasWidth: STATE.canvasWidth,
      canvasHeight: STATE.canvasHeight,
      objectCounter: STATE.objectCounter,
      objects: STATE.objects
    };
    // Strip image src data for storage efficiency (only keep first 50k chars)
    const cleaned = JSON.parse(JSON.stringify(data));
    cleaned.objects = cleaned.objects.map(o => {
      if (o.src && o.src.length > 50000) return { ...o, src: null };
      return o;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    STATE.lastSaved = Date.now();
    return true;
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      showToast('Storage full — export your project to save', 'error');
    }
    return false;
  }
}

function startAutosave() {
  autosaveInterval = setInterval(() => {
    if (STATE.objects.length > 0) {
      saveProject();
    }
  }, 30000); // every 30 seconds
}

function bindStorageEvents() {
  // Save project button
  document.getElementById('btnSaveProject')?.addEventListener('click', exportProjectFile);

  // Load project button
  document.getElementById('btnLoadProject')?.addEventListener('click', () => {
    document.getElementById('projectInput')?.click();
  });

  document.getElementById('projectInput')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.name.endsWith('.json')) { showToast('Please select a .json project file', 'error'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (!data.objects) throw new Error('Invalid project file');
        restoreProject(data);
        showToast('Project loaded!', 'success');
      } catch (e) {
        showToast('Invalid project file', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });
}

function exportProjectFile() {
  try {
    const data = {
      version: '1.0',
      savedAt: Date.now(),
      projectName: STATE.projectName,
      canvasWidth: STATE.canvasWidth,
      canvasHeight: STATE.canvasHeight,
      objectCounter: STATE.objectCounter,
      objects: STATE.objects
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(STATE.projectName || 'azeel-design').replace(/\s+/g,'-').toLowerCase()}.azeel.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Project saved!', 'success');
  } catch (e) {
    showToast('Failed to save project', 'error');
  }
}
