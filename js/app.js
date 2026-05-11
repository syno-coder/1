// =========================================
// AZEEL STUDIO — Main App (Landing Page)
// =========================================

// Navbar scroll effect
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

// Mobile menu toggle
const mobileToggle = document.getElementById('mobileToggle');
const mobileMenu = document.getElementById('mobileMenu');
if (mobileToggle && mobileMenu) {
  mobileToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
    const spans = mobileToggle.querySelectorAll('span');
    if (mobileMenu.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });
  // Close on link click
  mobileMenu.querySelectorAll('.mobile-link, .mobile-cta').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      mobileToggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });
}

// FAQ accordion
document.querySelectorAll('[data-faq]').forEach(item => {
  const q = item.querySelector('.faq-q');
  if (!q) return;
  q.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('[data-faq]').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// Template filter + render
const TEMPLATES = [
  { id: 1, name: 'Dark Gaming Throne', cat: 'gaming', color1: '#0B0F19', color2: '#1E293B', accent: '#22D3EE', text: 'GAMING' },
  { id: 2, name: 'Neon Vlog Diary', cat: 'vlog', color1: '#0F172A', color2: '#1a1040', accent: '#A78BFA', text: 'VLOG' },
  { id: 3, name: 'Tech Horizon', cat: 'tech', color1: '#0B1426', color2: '#0F2040', accent: '#22D3EE', text: 'TECH' },
  { id: 4, name: 'Podcast Studio', cat: 'podcast', color1: '#1a0b1a', color2: '#2d1040', accent: '#EC4899', text: 'PODCAST' },
  { id: 5, name: 'Study With Me', cat: 'education', color1: '#0b1a0b', color2: '#0f2d0f', accent: '#10B981', text: 'STUDY' },
  { id: 6, name: 'Esports Arena', cat: 'gaming', color1: '#0d0020', color2: '#1a003d', accent: '#F59E0B', text: 'ESPORTS' },
  { id: 7, name: 'Travel Vlog', cat: 'vlog', color1: '#0a1520', color2: '#0f2535', accent: '#38BDF8', text: 'TRAVEL' },
  { id: 8, name: 'AI & Future', cat: 'tech', color1: '#100520', color2: '#200a3d', accent: '#A78BFA', text: 'AI TALK' },
  { id: 9, name: 'True Crime Ep', cat: 'podcast', color1: '#1a0f0b', color2: '#2d1a0f', accent: '#F59E0B', text: 'EPISODE' },
  { id: 10, name: 'Math Master', cat: 'education', color1: '#0b0f1a', color2: '#0f1a2d', accent: '#22D3EE', text: 'MATH' },
  { id: 11, name: 'FPS Champion', cat: 'gaming', color1: '#0f0b00', color2: '#2d2000', accent: '#F59E0B', text: 'FPS PRO' },
  { id: 12, name: 'Minimal Tech', cat: 'tech', color1: '#0B0F19', color2: '#111827', accent: '#10B981', text: 'MINIMAL' },
];

const grid = document.getElementById('templatesGrid');
let currentFilter = 'all';

function renderTemplates(filter) {
  if (!grid) return;
  const filtered = filter === 'all' ? TEMPLATES : TEMPLATES.filter(t => t.cat === filter);
  grid.innerHTML = '';
  filtered.forEach(t => {
    const card = document.createElement('div');
    card.className = 'template-card animate-up';
    card.innerHTML = `
      <div class="tc-thumb" style="background:linear-gradient(135deg,${t.color1},${t.color2})">
        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;width:100%">
          <div style="font-family:'Syne',sans-serif;font-size:1rem;font-weight:800;color:${t.accent};text-shadow:0 0 20px ${t.accent}66;letter-spacing:0.05em">${t.text}</div>
          <div style="font-size:0.5rem;color:rgba(255,255,255,0.4);font-weight:600;text-transform:uppercase;letter-spacing:0.15em">THUMBNAIL TEMPLATE</div>
        </div>
        <div class="tc-overlay">
          <div class="tc-use-btn" onclick="useTemplate(${t.id})">Use Template</div>
        </div>
      </div>
      <div class="tc-info">
        <div class="tc-name">${t.name}</div>
        <div class="tc-cat">${t.cat}</div>
      </div>`;
    grid.appendChild(card);
  });
}

window.useTemplate = (id) => {
  sessionStorage.setItem('azeel_template', id);
  window.location.href = 'editor.html';
};

document.querySelectorAll('.tf-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tf-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTemplates(currentFilter);
  });
});

renderTemplates('all');

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// Intersection Observer for animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.feature-card, .step-card, .testi-card, .pricing-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});

// PWA Install
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

// Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  });
}

console.log('%c Azeel Studio ', 'background:linear-gradient(135deg,#22D3EE,#A78BFA);color:#000;font-weight:800;font-size:14px;padding:6px 12px;border-radius:6px');
console.log('%c Professional Creator Tool — v1.0.0 ', 'color:#94A3B8;font-size:11px');
