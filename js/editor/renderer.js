// =========================================
// AZEEL STUDIO — Renderer Helpers
// Extra visual feedback drawn on canvas:
//   snap guide lines, rulers, safe-area box
// =========================================

import { STATE } from './state.js';

// ── Snap guides ───────────────────────────────────────────────
let activeGuides = [];

export function setSnapGuides(guides) { activeGuides = guides; }
export function clearSnapGuides()     { activeGuides = []; }

export function drawSnapGuides(ctx) {
  if (!activeGuides.length) return;
  ctx.save();
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth   = 1;
  ctx.setLineDash([4, 3]);

  activeGuides.forEach(g => {
    ctx.beginPath();
    if (g.axis === 'v') {
      ctx.moveTo(g.pos, 0);
      ctx.lineTo(g.pos, STATE.canvasHeight);
    } else {
      ctx.moveTo(0,              g.pos);
      ctx.lineTo(STATE.canvasWidth, g.pos);
    }
    ctx.stroke();
  });

  ctx.setLineDash([]);
  ctx.restore();
}

// ── Centre crosshairs (shown while dragging) ──────────────────
export function drawCentreLines(ctx, obj) {
  if (!obj) return;
  const cx = obj.x + obj.width / 2;
  const cy = obj.y + obj.height / 2;
  const W  = STATE.canvasWidth;
  const H  = STATE.canvasHeight;

  ctx.save();
  ctx.strokeStyle = 'rgba(34,211,238,0.25)';
  ctx.lineWidth   = 1;
  ctx.setLineDash([6, 4]);

  // Horizontal
  ctx.beginPath();
  ctx.moveTo(0, cy); ctx.lineTo(W, cy);
  ctx.stroke();

  // Vertical
  ctx.beginPath();
  ctx.moveTo(cx, 0); ctx.lineTo(cx, H);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.restore();
}

// ── Safe-area rectangle ───────────────────────────────────────
export function drawSafeArea(ctx) {
  const pad = Math.min(STATE.canvasWidth, STATE.canvasHeight) * 0.05;
  ctx.save();
  ctx.strokeStyle = 'rgba(34,211,238,0.35)';
  ctx.lineWidth   = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(pad, pad, STATE.canvasWidth - pad * 2, STATE.canvasHeight - pad * 2);
  ctx.setLineDash([]);

  // Label
  ctx.fillStyle = 'rgba(34,211,238,0.6)';
  ctx.font      = '11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SAFE AREA', pad + 6, pad + 14);

  ctx.restore();
}

// ── Grid ──────────────────────────────────────────────────────
export function drawGrid(ctx, step = 40) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth   = 1;

  for (let x = 0; x <= STATE.canvasWidth; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, STATE.canvasHeight); ctx.stroke();
  }
  for (let y = 0; y <= STATE.canvasHeight; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(STATE.canvasWidth, y); ctx.stroke();
  }

  ctx.restore();
}

// ── Selection bounding box (dashed) ───────────────────────────
export function drawSelectionBox(ctx, obj) {
  if (!obj) return;
  ctx.save();
  const cx = obj.x + obj.width / 2, cy = obj.y + obj.height / 2;
  ctx.translate(cx, cy);
  ctx.rotate((obj.rotation || 0) * Math.PI / 180);
  ctx.translate(-cx, -cy);

  ctx.strokeStyle = 'rgba(34,211,238,0.4)';
  ctx.lineWidth   = 1;
  ctx.setLineDash([6, 3]);
  ctx.strokeRect(obj.x - 2, obj.y - 2, obj.width + 4, obj.height + 4);
  ctx.setLineDash([]);
  ctx.restore();
}
