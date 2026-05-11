// =========================================
// AZEEL STUDIO — State Manager
// Central state store for the editor
// =========================================

export const STATE = {
  // Canvas dimensions
  canvasWidth: 1280,
  canvasHeight: 720,

  // Zoom & Pan
  zoom: 1,
  panX: 0,
  panY: 0,

  // Objects (layers)
  objects: [],
  selectedId: null,

  // Tool
  activeTool: 'select',

  // Adjustments for selected image
  adjustments: {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    blur: 0,
    opacity: 1,
    vignette: 0
  },

  // UI flags
  showGrid: false,
  showSafeArea: false,
  isDragging: false,
  isResizing: false,
  isRotating: false,

  // Object counter (unique IDs)
  objectCounter: 0,

  // Autosave
  lastSaved: null,
  projectName: 'Untitled Design',

  // ==============================
  // API KEY — Add your remove.bg or ClipDrop API key here
  // Docs: https://www.remove.bg/api or https://clipdrop.co/apis
  // ==============================
  BG_REMOVE_API_KEY: '',
  BG_REMOVE_PROVIDER: 'removebg', // 'removebg' | 'clipdrop'

  // Performance
  lowPerformanceMode: false,

  // History handled by history.js
  historyIndex: -1,
};

// Generate unique ID
export function genId() {
  return `obj_${++STATE.objectCounter}_${Date.now()}`;
}

// Get object by ID
export function getObject(id) {
  return STATE.objects.find(o => o.id === id) || null;
}

// Get selected object
export function getSelected() {
  if (!STATE.selectedId) return null;
  return getObject(STATE.selectedId);
}

// Update object properties (partial)
export function updateObject(id, props) {
  const obj = getObject(id);
  if (!obj) return;
  Object.assign(obj, props);
}

// Remove object
export function removeObject(id) {
  const idx = STATE.objects.findIndex(o => o.id === id);
  if (idx !== -1) STATE.objects.splice(idx, 1);
  if (STATE.selectedId === id) STATE.selectedId = null;
}

// Duplicate object
export function duplicateObject(id) {
  const obj = getObject(id);
  if (!obj) return null;
  const newObj = JSON.parse(JSON.stringify(obj));
  newObj.id = genId();
  newObj.name = obj.name + ' Copy';
  newObj.x += 20;
  newObj.y += 20;
  const idx = STATE.objects.findIndex(o => o.id === id);
  STATE.objects.splice(idx + 1, 0, newObj);
  return newObj;
}

// Reorder layers
export function moveLayer(id, direction) {
  const idx = STATE.objects.findIndex(o => o.id === id);
  if (idx === -1) return;
  if (direction === 'up' && idx < STATE.objects.length - 1) {
    [STATE.objects[idx], STATE.objects[idx + 1]] = [STATE.objects[idx + 1], STATE.objects[idx]];
  } else if (direction === 'down' && idx > 0) {
    [STATE.objects[idx], STATE.objects[idx - 1]] = [STATE.objects[idx - 1], STATE.objects[idx]];
  } else if (direction === 'front') {
    const obj = STATE.objects.splice(idx, 1)[0];
    STATE.objects.push(obj);
  } else if (direction === 'back') {
    const obj = STATE.objects.splice(idx, 1)[0];
    STATE.objects.unshift(obj);
  }
}

// Create default object template
export function createObject(type, overrides = {}) {
  const base = {
    id: genId(),
    type,
    name: type.charAt(0).toUpperCase() + type.slice(1),
    x: STATE.canvasWidth / 2 - 100,
    y: STATE.canvasHeight / 2 - 50,
    width: 200,
    height: 100,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    ...overrides
  };
  return base;
}

// Snapshot for undo/redo
export function getSnapshot() {
  return JSON.stringify({
    objects: STATE.objects,
    canvasWidth: STATE.canvasWidth,
    canvasHeight: STATE.canvasHeight,
    objectCounter: STATE.objectCounter
  });
}

export function restoreSnapshot(snapshot) {
  const data = JSON.parse(snapshot);
  STATE.objects = data.objects;
  STATE.canvasWidth = data.canvasWidth;
  STATE.canvasHeight = data.canvasHeight;
  STATE.objectCounter = data.objectCounter;
  STATE.selectedId = null;
}
