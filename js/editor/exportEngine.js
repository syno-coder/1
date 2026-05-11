// =========================================
// AZEEL STUDIO — Export Engine
// =========================================

import { STATE } from './state.js';
import { getCanvas, getCtx } from './canvasEngine.js';
import { showToast } from './utils.js';

let currentFormat = 'png';
let currentScale = 1;
let customScale = 1.5;
let quality = 0.92;
let transparentBg = false;

export function initExportModal() {
  const btnExport = document.getElementById('btnExport');
  const btnMobileExport = document.getElementById('btnMobileExport');
  const modal = document.getElementById('modalExport');
  const btnCancel = document.getElementById('btnCancelExport');
  const btnDownload = document.getElementById('btnDownload');
  const btnCopy = document.getElementById('btnCopyClipboard');
  const qualitySlider = document.getElementById('qualitySlider');
  const qualityVal = document.getElementById('qualityVal');
  const customScaleWrap = document.getElementById('customScaleWrap');
  const customScaleInput = document.getElementById('customScale');
  const jpgQualityWrap = document.getElementById('jpgQualityWrap');
  const transparentCheck = document.getElementById('transparentBg');

  const openExport = () => {
    updateScaleDims();
    modal.classList.add('open');
    generatePreview();
  };

  btnExport?.addEventListener('click', openExport);
  btnMobileExport?.addEventListener('click', openExport);

  btnCancel?.addEventListener('click', () => modal.classList.remove('open'));

  // Format buttons
  document.querySelectorAll('[data-fmt]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-fmt]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFormat = btn.dataset.fmt;
      jpgQualityWrap.style.display = (currentFormat === 'jpg' || currentFormat === 'webp') ? 'block' : 'none';
      const transRow = transparentCheck?.parentElement;
      if (transRow) transRow.style.display = currentFormat === 'png' ? 'flex' : 'none';
      generatePreview();
    });
  });

  // Scale buttons
  document.querySelectorAll('[data-scale]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-scale]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const s = btn.dataset.scale;
      if (s === 'custom') {
        currentScale = parseFloat(customScaleInput.value) || 1.5;
        customScaleWrap.style.display = 'block';
      } else {
        currentScale = parseInt(s);
        customScaleWrap.style.display = 'none';
      }
      updateScaleDims();
      generatePreview();
    });
  });

  customScaleInput?.addEventListener('input', () => {
    customScale = parseFloat(customScaleInput.value) || 1;
    currentScale = customScale;
    updateScaleDims();
  });

  qualitySlider?.addEventListener('input', () => {
    quality = qualitySlider.value / 100;
    if (qualityVal) qualityVal.textContent = qualitySlider.value;
  });

  transparentCheck?.addEventListener('change', () => {
    transparentBg = transparentCheck.checked;
    generatePreview();
  });

  btnDownload?.addEventListener('click', doExport);
  btnCopy?.addEventListener('click', copyToClipboard);
}

function updateScaleDims() {
  const c = getCanvas();
  if (!c) return;
  const w = Math.round(c.width * currentScale);
  const h = Math.round(c.height * currentScale);
  const s1 = document.getElementById('scale1dim');
  const s2 = document.getElementById('scale2dim');
  const filenameEl = document.getElementById('exportFilename');
  if (s1) s1.textContent = `${c.width}×${c.height}`;
  if (s2) s2.textContent = `${c.width*2}×${c.height*2}`;
  if (filenameEl) filenameEl.textContent = `${STATE.projectName || 'azeel-design'}-${w}x${h}.${currentFormat}`;
}

function generatePreview() {
  const preview = document.getElementById('exportPreview');
  if (!preview) return;
  preview.innerHTML = '<div style="color:var(--text3);font-size:0.8rem">Generating preview...</div>';

  setTimeout(() => {
    try {
      const dataURL = renderExportCanvas(0.3, true);
      const img = document.createElement('img');
      img.src = dataURL;
      img.style.cssText = 'max-width:100%;max-height:200px;object-fit:contain;border-radius:4px';
      preview.innerHTML = '';
      preview.appendChild(img);
    } catch (e) {
      preview.innerHTML = '<div style="color:var(--text3)">Preview unavailable</div>';
    }
  }, 50);
}

function renderExportCanvas(scale = 1, preview = false) {
  const src = getCanvas();
  if (!src) return '';

  const w = src.width * scale;
  const h = src.height * scale;

  const offscreen = document.createElement('canvas');
  offscreen.width = w;
  offscreen.height = h;
  const octx = offscreen.getContext('2d');

  if (!transparentBg || preview) {
    // Draw checkerboard for preview only
    octx.fillStyle = '#1E293B';
    octx.fillRect(0, 0, w, h);
  }

  octx.drawImage(src, 0, 0, w, h);

  const mimeMap = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
  const mime = mimeMap[currentFormat] || 'image/png';
  return offscreen.toDataURL(mime, quality);
}

function doExport() {
  const progress = document.getElementById('exportProgress');
  const fill = document.getElementById('exportProgressFill');

  if (progress) progress.style.display = 'block';
  if (fill) fill.style.width = '0%';

  // Animate progress
  let p = 0;
  const interval = setInterval(() => {
    p += 20;
    if (fill) fill.style.width = `${Math.min(p, 90)}%`;
    if (p >= 100) clearInterval(interval);
  }, 80);

  setTimeout(() => {
    try {
      const scale = currentScale || 1;
      const dataURL = renderExportCanvas(scale);
      const filename = `${(STATE.projectName || 'azeel-design').replace(/\s+/g,'-').toLowerCase()}-${Math.round(getCanvas().width*scale)}x${Math.round(getCanvas().height*scale)}.${currentFormat}`;

      const a = document.createElement('a');
      a.href = dataURL;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      clearInterval(interval);
      if (fill) fill.style.width = '100%';
      setTimeout(() => {
        if (progress) progress.style.display = 'none';
        document.getElementById('modalExport').classList.remove('open');
        showToast(`Exported: ${filename}`, 'success');
      }, 500);
    } catch (e) {
      clearInterval(interval);
      if (progress) progress.style.display = 'none';
      showToast('Export failed. Try a smaller scale.', 'error');
    }
  }, 400);
}

async function copyToClipboard() {
  try {
    const dataURL = renderExportCanvas(1);
    const res = await fetch(dataURL);
    const blob = await res.blob();
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob })
    ]);
    showToast('Copied to clipboard!', 'success');
  } catch (e) {
    showToast('Copy not supported in this browser', 'error');
  }
}
