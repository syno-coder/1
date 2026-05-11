// =========================================
// AZEEL STUDIO — Selection Utilities
// Used by canvasEngine for hit-testing
// =========================================

const HANDLE_RADIUS = 6;
const ROTATE_OFFSET = 28;

/**
 * Returns which resize/rotate handle the pointer is over, or null.
 * @param {Object} pt  - { x, y } in canvas space
 * @param {Object} obj - state object
 */
export function hitHandle(pt, obj) {
  if (!obj) return null;

  const { x, y, width: w, height: h, rotation = 0 } = obj;
  const cx = x + w / 2, cy = y + h / 2;

  // Transform pt into object's local (un-rotated) space
  const rad  = (rotation * Math.PI) / 180;
  const cos  = Math.cos(-rad);
  const sin  = Math.sin(-rad);
  const lx   = cos * (pt.x - cx) - sin * (pt.y - cy) + cx;
  const ly   = sin * (pt.x - cx) + cos * (pt.y - cy) + cy;
  const lpt  = { x: lx, y: ly };

  // Rotation handle (above top-center)
  const rh = { x: cx, y: y - ROTATE_OFFSET };
  if (dist(lpt, rh) <= HANDLE_RADIUS + 4) return { type: 'rotate' };

  // Edge / corner handles
  const handles = [
    { x,         y,         pos: 'tl', cursor: 'nw-resize' },
    { x: cx,     y,         pos: 'tc', cursor: 'n-resize'  },
    { x: x + w,  y,         pos: 'tr', cursor: 'ne-resize' },
    { x: x + w,  y: cy,     pos: 'rc', cursor: 'e-resize'  },
    { x: x + w,  y: y + h,  pos: 'br', cursor: 'se-resize' },
    { x: cx,     y: y + h,  pos: 'bc', cursor: 's-resize'  },
    { x,         y: y + h,  pos: 'bl', cursor: 'sw-resize' },
    { x,         y: cy,     pos: 'lc', cursor: 'w-resize'  },
  ];

  for (const h of handles) {
    if (dist(lpt, h) <= HANDLE_RADIUS + 2) return { type: 'resize', pos: h.pos, cursor: h.cursor };
  }

  return null;
}

/**
 * Given a resize pos and delta, return new { x, y, width, height }
 */
export function applyResize(obj, pos, dx, dy, keepRatio = false) {
  let { x, y, width: w, height: h } = obj;
  const origRatio = w / h;

  if (pos.includes('r') || pos === 'rc') w = Math.max(20, w + dx);
  if (pos.includes('l') || pos === 'lc') { w = Math.max(20, w - dx); x += obj.width - w; }
  if (pos.includes('b') || pos === 'bc') h = Math.max(20, h + dy);
  if (pos.includes('t') || pos === 'tc') { h = Math.max(20, h - dy); y += obj.height - h; }

  if (keepRatio && (pos === 'tl' || pos === 'tr' || pos === 'bl' || pos === 'br')) {
    h = w / origRatio;
    if (pos.includes('t')) y = obj.y + obj.height - h;
  }

  return { x, y, width: w, height: h };
}

/**
 * Euclidean distance between two points
 */
export function dist(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Check if a point is inside an (axis-aligned) bounding box.
 * For rotated objects call with the point already un-rotated.
 */
export function pointInRect(pt, obj) {
  return (
    pt.x >= obj.x &&
    pt.x <= obj.x + obj.width &&
    pt.y >= obj.y &&
    pt.y <= obj.y + obj.height
  );
}

/**
 * Snap value to nearest grid step
 */
export function snapToGrid(val, step = 20) {
  return Math.round(val / step) * step;
}

/**
 * Returns snap guide lines for two objects (when dragging one near another)
 */
export function getSnapLines(moving, others, threshold = 8) {
  const guides = [];
  const ml = moving.x, mr = moving.x + moving.width,
        mt = moving.y, mb = moving.y + moving.height,
        mc = moving.x + moving.width / 2,
        mmid = moving.y + moving.height / 2;

  for (const o of others) {
    if (o.id === moving.id) continue;
    const ol = o.x, or2 = o.x + o.width,
          ot = o.y, ob  = o.y + o.height,
          oc = o.x + o.width / 2,
          omid = o.y + o.height / 2;

    // Left edges
    if (Math.abs(ml - ol) < threshold) guides.push({ axis: 'v', pos: ol });
    if (Math.abs(ml - or2) < threshold) guides.push({ axis: 'v', pos: or2 });
    if (Math.abs(mr - ol) < threshold) guides.push({ axis: 'v', pos: ol });
    if (Math.abs(mr - or2) < threshold) guides.push({ axis: 'v', pos: or2 });
    if (Math.abs(mc - oc) < threshold) guides.push({ axis: 'v', pos: oc });

    // Top/bottom edges
    if (Math.abs(mt - ot) < threshold) guides.push({ axis: 'h', pos: ot });
    if (Math.abs(mt - ob) < threshold) guides.push({ axis: 'h', pos: ob });
    if (Math.abs(mb - ot) < threshold) guides.push({ axis: 'h', pos: ot });
    if (Math.abs(mb - ob) < threshold) guides.push({ axis: 'h', pos: ob });
    if (Math.abs(mmid - omid) < threshold) guides.push({ axis: 'h', pos: omid });
  }

  return guides;
}
