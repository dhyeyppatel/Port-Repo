const TOKEN_KEY = 'portfolio_admin_token';

let configData = null;
let currentTab = 'profile';
let isDirty = false;

const loginScreen = document.getElementById('loginScreen');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const editorArea = document.getElementById('editorArea');
const dirtyBadge = document.getElementById('dirtyBadge');
const saveAllBtn = document.getElementById('saveAllBtn');
const logoutBtn = document.getElementById('logoutBtn');
const toastEl = document.getElementById('toast');

function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

function showToast(msg, type = 'success') {
  toastEl.textContent = msg;
  toastEl.className = `toast ${type}`;
  toastEl.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    toastEl.hidden = true;
  }, 3200);
}

function markDirty(dirty = true) {
  isDirty = dirty;
  dirtyBadge.hidden = !dirty;
}

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function apiFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData) && !headers['Content-Type'] && options.body) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`);
  }
  return data;
}

async function checkHealth() {
  const pills = [document.getElementById('loginDbStatus'), document.getElementById('dbStatusBadge')];
  try {
    const res = await fetch('/api/health');
    const data = await res.json();
    pills.forEach(el => {
      if (!el) return;
      if (data.database_connected) {
        el.textContent = `MongoDB Atlas: Connected (${data.database_name})`;
        el.className = 'db-pill ok';
      } else {
        el.textContent = `MongoDB: Not Connected (Check .env)`;
        el.className = 'db-pill err';
        el.title = data.message || '';
      }
    });
  } catch {
    pills.forEach(el => {
      if (!el) return;
      el.textContent = 'API Offline';
      el.className = 'db-pill err';
    });
  }
}

async function loadConfig() {
  const data = await apiFetch('/api/config');
  configData = data.config || {};
  markDirty(false);
  renderCurrentTab();
}

async function saveAllConfig() {
  if (!configData) return;
  saveAllBtn.disabled = true;
  saveAllBtn.textContent = 'Saving...';
  try {
    const res = await apiFetch('/api/config', {
      method: 'PUT',
      body: JSON.stringify(configData),
    });
    configData = res.config || configData;
    markDirty(false);
    showToast('All changes saved to MongoDB Atlas!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    saveAllBtn.disabled = false;
    saveAllBtn.textContent = 'Save All Changes';
  }
}

/* =========== AUTH FLOW =========== */
async function initAuth() {
  await checkHealth();
  const token = getToken();
  if (token) {
    try {
      await apiFetch('/api/auth/verify');
      loginScreen.hidden = true;
      dashboard.hidden = false;
      await loadConfig();
      return;
    } catch {
      setToken('');
    }
  }
  loginScreen.hidden = false;
  dashboard.hidden = true;
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.hidden = true;
  const username = document.getElementById('loginUser').value.trim();
  const password = document.getElementById('loginPass').value;
  const btn = document.getElementById('loginBtn');
  btn.disabled = true;
  btn.textContent = 'Signing in...';
  try {
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setToken(res.access_token);
    loginScreen.hidden = true;
    dashboard.hidden = false;
    await loadConfig();
    showToast(`Welcome back, ${res.username}!`, 'success');
  } catch (err) {
    loginError.textContent = err.message;
    loginError.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sign In';
  }
});

logoutBtn.addEventListener('click', () => {
  setToken('');
  dashboard.hidden = true;
  loginScreen.hidden = false;
  showToast('Logged out', 'success');
});

saveAllBtn.addEventListener('click', saveAllConfig);

/* =========== TAB SWITCHING =========== */
document.getElementById('sidebarTabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.tab-btn');
  if (!btn) return;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentTab = btn.dataset.tab;
  renderCurrentTab();
});

function setPath(path, value) {
  const parts = path.split('.');
  let ref = configData;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!ref[parts[i]] || typeof ref[parts[i]] !== 'object') ref[parts[i]] = {};
    ref = ref[parts[i]];
  }
  ref[parts[parts.length - 1]] = value;
  markDirty(true);
}

function getPath(path, fallback = '') {
  const parts = path.split('.');
  let ref = configData;
  for (const p of parts) {
    if (ref == null || typeof ref !== 'object') return fallback;
    ref = ref[p];
  }
  return ref === undefined ? fallback : ref;
}

function bindInputs(container) {
  container.querySelectorAll('[data-bind]').forEach(el => {
    const path = el.dataset.bind;
    const eventName = el.type === 'checkbox' ? 'change' : 'input';
    el.addEventListener(eventName, () => {
      const val = el.type === 'checkbox' ? el.checked : el.value;
      setPath(path, val);
      if (path === 'profile.avatarUrl') {
        const prev = document.getElementById('avatarPreview');
        if (prev) prev.src = val;
      }
    });
  });
}

function renderCurrentTab() {
  if (!configData) return;
  document.body.dataset.adminMode = currentTab === 'commonthread' ? 'commonthread' : 'portfolio';
  const renderers = {
    profile: renderProfileTab,
    about: renderAboutTab,
    projects: renderProjectsTab,
    commonthread: renderCommonThreadTab,
    chatbot: renderChatbotTab,
    terminal: renderTerminalTab,
    navigation: renderNavigationTab,
    theme: renderThemeTab,
    blogs: renderBlogsTab,
    seo: renderSeoTab,
    privacy: renderPrivacyTab,
    json: renderJsonTab,
  };
  const fn = renderers[currentTab] || renderProfileTab;
  fn();
}

/* =========== TAB 1: PROFILE & SOCIAL =========== */
function renderProfileTab() {
  const p = configData.profile || {};
  const s = p.social || {};
  editorArea.innerHTML = `
    <div class="section-header">
      <h2>Profile &amp; Social Links</h2>
      <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
    </div>

    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;">
      <img id="avatarPreview" class="avatar-preview" src="${esc(p.avatarUrl)}" alt="Avatar Preview" />
      <div style="flex:1;">
        <div class="field" style="margin-bottom:0;">
          <label>Avatar Image URL</label>
          <input type="url" data-bind="profile.avatarUrl" value="${esc(p.avatarUrl)}" />
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="field"><label>Full Name</label><input type="text" data-bind="profile.name" value="${esc(p.name)}" /></div>
      <div class="field"><label>Short Name</label><input type="text" data-bind="profile.shortName" value="${esc(p.shortName)}" /></div>
      <div class="field"><label>Role / Headline</label><input type="text" data-bind="profile.role" value="${esc(p.role)}" /></div>
      <div class="field"><label>Email Address</label><input type="email" data-bind="profile.email" value="${esc(p.email)}" /></div>
      <div class="field"><label>Location</label><input type="text" data-bind="profile.location" value="${esc(p.location)}" /></div>
      <div class="field"><label>GitHub Username (for Gists)</label><input type="text" data-bind="profile.gitHubUser" value="${esc(p.gitHubUser)}" /></div>
      <div class="field"><label>Duolingo Streak</label><input type="text" data-bind="profile.duolingoStreak" value="${esc(p.duolingoStreak)}" /></div>
    </div>

    <div class="sub-heading">Resume URL</div>
    <div class="item-card">
      <div class="grid-2">
        <div class="field"><label>Resume URL (PDF, Google Drive, or file path)</label><input type="url" id="resumeUrlInput" data-bind="profile.resumeFile" value="${esc(p.resumeFile)}" placeholder="https://..." /></div>
        <div class="field"><label>Display Label / Filename</label><input type="text" data-bind="profile.resumeFileName" value="${esc(p.resumeFileName || p.resumeFile)}" placeholder="Dhyey Patel - Resume.pdf" /></div>
      </div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
        <a id="previewResumeLink" class="btn sm" href="${esc(p.resumeFile || '#')}" target="_blank" rel="noopener">Open Resume URL</a>
        <span class="muted">Supports direct PDF links, Google Drive share links (auto-embedded), or relative paths.</span>
      </div>
    </div>

    <div class="sub-heading">Social Links</div>
    <p class="muted" style="margin-bottom:12px;">Add, edit, reorder, or remove any social/profile links. Empty URLs are hidden on the portfolio.</p>
    <div class="item-list" id="socialLinksList">
      ${Object.entries(s).map(([key, url], idx, arr) => `
        <div class="item-card" data-social-row>
          <div class="item-card-head">
            <strong>Link ${idx + 1}${key ? `: ${esc(key)}` : ''}</strong>
            <div class="item-card-actions">
              <button type="button" class="btn sm" data-move-social="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>&uarr;</button>
              <button type="button" class="btn sm" data-move-social="${idx}" data-dir="1" ${idx === arr.length - 1 ? 'disabled' : ''}>&darr;</button>
              <button type="button" class="btn danger sm" data-del-social="${idx}">Remove</button>
            </div>
          </div>
          <div class="grid-2">
            <div class="field" style="margin-bottom:0;">
              <label>Platform / Label</label>
              <input type="text" class="social-key-input" value="${esc(key)}" placeholder="e.g. github, linkedin, instagram" />
            </div>
            <div class="field" style="margin-bottom:0;">
              <label>URL (https://... or mailto:...)</label>
              <input type="text" class="social-url-input" value="${esc(url)}" placeholder="https://..." />
            </div>
          </div>
        </div>
      `).join('')}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px;">
      <button type="button" id="addSocialBtn" class="btn">+ Add Social Link</button>
      <span class="muted" style="font-size:0.82rem;">Quick add:</span>
      ${['linkedin', 'twitter', 'instagram', 'youtube', 'telegram', 'discord', 'website']
        .filter(k => !Object.prototype.hasOwnProperty.call(s, k))
        .map(k => `<button type="button" class="btn sm" data-quick-social="${k}">+ ${k.charAt(0).toUpperCase() + k.slice(1)}</button>`)
        .join('')}
    </div>
  `;
  bindInputs(editorArea);

  const resumeUrlInput = document.getElementById('resumeUrlInput');
  const previewResumeLink = document.getElementById('previewResumeLink');
  if (resumeUrlInput && previewResumeLink) {
    resumeUrlInput.addEventListener('input', () => {
      previewResumeLink.href = resumeUrlInput.value.trim() || '#';
    });
  }

  function syncSocialFromDom() {
    if (!configData.profile) configData.profile = {};
    const updated = {};
    editorArea.querySelectorAll('[data-social-row]').forEach(row => {
      const k = row.querySelector('.social-key-input').value.trim();
      const v = row.querySelector('.social-url-input').value.trim();
      if (k) updated[k] = v;
    });
    configData.profile.social = updated;
    markDirty(true);
  }

  editorArea.querySelectorAll('.social-key-input, .social-url-input').forEach(inp => {
    inp.addEventListener('input', syncSocialFromDom);
  });

  editorArea.querySelectorAll('[data-del-social]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.delSocial);
      const entries = Object.entries(configData.profile.social || {});
      entries.splice(idx, 1);
      configData.profile.social = Object.fromEntries(entries);
      markDirty(true);
      renderProfileTab();
    });
  });

  editorArea.querySelectorAll('[data-move-social]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.moveSocial);
      const dir = Number(btn.dataset.dir);
      const entries = Object.entries(configData.profile.social || {});
      const target = idx + dir;
      if (target < 0 || target >= entries.length) return;
      [entries[idx], entries[target]] = [entries[target], entries[idx]];
      configData.profile.social = Object.fromEntries(entries);
      markDirty(true);
      renderProfileTab();
    });
  });

  function addSocialEntry(presetKey = '') {
    if (!configData.profile) configData.profile = {};
    if (!configData.profile.social) configData.profile.social = {};
    let key = presetKey;
    if (!key) {
      let n = Object.keys(configData.profile.social).length + 1;
      while (Object.prototype.hasOwnProperty.call(configData.profile.social, `social${n}`)) n++;
      key = `social${n}`;
    }
    if (!Object.prototype.hasOwnProperty.call(configData.profile.social, key)) {
      configData.profile.social[key] = '';
    }
    markDirty(true);
    renderProfileTab();
    const rows = editorArea.querySelectorAll('[data-social-row]');
    const lastRow = rows[rows.length - 1];
    if (lastRow) {
      const targetInput = presetKey
        ? lastRow.querySelector('.social-url-input')
        : lastRow.querySelector('.social-key-input');
      if (targetInput) {
        targetInput.focus();
        if (!presetKey) targetInput.select();
      }
    }
  }

  const addSocialBtn = document.getElementById('addSocialBtn');
  if (addSocialBtn) {
    addSocialBtn.addEventListener('click', () => addSocialEntry(''));
  }
  editorArea.querySelectorAll('[data-quick-social]').forEach(btn => {
    btn.addEventListener('click', () => addSocialEntry(btn.dataset.quickSocial));
  });
}

/* =========== TAB 2: ABOUT & SKILLS =========== */
function renderAboutTab() {
  const about = configData.about || { heading: 'About', paragraphs: [], skillsHeading: 'My Tech Stack', skills: {} };
  const paragraphs = about.paragraphs || [];
  const skillEntries = Object.entries(about.skills || {});

  editorArea.innerHTML = `
    <div class="section-header">
      <h2>About &amp; Tech Stack</h2>
      <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
    </div>

    <div class="grid-2">
      <div class="field"><label>Section Heading</label><input type="text" data-bind="about.heading" value="${esc(about.heading)}" /></div>
      <div class="field"><label>Tech Stack Subheading</label><input type="text" data-bind="about.skillsHeading" value="${esc(about.skillsHeading || 'My Tech Stack')}" /></div>
    </div>

    <div class="sub-heading">Paragraphs (HTML supported, e.g. &lt;strong&gt;)</div>
    <div class="item-list" id="paraList">
      ${paragraphs.map((p, idx) => `
        <div class="item-card">
          <div class="item-card-head">
            <strong>Paragraph ${idx + 1}</strong>
            <div class="item-card-actions">
              <button type="button" class="btn danger sm" data-del-para="${idx}">Remove</button>
            </div>
          </div>
          <textarea data-para-idx="${idx}">${esc(p)}</textarea>
        </div>
      `).join('')}
    </div>
    <button type="button" id="addParaBtn" class="btn">+ Add Paragraph</button>

    <div class="sub-heading">Skill Categories</div>
    <div class="item-list" id="skillsList">
      ${skillEntries.map(([cat, items], idx) => `
        <div class="item-card">
          <div class="item-card-head">
            <strong>Category ${idx + 1}</strong>
            <button type="button" class="btn danger sm" data-del-skill="${esc(cat)}">Remove</button>
          </div>
          <div class="grid-2">
            <div class="field" style="margin-bottom:0;">
              <label>Category Name</label>
              <input type="text" data-skill-cat="${esc(cat)}" value="${esc(cat)}" />
            </div>
            <div class="field" style="margin-bottom:0;">
              <label>Skills (comma-separated)</label>
              <input type="text" data-skill-items="${esc(cat)}" value="${esc((items || []).join(', '))}" />
            </div>
          </div>
        </div>
      `).join('')}
    </div>
    <button type="button" id="addSkillCatBtn" class="btn">+ Add Skill Category</button>
  `;
  bindInputs(editorArea);

  editorArea.querySelectorAll('[data-para-idx]').forEach(el => {
    el.addEventListener('input', () => {
      configData.about.paragraphs[Number(el.dataset.paraIdx)] = el.value;
      markDirty(true);
    });
  });
  editorArea.querySelectorAll('[data-del-para]').forEach(btn => {
    btn.addEventListener('click', () => {
      configData.about.paragraphs.splice(Number(btn.dataset.delPara), 1);
      markDirty(true);
      renderAboutTab();
    });
  });
  document.getElementById('addParaBtn').addEventListener('click', () => {
    configData.about.paragraphs.push('New paragraph...');
    markDirty(true);
    renderAboutTab();
  });

  editorArea.querySelectorAll('[data-skill-items]').forEach(el => {
    el.addEventListener('input', () => {
      const cat = el.dataset.skillItems;
      configData.about.skills[cat] = el.value.split(',').map(s => s.trim()).filter(Boolean);
      markDirty(true);
    });
  });
  editorArea.querySelectorAll('[data-skill-cat]').forEach(el => {
    el.addEventListener('change', () => {
      const oldCat = el.dataset.skillCat;
      const newCat = el.value.trim();
      if (!newCat || newCat === oldCat) return;
      const entries = Object.entries(configData.about.skills);
      const updated = {};
      entries.forEach(([k, v]) => {
        updated[k === oldCat ? newCat : k] = v;
      });
      configData.about.skills = updated;
      markDirty(true);
      renderAboutTab();
    });
  });
  editorArea.querySelectorAll('[data-del-skill]').forEach(btn => {
    btn.addEventListener('click', () => {
      delete configData.about.skills[btn.dataset.delSkill];
      markDirty(true);
      renderAboutTab();
    });
  });
  document.getElementById('addSkillCatBtn').addEventListener('click', () => {
    const name = `New Category ${Object.keys(configData.about.skills || {}).length + 1}`;
    configData.about.skills[name] = ['Skill 1', 'Skill 2'];
    markDirty(true);
    renderAboutTab();
  });
}

/* =========== TAB 3: PROJECTS =========== */
function renderProjectsTab() {
  const sec = configData.projectsSection || { title: 'Projects', searchPlaceholder: 'Search projects (type to filter)...' };
  const projects = configData.projects || [];

  editorArea.innerHTML = `
    <div class="section-header">
      <h2>Projects (${projects.length})</h2>
      <div style="display:flex;gap:8px;">
        <button type="button" id="addProjBtn" class="btn">+ Add Project</button>
        <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
      </div>
    </div>

    <div class="grid-2">
      <div class="field"><label>Section Title</label><input type="text" data-bind="projectsSection.title" value="${esc(sec.title)}" /></div>
      <div class="field"><label>Search Input Placeholder</label><input type="text" data-bind="projectsSection.searchPlaceholder" value="${esc(sec.searchPlaceholder)}" /></div>
    </div>

    <div class="item-list">
      ${projects.map((proj, idx) => `
        <div class="item-card">
          <div class="item-card-head">
            <strong>#${idx + 1} ${esc(proj.title || 'Untitled')}</strong>
            <div class="item-card-actions">
              <button type="button" class="btn sm" data-move-proj="${idx}:-1" ${idx === 0 ? 'disabled' : ''}>&uarr;</button>
              <button type="button" class="btn sm" data-move-proj="${idx}:1" ${idx === projects.length - 1 ? 'disabled' : ''}>&darr;</button>
              <button type="button" class="btn danger sm" data-del-proj="${idx}">Delete</button>
            </div>
          </div>
          <div class="grid-2">
            <div class="field"><label>Title</label><input type="text" data-proj="${idx}.title" value="${esc(proj.title)}" /></div>
            <div class="field"><label>Subtitle / Tech</label><input type="text" data-proj="${idx}.subtitle" value="${esc(proj.subtitle)}" /></div>
            <div class="field">
              <label>Category / Orb</label>
              <input type="text" list="projCategoryList" data-proj="${idx}.category" value="${esc(proj.category || '')}" placeholder="Apps, Websites, Scripts, Softwares, Bots..." />
            </div>
            <div class="field"><label>Use / Live URL</label><input type="url" data-proj="${idx}.liveUrl" value="${esc(proj.liveUrl || '')}" placeholder="https://..." /></div>
          </div>
          <div class="field"><label>Source Code URL</label><input type="url" data-proj="${idx}.url" value="${esc(proj.url)}" placeholder="https://github.com/..." /></div>
          <div class="field" style="margin-bottom:0;">
            <label>Description</label>
            <textarea data-proj="${idx}.description" style="min-height:64px;">${esc(proj.description)}</textarea>
          </div>
        </div>
      `).join('')}
    </div>
    <datalist id="projCategoryList">
      <option value="Apps"></option>
      <option value="Websites"></option>
      <option value="Scripts"></option>
      <option value="Softwares"></option>
      <option value="Bots"></option>
      <option value="Games"></option>
      <option value="Other"></option>
    </datalist>
  `;
  bindInputs(editorArea);

  editorArea.querySelectorAll('[data-proj]').forEach(el => {
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, () => {
      const [idx, field] = el.dataset.proj.split('.');
      configData.projects[Number(idx)][field] = el.value;
      markDirty(true);
    });
  });
  editorArea.querySelectorAll('[data-del-proj]').forEach(btn => {
    btn.addEventListener('click', () => {
      configData.projects.splice(Number(btn.dataset.delProj), 1);
      markDirty(true);
      renderProjectsTab();
    });
  });
  editorArea.querySelectorAll('[data-move-proj]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [idxStr, dirStr] = btn.dataset.moveProj.split(':');
      const idx = Number(idxStr);
      const target = idx + Number(dirStr);
      if (target < 0 || target >= configData.projects.length) return;
      const [item] = configData.projects.splice(idx, 1);
      configData.projects.splice(target, 0, item);
      markDirty(true);
      renderProjectsTab();
    });
  });
  document.getElementById('addProjBtn').addEventListener('click', () => {
    configData.projects.unshift({
      title: 'New Project',
      subtitle: 'Web App',
      category: 'Apps',
      liveUrl: '',
      url: 'https://github.com/',
      description: 'Project description goes here.',
    });
    markDirty(true);
    renderProjectsTab();
  });
}

/* =========== TAB 3b: COMMONTHREAD ECOSYSTEM =========== */
function renderCommonThreadTab() {
  if (!configData.commonthread) {
    configData.commonthread = {
      brandFirst: 'common',
      brandSecond: 'thread',
      tagline: 'One Brand. Infinite Possibilities.',
      centerLogoUrl: '',
      footerText: 'CommonThread © 2026',
      apiBaseUrl: 'https://www.dhyey.cc',
      theme: {},
      nodes: [],
    };
  }
  if (!configData.commonthread.theme) {
    configData.commonthread.theme = {};
  }
  if (!configData.commonthread.marquee) {
    configData.commonthread.marquee = {
      enabled: true,
      position: 'bottom',
      speedSeconds: 28,
      items: [],
    };
  }
  const ct = configData.commonthread;
  const mq = ct.marquee;
  const th = {
    bg: '#030306',
    accent: '#8b74ff',
    accentSoft: '#a78bfa',
    accentBright: '#ddd6fe',
    text: '#ffffff',
    muted: '#9ca3af',
    showGroundLight: true,
    showStars: true,
    ...ct.theme,
  };
  const nodes = ct.nodes || [];
  const iconOptions = ['mobile', 'globe', 'code', 'bot', 'box', 'search', 'gamepad', 'dots'];

  editorArea.innerHTML = `
    <div class="section-header">
      <h2>CommonThread Studio (/ct)</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a href="/ct" target="_blank" rel="noopener" class="btn sm ghost">Open /ct</a>
        <button type="button" id="resetCtColorsBtn" class="btn sm">Reset Colors to Default</button>
        <button type="button" id="addCtNodeBtn" class="btn">+ Add Orb</button>
        <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
      </div>
    </div>

    <div class="sub-heading">Brand &amp; Center Logo</div>
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px;">
      ${ct.centerLogoUrl ? `<img id="ctLogoPreview" class="avatar-preview" style="border-radius:14px;" src="${esc(ct.centerLogoUrl)}" alt="Center Logo" />` : `<div class="avatar-preview" style="border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--accent);">CT</div>`}
      <div style="flex:1;">
        <div class="field" style="margin-bottom:0;">
          <label>Center Logo Image URL (leave blank for default CommonThread SVG)</label>
          <input type="url" data-bind="commonthread.centerLogoUrl" value="${esc(ct.centerLogoUrl || '')}" placeholder="https://.../logo.png or .svg" />
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="field"><label>Brand First Part</label><input type="text" data-bind="commonthread.brandFirst" value="${esc(ct.brandFirst || 'common')}" /></div>
      <div class="field"><label>Brand Second Part (accent)</label><input type="text" data-bind="commonthread.brandSecond" value="${esc(ct.brandSecond || 'thread')}" /></div>
      <div class="field"><label>Tagline</label><input type="text" data-bind="commonthread.tagline" value="${esc(ct.tagline || '')}" /></div>
      <div class="field"><label>Footer Text</label><input type="text" data-bind="commonthread.footerText" value="${esc(ct.footerText || 'CommonThread © 2026')}" /></div>
      <div class="field"><label>Shared API Base URL</label><input type="url" data-bind="commonthread.apiBaseUrl" value="${esc(ct.apiBaseUrl || 'https://www.dhyey.cc')}" placeholder="https://www.dhyey.cc" /></div>
    </div>

    <div class="sub-heading">CommonThread Theme &amp; Visual Effects</div>
    <div class="grid-3">
      <div class="field"><label>Background</label><input type="color" data-bind="commonthread.theme.bg" value="${esc(th.bg)}" /></div>
      <div class="field"><label>Primary Accent</label><input type="color" data-bind="commonthread.theme.accent" value="${esc(th.accent)}" /></div>
      <div class="field"><label>Soft Glow / Threads</label><input type="color" data-bind="commonthread.theme.accentSoft" value="${esc(th.accentSoft)}" /></div>
      <div class="field"><label>Highlight / Core Line</label><input type="color" data-bind="commonthread.theme.accentBright" value="${esc(th.accentBright)}" /></div>
      <div class="field"><label>Primary Text</label><input type="color" data-bind="commonthread.theme.text" value="${esc(th.text)}" /></div>
      <div class="field"><label>Muted Text</label><input type="color" data-bind="commonthread.theme.muted" value="${esc(th.muted)}" /></div>
    </div>

    <div class="grid-2">
      <div class="toggle-row">
        <span>Show Ground Light Beam &amp; Ripples</span>
        <label class="switch">
          <input type="checkbox" data-bind="commonthread.theme.showGroundLight" ${th.showGroundLight !== false ? 'checked' : ''} />
          <span class="switch-slider"></span>
        </label>
      </div>
      <div class="toggle-row">
        <span>Show Ambient Stars</span>
        <label class="switch">
          <input type="checkbox" data-bind="commonthread.theme.showStars" ${th.showStars !== false ? 'checked' : ''} />
          <span class="switch-slider"></span>
        </label>
      </div>
    </div>

    <div class="sub-heading">Marquee / Announcement Ticker</div>
    <div class="toggle-row">
      <span>Show Auto-Scrolling Marquee Strip</span>
      <label class="switch">
        <input type="checkbox" data-bind="commonthread.marquee.enabled" ${mq.enabled !== false ? 'checked' : ''} />
        <span class="switch-slider"></span>
      </label>
    </div>
    <div class="grid-2">
      <div class="field">
        <label>Position</label>
        <select data-bind="commonthread.marquee.position">
          <option value="bottom" ${(mq.position || 'bottom') === 'bottom' ? 'selected' : ''}>Bottom</option>
          <option value="top" ${mq.position === 'top' ? 'selected' : ''}>Top</option>
        </select>
      </div>
      <div class="field">
        <label>Scroll Duration (seconds — lower is faster)</label>
        <input type="text" data-bind="commonthread.marquee.speedSeconds" value="${esc(mq.speedSeconds || 28)}" placeholder="28" />
      </div>
    </div>
    <div class="field">
      <label>Marquee Announcements (one per line)</label>
      <textarea id="ctMarqueeItems" style="min-height:96px;" placeholder="One Brand. Infinite Possibilities.">${esc((mq.items || []).join('\n'))}</textarea>
    </div>

    <div class="sub-heading">Orbiting Orbs / Nodes (${nodes.length})</div>
    <p class="muted" style="margin-bottom:14px;">Add, remove, or reorder the orbs orbiting the CommonThread logo. Each orb can use a custom Icon URL or a preset icon.</p>

    <div class="item-list">
      ${nodes.map((node, idx) => `
        <div class="item-card">
          <div class="item-card-head">
            <strong>Orb #${idx + 1}: ${esc(node.label || 'Untitled')}</strong>
            <div class="item-card-actions">
              <button type="button" class="btn sm" data-move-ct="${idx}:-1" ${idx === 0 ? 'disabled' : ''}>&uarr;</button>
              <button type="button" class="btn sm" data-move-ct="${idx}:1" ${idx === nodes.length - 1 ? 'disabled' : ''}>&darr;</button>
              <button type="button" class="btn danger sm" data-del-ct="${idx}">Remove</button>
            </div>
          </div>
          <div class="grid-2">
            <div class="field"><label>Orb Label</label><input type="text" data-ct-node="${idx}.label" value="${esc(node.label)}" /></div>
            <div class="field"><label>Badge</label><input type="text" data-ct-node="${idx}.badge" value="${esc(node.badge)}" /></div>
            <div class="field">
              <label>Preset Icon (fallback)</label>
              <select data-ct-node="${idx}.icon">
                ${iconOptions.map(ic => `<option value="${ic}" ${node.icon === ic ? 'selected' : ''}>${ic}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>Custom Icon URL (optional)</label>
              <input type="url" data-ct-node="${idx}.iconUrl" value="${esc(node.iconUrl || '')}" placeholder="https://.../icon.png or .svg" />
            </div>
            <div class="field">
              <label>Project Category Filter (* = All)</label>
              <input type="text" list="ctCategoryList" data-ct-node="${idx}.category" value="${esc(node.category)}" placeholder="Apps, Websites, Scripts, *" />
            </div>
            <div class="field">
              <label>Category Description</label>
              <input type="text" data-ct-node="${idx}.description" value="${esc(node.description)}" />
            </div>
          </div>
        </div>
      `).join('')}
    </div>
    <datalist id="ctCategoryList">
      <option value="Apps"></option>
      <option value="Websites"></option>
      <option value="Scripts"></option>
      <option value="Softwares"></option>
      <option value="Bots"></option>
      <option value="Games"></option>
      <option value="Other"></option>
      <option value="*"></option>
    </datalist>
  `;
  bindInputs(editorArea);

  editorArea.querySelectorAll('[data-ct-node]').forEach(el => {
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, () => {
      const [idx, field] = el.dataset.ctNode.split('.');
      configData.commonthread.nodes[Number(idx)][field] = el.value;
      markDirty(true);
    });
  });

  const marqueeArea = document.getElementById('ctMarqueeItems');
  if (marqueeArea) {
    marqueeArea.addEventListener('input', () => {
      configData.commonthread.marquee.items = marqueeArea.value
        .split(/\r?\n/)
        .map(s => s.trim())
        .filter(Boolean);
      markDirty(true);
    });
  }

  editorArea.querySelectorAll('[data-del-ct]').forEach(btn => {
    btn.addEventListener('click', () => {
      configData.commonthread.nodes.splice(Number(btn.dataset.delCt), 1);
      markDirty(true);
      renderCommonThreadTab();
    });
  });

  editorArea.querySelectorAll('[data-move-ct]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [idxStr, dirStr] = btn.dataset.moveCt.split(':');
      const idx = Number(idxStr);
      const target = idx + Number(dirStr);
      if (target < 0 || target >= configData.commonthread.nodes.length) return;
      const [item] = configData.commonthread.nodes.splice(idx, 1);
      configData.commonthread.nodes.splice(target, 0, item);
      markDirty(true);
      renderCommonThreadTab();
    });
  });

  const resetCtColorsBtn = document.getElementById('resetCtColorsBtn');
  if (resetCtColorsBtn) {
    resetCtColorsBtn.addEventListener('click', () => {
      configData.commonthread.theme = {
        bg: '#030306',
        accent: '#8b74ff',
        accentSoft: '#a78bfa',
        accentBright: '#ddd6fe',
        text: '#ffffff',
        muted: '#9ca3af',
        showGroundLight: true,
        showStars: true,
      };
      markDirty(true);
      renderCommonThreadTab();
      showToast('CommonThread colors reset to default (click Save to persist).', 'success');
    });
  }

  document.getElementById('addCtNodeBtn').addEventListener('click', () => {
    configData.commonthread.nodes.push({
      id: `node_${Date.now()}`,
      label: 'New Orb',
      icon: 'code',
      iconUrl: '',
      category: 'Scripts',
      badge: 'Category',
      description: 'Projects in this category.',
    });
    markDirty(true);
    renderCommonThreadTab();
  });
}

/* =========== TAB 4: CHATBOT & COMMANDS =========== */
function renderChatbotTab() {
  const cb = configData.chatbot || {};
  const chips = cb.chips || [];
  const customCmds = cb.customCommands || [];
  const fl = cb.freelance || {};
  const flOpts = fl.options || [];

  editorArea.innerHTML = `
    <div class="section-header">
      <h2>Chatbot &amp; Commands</h2>
      <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
    </div>

    <div class="grid-2">
      <div class="field"><label>Bot Header Title</label><input type="text" data-bind="chatbot.botName" value="${esc(cb.botName)}" /></div>
      <div class="field"><label>Bot Subtitle</label><input type="text" data-bind="chatbot.botSubtitle" value="${esc(cb.botSubtitle)}" /></div>
    </div>
    <div class="field"><label>Input Placeholder</label><input type="text" data-bind="chatbot.inputPlaceholder" value="${esc(cb.inputPlaceholder)}" /></div>
    <div class="field"><label>Welcome Message (HTML supported)</label><textarea data-bind="chatbot.welcomeMessage">${esc(cb.welcomeMessage)}</textarea></div>

    <div class="sub-heading">Built-in Feature Toggles</div>
    <label class="toggle-row"><span>Enable Tic-Tac-Toe Game (<code>play</code> command)</span><input type="checkbox" data-bind="chatbot.enablePlayGame" ${cb.enablePlayGame !== false ? 'checked' : ''} /></label>
    <label class="toggle-row"><span>Enable Mini Toolbox (<code>tools</code> command)</span><input type="checkbox" data-bind="chatbot.enableTools" ${cb.enableTools !== false ? 'checked' : ''} /></label>
    <label class="toggle-row"><span>Enable Easter Eggs (<code>sudo</code>, <code>matrix</code>, <code>coffee</code>)</span><input type="checkbox" data-bind="chatbot.enableEasterEggs" ${cb.enableEasterEggs !== false ? 'checked' : ''} /></label>

    <div class="sub-heading">Quick Action Chips</div>
    <div class="item-list">
      ${chips.map((ch, idx) => `
        <div class="item-card">
          <div class="grid-3" style="align-items:end;">
            <div class="field" style="margin-bottom:0;"><label>Label</label><input type="text" data-chip="${idx}.label" value="${esc(ch.label)}" /></div>
            <div class="field" style="margin-bottom:0;"><label>Command</label><input type="text" data-chip="${idx}.cmd" value="${esc(ch.cmd)}" /></div>
            <div style="display:flex;gap:10px;align-items:center;justify-content:space-between;">
              <label style="display:flex;align-items:center;gap:6px;font-size:0.85rem;"><input type="checkbox" data-chip="${idx}.primary" ${ch.primary ? 'checked' : ''} /> Primary</label>
              <button type="button" class="btn danger sm" data-del-chip="${idx}">Remove</button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
    <button type="button" id="addChipBtn" class="btn">+ Add Quick Chip</button>

    <div class="sub-heading">Custom Chat Commands</div>
    <div class="item-list">
      ${customCmds.map((c, idx) => `
        <div class="item-card">
          <div class="item-card-head">
            <strong>Command #${idx + 1}</strong>
            <button type="button" class="btn danger sm" data-del-cmd="${idx}">Remove</button>
          </div>
          <div class="field"><label>Trigger Word (lowercase)</label><input type="text" data-cmd="${idx}.command" value="${esc(c.command)}" /></div>
          <div class="field" style="margin-bottom:0;"><label>Bot Reply (HTML supported)</label><textarea data-cmd="${idx}.reply">${esc(c.reply)}</textarea></div>
        </div>
      `).join('')}
    </div>
    <button type="button" id="addCmdBtn" class="btn">+ Add Custom Command</button>

    <div class="sub-heading">Freelance / Hire Me Flow</div>
    <div class="field"><label>Intro Message</label><textarea data-bind="chatbot.freelance.introMessage">${esc(fl.introMessage)}</textarea></div>
    <div class="grid-2">
      <div class="field"><label>Email Subject Prefix</label><input type="text" data-bind="chatbot.freelance.emailSubjectPrefix" value="${esc(fl.emailSubjectPrefix)}" /></div>
      <div class="field"><label>Email Body Template (use {type})</label><textarea data-bind="chatbot.freelance.emailBodyTemplate">${esc(fl.emailBodyTemplate)}</textarea></div>
    </div>
    <div class="item-list">
      ${flOpts.map((opt, idx) => `
        <div class="item-card">
          <div class="grid-3">
            <div class="field" style="margin-bottom:0;"><label>Button Label</label><input type="text" data-fl="${idx}.label" value="${esc(opt.label)}" /></div>
            <div class="field" style="margin-bottom:0;"><label>Key</label><input type="text" data-fl="${idx}.key" value="${esc(opt.key)}" /></div>
            <div class="field" style="margin-bottom:0;"><label>Bot Reply</label><input type="text" data-fl="${idx}.reply" value="${esc(opt.reply)}" /></div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  bindInputs(editorArea);

  editorArea.querySelectorAll('[data-chip]').forEach(el => {
    const [idx, field] = el.dataset.chip.split('.');
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
      configData.chatbot.chips[Number(idx)][field] = el.type === 'checkbox' ? el.checked : el.value;
      markDirty(true);
    });
  });
  editorArea.querySelectorAll('[data-del-chip]').forEach(btn => {
    btn.addEventListener('click', () => {
      configData.chatbot.chips.splice(Number(btn.dataset.delChip), 1);
      markDirty(true);
      renderChatbotTab();
    });
  });
  document.getElementById('addChipBtn').addEventListener('click', () => {
    configData.chatbot.chips = configData.chatbot.chips || [];
    configData.chatbot.chips.push({ label: 'New Chip', cmd: 'help', primary: false });
    markDirty(true);
    renderChatbotTab();
  });

  editorArea.querySelectorAll('[data-cmd]').forEach(el => {
    const [idx, field] = el.dataset.cmd.split('.');
    el.addEventListener('input', () => {
      configData.chatbot.customCommands[Number(idx)][field] = el.value;
      markDirty(true);
    });
  });
  editorArea.querySelectorAll('[data-del-cmd]').forEach(btn => {
    btn.addEventListener('click', () => {
      configData.chatbot.customCommands.splice(Number(btn.dataset.delCmd), 1);
      markDirty(true);
      renderChatbotTab();
    });
  });
  document.getElementById('addCmdBtn').addEventListener('click', () => {
    configData.chatbot.customCommands = configData.chatbot.customCommands || [];
    configData.chatbot.customCommands.push({ command: 'hello', reply: 'Hello! How can I help you?' });
    markDirty(true);
    renderChatbotTab();
  });

  editorArea.querySelectorAll('[data-fl]').forEach(el => {
    const [idx, field] = el.dataset.fl.split('.');
    el.addEventListener('input', () => {
      configData.chatbot.freelance.options[Number(idx)][field] = el.value;
      markDirty(true);
    });
  });
}

/* =========== TAB 5: TERMINAL =========== */
function renderTerminalTab() {
  const t = configData.terminal || {};
  editorArea.innerHTML = `
    <div class="section-header">
      <h2>Developer Terminal Panel</h2>
      <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
    </div>
    <div class="field"><label>Terminal Title</label><input type="text" data-bind="terminal.title" value="${esc(t.title)}" /></div>
    <label class="toggle-row"><span>Expanded by Default</span><input type="checkbox" data-bind="terminal.defaultExpanded" ${t.defaultExpanded !== false ? 'checked' : ''} /></label>
    <div class="field">
      <label>Terminal Code Content</label>
      <textarea class="mono" style="min-height:260px;" data-bind="terminal.code">${esc(t.code)}</textarea>
    </div>
  `;
  bindInputs(editorArea);
}

/* =========== TAB 6: NAVIGATION & FOOTER =========== */
function renderNavigationTab() {
  const nav = configData.navigation || {};
  const navLinks = nav.navLinks || [];
  const quickLinks = nav.quickLinks || [];
  const footer = configData.footer || {};
  const footerLinks = footer.links || [];

  editorArea.innerHTML = `
    <div class="section-header">
      <h2>Navigation, Quick Links &amp; Footer</h2>
      <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
    </div>

    <div class="grid-2">
      <div class="field"><label>Header Brand Title</label><input type="text" data-bind="navigation.brandTitle" value="${esc(nav.brandTitle)}" /></div>
      <div class="field"><label>Status Prefix</label><input type="text" data-bind="navigation.statusPrefix" value="${esc(nav.statusPrefix)}" /></div>
    </div>
    <label class="toggle-row"><span>Show Live Clock in Header</span><input type="checkbox" data-bind="navigation.showClock" ${nav.showClock !== false ? 'checked' : ''} /></label>

    <div class="sub-heading">Top Navigation Links</div>
    <div class="item-list">
      ${navLinks.map((l, idx) => `
        <div class="item-card">
          <div class="grid-3" style="align-items:end;">
            <div class="field" style="margin-bottom:0;"><label>Label</label><input type="text" data-navlink="${idx}.label" value="${esc(l.label)}" /></div>
            <div class="field" style="margin-bottom:0;"><label>Href</label><input type="text" data-navlink="${idx}.href" value="${esc(l.href)}" /></div>
            <div style="display:flex;gap:10px;align-items:center;justify-content:space-between;">
              <label style="display:flex;align-items:center;gap:6px;font-size:0.85rem;"><input type="checkbox" data-navlink="${idx}.isCta" ${l.isCta ? 'checked' : ''} /> CTA Button</label>
              <button type="button" class="btn danger sm" data-del-navlink="${idx}">Remove</button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
    <button type="button" id="addNavLinkBtn" class="btn">+ Add Nav Link</button>

    <div class="sub-heading">Sidebar Quick Links</div>
    <div class="field"><label>Quick Links Card Title</label><input type="text" data-bind="navigation.quickLinksTitle" value="${esc(nav.quickLinksTitle || 'Quick Links')}" /></div>
    <div class="item-list">
      ${quickLinks.map((l, idx) => `
        <div class="item-card">
          <div class="grid-3" style="align-items:end;">
            <div class="field" style="margin-bottom:0;"><label>Label</label><input type="text" data-ql="${idx}.label" value="${esc(l.label)}" /></div>
            <div class="field" style="margin-bottom:0;"><label>Href</label><input type="text" data-ql="${idx}.href" value="${esc(l.href)}" /></div>
            <div><button type="button" class="btn danger sm" data-del-ql="${idx}">Remove</button></div>
          </div>
        </div>
      `).join('')}
    </div>
    <button type="button" id="addQlBtn" class="btn">+ Add Quick Link</button>

    <div class="sub-heading">Footer &amp; Contact Labels</div>
    <div class="grid-3">
      <div class="field"><label>Footer Copyright</label><input type="text" data-bind="footer.copyrightText" value="${esc(footer.copyrightText)}" /></div>
      <div class="field"><label>Contact Heading</label><input type="text" data-bind="contact.heading" value="${esc(getPath('contact.heading', 'Contact'))}" /></div>
      <div class="field"><label>Resume Label</label><input type="text" data-bind="contact.resumeLabel" value="${esc(getPath('contact.resumeLabel', 'Resume:'))}" /></div>
    </div>
    <label class="toggle-row"><span>Show Privacy Policy Link in Footer</span><input type="checkbox" data-bind="footer.showPrivacyLink" ${footer.showPrivacyLink !== false ? 'checked' : ''} /></label>
    <div class="item-list">
      ${footerLinks.map((l, idx) => `
        <div class="item-card">
          <div class="grid-3" style="align-items:end;">
            <div class="field" style="margin-bottom:0;"><label>Label</label><input type="text" data-flk="${idx}.label" value="${esc(l.label)}" /></div>
            <div class="field" style="margin-bottom:0;"><label>Href</label><input type="text" data-flk="${idx}.href" value="${esc(l.href)}" /></div>
            <div><button type="button" class="btn danger sm" data-del-flk="${idx}">Remove</button></div>
          </div>
        </div>
      `).join('')}
    </div>
    <button type="button" id="addFlkBtn" class="btn">+ Add Footer Link</button>
  `;
  bindInputs(editorArea);

  const bindArr = (attr, arrPath, renderFn) => {
    editorArea.querySelectorAll(`[data-${attr}]`).forEach(el => {
      const [idx, field] = el.dataset[attr].split('.');
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', () => {
        const arr = getPath(arrPath, []);
        arr[Number(idx)][field] = el.type === 'checkbox' ? el.checked : el.value;
        markDirty(true);
      });
    });
    editorArea.querySelectorAll(`[data-del-${attr}]`).forEach(btn => {
      btn.addEventListener('click', () => {
        const arr = getPath(arrPath, []);
        arr.splice(Number(btn.dataset[`del${attr.charAt(0).toUpperCase() + attr.slice(1)}`]), 1);
        markDirty(true);
        renderFn();
      });
    });
  };

  bindArr('navlink', 'navigation.navLinks', renderNavigationTab);
  bindArr('ql', 'navigation.quickLinks', renderNavigationTab);
  bindArr('flk', 'footer.links', renderNavigationTab);

  document.getElementById('addNavLinkBtn').addEventListener('click', () => {
    configData.navigation.navLinks.push({ label: 'Link', href: '#home', isCta: false });
    markDirty(true);
    renderNavigationTab();
  });
  document.getElementById('addQlBtn').addEventListener('click', () => {
    configData.navigation.quickLinks.push({ label: 'Link', href: '#home' });
    markDirty(true);
    renderNavigationTab();
  });
  document.getElementById('addFlkBtn').addEventListener('click', () => {
    configData.footer.links.push({ label: 'Link', href: '#home' });
    markDirty(true);
    renderNavigationTab();
  });
}

/* =========== TAB 7: THEME & COLORS =========== */
function renderThemeTab() {
  const th = configData.theme || {};
  const d = th.dark || {};
  const l = th.light || {};
  editorArea.innerHTML = `
    <div class="section-header">
      <h2>Theme &amp; Color Palette</h2>
      <div style="display:flex;gap:8px;">
        <button type="button" id="resetPortfolioColorsBtn" class="btn sm">Reset Colors to Default</button>
        <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
      </div>
    </div>

    <div class="grid-2">
      <div class="field">
        <label>Default Theme Mode</label>
        <select data-bind="theme.defaultMode">
          <option value="dark" ${th.defaultMode === 'dark' ? 'selected' : ''}>Dark (Obsidian)</option>
          <option value="light" ${th.defaultMode === 'light' ? 'selected' : ''}>Light (Slate)</option>
        </select>
      </div>
      <div class="field"><label>Matrix Easter Egg Color</label><input type="color" data-bind="theme.matrixColor" value="${esc(th.matrixColor || '#39ff14')}" /></div>
    </div>

    <div class="sub-heading">Dark Mode Colors</div>
    <div class="grid-3">
      <div class="field"><label>Background Start</label><input type="color" data-bind="theme.dark.bgFrom" value="${esc(d.bgFrom || '#05070A')}" /></div>
      <div class="field"><label>Background End</label><input type="color" data-bind="theme.dark.bgTo" value="${esc(d.bgTo || '#0D1117')}" /></div>
      <div class="field"><label>Primary Accent</label><input type="color" data-bind="theme.dark.accent" value="${esc(d.accent || '#3ABEFF')}" /></div>
      <div class="field"><label>Secondary Accent</label><input type="color" data-bind="theme.dark.accent2" value="${esc(d.accent2 || '#98D6FF')}" /></div>
      <div class="field"><label>Text Color</label><input type="color" data-bind="theme.dark.text" value="${esc(d.text || '#DEE3E8')}" /></div>
      <div class="field"><label>Muted Text</label><input type="color" data-bind="theme.dark.muted" value="${esc(d.muted || '#B0B7C3')}" /></div>
    </div>

    <div class="sub-heading">Light Mode Colors</div>
    <div class="grid-3">
      <div class="field"><label>Background Start</label><input type="color" data-bind="theme.light.bgFrom" value="${esc(l.bgFrom || '#F8FAFC')}" /></div>
      <div class="field"><label>Background End</label><input type="color" data-bind="theme.light.bgTo" value="${esc(l.bgTo || '#E2E8F0')}" /></div>
      <div class="field"><label>Primary Accent</label><input type="color" data-bind="theme.light.accent" value="${esc(l.accent || '#4F46E5')}" /></div>
      <div class="field"><label>Secondary Accent</label><input type="color" data-bind="theme.light.accent2" value="${esc(l.accent2 || '#9333EA')}" /></div>
      <div class="field"><label>Text Color</label><input type="color" data-bind="theme.light.text" value="${esc(l.text || '#0F172A')}" /></div>
      <div class="field"><label>Muted Text</label><input type="color" data-bind="theme.light.muted" value="${esc(l.muted || '#64748B')}" /></div>
    </div>
  `;
  bindInputs(editorArea);
  const resetBtn = document.getElementById('resetPortfolioColorsBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      configData.theme = {
        defaultMode: 'dark',
        matrixColor: '#39ff14',
        dark: {
          bgFrom: '#05070A',
          bgTo: '#0D1117',
          accent: '#3ABEFF',
          accent2: '#98D6FF',
          text: '#DEE3E8',
          muted: '#B0B7C3',
        },
        light: {
          bgFrom: '#F8FAFC',
          bgTo: '#E2E8F0',
          accent: '#4F46E5',
          accent2: '#9333EA',
          text: '#0F172A',
          muted: '#64748B',
        },
      };
      markDirty(true);
      renderThemeTab();
      showToast('Portfolio colors reset to default (click Save to persist).', 'success');
    });
  }
}

/* =========== TAB 8: BLOGS & GISTS =========== */
function renderBlogsTab() {
  const b = configData.blogs || {};
  const posts = b.customPosts || [];
  editorArea.innerHTML = `
    <div class="section-header">
      <h2>Blogs &amp; GitHub Gists</h2>
      <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
    </div>
    <div class="field"><label>Section Title</label><input type="text" data-bind="blogs.title" value="${esc(b.title)}" /></div>
    <div class="field"><label>Section Description</label><textarea data-bind="blogs.description">${esc(b.description)}</textarea></div>
    <label class="toggle-row"><span>Fetch Public GitHub Gists Automatically</span><input type="checkbox" data-bind="blogs.showGithubGists" ${b.showGithubGists !== false ? 'checked' : ''} /></label>

    <div class="sub-heading">Custom Blog Posts</div>
    <div class="item-list">
      ${posts.map((post, idx) => `
        <div class="item-card">
          <div class="item-card-head">
            <strong>Post #${idx + 1}</strong>
            <button type="button" class="btn danger sm" data-del-post="${idx}">Remove</button>
          </div>
          <div class="grid-3">
            <div class="field"><label>Title</label><input type="text" data-post="${idx}.title" value="${esc(post.title)}" /></div>
            <div class="field"><label>URL</label><input type="url" data-post="${idx}.url" value="${esc(post.url)}" /></div>
            <div class="field"><label>Date</label><input type="text" data-post="${idx}.date" value="${esc(post.date)}" placeholder="2026-11-30" /></div>
          </div>
          <div class="field" style="margin-bottom:0;"><label>Summary</label><textarea data-post="${idx}.summary">${esc(post.summary)}</textarea></div>
        </div>
      `).join('')}
    </div>
    <button type="button" id="addPostBtn" class="btn">+ Add Custom Blog Post</button>
  `;
  bindInputs(editorArea);

  editorArea.querySelectorAll('[data-post]').forEach(el => {
    const [idx, field] = el.dataset.post.split('.');
    el.addEventListener('input', () => {
      configData.blogs.customPosts[Number(idx)][field] = el.value;
      markDirty(true);
    });
  });
  editorArea.querySelectorAll('[data-del-post]').forEach(btn => {
    btn.addEventListener('click', () => {
      configData.blogs.customPosts.splice(Number(btn.dataset.delPost), 1);
      markDirty(true);
      renderBlogsTab();
    });
  });
  document.getElementById('addPostBtn').addEventListener('click', () => {
    configData.blogs.customPosts = configData.blogs.customPosts || [];
    configData.blogs.customPosts.push({ title: 'New Post', url: 'https://', date: '', summary: '' });
    markDirty(true);
    renderBlogsTab();
  });
}

/* =========== TAB 9: SEO & ADSENSE =========== */
function renderSeoTab() {
  const seo = configData.seo || {};
  const ad = configData.adsense || {};
  const cad = configData.customAds || {};
  editorArea.innerHTML = `
    <div class="section-header">
      <h2>SEO, Custom Ads &amp; AdSense</h2>
      <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
    </div>

    <div class="sub-heading">Custom Ads (ads.dhyey.cc)</div>
    <div class="toggle-row">
      <div>
        <strong>Show Custom Ads on Portfolio</strong>
        <div class="muted">Turn ON/OFF sponsored ad placements served from ads.dhyey.cc</div>
      </div>
      <label class="switch">
        <input type="checkbox" data-bind="customAds.enabled" ${cad.enabled !== false ? 'checked' : ''} />
        <span class="switch-slider"></span>
      </label>
    </div>
    <div class="grid-3">
      <div class="field"><label>Ad Server Base URL</label><input type="url" data-bind="customAds.apiBaseUrl" value="${esc(cad.apiBaseUrl || 'https://ads.dhyey.cc')}" /></div>
      <div class="field">
        <label>Placement</label>
        <select data-bind="customAds.placement">
          <option value="website" ${(cad.placement || 'website') === 'website' ? 'selected' : ''}>website</option>
          <option value="app" ${cad.placement === 'app' ? 'selected' : ''}>app</option>
          <option value="telegram" ${cad.placement === 'telegram' ? 'selected' : ''}>telegram</option>
          <option value="social" ${cad.placement === 'social' ? 'selected' : ''}>social</option>
        </select>
      </div>
      <div class="field"><label>Badge Label</label><input type="text" data-bind="customAds.label" value="${esc(cad.label || 'Sponsored')}" /></div>
    </div>
    <div class="grid-2">
      <label class="toggle-row"><span>Show Top Banner Ad</span><input type="checkbox" data-bind="customAds.showTopBanner" ${cad.showTopBanner !== false ? 'checked' : ''} /></label>
      <label class="toggle-row"><span>Show Sidebar Ad Card</span><input type="checkbox" data-bind="customAds.showSidebarCard" ${cad.showSidebarCard !== false ? 'checked' : ''} /></label>
    </div>

    <div class="sub-heading">SEO &amp; Meta Tags</div>
    <div class="grid-2">
      <div class="field"><label>Page Title</label><input type="text" data-bind="seo.title" value="${esc(seo.title)}" /></div>
      <div class="field"><label>Author</label><input type="text" data-bind="seo.author" value="${esc(seo.author)}" /></div>
      <div class="field"><label>Canonical URL</label><input type="url" data-bind="seo.url" value="${esc(seo.url)}" /></div>
      <div class="field"><label>Robots Meta</label><input type="text" data-bind="seo.robots" value="${esc(seo.robots || 'index, follow')}" /></div>
    </div>
    <div class="field"><label>Meta Description</label><textarea data-bind="seo.description">${esc(seo.description)}</textarea></div>
    <div class="field"><label>Keywords (comma-separated)</label><input type="text" data-bind="seo.keywords" value="${esc(seo.keywords)}" /></div>

    <div class="sub-heading">Open Graph &amp; Verification</div>
    <div class="grid-2">
      <div class="field"><label>OG / Twitter Title</label><input type="text" data-bind="seo.ogTitle" value="${esc(seo.ogTitle)}" /></div>
      <div class="field"><label>OG / Twitter Image URL</label><input type="url" data-bind="seo.ogImage" value="${esc(seo.ogImage)}" /></div>
      <div class="field"><label>Google Site Verification</label><input type="text" data-bind="seo.googleSiteVerification" value="${esc(seo.googleSiteVerification)}" /></div>
      <div class="field"><label>Theme Color Meta</label><input type="text" data-bind="seo.themeColor" value="${esc(seo.themeColor || '#0D1117')}" /></div>
    </div>
    <div class="field"><label>OG / Twitter Description</label><textarea data-bind="seo.ogDescription">${esc(seo.ogDescription)}</textarea></div>

    <div class="sub-heading">Google AdSense</div>
    <label class="toggle-row"><span>Show Ad Placements</span><input type="checkbox" data-bind="adsense.showPlacements" ${ad.showPlacements ? 'checked' : ''} /></label>
    <div class="grid-3">
      <div class="field"><label>AdSense Client ID</label><input type="text" data-bind="adsense.clientId" value="${esc(ad.clientId)}" /></div>
      <div class="field"><label>Top Banner Slot ID</label><input type="text" data-bind="adsense.topSlotId" value="${esc(ad.topSlotId || 'default')}" /></div>
      <div class="field"><label>Sidebar Slot ID</label><input type="text" data-bind="adsense.sidebarSlotId" value="${esc(ad.sidebarSlotId || 'default')}" /></div>
    </div>
  `;
  bindInputs(editorArea);
}

/* =========== TAB 10: PRIVACY & COOKIES =========== */
function renderPrivacyTab() {
  const cb = configData.cookieBanner || {};
  const pr = configData.privacy || {};
  const paras = pr.privacyParagraphs || [];
  editorArea.innerHTML = `
    <div class="section-header">
      <h2>Cookie Banner &amp; Privacy Policy</h2>
      <button class="btn primary sm" onclick="saveAllConfig()">Save</button>
    </div>

    <div class="sub-heading">GDPR Cookie Banner</div>
    <label class="toggle-row"><span>Enable Cookie Consent Banner</span><input type="checkbox" data-bind="cookieBanner.enabled" ${cb.enabled !== false ? 'checked' : ''} /></label>
    <div class="grid-3">
      <div class="field"><label>Banner Title</label><input type="text" data-bind="cookieBanner.title" value="${esc(cb.title)}" /></div>
      <div class="field"><label>Accept Button Text</label><input type="text" data-bind="cookieBanner.acceptText" value="${esc(cb.acceptText)}" /></div>
      <div class="field"><label>Decline Button Text</label><input type="text" data-bind="cookieBanner.declineText" value="${esc(cb.declineText)}" /></div>
    </div>
    <div class="field"><label>Banner Message</label><textarea data-bind="cookieBanner.message">${esc(cb.message)}</textarea></div>

    <div class="sub-heading">Privacy Policy &amp; Disclaimer Modal</div>
    <div class="grid-2">
      <div class="field"><label>Modal Title</label><input type="text" data-bind="privacy.title" value="${esc(pr.title)}" /></div>
      <div class="field"><label>Privacy Heading</label><input type="text" data-bind="privacy.privacyHeading" value="${esc(pr.privacyHeading)}" /></div>
    </div>
    <div class="item-list">
      ${paras.map((p, idx) => `
        <div class="item-card">
          <div class="item-card-head">
            <strong>Privacy Paragraph ${idx + 1}</strong>
            <button type="button" class="btn danger sm" data-del-pr="${idx}">Remove</button>
          </div>
          <textarea data-pr-idx="${idx}">${esc(p)}</textarea>
        </div>
      `).join('')}
    </div>
    <button type="button" id="addPrBtn" class="btn">+ Add Privacy Paragraph</button>

    <div class="grid-2" style="margin-top:16px;">
      <div class="field"><label>Disclaimer Heading</label><input type="text" data-bind="privacy.disclaimerHeading" value="${esc(pr.disclaimerHeading)}" /></div>
    </div>
    <div class="field"><label>Disclaimer Text</label><textarea data-bind="privacy.disclaimerText">${esc(pr.disclaimerText)}</textarea></div>
  `;
  bindInputs(editorArea);

  editorArea.querySelectorAll('[data-pr-idx]').forEach(el => {
    el.addEventListener('input', () => {
      configData.privacy.privacyParagraphs[Number(el.dataset.prIdx)] = el.value;
      markDirty(true);
    });
  });
  editorArea.querySelectorAll('[data-del-pr]').forEach(btn => {
    btn.addEventListener('click', () => {
      configData.privacy.privacyParagraphs.splice(Number(btn.dataset.delPr), 1);
      markDirty(true);
      renderPrivacyTab();
    });
  });
  document.getElementById('addPrBtn').addEventListener('click', () => {
    configData.privacy.privacyParagraphs.push('New privacy clause...');
    markDirty(true);
    renderPrivacyTab();
  });
}

/* =========== TAB 11: RAW JSON & BACKUP =========== */
function renderJsonTab() {
  editorArea.innerHTML = `
    <div class="section-header">
      <h2>Raw JSON Editor, Export &amp; Reset</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" id="exportJsonBtn" class="btn sm">Export JSON</button>
        <button type="button" id="resetDefaultBtn" class="btn danger sm">Reset to Defaults</button>
        <button type="button" id="applyJsonBtn" class="btn primary sm">Apply &amp; Save JSON</button>
      </div>
    </div>
    <p class="muted" style="margin-bottom:12px;">Edit the complete configuration JSON directly or export a backup.</p>
    <textarea id="rawJsonArea" class="mono" style="min-height:460px;">${esc(JSON.stringify(configData, null, 2))}</textarea>
  `;

  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(configData, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'portfolio-config-backup.json';
    a.click();
  });

  document.getElementById('applyJsonBtn').addEventListener('click', async () => {
    try {
      const parsed = JSON.parse(document.getElementById('rawJsonArea').value);
      configData = parsed;
      await saveAllConfig();
    } catch (err) {
      showToast('Invalid JSON: ' + err.message, 'error');
    }
  });

  document.getElementById('resetDefaultBtn').addEventListener('click', async () => {
    if (!confirm('Reset all settings in MongoDB Atlas back to config.json defaults?')) return;
    try {
      const res = await apiFetch('/api/config/reset', { method: 'POST' });
      configData = res.config;
      markDirty(false);
      renderJsonTab();
      showToast('Configuration reset to defaults!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

initAuth();
