const DEFAULT_CT_CONFIG = {
  brandFirst: 'common',
  brandSecond: 'thread',
  tagline: 'One Brand. Infinite Possibilities.',
  centerLogoUrl: '',
  footerText: 'CommonThread © 2026',
  apiBaseUrl: 'https://www.dhyey.cc',
  theme: {
    bg: '#030306',
    accent: '#8b74ff',
    accentSoft: '#a78bfa',
    accentBright: '#ddd6fe',
    text: '#ffffff',
    muted: '#9ca3af',
    showGroundLight: true,
    showStars: true,
  },
  marquee: {
    enabled: true,
    position: 'bottom',
    speedSeconds: 28,
    items: [
      'One Brand. Infinite Possibilities.',
      'Apps • Websites • Scripts • Bots • Softwares',
      'CommonThread Ecosystem by Dhyey Patel',
      'Tap any orbiting orb to explore projects',
    ],
  },
  nodes: [
    { id: 'apps', label: 'Apps', icon: 'mobile', category: 'Apps', badge: 'Mobile & Android', description: 'Native Android, Flutter, and mobile utility applications.' },
    { id: 'websites', label: 'Websites', icon: 'globe', category: 'Websites', badge: 'Web Platforms', description: 'Full-stack web apps, dashboards, and interactive sites.' },
    { id: 'scripts', label: 'Scripts', icon: 'code', category: 'Scripts', badge: 'Automation & CLI', description: 'Developer utilities, scrapers, and workflow scripts.' },
    { id: 'bots', label: 'Bots', icon: 'bot', category: 'Bots', badge: 'Chatbots & Automation', description: 'Telegram bots, auto-indexers, and interactive assistants.' },
    { id: 'softwares', label: 'Softwares', icon: 'box', category: 'Softwares', badge: 'Desktop & Systems', description: 'Standalone software systems, inventory tools, and desktop apps.' },
    { id: 'games', label: 'Games', icon: 'gamepad', category: 'Games', badge: 'Interactive Fun', description: 'Lightweight web and bot-powered mini-games.' },
    { id: 'more', label: 'And More...', icon: 'dots', category: '*', badge: 'All Projects', description: 'Browse every project across the CommonThread & Dhyey ecosystem.' }
  ]
};

const ICONS = {
  mobile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"></rect><line x1="10" y1="18.5" x2="14" y2="18.5"></line></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"></circle><line x1="2.5" y1="12" x2="21.5" y2="12"></line><path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19z"></path></svg>`,
  code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="8 8 3 12 8 16"></polyline><polyline points="16 8 21 12 16 16"></polyline><line x1="13.5" y1="5" x2="10.5" y2="19"></line></svg>`,
  box: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
  bot: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="6"></line><circle cx="12" cy="2" r="1"></circle><rect x="4" y="6" width="16" height="12" rx="4"></rect><circle cx="9.5" cy="12" r="1.3" fill="currentColor"></circle><circle cx="14.5" cy="12" r="1.3" fill="currentColor"></circle><line x1="9" y1="15.5" x2="15" y2="15.5"></line><line x1="2" y1="11" x2="4" y2="11"></line><line x1="20" y1="11" x2="22" y2="11"></line></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
  gamepad: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="10" rx="5"></rect><line x1="6.5" y1="12" x2="10.5" y2="12"></line><line x1="8.5" y1="10" x2="8.5" y2="14"></line><circle cx="15.5" cy="10.5" r="0.8" fill="currentColor"></circle><circle cx="17.5" cy="13" r="0.8" fill="currentColor"></circle></svg>`,
  dots: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="12" r="1.7"></circle><circle cx="12" cy="12" r="1.7"></circle><circle cx="18" cy="12" r="1.7"></circle></svg>`
};

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const stage = document.getElementById('stage');
const threadsSvg = document.getElementById('threadsSvg');
const threadsGroup = document.getElementById('threadsGroup');
const nodesLayer = document.getElementById('nodesLayer');
const hubIcon = document.getElementById('hubIcon');

let currentConfig = { commonthread: DEFAULT_CT_CONFIG, projects: [] };
let nodeCards = [];

function inferProjectCategory(project) {
  if (project.category && project.category.trim()) {
    return project.category.trim();
  }
  const text = `${project.subtitle || ''} ${project.title || ''} ${project.description || ''}`.toLowerCase();
  if (text.includes('bot') || text.includes('telegram') || text.includes('chatbot')) return 'Bots';
  if (text.includes('android') || text.includes('flutter') || text.includes('mobile') || text.includes('app')) return 'Apps';
  if (text.includes('react') || text.includes('web') || text.includes('site') || text.includes('html')) return 'Websites';
  if (text.includes('script') || text.includes('cli') || text.includes('scraper')) return 'Scripts';
  if (text.includes('software') || text.includes('desktop') || text.includes('inventory')) return 'Softwares';
  if (text.includes('game')) return 'Games';
  return 'Other';
}

function getProjectsForCategory(category) {
  const all = Array.isArray(currentConfig.projects) ? currentConfig.projects : [];
  if (!category || category === '*') return all;
  const target = category.trim().toLowerCase();
  return all.filter(p => inferProjectCategory(p).toLowerCase() === target);
}

function positionNodeOnArc(card, index, total) {
  if (total === 7) {
    card.classList.add(`pos-${index + 1}`);
    return;
  }
  const t = total <= 1 ? 0.5 : index / (total - 1);
  const angle = Math.PI * (0.94 - t * 0.88);
  const left = 50 + Math.cos(angle) * 39.5;
  const top = 44 - Math.sin(angle) * 35.5;
  card.style.left = `${left.toFixed(2)}%`;
  card.style.top = `${top.toFixed(2)}%`;
}

const DEFAULT_HUB_SVG = `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
  <path d="M40.5 22.5C37.5 19.3 33.2 17.5 28.5 17.5C19.9 17.5 13 24.2 13 32.5C13 40.8 19.9 47.5 28.5 47.5C33.4 47.5 37.8 45.4 40.8 42" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M47 25.5C44.5 22.4 40.6 20.5 36.2 20.5C28.8 20.5 22.8 26.1 22.8 33C22.8 39.9 28.8 45.5 36.2 45.5C40.7 45.5 44.7 43.5 47.2 40.3" stroke="#E9E4FF" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M44 31.8H51.5" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round"/>
</svg>`;

function hexToRgbTriplet(hex, fallback) {
  const m = String(hex || '').trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return fallback;
  const num = parseInt(m[1], 16);
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

function applyCommonThreadTheme(themeCfg = {}) {
  const t = { ...DEFAULT_CT_CONFIG.theme, ...themeCfg };
  const root = document.documentElement;
  if (t.bg) root.style.setProperty('--bg', t.bg);
  if (t.accent) {
    root.style.setProperty('--violet', t.accent);
    root.style.setProperty('--violet-rgb', hexToRgbTriplet(t.accent, '139, 116, 255'));
  }
  if (t.accentSoft) {
    root.style.setProperty('--violet-soft', t.accentSoft);
    root.style.setProperty('--violet-soft-rgb', hexToRgbTriplet(t.accentSoft, '167, 139, 250'));
  }
  if (t.accentBright) {
    root.style.setProperty('--violet-bright', t.accentBright);
    root.style.setProperty('--violet-bright-rgb', hexToRgbTriplet(t.accentBright, '221, 214, 254'));
  }
  if (t.text) root.style.setProperty('--text', t.text);
  if (t.muted) root.style.setProperty('--muted', t.muted);

  const ground = document.getElementById('groundOrigin');
  if (ground) ground.style.display = t.showGroundLight === false ? 'none' : '';
  const stars = document.getElementById('ambientStars');
  if (stars) stars.style.display = t.showStars === false ? 'none' : '';
}

function renderMarquee(marqueeCfg = {}) {
  const strip = document.getElementById('ctMarquee');
  const track = document.getElementById('ctMarqueeTrack');
  if (!strip || !track) return;

  const m = { ...DEFAULT_CT_CONFIG.marquee, ...marqueeCfg };
  const items = Array.isArray(m.items)
    ? m.items.map(s => String(s || '').trim()).filter(Boolean)
    : [];

  if (!m.enabled || items.length === 0) {
    strip.hidden = true;
    track.innerHTML = '';
    return;
  }

  strip.hidden = false;
  strip.classList.remove('pos-top', 'pos-bottom');
  strip.classList.add(m.position === 'top' ? 'pos-top' : 'pos-bottom');

  const duration = Math.max(6, Math.min(120, Number(m.speedSeconds) || 28));
  strip.style.setProperty('--marquee-duration', `${duration}s`);

  const groupHtml = `<div class="marquee-group">${items
    .map(text => `<span class="marquee-item"><span class="marquee-dot" aria-hidden="true"></span>${esc(text)}</span>`)
    .join('')}</div>`;

  // Exact-duplicated content for seamless translateX(-50%) loop
  track.innerHTML = `${groupHtml}<div class="marquee-group" aria-hidden="true">${items
    .map(text => `<span class="marquee-item"><span class="marquee-dot"></span>${esc(text)}</span>`)
    .join('')}</div>`;
}

function renderCommonThread(config) {
  currentConfig = config || {};
  const ct = { ...DEFAULT_CT_CONFIG, ...(config.commonthread || {}) };
  applyCommonThreadTheme(ct.theme);
  renderMarquee(ct.marquee);

  const nodes = Array.isArray(ct.nodes) ? ct.nodes : DEFAULT_CT_CONFIG.nodes;

  const wmFirst = document.getElementById('wmFirst');
  const wmSecond = document.getElementById('wmSecond');
  const ctTagline = document.getElementById('ctTagline');
  const ctFooter = document.getElementById('ctFooterText');
  if (wmFirst) wmFirst.textContent = ct.brandFirst || 'common';
  if (wmSecond) wmSecond.textContent = ct.brandSecond || 'thread';
  if (ctTagline) ctTagline.textContent = ct.tagline || 'One Brand. Infinite Possibilities.';
  if (ctFooter) ctFooter.textContent = ct.footerText || 'CommonThread © 2026';

  if (hubIcon) {
    const logoUrl = (ct.centerLogoUrl || '').trim();
    hubIcon.style.width = '';
    if (logoUrl) {
      hubIcon.classList.add('has-custom-logo');
      hubIcon.innerHTML = `<img src="${esc(logoUrl)}" alt="CommonThread Logo" />`;
      const img = hubIcon.querySelector('img');
      if (img) {
        img.onload = () => {
          if (img.naturalWidth && img.naturalHeight) {
            const ratio = img.naturalWidth / img.naturalHeight;
            const boxH = hubIcon.offsetHeight || 96;
            const adaptedW = Math.round(Math.max(64, Math.min(168, boxH * ratio)));
            hubIcon.style.width = `${adaptedW}px`;
            updateThreadPathsOnly();
          }
        };
        img.onerror = () => {
          hubIcon.classList.remove('has-custom-logo');
          hubIcon.style.width = '';
          hubIcon.innerHTML = DEFAULT_HUB_SVG;
        };
      }
    } else {
      hubIcon.classList.remove('has-custom-logo');
      hubIcon.innerHTML = DEFAULT_HUB_SVG;
    }
  }

  if (!nodesLayer) return;
  nodesLayer.innerHTML = '';

  nodes.forEach((node, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'node-card';
    btn.dataset.nodeIdx = String(idx);
    positionNodeOnArc(btn, idx, nodes.length);

    const matching = getProjectsForCategory(node.category);
    const fallbackSvg = ICONS[node.icon] || ICONS.code;
    const customIconUrl = (node.iconUrl || '').trim();
    const iconHtml = customIconUrl
      ? `<img src="${esc(customIconUrl)}" alt="${esc(node.label || 'Icon')}" />`
      : fallbackSvg;

    btn.innerHTML = `
      ${matching.length ? `<span class="node-count" title="${matching.length} project(s)">${matching.length}</span>` : ''}
      <div class="node-icon" aria-hidden="true">${iconHtml}</div>
      <span class="node-label">${esc(node.label || 'Category')}</span>
    `;
    if (customIconUrl) {
      const iconImg = btn.querySelector('.node-icon img');
      if (iconImg) iconImg.onerror = () => { iconImg.parentElement.innerHTML = fallbackSvg; };
    }

    btn.addEventListener('mouseenter', () => {
      isOrbitPaused = true;
      setActiveThread(idx, true);
    });
    btn.addEventListener('mouseleave', () => {
      isOrbitPaused = false;
      setActiveThread(idx, false);
    });
    btn.addEventListener('focus', () => {
      isOrbitPaused = true;
      setActiveThread(idx, true);
    });
    btn.addEventListener('blur', () => {
      isOrbitPaused = false;
      setActiveThread(idx, false);
    });
    btn.addEventListener('click', () => openCategoryModal(node));

    nodesLayer.appendChild(btn);
  });

  nodeCards = Array.from(nodesLayer.querySelectorAll('.node-card'));
  requestAnimationFrame(() => {
    layoutOrbitingOrbs();
    buildThreads();
  });
}

let threadRefs = [];
let orbitRafId = null;
let orbitAngle = 0;
let lastOrbitTs = 0;
let isOrbitPaused = false;

function layoutOrbitingOrbs() {
  if (!stage || !hubIcon || !nodeCards.length) return;
  const stageRect = stage.getBoundingClientRect();
  const hubRect = hubIcon.getBoundingClientRect();

  const cx = hubRect.left - stageRect.left + hubRect.width / 2;
  const cy = hubRect.top - stageRect.top + hubRect.height / 2;
  const isMobile = window.innerWidth <= 720;

  const rx = Math.min(stageRect.width * (isMobile ? 0.37 : 0.38), isMobile ? 165 : 460);
  const ry = Math.min(stageRect.height * (isMobile ? 0.32 : 0.36), isMobile ? 215 : 285);
  const total = nodeCards.length;

  nodeCards.forEach((card, i) => {
    const cw = card.offsetWidth || (isMobile ? 76 : 108);
    const ch = card.offsetHeight || (isMobile ? 76 : 108);
    const baseAngle = -Math.PI / 2 + (i / total) * Math.PI * 2;
    const theta = baseAngle + orbitAngle;

    let x = cx + Math.cos(theta) * rx;
    let y = cy + Math.sin(theta) * ry;

    x = Math.max(cw / 2 + 10, Math.min(stageRect.width - cw / 2 - 10, x));
    y = Math.max(ch / 2 + 12, Math.min(stageRect.height - ch / 2 - 24, y));

    card.style.left = `${x.toFixed(2)}px`;
    card.style.top = `${y.toFixed(2)}px`;
  });
}

function computeThreadPath(hubRect, stageRect, cardRect) {
  const hubX = hubRect.left - stageRect.left + hubRect.width / 2;
  const hubY = hubRect.top - stageRect.top + hubRect.height / 2;
  const targetX = cardRect.left - stageRect.left + cardRect.width / 2;
  const targetY = cardRect.top - stageRect.top + cardRect.height / 2;

  const dx = targetX - hubX;
  const dy = targetY - hubY;
  const dist = Math.hypot(dx, dy) || 1;

  // Gentle perpendicular bend so strings curve organically as orbs orbit
  const nx = -dy / dist;
  const ny = dx / dist;
  const curve = Math.min(48, dist * 0.16);

  const c1x = hubX + dx * 0.35 + nx * curve;
  const c1y = hubY + dy * 0.35 + ny * curve;
  const c2x = hubX + dx * 0.72 - nx * (curve * 0.45);
  const c2y = hubY + dy * 0.72 - ny * (curve * 0.45);
  return `M ${hubX} ${hubY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${targetX} ${targetY}`;
}

function updateThreadPathsOnly() {
  if (!stage || !threadsSvg || !hubIcon || !threadRefs.length) return;
  const stageRect = stage.getBoundingClientRect();
  const hubRect = hubIcon.getBoundingClientRect();
  threadsSvg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);

  threadRefs.forEach(({ card, glowPath, corePath }) => {
    const d = computeThreadPath(hubRect, stageRect, card.getBoundingClientRect());
    glowPath.setAttribute('d', d);
    corePath.setAttribute('d', d);
  });
}

function startOrbitLoop() {
  if (orbitRafId) {
    cancelAnimationFrame(orbitRafId);
    orbitRafId = null;
  }
  lastOrbitTs = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.05, (now - lastOrbitTs) / 1000);
    lastOrbitTs = now;
    const modalOpen = modalBackdrop && modalBackdrop.classList.contains('open');
    if (!isOrbitPaused && !modalOpen) {
      orbitAngle = (orbitAngle + dt * 0.11) % (Math.PI * 2);
      layoutOrbitingOrbs();
      updateThreadPathsOnly();
    }
    orbitRafId = requestAnimationFrame(tick);
  };
  orbitRafId = requestAnimationFrame(tick);
}

function buildThreads() {
  if (!stage || !threadsSvg || !threadsGroup || !hubIcon) return;

  const stageRect = stage.getBoundingClientRect();
  const hubRect = hubIcon.getBoundingClientRect();

  threadsSvg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);
  threadsGroup.innerHTML = '';
  threadRefs = [];

  const ns = 'http://www.w3.org/2000/svg';

  nodeCards.forEach((card, idx) => {
    const d = computeThreadPath(hubRect, stageRect, card.getBoundingClientRect());

    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'thread-group');
    g.dataset.nodeIdx = String(idx);

    const glowPath = document.createElementNS(ns, 'path');
    glowPath.setAttribute('class', 'thread-glow-line');
    glowPath.setAttribute('d', d);
    glowPath.setAttribute('filter', 'url(#threadGlow)');

    const corePath = document.createElementNS(ns, 'path');
    corePath.setAttribute('class', 'thread-core-line');
    corePath.setAttribute('d', d);

    g.appendChild(glowPath);
    g.appendChild(corePath);
    threadsGroup.appendChild(g);
    threadRefs.push({ card, glowPath, corePath });
  });

  startOrbitLoop();
}

function setActiveThread(nodeIdx, active) {
  threadsGroup.querySelectorAll('.thread-group').forEach(g => {
    if (Number(g.dataset.nodeIdx) === nodeIdx) {
      g.classList.toggle('active', active);
    } else if (active) {
      g.classList.remove('active');
    }
  });
}

// Modal controls
const modalBackdrop = document.getElementById('appModalBackdrop');
const modalBadge = document.getElementById('modalBadge');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalSearch = document.getElementById('modalSearch');
const modalProjectsList = document.getElementById('modalProjectsList');
const modalClose = document.getElementById('modalClose');
const modalDismiss = document.getElementById('modalDismiss');

let activeModalProjects = [];

function renderModalProjects(query = '') {
  if (!modalProjectsList) return;
  const q = query.trim().toLowerCase();
  const filtered = q
    ? activeModalProjects.filter(p =>
        `${p.title || ''} ${p.subtitle || ''} ${p.description || ''} ${p.category || ''}`
          .toLowerCase()
          .includes(q)
      )
    : activeModalProjects;

  if (filtered.length === 0) {
    modalProjectsList.innerHTML = `<div class="modal-empty">${q ? 'No matching projects found.' : 'No projects in this category yet. Add one in the Admin Panel!'}</div>`;
    return;
  }

  modalProjectsList.innerHTML = filtered.map(p => {
    const hasSource = Boolean(p.url && p.url.trim() && p.url.trim() !== '#');
    const hasUse = Boolean(p.liveUrl && p.liveUrl.trim() && p.liveUrl.trim() !== '#');
    const useHref = hasUse ? esc(p.liveUrl.trim()) : (hasSource ? esc(p.url.trim()) : '');
    const sourceHref = hasSource ? esc(p.url.trim()) : '';
    return `
      <div class="modal-project-card">
        <div>
          <div class="modal-proj-top">
            <div class="modal-proj-title">${esc(p.title)}</div>
            ${p.subtitle ? `<span class="modal-proj-tag">${esc(p.subtitle)}</span>` : ''}
          </div>
          <div class="modal-proj-desc">${esc(p.description || '')}</div>
        </div>
        <div class="modal-proj-actions">
          ${useHref ? `<a class="proj-btn use" href="${useHref}" target="_blank" rel="noopener noreferrer">Use</a>` : ''}
          ${sourceHref ? `<a class="proj-btn source" href="${sourceHref}" target="_blank" rel="noopener noreferrer">Source Code</a>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function openCategoryModal(node) {
  if (!modalBackdrop) return;
  activeModalProjects = getProjectsForCategory(node.category);

  modalBadge.textContent = node.badge || node.category || 'CommonThread';
  modalTitle.textContent = `${node.label || 'Category'} (${activeModalProjects.length})`;
  modalDesc.textContent = node.description || '';

  if (modalSearch) {
    modalSearch.value = '';
    modalSearch.style.display = activeModalProjects.length > 2 ? 'block' : 'none';
  }
  renderModalProjects('');

  modalBackdrop.classList.add('open');
  modalBackdrop.setAttribute('aria-hidden', 'false');
}

if (modalSearch) {
  modalSearch.addEventListener('input', () => renderModalProjects(modalSearch.value));
}

function closeModal() {
  if (!modalBackdrop) return;
  modalBackdrop.classList.remove('open');
  modalBackdrop.setAttribute('aria-hidden', 'true');
}

if (modalClose) modalClose.addEventListener('click', closeModal);
if (modalDismiss) modalDismiss.addEventListener('click', closeModal);
if (modalBackdrop) {
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

async function loadSharedConfig() {
  // Render defaults immediately so stage is never blank
  renderCommonThread(currentConfig);

  const candidates = [
    '/api/config',
    'https://www.dhyey.cc/api/config',
    '../config.json',
  ];

  for (const url of candidates) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const cfg = data.config || data;
      if (cfg && (cfg.projects || cfg.commonthread)) {
        renderCommonThread(cfg);
        return;
      }
    } catch {
      // try next candidate
    }
  }
}

function initBackToPortfolio() {
  const backBtn = document.getElementById('backToPortfolio');
  if (!backBtn) return;

  let cameFromPortfolio = false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('from') === 'portfolio') {
      cameFromPortfolio = true;
    } else if (document.referrer) {
      const refUrl = new URL(document.referrer);
      const refHost = refUrl.hostname.replace(/^www\./, '').toLowerCase();
      const curHost = window.location.hostname.replace(/^www\./, '').toLowerCase();
      const sameSite = refHost === curHost || refHost === 'dhyey.cc';
      const p = refUrl.pathname.replace(/\/+$/, '') || '/';
      const isPortfolioPath = p === '/' || p === '/index.html';
      if (sameSite && isPortfolioPath) {
        cameFromPortfolio = true;
      }
    }
  } catch {
    cameFromPortfolio = false;
  }

  backBtn.hidden = !cameFromPortfolio;
  if (cameFromPortfolio) {
    backBtn.addEventListener('click', (e) => {
      try {
        if (document.referrer && new URL(document.referrer).origin === window.location.origin && window.history.length > 1) {
          e.preventDefault();
          window.history.back();
        }
      } catch {
        // fallback to href="/"
      }
    });
  }
}

window.addEventListener('resize', () => {
  layoutOrbitingOrbs();
  updateThreadPathsOnly();
});
initBackToPortfolio();
loadSharedConfig();
