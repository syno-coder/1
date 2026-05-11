// =========================================
// AZEEL STUDIO — Templates System
// =========================================

import { STATE, createObject, genId } from './state.js';
import { renderAll, addText, addImage, addShape } from './canvasEngine.js';
import { pushHistory } from './history.js';
import { refreshLayersPanel } from './layersPanel.js';
import { refreshPropsPanel } from './propertiesPanel.js';
import { showToast } from './utils.js';

// 12 built-in templates
export const TEMPLATES = [
  {
    id: 1, name: 'Dark Gaming Throne', cat: 'gaming',
    canvasW: 1280, canvasH: 720,
    bgColor: '#0B0F19',
    bgGrad: { from: '#0B0F19', to: '#1E0F40' },
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#0B0F19', color2: '#1E0F40', gradient: true, name: 'Background' },
      { type: 'shape', shape: 'circle', x: 200, y: 50, w: 400, h: 400, color: '#A78BFA', opacity: 0.08, name: 'Glow 1' },
      { type: 'text', text: 'LEVEL UP', x: 640, y: 200, w: 800, h: 160, style: { fontSize: 130, fontFamily: 'Syne', fontWeight: '800', color: '#FFFFFF', align: 'center', strokeWidth: 0, glowBlur: 40, glowColor: '#A78BFA', gradient: true, color2: '#22D3EE', letterSpacing: 5 }, name: 'Title' },
      { type: 'text', text: 'Your Gaming Content', x: 640, y: 400, w: 700, h: 60, style: { fontSize: 36, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#94A3B8', align: 'center' }, name: 'Subtitle' },
      { type: 'shape', shape: 'rounded-rect', x: 480, y: 500, w: 320, h: 60, color: '#A78BFA', color2: '#22D3EE', gradient: true, name: 'CTA Bar', style: { radius: 30 } },
      { type: 'text', text: '▶ WATCH NOW', x: 640, y: 500, w: 320, h: 60, style: { fontSize: 22, fontFamily: 'Syne', fontWeight: '700', color: '#000', align: 'center' }, name: 'CTA Text' },
    ]
  },
  {
    id: 2, name: 'Neon Vlog Diary', cat: 'vlog',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#0F0720', color2: '#1a1040', gradient: true, name: 'Background' },
      { type: 'shape', shape: 'rect', x: 0, y: 560, w: 1280, h: 160, color: '#22D3EE', opacity: 0.08, name: 'Bottom Bar' },
      { type: 'text', text: 'MY VLOG', x: 640, y: 120, w: 900, h: 140, style: { fontSize: 110, fontFamily: 'Syne', fontWeight: '800', color: '#F8FAFC', align: 'center', strokeWidth: 3, strokeColor: '#22D3EE', glowBlur: 30, glowColor: '#22D3EE' }, name: 'Title' },
      { type: 'text', text: 'Day in the Life — Episode 42', x: 640, y: 300, w: 800, h: 60, style: { fontSize: 32, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#94A3B8', align: 'center' }, name: 'Episode' },
      { type: 'text', text: '#Lifestyle  #Travel  #Creator', x: 640, y: 580, w: 800, h: 50, style: { fontSize: 26, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#22D3EE', align: 'center' }, name: 'Tags' },
    ]
  },
  {
    id: 3, name: 'Tech Horizon', cat: 'tech',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#0B1426', color2: '#0F2040', gradient: true, name: 'Background' },
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 8, h: 720, color: '#22D3EE', name: 'Accent Line' },
      { type: 'text', text: 'THE FUTURE\nOF AI', x: 80, y: 180, w: 700, h: 280, style: { fontSize: 100, fontFamily: 'Syne', fontWeight: '800', color: '#F8FAFC', align: 'left', lineHeight: 1.1 }, name: 'Headline' },
      { type: 'text', text: '2025 Tech Review', x: 80, y: 500, w: 500, h: 60, style: { fontSize: 30, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#22D3EE', align: 'left' }, name: 'Subtitle' },
      { type: 'shape', shape: 'circle', x: 900, y: 150, w: 300, h: 300, color: '#22D3EE', color2: '#A78BFA', gradient: true, opacity: 0.12, name: 'Orb' },
    ]
  },
  {
    id: 4, name: 'Podcast Studio', cat: 'podcast',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#1a0b1a', color2: '#2d1040', gradient: true, name: 'Background' },
      { type: 'shape', shape: 'circle', x: 490, y: 110, w: 300, h: 300, color: '#EC4899', color2: '#A78BFA', gradient: true, opacity: 0.15, name: 'Mic Glow' },
      { type: 'text', text: '🎙', x: 600, y: 160, w: 100, h: 100, name: 'Mic Icon' },
      { type: 'text', text: 'THE CREATOR\nPODCAST', x: 640, y: 300, w: 900, h: 200, style: { fontSize: 85, fontFamily: 'Syne', fontWeight: '800', color: '#F8FAFC', align: 'center', lineHeight: 1.15 }, name: 'Show Name' },
      { type: 'text', text: 'Episode 12 — Building in Public', x: 640, y: 540, w: 800, h: 60, style: { fontSize: 28, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#EC4899', align: 'center' }, name: 'Episode Title' },
    ]
  },
  {
    id: 5, name: 'Study With Me', cat: 'education',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#0b1a0b', color2: '#0f2d0f', gradient: true, name: 'Background' },
      { type: 'shape', shape: 'rounded-rect', x: 240, y: 160, w: 800, h: 400, color: '#10B981', opacity: 0.06, name: 'Card BG', style: { radius: 24 } },
      { type: 'text', text: '📚 STUDY WITH ME', x: 640, y: 220, w: 800, h: 100, style: { fontSize: 70, fontFamily: 'Syne', fontWeight: '800', color: '#10B981', align: 'center', glowBlur: 20, glowColor: '#10B981' }, name: 'Title' },
      { type: 'text', text: '6-Hour Deep Focus Session', x: 640, y: 360, w: 700, h: 60, style: { fontSize: 32, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#94A3B8', align: 'center' }, name: 'Subtitle' },
      { type: 'text', text: 'Math | Physics | Programming', x: 640, y: 460, w: 700, h: 50, style: { fontSize: 24, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#10B981', align: 'center' }, name: 'Subjects' },
    ]
  },
  {
    id: 6, name: 'Esports Arena', cat: 'gaming',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#0d0020', color2: '#1a003d', gradient: true, name: 'Background' },
      { type: 'shape', shape: 'triangle', x: -100, y: 0, w: 600, h: 720, color: '#F59E0B', opacity: 0.06, name: 'Triangle L' },
      { type: 'shape', shape: 'triangle', x: 780, y: 0, w: 600, h: 720, color: '#F59E0B', opacity: 0.06, name: 'Triangle R' },
      { type: 'text', text: '🏆 CHAMPION', x: 640, y: 180, w: 900, h: 130, style: { fontSize: 110, fontFamily: 'Syne', fontWeight: '800', color: '#F59E0B', align: 'center', glowBlur: 40, glowColor: '#F59E0B' }, name: 'Title' },
      { type: 'text', text: 'Season 4 Finals', x: 640, y: 360, w: 700, h: 70, style: { fontSize: 44, fontFamily: 'Plus Jakarta Sans', fontWeight: '700', color: '#F8FAFC', align: 'center' }, name: 'Subtitle' },
      { type: 'text', text: 'Watch the epic showdown →', x: 640, y: 500, w: 700, h: 60, style: { fontSize: 28, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#F59E0B', align: 'center' }, name: 'CTA' },
    ]
  },
  {
    id: 7, name: 'Travel Vlog', cat: 'vlog',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#0a1520', color2: '#0f2535', gradient: true, name: 'Background' },
      { type: 'text', text: '✈ BALI', x: 640, y: 140, w: 900, h: 200, style: { fontSize: 150, fontFamily: 'Syne', fontWeight: '800', color: '#F8FAFC', align: 'center', gradient: true, color2: '#38BDF8', glowBlur: 20, glowColor: '#38BDF8' }, name: 'Destination' },
      { type: 'text', text: 'Solo Travel | Budget Tips | Hidden Gems', x: 640, y: 380, w: 800, h: 60, style: { fontSize: 28, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#94A3B8', align: 'center' }, name: 'Description' },
      { type: 'shape', shape: 'rect', x: 0, y: 600, w: 1280, h: 120, color: '#38BDF8', opacity: 0.08, name: 'Bottom Accent' },
      { type: 'text', text: '7 Days · 12 Spots · $800', x: 640, y: 620, w: 700, h: 60, style: { fontSize: 30, fontFamily: 'Syne', fontWeight: '700', color: '#38BDF8', align: 'center' }, name: 'Stats' },
    ]
  },
  {
    id: 8, name: 'AI & Future', cat: 'tech',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#100520', color2: '#200a3d', gradient: true, name: 'Background' },
      { type: 'shape', shape: 'circle', x: 540, y: 210, w: 200, h: 200, color: '#A78BFA', opacity: 0.15, name: 'Glow' },
      { type: 'text', text: '🤖', x: 600, y: 220, w: 80, h: 80, name: 'AI Icon' },
      { type: 'text', text: 'AI IS\nEVERYTHING', x: 640, y: 320, w: 900, h: 260, style: { fontSize: 105, fontFamily: 'Syne', fontWeight: '800', align: 'center', gradient: true, color: '#A78BFA', color2: '#22D3EE', lineHeight: 1.1 }, name: 'Headline' },
      { type: 'text', text: 'Tools, Tips & Predictions for 2025', x: 640, y: 600, w: 800, h: 60, style: { fontSize: 28, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#94A3B8', align: 'center' }, name: 'Subtitle' },
    ]
  },
  {
    id: 9, name: 'True Crime Pod', cat: 'podcast',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#1a0f0b', color2: '#2d1a0f', gradient: true, name: 'Background' },
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 6, h: 720, color: '#F59E0B', name: 'Left Accent' },
      { type: 'text', text: 'DARK\nTRUTHS', x: 640, y: 120, w: 900, h: 320, style: { fontSize: 140, fontFamily: 'Syne', fontWeight: '800', color: '#F8FAFC', align: 'center', lineHeight: 1.0 }, name: 'Show Name' },
      { type: 'text', text: 'True Crime Stories', x: 640, y: 480, w: 700, h: 60, style: { fontSize: 32, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#F59E0B', align: 'center' }, name: 'Genre' },
      { type: 'text', text: 'New episode every Monday', x: 640, y: 570, w: 700, h: 50, style: { fontSize: 22, fontFamily: 'Plus Jakarta Sans', fontWeight: '300', color: '#94A3B8', align: 'center' }, name: 'Schedule' },
    ]
  },
  {
    id: 10, name: 'Math Master', cat: 'education',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#0b0f1a', color2: '#0f1a2d', gradient: true, name: 'Background' },
      { type: 'text', text: '∑ MATH\nMASTERCLASS', x: 640, y: 150, w: 1000, h: 300, style: { fontSize: 110, fontFamily: 'Syne', fontWeight: '800', color: '#22D3EE', align: 'center', lineHeight: 1.1, glowBlur: 15, glowColor: '#22D3EE' }, name: 'Title' },
      { type: 'text', text: 'Calculus · Algebra · Statistics', x: 640, y: 480, w: 800, h: 60, style: { fontSize: 30, fontFamily: 'Plus Jakarta Sans', fontWeight: '500', color: '#F8FAFC', align: 'center' }, name: 'Subjects' },
      { type: 'text', text: 'Learn faster. Score higher.', x: 640, y: 570, w: 700, h: 50, style: { fontSize: 22, fontFamily: 'Plus Jakarta Sans', fontWeight: '300', color: '#94A3B8', align: 'center' }, name: 'Tagline' },
    ]
  },
  {
    id: 11, name: 'FPS Champion', cat: 'gaming',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#0f0b00', color2: '#2d2000', gradient: true, name: 'Background' },
      { type: 'shape', shape: 'arrow', x: -50, y: 300, w: 1380, h: 120, color: '#F59E0B', opacity: 0.08, name: 'Arrow BG' },
      { type: 'text', text: 'TOP FRAGGER', x: 640, y: 150, w: 1000, h: 200, style: { fontSize: 120, fontFamily: 'Syne', fontWeight: '800', color: '#F59E0B', align: 'center', strokeWidth: 2, strokeColor: '#fff', glowBlur: 30, glowColor: '#F59E0B' }, name: 'Title' },
      { type: 'text', text: '32 Kills · 4.8 K/D Ratio', x: 640, y: 380, w: 700, h: 80, style: { fontSize: 48, fontFamily: 'Syne', fontWeight: '700', color: '#F8FAFC', align: 'center' }, name: 'Stats' },
      { type: 'text', text: 'Warzone 2.0 Ranked Gameplay', x: 640, y: 530, w: 700, h: 60, style: { fontSize: 28, fontFamily: 'Plus Jakarta Sans', fontWeight: '400', color: '#94A3B8', align: 'center' }, name: 'Game' },
    ]
  },
  {
    id: 12, name: 'Minimal Tech', cat: 'tech',
    canvasW: 1280, canvasH: 720,
    objects: [
      { type: 'shape', shape: 'rect', x: 0, y: 0, w: 1280, h: 720, color: '#0B0F19', color2: '#111827', gradient: true, name: 'Background' },
      { type: 'shape', shape: 'rect', x: 0, y: 350, w: 1280, h: 2, color: '#10B981', opacity: 0.3, name: 'Divider' },
      { type: 'text', text: 'MINIMAL', x: 640, y: 100, w: 900, h: 160, style: { fontSize: 130, fontFamily: 'Syne', fontWeight: '800', color: '#F8FAFC', align: 'center', letterSpacing: 20 }, name: 'Word 1' },
      { type: 'text', text: 'DESIGN', x: 640, y: 360, w: 900, h: 160, style: { fontSize: 130, fontFamily: 'Syne', fontWeight: '800', color: '#10B981', align: 'center', letterSpacing: 20, glowBlur: 20, glowColor: '#10B981' }, name: 'Word 2' },
      { type: 'text', text: 'Clean · Modern · Powerful', x: 640, y: 570, w: 700, h: 50, style: { fontSize: 22, fontFamily: 'Plus Jakarta Sans', fontWeight: '300', color: '#64748B', align: 'center', letterSpacing: 5 }, name: 'Tagline' },
    ]
  },
];

export function applyTemplate(tpl) {
  STATE.objects = [];
  STATE.selectedId = null;
  STATE.objectCounter = 0;

  // Resize canvas if needed
  import('./canvasEngine.js').then(({ resizeCanvas }) => {
    if (tpl.canvasW !== STATE.canvasWidth || tpl.canvasH !== STATE.canvasHeight) {
      resizeCanvas(tpl.canvasW, tpl.canvasH, 'scale');
    }
  });

  // Build objects
  tpl.objects.forEach(def => {
    const obj = {
      id: genId(),
      type: def.type,
      name: def.name || def.type,
      x: def.x || 0,
      y: def.y || 0,
      width: def.w || def.width || 200,
      height: def.h || def.height || 100,
      rotation: 0,
      opacity: def.opacity !== undefined ? def.opacity : 1,
      visible: true,
      locked: false
    };

    if (def.type === 'text') {
      obj.text = def.text || 'Text';
      obj.style = { ...def.style };
    } else if (def.type === 'shape') {
      obj.shape = def.shape;
      obj.style = {
        color: def.color || '#22D3EE',
        color2: def.color2 || '#A78BFA',
        gradient: def.gradient || false,
        borderColor: 'transparent',
        borderWidth: 0,
        radius: def.style?.radius || 0,
        ...(def.style || {})
      };
    } else if (def.type === 'sticker') {
      obj.emoji = def.text;
    }

    STATE.objects.push(obj);
  });

  pushHistory('apply template');

  import('./canvasEngine.js').then(({ renderAll: ra }) => ra());
  import('./layersPanel.js').then(({ refreshLayersPanel: rl }) => {
    // switch to props tab
    const propTab = document.querySelector('.props-tab[data-tab="properties"]');
    if (propTab) { document.querySelectorAll('.props-tab').forEach(t=>t.classList.remove('active')); propTab.classList.add('active'); }
    import('./propertiesPanel.js').then(({ refreshPropsPanel: rp }) => rp());
  });
  showToast(`Template applied: ${tpl.name}`, 'success');
}

export function renderTemplatesPanel() {
  const container = document.getElementById('panelContent');
  if (!container) return;

  // Search
  const search = document.createElement('input');
  search.type = 'text';
  search.className = 'prop-input';
  search.placeholder = '🔍 Search templates...';
  search.style.cssText = 'width:100%;margin-bottom:10px';

  // Filter chips
  const filters = document.createElement('div');
  filters.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px';
  const cats = ['All', 'Gaming', 'Vlog', 'Tech', 'Podcast', 'Education'];
  let currentCat = 'all';

  cats.forEach(c => {
    const chip = document.createElement('button');
    chip.className = c === 'All' ? 'tf-btn active' : 'tf-btn';
    chip.style.cssText = 'font-size:0.65rem;padding:4px 10px';
    chip.textContent = c;
    chip.addEventListener('click', () => {
      document.querySelectorAll('#panelContent .tf-btn').forEach(b => b.classList.remove('active'));
      chip.classList.add('active');
      currentCat = c === 'All' ? 'all' : c.toLowerCase();
      renderList(search.value);
    });
    filters.appendChild(chip);
  });

  const list = document.createElement('div');
  list.id = 'templateMiniList';

  const renderList = (searchQ = '') => {
    list.innerHTML = '';
    const q = searchQ.toLowerCase();
    const filtered = TEMPLATES.filter(t => {
      const matchCat = currentCat === 'all' || t.cat === currentCat;
      const matchQ = !q || t.name.toLowerCase().includes(q) || t.cat.includes(q);
      return matchCat && matchQ;
    });

    if (!filtered.length) {
      list.innerHTML = '<p style="color:var(--text3);font-size:0.75rem;text-align:center;padding:20px">No templates found</p>';
      return;
    }

    filtered.forEach(tpl => {
      const card = document.createElement('div');
      card.style.cssText = 'margin-bottom:8px;cursor:pointer';

      const thumb = document.createElement('div');
      thumb.style.cssText = `aspect-ratio:16/9;border-radius:8px;background:linear-gradient(135deg,#0B0F19,#1E293B);border:2px solid var(--border);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;transition:border-color 0.2s`;
      thumb.innerHTML = `<span style="font-size:0.6rem;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em">${tpl.name}</span>`;

      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:absolute;inset:0;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 0.2s';
      overlay.innerHTML = `<span style="background:linear-gradient(135deg,#22D3EE,#A78BFA);color:#000;font-size:0.65rem;font-weight:700;padding:5px 12px;border-radius:6px">Use Template</span>`;
      thumb.appendChild(overlay);

      thumb.addEventListener('mouseenter', () => { overlay.style.opacity = '1'; thumb.style.borderColor = 'rgba(34,211,238,0.5)'; });
      thumb.addEventListener('mouseleave', () => { overlay.style.opacity = '0'; thumb.style.borderColor = 'var(--border)'; });
      thumb.addEventListener('click', () => {
        applyTemplate(tpl);
        // Close panel
        document.getElementById('leftPanel').classList.add('hidden');
      });

      const info = document.createElement('div');
      info.style.cssText = 'padding:4px 2px;display:flex;align-items:center;justify-content:space-between';
      const n = document.createElement('span');
      n.style.cssText = 'font-size:0.7rem;font-weight:500;color:var(--text2)';
      n.textContent = tpl.name;
      const c = document.createElement('span');
      c.style.cssText = 'font-size:0.6rem;color:var(--cyan);font-weight:600;text-transform:uppercase';
      c.textContent = tpl.cat;
      info.appendChild(n);
      info.appendChild(c);

      card.appendChild(thumb);
      card.appendChild(info);
      list.appendChild(card);
    });
  };

  search.addEventListener('input', () => renderList(search.value));

  container.appendChild(search);
  container.appendChild(filters);
  container.appendChild(list);
  renderList();
}
