// =========================================
// AZEEL STUDIO — Tools Panel
// Handles left sidebar tool switching
// =========================================

import { STATE } from './state.js';
import { addText, addShape, addSticker, loadImageFile, addImage } from './canvasEngine.js';
import { renderAll } from './canvasEngine.js';
import { renderTemplatesPanel } from './templates.js';
import { refreshLayersPanel } from './layersPanel.js';
import { showToast } from './utils.js';

const STICKERS = {
  Gaming: ['🎮','🕹️','🏆','⚔️','🎯','💀','🔫','🛡️','👾','🧨','💣','🔥'],
  Tech:   ['💻','📱','🤖','⚙️','🔧','💡','📡','🛰️','🔬','🧬','⚡','🌐'],
  Podcast:['🎙️','🎧','📻','🎵','🎤','🎶','📢','🔊','🎼','🎷','🥁','🎻'],
  Social: ['❤️','🔥','✨','🌟','💯','👍','🙌','💬','📸','📹','🎉','🥳'],
  Arrows: ['→','←','↑','↓','↗','↘','↙','↖','⇒','⇐','⟶','⟵'],
  Emojis: ['😀','😎','🤩','😍','🤔','😤','🥶','🤯','😱','🥳','🤑','💪'],
  Badges: ['⭐','🌈','💎','👑','🎖️','🏅','🎗️','🔮','💫','🌀','🔑','🎀'],
};

const SHAPES = [
  { type: 'rect',         label: '□',  title: 'Rectangle' },
  { type: 'rounded-rect', label: '▢',  title: 'Rounded Rect' },
  { type: 'circle',       label: '○',  title: 'Circle' },
  { type: 'triangle',     label: '△',  title: 'Triangle' },
  { type: 'arrow',        label: '→',  title: 'Arrow' },
];

export function initTools() {
  const sidebarTools = document.querySelectorAll('.sidebar-tool[data-tool]');
  const panel       = document.getElementById('leftPanel');
  const panelTitle  = document.getElementById('panelTitle');
  const panelContent= document.getElementById('panelContent');
  const panelClose  = document.getElementById('panelClose');
  const mobileTools = document.querySelectorAll('.mbb-btn[data-mbtool]');
  const fileInput   = document.getElementById('fileInput');

  let currentTool = 'select';

  function openPanel(tool) {
    panelContent.innerHTML = '';
    panel.classList.remove('hidden');

    switch (tool) {
      case 'upload':    panelTitle.textContent = 'Upload';    buildUploadPanel(panelContent); break;
      case 'text':      panelTitle.textContent = 'Text';      buildTextPanel(panelContent);   break;
      case 'shapes':    panelTitle.textContent = 'Shapes';    buildShapesPanel(panelContent); break;
      case 'stickers':  panelTitle.textContent = 'Stickers';  buildStickersPanel(panelContent);break;
      case 'templates': panelTitle.textContent = 'Templates'; renderTemplatesPanel();         break;
      case 'layers':    panelTitle.textContent = 'Layers';    buildLayersShortcut(panelContent);break;
      case 'adjust':    panelTitle.textContent = 'Adjust';    buildAdjustPanel(panelContent); break;
      case 'bgremove':  panelTitle.textContent = 'BG Remove'; openBgRemoveModal();            break;
      default:          panel.classList.add('hidden');
    }
  }

  function activateTool(tool) {
    currentTool = tool;
    STATE.activeTool = tool === 'text' || tool === 'shapes' || tool === 'stickers' ? 'select' : tool;

    sidebarTools.forEach(t => t.classList.toggle('active', t.dataset.tool === tool));
    mobileTools.forEach(t => t.classList.toggle('active', t.dataset.mbtool === tool));

    const panelTools = ['upload','text','shapes','stickers','templates','layers','adjust','bgremove'];
    if (panelTools.includes(tool)) {
      openPanel(tool);
    } else {
      panel.classList.add('hidden');
    }

    // Text tool: immediately add text
    if (tool === 'text') {
      // Panel is open with text options; user clicks "Add Text" there
    }
  }

  sidebarTools.forEach(btn => {
    btn.addEventListener('click', () => activateTool(btn.dataset.tool));
  });

  mobileTools.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.mbtool === 'export') return; // handled by export modal
      activateTool(btn.dataset.mbtool);
    });
  });

  panelClose?.addEventListener('click', () => {
    panel.classList.add('hidden');
    sidebarTools.forEach(t => {
      if (t.dataset.tool !== 'select') t.classList.remove('active');
    });
    document.querySelector('.sidebar-tool[data-tool="select"]')?.classList.add('active');
  });

  // File input for upload
  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) loadImageFile(file, STATE.objects.length === 0);
    e.target.value = '';
  });

  // Canvas size modal
  initCanvasSizeModal();

  // Shortcuts modal
  document.getElementById('btnShortcuts')?.addEventListener('click', () => {
    document.getElementById('modalShortcuts')?.classList.add('open');
  });
  document.getElementById('btnCloseShortcuts')?.addEventListener('click', () => {
    document.getElementById('modalShortcuts')?.classList.remove('open');
  });

  // BG Remove modal
  document.getElementById('btnCloseBgRemove')?.addEventListener('click', () => {
    document.getElementById('modalBgRemove')?.classList.remove('open');
  });

  // Close modals on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });

  // Grid toggle
  document.getElementById('btnGrid')?.addEventListener('click', (e) => {
    STATE.showGrid = !STATE.showGrid;
    document.getElementById('gridOverlay').style.display = STATE.showGrid ? 'block' : 'none';
    e.currentTarget.classList.toggle('active', STATE.showGrid);
  });

  // Safe area toggle
  document.getElementById('btnSafeArea')?.addEventListener('click', (e) => {
    STATE.showSafeArea = !STATE.showSafeArea;
    const overlay = document.getElementById('safeAreaOverlay');
    if (STATE.showSafeArea) {
      const pad = Math.min(STATE.canvasWidth, STATE.canvasHeight) * 0.05;
      overlay.style.cssText = `display:block;left:${pad}px;top:${pad}px;right:${pad}px;bottom:${pad}px;width:${STATE.canvasWidth-pad*2}px;height:${STATE.canvasHeight-pad*2}px`;
    } else {
      overlay.style.display = 'none';
    }
    e.currentTarget.classList.toggle('active', STATE.showSafeArea);
  });
}

// =========================================
// PANEL BUILDERS
// =========================================
function buildUploadPanel(container) {
  // Drop zone
  const zone = document.createElement('div');
  zone.className = 'upload-zone';
  zone.innerHTML = `
    <svg width="36" height="36" fill="none" viewBox="0 0 36 36"><path d="M6 28h24M18 6v18M11 13l7-7 7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
    <p><strong>Click or drag</strong> to upload image</p>
    <p style="font-size:0.65rem;margin-top:4px">PNG, JPG, WebP, SVG</p>`;
  zone.addEventListener('click', () => document.getElementById('fileInput').click());
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) loadImageFile(file, STATE.objects.length === 0);
  });
  container.appendChild(zone);

  // Quick actions
  const label = document.createElement('span');
  label.className = 'prop-label';
  label.textContent = 'Add as';
  container.appendChild(label);

  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:6px;margin-bottom:12px';

  ['Background', 'Image Layer'].forEach((txt, i) => {
    const btn = document.createElement('button');
    btn.className = 'prop-btn';
    btn.style.flex = '1';
    btn.textContent = txt;
    btn.addEventListener('click', () => {
      const fi = document.createElement('input');
      fi.type = 'file'; fi.accept = 'image/*';
      fi.addEventListener('change', (e) => {
        if (e.target.files[0]) loadImageFile(e.target.files[0], i === 0);
      });
      fi.click();
    });
    row.appendChild(btn);
  });
  container.appendChild(row);

  // Solid background
  const bgLabel = document.createElement('span');
  bgLabel.className = 'prop-label';
  bgLabel.textContent = 'Solid background color';
  container.appendChild(bgLabel);

  const colorRow = document.createElement('div');
  colorRow.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:12px';

  const colorPicker = document.createElement('input');
  colorPicker.type = 'color';
  colorPicker.value = '#0B0F19';
  colorPicker.className = 'prop-color';
  colorPicker.style.width = '40px';

  const applyBgBtn = document.createElement('button');
  applyBgBtn.className = 'prop-btn';
  applyBgBtn.style.flex = '1';
  applyBgBtn.textContent = 'Apply Background Color';
  applyBgBtn.addEventListener('click', () => {
    import('./state.js').then(({ STATE: s, genId, createObject }) => {
      const existing = s.objects.findIndex(o => o.type === 'background');
      const bgObj = {
        id: genId(),
        type: 'background',
        name: 'Background',
        x: 0, y: 0,
        width: s.canvasWidth,
        height: s.canvasHeight,
        rotation: 0, opacity: 1, visible: true, locked: false,
        shape: 'rect',
        style: { color: colorPicker.value, gradient: false }
      };
      // Override draw: use shape renderer for solid bg
      bgObj.type = 'shape'; bgObj.shape = 'rect';
      if (existing !== -1) s.objects.splice(existing, 1);
      s.objects.unshift(bgObj);
      import('./history.js').then(({ pushHistory }) => pushHistory('add background'));
      renderAll();
      import('./layersPanel.js').then(({ refreshLayersPanel: rl }) => rl());
      showToast('Background color applied', 'success');
    });
  });
  colorRow.appendChild(colorPicker);
  colorRow.appendChild(applyBgBtn);
  container.appendChild(colorRow);

  // Gradient background
  const gradLabel = document.createElement('span');
  gradLabel.className = 'prop-label';
  gradLabel.textContent = 'Gradient background';
  container.appendChild(gradLabel);

  const presets = [
    ['#0B0F19','#1E0F40'], ['#0F172A','#1E293B'], ['#0a0f0a','#0f2d0f'],
    ['#1a0b1a','#2d1040'], ['#0B1426','#0F2040'], ['#100520','#200a3d']
  ];
  const gradGrid = document.createElement('div');
  gradGrid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px';
  presets.forEach(([c1,c2]) => {
    const swatch = document.createElement('div');
    swatch.style.cssText = `height:36px;border-radius:8px;background:linear-gradient(135deg,${c1},${c2});cursor:pointer;border:1px solid var(--border);transition:transform 0.15s`;
    swatch.title = `${c1} → ${c2}`;
    swatch.addEventListener('click', () => {
      import('./state.js').then(({ STATE: s, genId }) => {
        const bgObj = {
          id: genId(), type: 'shape', shape: 'rect',
          name: 'Background', x: 0, y: 0,
          width: s.canvasWidth, height: s.canvasHeight,
          rotation: 0, opacity: 1, visible: true, locked: false,
          style: { color: c1, color2: c2, gradient: true }
        };
        const existing = s.objects.findIndex(o => o.name === 'Background' && (o.type === 'background' || o.type === 'shape'));
        if (existing !== -1) s.objects.splice(existing, 1);
        s.objects.unshift(bgObj);
        import('./history.js').then(({ pushHistory }) => pushHistory('gradient background'));
        renderAll();
        import('./layersPanel.js').then(({ refreshLayersPanel: rl }) => rl());
        showToast('Gradient background applied', 'success');
      });
      swatch.style.transform = 'scale(0.95)';
      setTimeout(() => swatch.style.transform = '', 150);
    });
    gradGrid.appendChild(swatch);
  });
  container.appendChild(gradGrid);
}

function buildTextPanel(container) {
  const presets = [
    { label: 'Heading', text: 'Big Title', style: { fontSize: 96, fontWeight: '800', fontFamily: 'Syne', color: '#FFFFFF', align: 'center' } },
    { label: 'Subheading', text: 'Subtitle text here', style: { fontSize: 48, fontWeight: '600', fontFamily: 'Plus Jakarta Sans', color: '#94A3B8', align: 'center' } },
    { label: 'Body', text: 'Body text paragraph', style: { fontSize: 28, fontWeight: '400', fontFamily: 'Plus Jakarta Sans', color: '#CBD5E1', align: 'left' } },
    { label: 'Badge', text: 'NEW', style: { fontSize: 24, fontWeight: '800', fontFamily: 'Syne', color: '#000000', align: 'center', bgColor: '#22D3EE', bgPadding: 12, bgRadius: 8 } },
    { label: 'Glow', text: 'GLOW TEXT', style: { fontSize: 72, fontWeight: '800', fontFamily: 'Syne', color: '#22D3EE', align: 'center', glowBlur: 30, glowColor: '#22D3EE' } },
    { label: 'Gradient', text: 'GRADIENT', style: { fontSize: 72, fontWeight: '800', fontFamily: 'Syne', align: 'center', gradient: true, color: '#22D3EE', color2: '#A78BFA' } },
    { label: 'Outline', text: 'OUTLINE', style: { fontSize: 72, fontWeight: '800', fontFamily: 'Syne', color: 'transparent', align: 'center', strokeWidth: 3, strokeColor: '#FFFFFF' } },
    { label: 'Shadow', text: 'SHADOW', style: { fontSize: 72, fontWeight: '800', fontFamily: 'Syne', color: '#F8FAFC', align: 'center', shadowBlur: 20, shadowColor: 'rgba(0,0,0,0.9)', shadowX: 4, shadowY: 4 } },
  ];

  const label = document.createElement('span');
  label.className = 'prop-label';
  label.textContent = 'Text Styles';
  container.appendChild(label);

  presets.forEach(p => {
    const btn = document.createElement('button');
    btn.style.cssText = 'width:100%;margin-bottom:6px;padding:10px 12px;background:var(--bg2);border:1px solid var(--border);border-radius:9px;color:var(--text2);font-size:0.8rem;font-weight:600;cursor:pointer;text-align:left;transition:all 0.2s;display:flex;align-items:center;gap:8px;font-family:inherit';
    btn.innerHTML = `<span style="font-size:0.65rem;background:rgba(34,211,238,0.1);color:var(--cyan);border:1px solid rgba(34,211,238,0.2);padding:2px 7px;border-radius:4px;font-weight:700">${p.label}</span>${p.text}`;
    btn.addEventListener('mouseenter', () => { btn.style.borderColor = 'rgba(34,211,238,0.3)'; btn.style.background = 'rgba(34,211,238,0.04)'; });
    btn.addEventListener('mouseleave', () => { btn.style.borderColor = 'var(--border)'; btn.style.background = 'var(--bg2)'; });
    btn.addEventListener('click', () => {
      addText(p.text, p.style);
      showToast(`${p.label} text added`, 'success');
    });
    container.appendChild(btn);
  });

  const div = document.createElement('div');
  div.style.cssText = 'height:1px;background:var(--border);margin:12px 0';
  container.appendChild(div);

  // Custom text input
  const customLabel = document.createElement('span');
  customLabel.className = 'prop-label';
  customLabel.textContent = 'Custom text';
  container.appendChild(customLabel);

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'prop-input';
  input.placeholder = 'Type your text...';
  input.style.cssText = 'width:100%;margin-bottom:8px';
  input.setAttribute('maxlength', '200');
  container.appendChild(input);

  const addBtn = document.createElement('button');
  addBtn.className = 'btn-primary';
  addBtn.style.cssText = 'width:100%;justify-content:center;font-size:0.85rem;padding:10px';
  addBtn.textContent = '+ Add Text to Canvas';
  addBtn.addEventListener('click', () => {
    const t = (input.value || 'Your Text Here').replace(/[<>]/g, '');
    addText(t);
    input.value = '';
  });
  container.appendChild(addBtn);
}

function buildShapesPanel(container) {
  const label = document.createElement('span');
  label.className = 'prop-label';
  label.textContent = 'Shapes';
  container.appendChild(label);

  const grid = document.createElement('div');
  grid.className = 'shapes-grid';

  SHAPES.forEach(s => {
    const item = document.createElement('div');
    item.className = 'shape-item';
    item.title = s.title;
    item.innerHTML = `<span style="font-size:1.4rem;font-family:monospace;color:var(--text2)">${s.label}</span>`;
    item.addEventListener('click', () => {
      addShape(s.type);
      showToast(`${s.title} added`, 'success');
    });
    grid.appendChild(item);
  });
  container.appendChild(grid);

  // Color presets
  const colorLabel = document.createElement('span');
  colorLabel.className = 'prop-label';
  colorLabel.style.marginTop = '12px';
  colorLabel.textContent = 'Quick Fills';
  container.appendChild(colorLabel);

  const colors = ['#22D3EE','#A78BFA','#F59E0B','#10B981','#EC4899','#EF4444','#3B82F6','#FFFFFF','#000000'];
  const colorRow = document.createElement('div');
  colorRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:6px';
  colors.forEach(c => {
    const swatch = document.createElement('div');
    swatch.style.cssText = `width:28px;height:28px;border-radius:6px;background:${c};cursor:pointer;border:1px solid rgba(255,255,255,0.1);transition:transform 0.15s`;
    swatch.title = c;
    swatch.addEventListener('click', () => {
      import('./state.js').then(({ getSelected, updateObject }) => {
        const sel = getSelected();
        if (sel) { updateObject(sel.id, { style: { ...sel.style, color: c, gradient: false } }); renderAll(); }
        else showToast('Select a shape first', 'info');
      });
    });
    swatch.addEventListener('mouseenter', () => swatch.style.transform = 'scale(1.15)');
    swatch.addEventListener('mouseleave', () => swatch.style.transform = '');
    colorRow.appendChild(swatch);
  });
  container.appendChild(colorRow);
}

function buildStickersPanel(container) {
  Object.entries(STICKERS).forEach(([cat, items]) => {
    const catLabel = document.createElement('span');
    catLabel.className = 'prop-label';
    catLabel.style.display = 'block';
    catLabel.style.marginTop = '8px';
    catLabel.textContent = cat;
    container.appendChild(catLabel);

    const grid = document.createElement('div');
    grid.className = 'stickers-grid';
    items.forEach(emoji => {
      const item = document.createElement('div');
      item.className = 'sticker-item';
      item.textContent = emoji;
      item.title = emoji;
      item.addEventListener('click', () => addSticker(emoji));
      grid.appendChild(item);
    });
    container.appendChild(grid);
  });

  // Upload custom sticker
  const div = document.createElement('div');
  div.style.cssText = 'height:1px;background:var(--border);margin:12px 0';
  container.appendChild(div);

  const uploadLabel = document.createElement('span');
  uploadLabel.className = 'prop-label';
  uploadLabel.textContent = 'Upload Custom Sticker';
  container.appendChild(uploadLabel);

  const uploadBtn = document.createElement('button');
  uploadBtn.className = 'prop-btn';
  uploadBtn.style.cssText = 'width:100%;padding:10px';
  uploadBtn.textContent = '+ Upload PNG / SVG';
  uploadBtn.addEventListener('click', () => {
    const fi = document.createElement('input');
    fi.type = 'file'; fi.accept = 'image/*';
    fi.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        import('./state.js').then(({ STATE: s, genId }) => {
          const obj = {
            id: genId(), type: 'sticker',
            name: file.name.split('.')[0],
            src: ev.target.result,
            x: s.canvasWidth/2 - 80, y: s.canvasHeight/2 - 80,
            width: 160, height: 160,
            rotation: 0, opacity: 1, visible: true, locked: false
          };
          s.objects.push(obj);
          s.selectedId = obj.id;
          import('./history.js').then(({ pushHistory }) => pushHistory('add sticker'));
          renderAll();
          import('./layersPanel.js').then(({ refreshLayersPanel: rl }) => rl());
          import('./propertiesPanel.js').then(({ refreshPropsPanel: rp }) => rp());
          showToast('Sticker added!', 'success');
        });
      };
      reader.readAsDataURL(file);
    });
    fi.click();
  });
  container.appendChild(uploadBtn);
}

function buildLayersShortcut(container) {
  // Redirect to layers tab in properties panel
  const propTab = document.querySelector('.props-tab[data-tab="layers"]');
  if (propTab) {
    document.querySelectorAll('.props-tab').forEach(t => t.classList.remove('active'));
    propTab.classList.add('active');
    refreshLayersPanel();
    document.getElementById('leftPanel').classList.add('hidden');
  }
}

function buildAdjustPanel(container) {
  const label = document.createElement('span');
  label.className = 'prop-label';
  label.textContent = 'Select an image layer to adjust';
  container.appendChild(label);

  const hint = document.createElement('div');
  hint.style.cssText = 'background:rgba(34,211,238,0.06);border:1px solid rgba(34,211,238,0.15);border-radius:10px;padding:14px;font-size:0.8rem;color:var(--text2);line-height:1.6;margin-bottom:12px';
  hint.innerHTML = `
    <strong style="color:var(--cyan)">Image Adjustments</strong><br>
    1. Click an image on the canvas<br>
    2. The Properties panel will show adjustment sliders<br>
    3. Adjust Brightness, Contrast, Saturation, Blur & Vignette<br>
    4. Click "Reset All" to revert changes`;
  container.appendChild(hint);

  import('./state.js').then(({ getSelected }) => {
    const sel = getSelected();
    if (sel && (sel.type === 'image' || sel.type === 'background')) {
      const propTab = document.querySelector('.props-tab[data-tab="properties"]');
      if (propTab) {
        document.querySelectorAll('.props-tab').forEach(t => t.classList.remove('active'));
        propTab.classList.add('active');
        import('./propertiesPanel.js').then(({ refreshPropsPanel }) => refreshPropsPanel());
      }
    }
  });
}

function openBgRemoveModal() {
  document.getElementById('modalBgRemove')?.classList.add('open');
  // Close left panel
  document.getElementById('leftPanel')?.classList.add('hidden');
}

// =========================================
// CANVAS SIZE MODAL
// =========================================
function initCanvasSizeModal() {
  const modal        = document.getElementById('modalCanvasSize');
  const sizeDisplay  = document.getElementById('canvasSizeDisplay');
  const btnCancel    = document.getElementById('btnCancelSize');
  const btnApply     = document.getElementById('btnApplySize');
  const customW      = document.getElementById('customWidth');
  const customH      = document.getElementById('customHeight');
  const presets      = document.querySelectorAll('.size-preset');

  sizeDisplay?.addEventListener('click', () => modal?.classList.add('open'));
  btnCancel?.addEventListener('click', () => modal?.classList.remove('open'));

  presets.forEach(p => {
    p.addEventListener('click', () => {
      presets.forEach(pp => pp.classList.remove('active'));
      p.classList.add('active');
      if (customW) customW.value = p.dataset.w;
      if (customH) customH.value = p.dataset.h;
    });
  });

  btnApply?.addEventListener('click', () => {
    const w = parseInt(customW?.value) || 1280;
    const h = parseInt(customH?.value) || 720;
    if (w < 100 || w > 5000 || h < 100 || h > 5000) {
      showToast('Dimensions must be between 100–5000px', 'error');
      return;
    }
    const mode = document.querySelector('[name="resizeMode"]:checked')?.value || 'scale';
    import('./canvasEngine.js').then(({ resizeCanvas }) => {
      resizeCanvas(w, h, mode);
      showToast(`Canvas resized to ${w}×${h}`, 'success');
    });
    modal?.classList.remove('open');
  });
}
