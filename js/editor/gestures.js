// =========================================
// AZEEL STUDIO — Touch Gestures
// Pinch zoom, two-finger pan for mobile
// =========================================

import { STATE } from './state.js';
import { setZoom } from './canvasEngine.js';

let lastTouchDist  = null;
let lastTouchMid   = null;
let pinching       = false;

function getTouchDist(t) {
  const dx = t[1].clientX - t[0].clientX;
  const dy = t[1].clientY - t[0].clientY;
  return Math.hypot(dx, dy);
}

function getTouchMid(t) {
  return {
    x: (t[0].clientX + t[1].clientX) / 2,
    y: (t[0].clientY + t[1].clientY) / 2,
  };
}

export function initGestures() {
  const workspace = document.getElementById('canvasWorkspace');
  if (!workspace) return;

  workspace.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      pinching = true;
      lastTouchDist = getTouchDist(e.touches);
      lastTouchMid  = getTouchMid(e.touches);
    }
  }, { passive: false });

  workspace.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinching) {
      e.preventDefault();
      const newDist = getTouchDist(e.touches);
      if (lastTouchDist) {
        const ratio  = newDist / lastTouchDist;
        const newZoom = Math.max(0.1, Math.min(4, STATE.zoom * ratio));
        setZoom(newZoom);
      }
      lastTouchDist = newDist;
      lastTouchMid  = getTouchMid(e.touches);
    }
  }, { passive: false });

  workspace.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) {
      pinching      = false;
      lastTouchDist = null;
      lastTouchMid  = null;
    }
  }, { passive: true });
}
