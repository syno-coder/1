// =========================================
// AZEEL STUDIO — Canvas Engine
// Core canvas rendering & interaction
// =========================================

import { STATE, getSelected, getObject, updateObject, genId, createObject, removeObject, duplicateObject } from './state.js';
import { pushHistory } from './history.js';
import { refreshLayersPanel } from './layersPanel.js';
import { refreshPropsPanel } from './propertiesPanel.js';
import { showToast } from './utils.js';

const HANDLE_SIZE = 8;
const ROTATION_OFFSET = 24;

let canvas, ctx;
let rafPending = false;
let imageCache = {};

export function getCanvas() { return canvas; }
export function getCtx() { return ctx; }

export function initCanvas() {
  canvas = document.getElementById('mainCanvas');
  ctx = canvas.getContext('2d');
  canvas.width = STATE.canvasWidth;
  canvas.height = STATE.canvasHeight;
  updateCanvasDisplay();
  renderAll();
  bindCanvasEvents();
  bindKeyboardShortcuts();
  initDropZone();
}

export function updateCanvasDisplay() {
  fitCanvasToWorkspace();
  const display = document.getElementById('canvasSizeDisplay');
  if (display) display.textContent = `${STATE.canvasWidth} × ${STATE.canvasHeight}`;
}

export function fitCanvasToWorkspace() {
  const workspace = document.getElementById('canvasWorkspace');
  if (!workspace) return;
  const ww = workspace.clientWidth - 80;
  const wh = workspace.clientHeight - 80;
  const scaleX = ww / STATE.canvasWidth;
  const scaleY = wh / STATE.canvasHeight;
  STATE.zoom = Math.min(scaleX, scaleY, 1);
  STATE.zoom = Math.max(0.1, STATE.zoom);
  applyZoom();
}

export function applyZoom() {
  const container = document.getElementById('canvasContainer');
  if (!container) return;
  container.style.transform = `scale(${STATE.zoom})`;
  document.getElementById('zoomDisplay').textContent = `${Math.round(STATE.zoom * 100)}%`;
}

// =========================================
// RENDER
// =========================================
export function renderAll() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(_render);
}

function _render() {
  rafPending = false;
  if (!canvas || !ctx) return;

  // Clear
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background checkerboard (for transparency)
  drawCheckerboard();

  // Draw objects bottom to top
  for (let i = 0; i < STATE.objects.length; i++) {
    const obj = STATE.objects[i];
    if (!obj.visible) continue;
    drawObject(ctx, obj);
  }

  // Draw selection handles
  const sel = getSelected();
  if (sel && sel.visible && !sel.locked) {
    drawSelectionHandles(ctx, sel);
  }
}

function drawCheckerboard() {
  // Solid background
  const hasBackground = STATE.objects.some(o => o.type === 'background');
  if (!hasBackground) {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function drawObject(ctx, obj) {
  ctx.save();
  ctx.globalAlpha = obj.opacity;

  // Transform
  const cx = obj.x + obj.width / 2;
  const cy = obj.y + obj.height / 2;
  ctx.translate(cx, cy);
  ctx.rotate((obj.rotation || 0) * Math.PI / 180);
  ctx.translate(-cx, -cy);

  switch (obj.type) {
    case 'background':
    case 'image':
      drawImageObject(ctx, obj);
      break;
    case 'text':
      drawTextObject(ctx, obj);
      break;
    case 'shape':
      drawShapeObject(ctx, obj);
      break;
    case 'sticker':
      drawStickerObject(ctx, obj);
      break;
  }

  ctx.restore();
}

function drawImageObject(ctx, obj) {
  if (!obj.src) {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
    return;
  }

  const img = getOrLoadImage(obj);
  if (!img || !img.complete) return;

  // Apply filters
  const filters = [];
  if (obj.adjustments) {
    const a = obj.adjustments;
    if (a.brightness !== 0) filters.push(`brightness(${1 + a.brightness / 100})`);
    if (a.contrast !== 0) filters.push(`contrast(${1 + a.contrast / 100})`);
    if (a.saturation !== 0) filters.push(`saturate(${1 + a.saturation / 100})`);
    if (a.blur > 0) filters.push(`blur(${a.blur}px)`);
  }
  ctx.filter = filters.length ? filters.join(' ') : 'none';

  // Crop support
  if (obj.crop) {
    const { sx, sy, sw, sh } = obj.crop;
    ctx.drawImage(img, sx, sy, sw, sh, obj.x, obj.y, obj.width, obj.height);
  } else {
    ctx.drawImage(img, obj.x, obj.y, obj.width, obj.height);
  }

  ctx.filter = 'none';

  // Vignette
  if (obj.adjustments && obj.adjustments.vignette > 0) {
    const grad = ctx.createRadialGradient(
      obj.x + obj.width / 2, obj.y + obj.height / 2, Math.min(obj.width, obj.height) * 0.3,
      obj.x + obj.width / 2, obj.y + obj.height / 2, Math.max(obj.width, obj.height) * 0.7
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${obj.adjustments.vignette})`);
    ctx.fillStyle = grad;
    ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
  }
}

function drawTextObject(ctx, obj) {
  const style = obj.style || {};
  const fontSize = style.fontSize || 48;
  const fontFamily = style.fontFamily || 'Plus Jakarta Sans';
  const fontWeight = style.fontWeight || '700';
  const text = obj.text || 'Text';
  const align = style.align || 'center';
  const letterSpacing = style.letterSpacing || 0;
  const lineHeight = style.lineHeight || 1.2;

  ctx.font = `${fontWeight} ${fontSize}px "${fontFamily}", sans-serif`;
  ctx.textBaseline = 'top';
  ctx.textAlign = align;

  // Background highlight
  if (style.bgColor) {
    const metrics = ctx.measureText(text);
    const pad = style.bgPadding || 8;
    const bx = align === 'center' ? obj.x + obj.width / 2 - metrics.width / 2 - pad
              : align === 'left' ? obj.x - pad : obj.x + obj.width - metrics.width - pad;
    ctx.fillStyle = style.bgColor;
    roundRect(ctx, bx, obj.y - pad, metrics.width + pad * 2, fontSize + pad * 2, style.bgRadius || 4);
    ctx.fill();
  }

  const tx = align === 'center' ? obj.x + obj.width / 2
           : align === 'left' ? obj.x : obj.x + obj.width;

  // Split multiline
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    const ty = obj.y + i * fontSize * lineHeight;

    // Glow effect
    if (style.glowColor && style.glowBlur > 0) {
      ctx.save();
      ctx.shadowColor = style.glowColor;
      ctx.shadowBlur = style.glowBlur;
      ctx.fillStyle = style.glowColor;
      ctx.fillText(line, tx, ty);
      ctx.restore();
    }

    // Shadow
    if (style.shadowBlur > 0) {
      ctx.save();
      ctx.shadowColor = style.shadowColor || 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = style.shadowBlur;
      ctx.shadowOffsetX = style.shadowX || 2;
      ctx.shadowOffsetY = style.shadowY || 2;
      ctx.fillStyle = 'rgba(0,0,0,0)';
      ctx.fillText(line, tx, ty);
      ctx.restore();
    }

    // Stroke
    if (style.strokeWidth > 0) {
      ctx.strokeStyle = style.strokeColor || '#000';
      ctx.lineWidth = style.strokeWidth;
      ctx.lineJoin = 'round';
      ctx.strokeText(line, tx, ty);
    }

    // Fill (gradient or solid)
    if (style.gradient) {
      const grad = ctx.createLinearGradient(obj.x, obj.y, obj.x + obj.width, obj.y + obj.height);
      grad.addColorStop(0, style.color || '#22D3EE');
      grad.addColorStop(1, style.color2 || '#A78BFA');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = style.color || '#FFFFFF';
    }

    ctx.shadowBlur = 0;
    ctx.fillText(line, tx, ty);
  });
}

function drawShapeObject(ctx, obj) {
  const style = obj.style || {};
  let fillStyle;

  if (style.gradient) {
    const grad = ctx.createLinearGradient(obj.x, obj.y, obj.x + obj.width, obj.y + obj.height);
    grad.addColorStop(0, style.color || '#22D3EE');
    grad.addColorStop(1, style.color2 || '#A78BFA');
    fillStyle = grad;
  } else {
    fillStyle = style.color || '#22D3EE';
  }

  ctx.fillStyle = fillStyle;
  ctx.strokeStyle = style.borderColor || 'transparent';
  ctx.lineWidth = style.borderWidth || 0;

  switch (obj.shape) {
    case 'rect':
      ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
      if (style.borderWidth > 0) ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
      break;

    case 'rounded-rect':
      roundRect(ctx, obj.x, obj.y, obj.width, obj.height, style.radius || 16);
      ctx.fill();
      if (style.borderWidth > 0) { roundRect(ctx, obj.x, obj.y, obj.width, obj.height, style.radius || 16); ctx.stroke(); }
      break;

    case 'circle':
      ctx.beginPath();
      ctx.ellipse(obj.x + obj.width/2, obj.y + obj.height/2, obj.width/2, obj.height/2, 0, 0, Math.PI * 2);
      ctx.fill();
      if (style.borderWidth > 0) ctx.stroke();
      break;

    case 'triangle':
      ctx.beginPath();
      ctx.moveTo(obj.x + obj.width / 2, obj.y);
      ctx.lineTo(obj.x + obj.width, obj.y + obj.height);
      ctx.lineTo(obj.x, obj.y + obj.height);
      ctx.closePath();
      ctx.fill();
      if (style.borderWidth > 0) ctx.stroke();
      break;

    case 'arrow':
      drawArrow(ctx, obj.x, obj.y + obj.height/2, obj.x + obj.width, obj.y + obj.height/2, obj.height * 0.4, fillStyle);
      break;

    default:
      ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
  }
}

function drawArrow(ctx, x1, y1, x2, y2, headSize, fill) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - headSize * Math.cos(angle), y2 - headSize * Math.sin(angle));
  ctx.lineWidth = headSize * 0.4;
  ctx.strokeStyle = fill;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headSize * Math.cos(angle - 0.4), y2 - headSize * Math.sin(angle - 0.4));
  ctx.lineTo(x2 - headSize * Math.cos(angle + 0.4), y2 - headSize * Math.sin(angle + 0.4));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawStickerObject(ctx, obj) {
  if (obj.emoji) {
    const fontSize = Math.min(obj.width, obj.height) * 0.8;
    ctx.font = `${fontSize}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(obj.emoji, obj.x + obj.width / 2, obj.y + obj.height / 2);
    return;
  }
  if (obj.src) {
    const img = getOrLoadImage(obj);
    if (img && img.complete) {
      ctx.drawImage(img, obj.x, obj.y, obj.width, obj.height);
    }
  }
}

function drawSelectionHandles(ctx, obj) {
  const { x, y, width, height, rotation } = obj;
  const cx = x + width / 2;
  const cy = y + height / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotation || 0) * Math.PI / 180);
  ctx.translate(-cx, -cy);

  // Selection border
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([]);
  ctx.strokeRect(x - 0.5, y - 0.5, width + 1, height + 1);

  // Corner handles
  const handles = getHandlePositions(obj);
  handles.forEach(h => {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(h.x, h.y, HANDLE_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Rotation handle
  const rotX = x + width / 2;
  const rotY = y - ROTATION_OFFSET;
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 2]);
  ctx.beginPath();
  ctx.moveTo(x + width / 2, y);
  ctx.lineTo(rotX, rotY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#A78BFA';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(rotX, rotY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function getHandlePositions(obj) {
  const { x, y, width, height } = obj;
  return [
    { x: x, y: y, cursor: 'nw-resize', pos: 'tl' },
    { x: x + width, y: y, cursor: 'ne-resize', pos: 'tr' },
    { x: x, y: y + height, cursor: 'sw-resize', pos: 'bl' },
    { x: x + width, y: y + height, cursor: 'se-resize', pos: 'br' },
    { x: x + width / 2, y: y, cursor: 'n-resize', pos: 'tm' },
    { x: x + width / 2, y: y + height, cursor: 's-resize', pos: 'bm' },
    { x: x, y: y + height / 2, cursor: 'w-resize', pos: 'ml' },
    { x: x + width, y: y + height / 2, cursor: 'e-resize', pos: 'mr' },
  ];
}

// Utility
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Image cache
function getOrLoadImage(obj) {
  if (!obj.src) return null;
  if (imageCache[obj.src]) return imageCache[obj.src];
  const img = new Image();
  img.onload = () => { imageCache[obj.src] = img; renderAll(); };
  img.onerror = () => { console.warn('Failed to load image:', obj.src); };
  img.src = obj.src;
  imageCache[obj.src] = img;
  return img;
}

export function clearImageCache() { imageCache = {}; }

// =========================================
// MOUSE / TOUCH INTERACTION
// =========================================
let dragStart = null;
let dragObj = null;
let resizeHandle = null;
let rotateStart = null;
let isPanning = false;
let panStart = null;

function getCanvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: (clientX - rect.left) / STATE.zoom,
    y: (clientY - rect.top) / STATE.zoom
  };
}

function hitTest(pt) {
  // Test in reverse order (top layers first)
  for (let i = STATE.objects.length - 1; i >= 0; i--) {
    const obj = STATE.objects[i];
    if (!obj.visible || obj.locked) continue;
    if (pt.x >= obj.x && pt.x <= obj.x + obj.width &&
        pt.y >= obj.y && pt.y <= obj.y + obj.height) {
      return obj;
    }
  }
  return null;
}

function hitTestHandle(pt, obj) {
  if (!obj) return null;
  const cx = obj.x + obj.width / 2;
  const cy = obj.y + obj.height / 2;

  // Check rotation handle
  const rotX = cx;
  const rotY = obj.y - ROTATION_OFFSET;
  if (dist(pt.x, pt.y, rotX, rotY) < 10) return { type: 'rotate' };

  // Corner/edge handles
  const handles = getHandlePositions(obj);
  for (const h of handles) {
    if (dist(pt.x, pt.y, h.x, h.y) < HANDLE_SIZE) return { type: 'resize', pos: h.pos };
  }
  return null;
}

function dist(x1, y1, x2, y2) {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

function onPointerDown(e) {
  if (e.button === 1 || (e.buttons === 4)) { // Middle mouse = pan
    isPanning = true;
    panStart = { x: e.clientX, y: e.clientY };
    return;
  }

  const pt = getCanvasPoint(e);
  const sel = getSelected();

  // Check handle hit first
  if (sel) {
    const handle = hitTestHandle(pt, sel);
    if (handle) {
      if (handle.type === 'rotate') {
        rotateStart = { pt, origRot: sel.rotation || 0, cx: sel.x + sel.width/2, cy: sel.y + sel.height/2 };
        STATE.isRotating = true;
      } else {
        resizeHandle = { pos: handle.pos, origX: sel.x, origY: sel.y, origW: sel.width, origH: sel.height, startPt: pt };
        STATE.isResizing = true;
      }
      e.preventDefault();
      return;
    }
  }

  // Hit test objects
  const hit = hitTest(pt);
  if (hit) {
    if (STATE.selectedId !== hit.id) {
      STATE.selectedId = hit.id;
      refreshPropsPanel();
      refreshLayersPanel();
    }
    if (STATE.activeTool === 'select') {
      dragStart = { x: pt.x - hit.x, y: pt.y - hit.y };
      dragObj = hit;
      STATE.isDragging = true;
    }
  } else {
    STATE.selectedId = null;
    refreshPropsPanel();
    refreshLayersPanel();
  }

  renderAll();
  e.preventDefault();
}

function onPointerMove(e) {
  if (isPanning && panStart) {
    const dx = (e.clientX - panStart.x) * 0.5;
    const dy = (e.clientY - panStart.y) * 0.5;
    // Canvas pan is handled by workspace scroll
    return;
  }

  const pt = getCanvasPoint(e);

  if (STATE.isRotating && rotateStart) {
    const angle = Math.atan2(pt.y - rotateStart.cy, pt.x - rotateStart.cx) * 180 / Math.PI + 90;
    const sel = getSelected();
    if (sel) {
      let newRot = angle;
      if (e.shiftKey) newRot = Math.round(newRot / 15) * 15;
      updateObject(sel.id, { rotation: newRot });
      renderAll();
    }
    return;
  }

  if (STATE.isResizing && resizeHandle) {
    const sel = getSelected();
    if (!sel) return;
    const { pos, origX, origY, origW, origH, startPt } = resizeHandle;
    const dx = pt.x - startPt.x;
    const dy = pt.y - startPt.y;

    let nx = origX, ny = origY, nw = origW, nh = origH;

    if (pos.includes('r')) nw = Math.max(20, origW + dx);
    if (pos.includes('l')) { nw = Math.max(20, origW - dx); nx = origX + origW - nw; }
    if (pos.includes('b')) nh = Math.max(20, origH + dy);
    if (pos.includes('t')) { nh = Math.max(20, origH - dy); ny = origY + origH - nh; }

    if (e.shiftKey) {
      const ratio = origW / origH;
      if (pos === 'br' || pos === 'tr' || pos === 'bl' || pos === 'tl') {
        nh = nw / ratio;
        if (pos.includes('t')) ny = origY + origH - nh;
      }
    }

    updateObject(sel.id, { x: nx, y: ny, width: nw, height: nh });
    renderAll();
    refreshPropsPanel();
    return;
  }

  if (STATE.isDragging && dragObj && dragStart) {
    let nx = pt.x - dragStart.x;
    let ny = pt.y - dragStart.y;

    // Snap to grid
    if (STATE.showGrid) {
      nx = Math.round(nx / 20) * 20;
      ny = Math.round(ny / 20) * 20;
    }

    // Canvas bounds clamp
    nx = Math.max(-dragObj.width + 20, Math.min(STATE.canvasWidth - 20, nx));
    ny = Math.max(-dragObj.height + 20, Math.min(STATE.canvasHeight - 20, ny));

    updateObject(dragObj.id, { x: nx, y: ny });
    renderAll();
    refreshPropsPanel();
  }
}

function onPointerUp(e) {
  if (STATE.isDragging || STATE.isResizing || STATE.isRotating) {
    pushHistory('transform');
  }
  STATE.isDragging = false;
  STATE.isResizing = false;
  STATE.isRotating = false;
  dragStart = null;
  dragObj = null;
  resizeHandle = null;
  rotateStart = null;
  isPanning = false;
  panStart = null;
}

function bindCanvasEvents() {
  canvas.addEventListener('mousedown', onPointerDown);
  canvas.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);

  canvas.addEventListener('touchstart', (e) => { onPointerDown(e); }, { passive: false });
  canvas.addEventListener('touchmove', (e) => { onPointerMove(e); }, { passive: false });
  canvas.addEventListener('touchend', onPointerUp, { passive: true });

  // Double click to edit text
  canvas.addEventListener('dblclick', (e) => {
    const pt = getCanvasPoint(e);
    const hit = hitTest(pt);
    if (hit && hit.type === 'text') {
      openInlineTextEdit(hit);
    }
  });

  // Right click context menu
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const pt = getCanvasPoint(e);
    const hit = hitTest(pt);
    if (hit) {
      STATE.selectedId = hit.id;
      renderAll();
      showContextMenu(e.clientX, e.clientY);
    }
  });

  // Zoom with scroll
  document.getElementById('canvasWorkspace').addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = -e.deltaY * 0.001;
      setZoom(STATE.zoom + delta);
    }
  }, { passive: false });

  // Zoom buttons
  document.getElementById('btnZoomIn')?.addEventListener('click', () => setZoom(STATE.zoom + 0.1));
  document.getElementById('btnZoomOut')?.addEventListener('click', () => setZoom(STATE.zoom - 0.1));
  document.getElementById('btnZoomFit')?.addEventListener('click', fitCanvasToWorkspace);
  document.getElementById('btnZoom100')?.addEventListener('click', () => setZoom(1));
}

export function setZoom(z) {
  STATE.zoom = Math.max(0.1, Math.min(4, z));
  applyZoom();
}

function bindKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (isInputFocused()) return;
    const mod = e.ctrlKey || e.metaKey;
    const sel = getSelected();

    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (sel) { removeObject(sel.id); pushHistory('delete'); renderAll(); refreshLayersPanel(); refreshPropsPanel(); showToast('Deleted', 'info'); }
    }
    if (mod && e.key === 'd') { e.preventDefault(); if (sel) { const n = duplicateObject(sel.id); STATE.selectedId = n.id; pushHistory('duplicate'); renderAll(); refreshLayersPanel(); showToast('Duplicated', 'success'); } }
    if (mod && e.key === 's') { e.preventDefault(); document.getElementById('btnExport')?.click(); }
    if (mod && e.key === 'a') { e.preventDefault(); if (STATE.objects.length) { STATE.selectedId = STATE.objects[STATE.objects.length-1].id; renderAll(); refreshPropsPanel(); } }
    if (e.key === 'Escape') { closeAllModals(); STATE.selectedId = null; renderAll(); refreshPropsPanel(); }
    if (e.key === 't' && !mod) { e.preventDefault(); addText(); }
    if (e.key === ']') { if (sel) { const idx = STATE.objects.findIndex(o => o.id === sel.id); if (idx < STATE.objects.length-1) { [STATE.objects[idx], STATE.objects[idx+1]] = [STATE.objects[idx+1], STATE.objects[idx]]; pushHistory('reorder'); renderAll(); refreshLayersPanel(); } } }
    if (e.key === '[') { if (sel) { const idx = STATE.objects.findIndex(o => o.id === sel.id); if (idx > 0) { [STATE.objects[idx], STATE.objects[idx-1]] = [STATE.objects[idx-1], STATE.objects[idx]]; pushHistory('reorder'); renderAll(); refreshLayersPanel(); } } }

    // Arrow nudge
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
      if (sel) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        updateObject(sel.id, { x: sel.x + dx, y: sel.y + dy });
        renderAll();
        refreshPropsPanel();
      }
    }

    // Ctrl+0 fit
    if (mod && e.key === '0') { e.preventDefault(); fitCanvasToWorkspace(); }
    if (mod && (e.key === '=' || e.key === '+')) { e.preventDefault(); setZoom(STATE.zoom + 0.1); }
    if (mod && e.key === '-') { e.preventDefault(); setZoom(STATE.zoom - 0.1); }
  });
}

function isInputFocused() {
  const tag = document.activeElement?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

// =========================================
// DRAG & DROP UPLOAD
// =========================================
function initDropZone() {
  const workspace = document.getElementById('canvasWorkspace');
  const overlay = document.getElementById('dropOverlay');

  workspace.addEventListener('dragenter', (e) => { e.preventDefault(); overlay.style.display = 'flex'; });
  workspace.addEventListener('dragleave', (e) => { if (!workspace.contains(e.relatedTarget)) overlay.style.display = 'none'; });
  workspace.addEventListener('dragover', (e) => { e.preventDefault(); });
  workspace.addEventListener('drop', (e) => {
    e.preventDefault();
    overlay.style.display = 'none';
    const files = e.dataTransfer.files;
    if (files[0] && files[0].type.startsWith('image/')) {
      loadImageFile(files[0]);
    }
  });
}

export function loadImageFile(file, asBackground = false) {
  const reader = new FileReader();
  reader.onload = (e) => {
    addImage(e.target.result, asBackground || STATE.objects.length === 0);
  };
  reader.readAsDataURL(file);
}

export function addImage(src, isBackground = false) {
  const img = new Image();
  img.onload = () => {
    const maxW = isBackground ? STATE.canvasWidth : Math.min(img.naturalWidth, STATE.canvasWidth * 0.6);
    const ratio = img.naturalHeight / img.naturalWidth;
    const w = maxW;
    const h = isBackground ? STATE.canvasHeight : maxW * ratio;
    const x = isBackground ? 0 : (STATE.canvasWidth - w) / 2;
    const y = isBackground ? 0 : (STATE.canvasHeight - h) / 2;

    const obj = createObject(isBackground ? 'background' : 'image', {
      src,
      x, y, width: w, height: h,
      name: isBackground ? 'Background' : 'Image',
      adjustments: { brightness: 0, contrast: 0, saturation: 0, blur: 0, opacity: 1, vignette: 0 }
    });

    if (isBackground) {
      // Remove existing background
      const existIdx = STATE.objects.findIndex(o => o.type === 'background');
      if (existIdx !== -1) STATE.objects.splice(existIdx, 1);
      STATE.objects.unshift(obj);
    } else {
      STATE.objects.push(obj);
    }

    STATE.selectedId = obj.id;
    imageCache[src] = img;
    pushHistory('add image');
    renderAll();
    refreshLayersPanel();
    refreshPropsPanel();
    showToast('Image added', 'success');
  };
  img.src = src;
}

// =========================================
// ADD TEXT
// =========================================
export function addText(text = 'Your Text Here', style = {}) {
  const obj = createObject('text', {
    text: text,
    width: 500,
    height: 80,
    x: (STATE.canvasWidth - 500) / 2,
    y: (STATE.canvasHeight - 80) / 2,
    name: 'Text',
    style: {
      fontSize: 64,
      fontFamily: 'Syne',
      fontWeight: '800',
      color: '#FFFFFF',
      align: 'center',
      letterSpacing: 0,
      lineHeight: 1.2,
      strokeWidth: 0,
      strokeColor: '#000000',
      shadowBlur: 0,
      shadowColor: 'rgba(0,0,0,0.8)',
      shadowX: 2,
      shadowY: 2,
      glowColor: '#22D3EE',
      glowBlur: 0,
      gradient: false,
      color2: '#A78BFA',
      bgColor: '',
      bgPadding: 8,
      bgRadius: 4,
      ...style
    }
  });
  STATE.objects.push(obj);
  STATE.selectedId = obj.id;
  pushHistory('add text');
  renderAll();
  refreshLayersPanel();
  refreshPropsPanel();
  showToast('Text added', 'success');
  return obj;
}

// =========================================
// ADD SHAPE
// =========================================
export function addShape(shape) {
  const shapeNames = { rect: 'Rectangle', circle: 'Circle', 'rounded-rect': 'Rounded Rect', triangle: 'Triangle', arrow: 'Arrow' };
  const obj = createObject('shape', {
    shape,
    width: 200,
    height: shape === 'arrow' ? 60 : 200,
    x: (STATE.canvasWidth - 200) / 2,
    y: (STATE.canvasHeight - 200) / 2,
    name: shapeNames[shape] || 'Shape',
    style: {
      color: '#22D3EE',
      color2: '#A78BFA',
      gradient: false,
      borderColor: 'transparent',
      borderWidth: 0,
      radius: 16
    }
  });
  STATE.objects.push(obj);
  STATE.selectedId = obj.id;
  pushHistory('add shape');
  renderAll();
  refreshLayersPanel();
  refreshPropsPanel();
  showToast(`${shapeNames[shape]} added`, 'success');
}

// =========================================
// ADD STICKER
// =========================================
export function addSticker(emoji) {
  const obj = createObject('sticker', {
    emoji,
    width: 80, height: 80,
    x: (STATE.canvasWidth - 80) / 2,
    y: (STATE.canvasHeight - 80) / 2,
    name: emoji
  });
  STATE.objects.push(obj);
  STATE.selectedId = obj.id;
  pushHistory('add sticker');
  renderAll();
  refreshLayersPanel();
  refreshPropsPanel();
}

// =========================================
// INLINE TEXT EDIT
// =========================================
function openInlineTextEdit(obj) {
  const input = document.createElement('textarea');
  const container = document.getElementById('canvasContainer');
  const rect = canvas.getBoundingClientRect();

  input.value = obj.text;
  input.style.cssText = `
    position:absolute;
    left:${obj.x * STATE.zoom}px;
    top:${obj.y * STATE.zoom}px;
    width:${obj.width * STATE.zoom}px;
    min-height:${obj.height * STATE.zoom}px;
    font-size:${(obj.style?.fontSize || 48) * STATE.zoom}px;
    font-family:${obj.style?.fontFamily || 'Plus Jakarta Sans'};
    font-weight:${obj.style?.fontWeight || '700'};
    color:${obj.style?.color || '#fff'};
    text-align:${obj.style?.align || 'center'};
    background:rgba(34,211,238,0.08);
    border:1px solid #22D3EE;
    outline:none;resize:none;
    border-radius:4px;padding:4px;
    z-index:200;line-height:1.2;
    white-space:pre;overflow:hidden;
    font-family:inherit;
  `;

  container.appendChild(input);
  input.focus();
  input.select();

  const finish = () => {
    const raw = input.value;
    // Sanitize: only allow safe text
    const safe = raw.replace(/[<>]/g, '');
    updateObject(obj.id, { text: safe });
    container.removeChild(input);
    pushHistory('edit text');
    renderAll();
    refreshPropsPanel();
  };

  input.addEventListener('blur', finish);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { container.removeChild(input); renderAll(); }
    e.stopPropagation();
  });
}

// =========================================
// CONTEXT MENU
// =========================================
function showContextMenu(x, y) {
  const menu = document.getElementById('contextMenu');
  if (!menu) return;
  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
  menu.classList.add('open');
}

function hideContextMenu() {
  document.getElementById('contextMenu')?.classList.remove('open');
}

document.addEventListener('click', hideContextMenu);

document.getElementById('contextMenu')?.addEventListener('click', (e) => {
  const item = e.target.closest('[data-action]');
  if (!item) return;
  const action = item.dataset.action;
  const sel = getSelected();
  if (!sel) return;
  switch (action) {
    case 'duplicate': { const n = duplicateObject(sel.id); STATE.selectedId = n.id; pushHistory('duplicate'); renderAll(); refreshLayersPanel(); break; }
    case 'bringForward': { const idx = STATE.objects.findIndex(o=>o.id===sel.id); if (idx<STATE.objects.length-1) { [STATE.objects[idx],STATE.objects[idx+1]]=[STATE.objects[idx+1],STATE.objects[idx]]; pushHistory('reorder'); renderAll(); refreshLayersPanel(); } break; }
    case 'sendBackward': { const idx = STATE.objects.findIndex(o=>o.id===sel.id); if (idx>0) { [STATE.objects[idx],STATE.objects[idx-1]]=[STATE.objects[idx-1],STATE.objects[idx]]; pushHistory('reorder'); renderAll(); refreshLayersPanel(); } break; }
    case 'sendToBack': { const obj2 = STATE.objects.splice(STATE.objects.findIndex(o=>o.id===sel.id),1)[0]; STATE.objects.unshift(obj2); pushHistory('reorder'); renderAll(); refreshLayersPanel(); break; }
    case 'lock': { updateObject(sel.id, {locked: !sel.locked}); refreshLayersPanel(); break; }
    case 'delete': { removeObject(sel.id); pushHistory('delete'); renderAll(); refreshLayersPanel(); refreshPropsPanel(); break; }
  }
  hideContextMenu();
});

function closeAllModals() {
  document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
}

// =========================================
// CANVAS RESIZE
// =========================================
export function resizeCanvas(newW, newH, mode = 'scale') {
  const oldW = STATE.canvasWidth;
  const oldH = STATE.canvasHeight;
  const scaleX = newW / oldW;
  const scaleY = newH / oldH;

  if (mode === 'scale') {
    STATE.objects.forEach(obj => {
      updateObject(obj.id, {
        x: obj.x * scaleX,
        y: obj.y * scaleY,
        width: obj.width * scaleX,
        height: obj.height * scaleY
      });
    });
  }

  STATE.canvasWidth = newW;
  STATE.canvasHeight = newH;
  canvas.width = newW;
  canvas.height = newH;
  updateCanvasDisplay();
  fitCanvasToWorkspace();
  pushHistory('resize canvas');
  renderAll();
}
