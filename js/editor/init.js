// =========================================
// AZEEL STUDIO — Editor Bootstrap
// This file is the entry-point for editor.html
// It is loaded via the LAST <script type="module"> tag.
// All earlier module tags pre-parse their own deps;
// this file kicks off the full init sequence.
// =========================================

import { initCanvas }        from './canvasEngine.js';
import { initHistory }       from './history.js';
import { initPropsPanel }    from './propertiesPanel.js';
import { initTools }         from './tools.js';
import { initExportModal }   from './exportEngine.js';
import { initStorage }       from './storage.js';
import { initGestures }      from './gestures.js';
import { showToast }         from './utils.js';
import { STATE }             from './state.js';

// ── Bootstrap ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // 1. Canvas
  initCanvas();

  // 2. History (undo/redo)
  initHistory();

  // 3. Properties panel
  initPropsPanel();

  // 4. Left sidebar tools + panels + canvas size modal
  initTools();

  // 5. Export modal
  initExportModal();

  // 6. Touch gestures
  initGestures();

  // 7. Storage / autosave (checks for saved project)
  initStorage();

  // 8. Template from landing page
  const tplId = sessionStorage.getItem('azeel_template');
  if (tplId) {
    sessionStorage.removeItem('azeel_template');
    import('./templates.js').then(({ TEMPLATES, applyTemplate }) => {
      const tpl = TEMPLATES.find(t => t.id === parseInt(tplId));
      if (tpl) setTimeout(() => applyTemplate(tpl), 300);
    });
  }

  // 9. PWA service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('../service-worker.js').catch(() => {});
  }

  showToast('Azeel Studio ready ✨', 'success');

  console.log('%c Azeel Studio Editor ', 'background:linear-gradient(135deg,#22D3EE,#A78BFA);color:#000;font-weight:800;font-size:12px;padding:4px 10px;border-radius:4px');
});
