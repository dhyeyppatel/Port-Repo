/**
 * Portfolio ChatBot - Core JavaScript Interface
 * Handles dynamic content hydration from config.json (with CORS fallback),
 * theme controls, chat simulator, terminal apps, and compliance modals.
 */

// Fallback configuration object (in case config.json is blocked by CORS in file:// protocol)
const DEFAULT_CONFIG = {
  "seo": {
    "title": "Dhyey Patel | Interactive Chatbot Portfolio",
    "description": "Interactive, terminal-inspired chatbot portfolio of Dhyey Patel, a Computer Engineering student specializing in Android Development, Telegram Chatbots, and Full-Stack Web Development.",
    "keywords": "Dhyey Patel, Dhyey, dhyeyppatel, chatbot portfolio, Android developer, Telegram bots, python-telegram-bot, Flutter developer, portfolio, computer engineering, Vadodara, Surat",
    "author": "Dhyey Patel",
    "url": "https://dhyeyppatel.github.io"
  },
  "adsense": {
    "clientId": "ca-pub-9358238296992186",
    "showPlacements": true
  },
  "profile": {
    "name": "Dhyey Patel",
    "shortName": "Dhyey",
    "role": "Final year Computer Engineering Student",
    "email": "dhyeyp254@gmail.com",
    "avatarUrl": "https://ar-hosting.pages.dev/1754132046937.jpg",
    "location": "Surat, Gujarat, India",
    "gitHubUser": "dhyeyppatel",
    "duolingoStreak": "500+",
    "resumeFile": "Dhyey Patel - Resume.pdf",
    "social": {
      "github": "https://github.com/dhyeyppatel",
      "email": "mailto:dhyeyp254@gmail.com"
    }
  },
  "about": {
    "heading": "About",
    "paragraphs": [
      "Hi there, I'm Dhyey! I'm a computer engineering student in my final year, currently navigating the world of code from Vadodara while studying in Surat.",
      "I love bringing ideas to life, especially through code. My core passion is crafting experiences that people can interact with, which has led me to focus on two exciting areas: <strong>Android Development</strong> and <strong>Interactive Chatbots</strong>. There's something magical about building a chatbot that can genuinely help someone or an app that fits seamlessly into their day. I'm also comfortable building basic MERN stack websites to complete the digital picture.",
      "My <strong>Projects</strong> section is where you'll find my polished work. If you're curious about what I'm currently tinkering with or want to see my code in the wild, my GitHub is the place to be (yes, even the half-finished experiments!).",
      "When I'm not coding, I believe in continuous learning and staying active. You can often find me cycling or in the swimming pool. I'm also dedicated to expanding my horizons and am currently learning German, having maintained a <strong>500+ day streak on Duolingo</strong> to build my vocabulary. My fascination with patterns also extends to my hobbies in numerology and astrology.",
      "I am currently seeking a <strong>full-time Software Developer or an Android Developer Internship role starting in November 2025</strong>, where I can contribute to meaningful projects and continue to grow my skills."
    ],
    "skills": {
      "Languages": ["Python", "JavaScript", "HTML", "CSS"],
      "Mobile Development": ["Flutter", "Android SDK"],
      "Chatbots": ["python-telegram-bot", "Telethon", "Pyrogram"],
      "Databases": ["MongoDB", "MySQL"],
      "Developer Tools": ["Git", "GitHub", "VS Code", "Android Studio", "Postman", "XAMPP"],
      "Cloud & Deployment": ["Koyeb", "Render", "Cloudflare"],
      "Bot-Specific Platforms": ["Bots Business", "Telebot Creator", "RunMyBot"]
    }
  },
  "terminal": {
    "title": "Developer Profile",
    "code": "// Developer\nconst developer = {\n    \"name\": \"Dhyey Patel\",\n    \"role\": \"Aspiring Chat Bot, Mobile & Full-Stack Developer\", \n    \"builds\": \"Bots, Mobile & Web Apps\", \n    \"skills\": [\"Python\", \"Javascript\", \"Flutter\"], \n    \"focus\": \"Real-world problem solving\"\n}\n\n// Tip: Type \"projects\" in the chat to explore projects."
  },
  "projects": [
    {
      "title": "Bill Buddy",
      "subtitle": "Android App",
      "url": "https://github.com/dhyeyppatel/Bill_Buddyy.git",
      "description": "Smart Android app to split bills and track shared expenses with friends seamlessly."
    },
    {
      "title": "CashInCashOut",
      "subtitle": "Flutter App",
      "url": "https://github.com/dhyeyppatel/Cash-in-out.git",
      "description": "Cross-platform Flutter application for personal finance, tracking daily income and expenses."
    },
    {
      "title": "EduHelper",
      "subtitle": "Android App",
      "url": "https://github.com/dhyeyppatel/EDU_HELPER.git",
      "description": "Educational utility Android app helping students manage notes, reminders, and study resources."
    },
    {
      "title": "Online Food Ordering",
      "subtitle": "React Web",
      "url": "https://github.com/dhyeyppatel/Bill_Buddyy.git",
      "description": "Full-stack food ordering platform dashboard built with React and interactive state management."
    },
    {
      "title": "Autofilterbot",
      "subtitle": "Chatbot",
      "url": "https://t.me/dhyeyautofilterbot",
      "description": "Advanced Telegram chatbot that filters and indexes files automatically for channels and groups."
    },
    {
      "title": "File Sharing bot",
      "subtitle": "Chatbot",
      "url": "https://github.com/dhyeyppatel/File-Sharing-Bot.git",
      "description": "A powerful Telegram bot designed to store, manage, and share files securely via unique links."
    },
    {
      "title": "Sharebazaar",
      "subtitle": "Bot & Web",
      "url": "https://github.com/dhyeyppatel/Indian-Stock-Details.git",
      "description": "Real-time stock tracker bot providing Indian stock market updates and stock metrics."
    },
    {
      "title": "Numerology bot",
      "subtitle": "Chatbot",
      "url": "https://github.com/dhyeyppatel/Numero-AstroBot.git",
      "description": "Fun interactive Telegram bot calculating birth path numbers, astrological signs, and predictions."
    }
  ],
  "blogs": {
    "title": "Blogs & Gists",
    "description": "Below are my public gists fetched dynamically from GitHub."
  }
};

let activeConfig = { ...DEFAULT_CONFIG };

// LocalStorage Keys
const THEME_KEY = 'chat-theme';
const RESUME_KEY = 'resume-url';
const COOKIE_CONSENT_KEY = 'cookie-consent-choice';

// DOM Elements
let themeToggle, root, avatar, botAvatar, profileImage, profilePanel, closeProfile;
let profileNameEl, profileRoleEl, profileEmailEl, contactEmailEl, timeText;
let terminal, toggleTerminal, copyCode, codeBlock, appContainer;
let messages, userInput, sendBtn, chips;
let projSearch, projectList, gistsContainer;
let viewResumeBtn, shareResumeBtn, resumeNameEl, downloadResume, resumeBackdrop, resumeFrame, openNewTab, downloadInModal, closeResume;
let cookieBanner, cookieAccept, cookieDecline, adPlacements;

/* =========== THEME CONTROLS =========== */
function initTheme() {
  root = document.documentElement;
  themeToggle = document.getElementById('themeToggle');
  
  const saved = localStorage.getItem(THEME_KEY);
  let initialTheme = 'dark';
  if (saved === 'light' || saved === 'dark') {
    initialTheme = saved;
  } else {
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    initialTheme = prefersLight ? 'light' : 'dark';
  }
  setTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme');
      setTheme(current === 'light' ? 'dark' : 'light');
    });
  }
}

function setTheme(t) {
  root.setAttribute('data-theme', t);
  localStorage.setItem(THEME_KEY, t);
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
  }
}

/* =========== DIGITAL CLOCK =========== */
function updateTime() {
  timeText = document.getElementById('timeText');
  if (timeText) {
    const navCfg = activeConfig.navigation || {};
    const prefix = navCfg.statusPrefix || 'Status: Online';
    if (navCfg.showClock === false) {
      timeText.textContent = prefix;
      return;
    }
    const d = new Date();
    const hh = d.getHours().toString().padStart(2, '0');
    const mm = d.getMinutes().toString().padStart(2, '0');
    timeText.textContent = `${prefix} • ${hh}:${mm}`;
  }
}

/* =========== PROFILE WINDOW =========== */
function positionProfilePanel() {
  if (!profilePanel) return;

  // Clear overrides and exit on mobile viewports so CSS bottom sheet rules apply
  if (window.innerWidth <= 640) {
    profilePanel.style.left = '';
    profilePanel.style.right = '';
    profilePanel.style.top = '';
    return;
  }

  profilePanel.style.left = 'auto';
  profilePanel.style.right = '18px';
  profilePanel.style.top = '86px';
  
  const rect = profilePanel.getBoundingClientRect();
  const viewportRight = window.innerWidth - 12;
  
  if (rect.right > viewportRight) {
    const overflow = rect.right - viewportRight;
    const currentRight = 18 + overflow + 8;
    profilePanel.style.right = currentRight + 'px';
    const rect2 = profilePanel.getBoundingClientRect();
    if (rect2.right > viewportRight && rect2.width < window.innerWidth - 24) {
      const avatarRect = avatar.getBoundingClientRect();
      let leftPos = Math.max(12, avatarRect.left - 12);
      const maxLeft = Math.max(12, viewportRight - rect2.width);
      leftPos = Math.min(leftPos, maxLeft);
      profilePanel.style.left = leftPos + 'px';
      profilePanel.style.right = 'auto';
    }
  }
}

function toggleProfile(open) {
  if (!profilePanel) return;
  const isOpen = profilePanel.classList.contains('open');
  const wantOpen = typeof open === 'boolean' ? open : !isOpen;
  if (wantOpen) {
    profilePanel.classList.add('open');
    profilePanel.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => { positionProfilePanel(); });
  } else {
    profilePanel.classList.remove('open');
    profilePanel.setAttribute('aria-hidden', 'true');
    profilePanel.style.left = '';
    profilePanel.style.right = '';
    profilePanel.style.top = '';
  }
}

function initProfilePanel() {
  avatar = document.getElementById('avatar');
  botAvatar = document.getElementById('botAvatar');
  profileImage = document.getElementById('profileImage');
  profilePanel = document.getElementById('profilePanel');
  closeProfile = document.getElementById('closeProfile');

  if (avatar) avatar.addEventListener('click', () => toggleProfile(true));
  if (botAvatar) botAvatar.addEventListener('click', () => toggleProfile(true));
  if (closeProfile) closeProfile.addEventListener('click', () => toggleProfile(false));
  
  document.addEventListener('click', (e) => {
    if (profilePanel && !profilePanel.contains(e.target) && 
        avatar && !avatar.contains(e.target) && 
        botAvatar && !botAvatar.contains(e.target)) {
      toggleProfile(false);
    }
  });

  // Bind navigation links within the drawer to close it on click
  const drawerLinks = document.querySelectorAll('.profile-actions a.chip');
  if (drawerLinks) {
    drawerLinks.forEach(link => {
      link.addEventListener('click', () => toggleProfile(false));
    });
  }

  window.addEventListener('resize', () => {
    if (profilePanel && profilePanel.classList.contains('open')) {
      requestAnimationFrame(positionProfilePanel);
    }
  });
}

function renderAvatar(el, avatarUrl, name) {
  if (!el) return;
  el.innerHTML = '';
  if (avatarUrl && avatarUrl.trim()) {
    const img = document.createElement('img');
    img.src = avatarUrl;
    img.alt = name;
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    el.appendChild(img);
  } else {
    const initials = name.split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
    el.textContent = initials;
    el.style.fontSize = '18px';
  }
}

/* =========== TERMINAL CONTROLS =========== */
function initTerminal() {
  terminal = document.getElementById('terminal');
  toggleTerminal = document.getElementById('toggleTerminal');
  copyCode = document.getElementById('copyCode');
  codeBlock = document.getElementById('codeBlock');
  appContainer = document.getElementById('appContainer');

  let collapsed = false;
  if (toggleTerminal && terminal) {
    toggleTerminal.addEventListener('click', () => {
      collapsed = !collapsed;
      terminal.classList.toggle('collapsed', collapsed);
      toggleTerminal.textContent = collapsed ? 'Expand' : 'Collapse';
      toggleTerminal.setAttribute('aria-pressed', (!collapsed).toString());
    });
  }

  if (copyCode && codeBlock) {
    copyCode.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codeBlock.innerText);
        copyCode.textContent = 'Copied';
        setTimeout(() => copyCode.textContent = 'Copy', 1200);
      } catch (e) {
        copyCode.textContent = 'Err';
        setTimeout(() => copyCode.textContent = 'Copy', 1200);
      }
    });
  }
}

window.restoreTerminal = function() {
  if (appContainer && codeBlock && copyCode) {
    appContainer.style.display = 'none';
    appContainer.innerHTML = '';
    codeBlock.style.display = 'block';
    copyCode.style.display = 'block';
    document.getElementById('termTitle').textContent = activeConfig.terminal.title || 'Terminal';
  }
};

/* =========== CHAT SYSTEM =========== */
function scrollMessages() {
  if (messages) messages.scrollTop = messages.scrollHeight;
}

function pushUser(text) {
  if (!text || !messages) return;
  const el = document.createElement('div');
  el.className = 'msg user';
  el.innerHTML = escapeHtml(text);
  messages.appendChild(el);
  scrollMessages();
}

function showTyping() {
  if (!messages) return null;
  const wrap = document.createElement('div');
  wrap.className = 'msg bot';
  const inner = document.createElement('div');
  inner.className = 'typing';
  inner.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
  wrap.appendChild(inner);
  messages.appendChild(wrap);
  scrollMessages();
  return wrap;
}

function simulateReply(html, delay = 800) {
  const typing = showTyping();
  return new Promise(resolve => {
    setTimeout(() => {
      if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
      if (messages) {
        const d = document.createElement('div');
        d.className = 'msg bot';
        d.innerHTML = html;
        messages.appendChild(d);
        scrollMessages();
        resolve(d);
      }
    }, delay);
  });
}

async function handleCommand(raw) {
  const text = (raw || '').trim();
  if (!text) return;
  pushUser(text);
  const cmd = text.toLowerCase();
  const chatCfg = activeConfig.chatbot || {};
  const customCmds = Array.isArray(chatCfg.customCommands) ? chatCfg.customCommands : [];
  const matchedCustom = customCmds.find(c => (c.command || '').trim().toLowerCase() === cmd);

  if (matchedCustom) {
    await simulateReply(matchedCustom.reply || '');
  } else if (cmd === 'help') {
    const customNames = customCmds.map(c => `<code>${escapeHtml(c.command)}</code>`).join(', ');
    const baseCmds = ['about', 'projects', 'freelance', 'contact', 'blogs', 'resume'];
    if (chatCfg.enableTools !== false) baseCmds.splice(3, 0, 'tools');
    if (chatCfg.enablePlayGame !== false) baseCmds.splice(4, 0, 'play');
    const baseStr = baseCmds.map(c => `<code>${c}</code>`).join(', ');
    await simulateReply(`Commands: ${baseStr}${customNames ? ', ' + customNames : ''}. Or use the quick buttons below.`);
  } else if (cmd === 'freelance' || cmd === 'hire me') {
    const fl = chatCfg.freelance || {};
    await simulateReply(fl.introMessage || 'Excellent! I have experience crafting robust Telegram automation bots and responsive web apps. What kind of solution are you looking for?');
    const options = Array.isArray(fl.options) && fl.options.length ? fl.options : [
      { label: 'Telegram Bot', key: 'bot' },
      { label: 'Web Site/App', key: 'web' },
      { label: 'Custom Tool', key: 'custom' }
    ];
    const chipRow = document.createElement('div');
    chipRow.className = 'chips';
    chipRow.innerHTML = options.map(opt =>
      `<div class="chip" onclick="handleCommand('hire:${escapeHtml(opt.key)}')">${escapeHtml(opt.label)}</div>`
    ).join('');
    if (messages) {
      messages.appendChild(chipRow);
      scrollMessages();
    }
  } else if (cmd.startsWith('hire:')) {
    const type = cmd.split(':')[1];
    const fl = chatCfg.freelance || {};
    const options = Array.isArray(fl.options) ? fl.options : [];
    const optMatch = options.find(o => (o.key || '').toLowerCase() === type);
    const msg = optMatch && optMatch.reply
      ? optMatch.reply
      : type === 'bot' ? 'Great! I build custom bots using python-telegram-bot, Telethon, and Pyrogram. From database automation to integrations.'
      : type === 'web' ? 'I design dynamic frontends and solid API integrations.'
      : 'Let\'s collaborate on building custom integrations and scripts.';
    await simulateReply(msg + ' I have pre-formatted a details draft for you. Let\'s get in touch!');

    const subjPrefix = fl.emailSubjectPrefix || 'Freelance Project Inquiry: ';
    const bodyTpl = fl.emailBodyTemplate || `Hi ${activeConfig.profile.shortName || 'there'},\n\nI want to discuss hiring you for a {type} project.\n\nDescription details:\n`;
    const subject = encodeURIComponent(subjPrefix + type.toUpperCase());
    const body = encodeURIComponent(bodyTpl.replace(/\{type\}/g, type));
    setTimeout(() => {
      window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(activeConfig.profile.email)}&su=${subject}&body=${body}`, '_blank');
    }, 1500);
  } else if (cmd === 'play' && chatCfg.enablePlayGame !== false) {
    await simulateReply('Opening mini-game in side panel... Match three to win!');
    if (codeBlock && copyCode && appContainer) {
      codeBlock.style.display = 'none';
      copyCode.style.display = 'none';
      document.getElementById('termTitle').textContent = 'Tic Tac Toe';
      appContainer.style.display = 'flex';
      appContainer.innerHTML = `
        <div style="text-align:center; padding:10px; color:var(--text); width:100%;">
          <h4>Tic Tac Toe</h4>
          <div id="tttBoard" style="display:grid; grid-template-columns:repeat(3, 60px); gap:6px; justify-content:center; margin-top:20px;">
            ${Array(9).fill().map((_, i) => `<div class="ttt-cell" style="width:60px; height:60px; background:var(--panel); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; font-size:24px; cursor:pointer; font-weight:bold; border-radius:var(--radius-sm);" data-idx="${i}"></div>`).join('')}
          </div>
          <p id="tttStatus" style="margin-top:16px; color:var(--muted); font-size:12px;">Your turn! Click empty cells.</p>
          <div style="margin-top:20px; display:flex; gap:10px; justify-content:center;">
            <button class="small-btn" id="resetGame">Reset</button>
            <button class="small-btn" onclick="restoreTerminal()">Close</button>
          </div>
        </div>
      `;
      initTicTacToe();
    }
  } else if (cmd === 'tools' && (activeConfig.chatbot?.enableTools !== false)) {
    await simulateReply('Launching quick tools suite in terminal...');
    if (codeBlock && copyCode && appContainer) {
      codeBlock.style.display = 'none';
      copyCode.style.display = 'none';
      document.getElementById('termTitle').textContent = 'Mini Toolbox';
      appContainer.style.display = 'flex';
      appContainer.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:16px; width:100%;">
          <h4>Case Transformer Tool</h4>
          <textarea id="toolText" style="width:100%; height:80px; background:var(--input-bg); border:1px solid var(--border); color:var(--text); padding:8px; border-radius:var(--radius-sm); font-family:inherit;" placeholder="Type or paste text..."></textarea>
          <div style="display:flex; gap:8px;">
            <button class="small-btn" id="upperTool">UPPERCASE</button>
            <button class="small-btn" id="lowerTool">lowercase</button>
            <button class="small-btn" id="titleTool">Title Case</button>
          </div>
          <button class="small-btn" onclick="restoreTerminal()" style="align-self:flex-start; margin-top:12px;">Close Tools</button>
        </div>
      `;
      document.getElementById('upperTool').onclick = () => {
        const area = document.getElementById('toolText');
        area.value = area.value.toUpperCase();
      };
      document.getElementById('lowerTool').onclick = () => {
        const area = document.getElementById('toolText');
        area.value = area.value.toLowerCase();
      };
      document.getElementById('titleTool').onclick = () => {
        const area = document.getElementById('toolText');
        area.value = area.value.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
      };
    }
  } else if ((cmd === 'sudo run' || cmd === 'sudo' || cmd === 'matrix') && (activeConfig.chatbot?.enableEasterEggs !== false)) {
    const matrixColor = activeConfig.theme?.matrixColor || '#39ff14';
    await simulateReply('<span style="color:#3ABEFF; font-weight:bold;">Executing matrix overrides. System parameters modified.</span>');
    document.body.style.background = '#020204';
    root.style.setProperty('--bg-from', '#020204');
    root.style.setProperty('--bg-to', '#050a08');
    root.style.setProperty('--text', matrixColor);
    root.style.setProperty('--accent', matrixColor);
    root.style.setProperty('--accent-gradient', `linear-gradient(135deg, #00ff00, ${matrixColor})`);
    root.style.setProperty('--panel', 'rgba(0, 20, 5, 0.2)');
    root.style.setProperty('--border', 'rgba(0, 255, 0, 0.15)');
    if (codeBlock) codeBlock.style.color = matrixColor;
    setTimeout(() => simulateReply('System override complete. Welcome to the Matrix.'), 1000);
  } else if (cmd === 'coffee' && (activeConfig.chatbot?.enableEasterEggs !== false)) {
    await simulateReply('<pre style="font-family:monospace; line-height:1.2; color:var(--muted)">\n   (  )   (   )  )\n     ) (   )  (  (\n     ( )  (    ) )\n     _____________ \n    <_____________> ___\n    |             |/ _ \\\n    |               | | |\n    |               |_| |\n ___|             |\\___/\n/    \\___________/    \\\n\\_____________________/\n</pre><br>Here is a fresh cup of ASCII coffee to power up your session!');
  } else if (cmd === 'about') {
    await simulateReply('Scrolling to about details.');
    const el = document.getElementById('about');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  } else if (cmd === 'projects') {
    await simulateReply('Scrolling to projects listing.');
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  } else if (cmd === 'contact') {
    await simulateReply('Scrolling to contact details.');
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  } else if (cmd === 'blogs') {
    await simulateReply('Scrolling to blogs and gist integrations.');
    const el = document.getElementById('blogs');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  } else if (cmd === 'resume') {
    await simulateReply('Triggering resume preview overlay.');
    openResumeViewer();
  } else {
    await simulateReply('Command not recognized. Type <code>help</code> for available directives.');
  }
}

// Global hook to make helper inline button attributes work
window.handleCommand = handleCommand;

function toggleChatWindow(forceOpen) {
  const win = document.getElementById('chatWindow');
  const fab = document.getElementById('chatFab');
  if (!win) return;
  const isOpen = win.classList.contains('open');
  const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : !isOpen;
  win.classList.toggle('open', nextOpen);
  win.setAttribute('aria-hidden', (!nextOpen).toString());
  if (fab) fab.setAttribute('aria-expanded', nextOpen.toString());
  if (nextOpen && userInput) {
    setTimeout(() => userInput.focus(), 120);
  }
}

function initChat() {
  messages = document.getElementById('messages');
  userInput = document.getElementById('userInput');
  sendBtn = document.getElementById('sendBtn');
  chips = document.querySelectorAll('.chip');

  const chatFab = document.getElementById('chatFab');
  const closeChatBtn = document.getElementById('closeChatBtn');
  const heroOpenChat = document.getElementById('heroOpenChat');
  const heroResumeBtn = document.getElementById('heroResumeBtn');
  if (chatFab) chatFab.addEventListener('click', () => toggleChatWindow());
  if (closeChatBtn) closeChatBtn.addEventListener('click', () => toggleChatWindow(false));
  if (heroOpenChat) heroOpenChat.addEventListener('click', () => toggleChatWindow(true));
  if (heroResumeBtn) heroResumeBtn.addEventListener('click', () => openResumeViewer());

  if (sendBtn && userInput) {
    sendBtn.addEventListener('click', () => {
      const v = userInput.value.trim();
      if (!v) return;
      handleCommand(v);
      userInput.value = '';
      userInput.focus();
    });
    
    userInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendBtn.click();
      }
    });
  }

  if (chips) {
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        const cmd = chip.dataset.cmd || chip.textContent;
        chip.animate([
          { transform: 'scale(0.96)' },
          { transform: 'scale(1)' }
        ], { duration: 120 });
        handleCommand(cmd);
      });
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== userInput) {
      e.preventDefault();
      toggleChatWindow(true);
    } else if (e.key === 'Escape') {
      toggleChatWindow(false);
    }
  });
}

/* =========== TIC TAC TOE GAME ENGINE =========== */
function initTicTacToe() {
  const cells = document.querySelectorAll('.ttt-cell');
  const status = document.getElementById('tttStatus');
  const resetBtn = document.getElementById('resetGame');
  let board = Array(9).fill('');
  let isGameOver = false;

  const winPatterns = [
    [0,1,2], [3,4,5], [6,7,8], // rows
    [0,3,6], [1,4,7], [2,5,8], // cols
    [0,4,8], [2,4,6]           // diags
  ];

  function checkWin(player) {
    return winPatterns.some(p => p.every(idx => board[idx] === player));
  }

  function handleCellClick(e) {
    const idx = parseInt(e.target.dataset.idx);
    if (board[idx] !== '' || isGameOver) return;

    // Player move (X)
    board[idx] = 'X';
    e.target.textContent = 'X';
    e.target.style.color = 'var(--accent)';

    if (checkWin('X')) {
      status.textContent = 'You won! 🎉';
      isGameOver = true;
      return;
    }

    if (board.every(cell => cell !== '')) {
      status.textContent = 'It\'s a tie! 🤝';
      isGameOver = true;
      return;
    }

    // Bot move (O)
    status.textContent = 'Thinking...';
    setTimeout(() => {
      const emptyIdxs = board.map((cell, i) => cell === '' ? i : null).filter(val => val !== null);
      if (emptyIdxs.length > 0) {
        const randomIdx = emptyIdxs[Math.floor(Math.random() * emptyIdxs.length)];
        board[randomIdx] = 'O';
        const botCell = document.querySelector(`.ttt-cell[data-idx="${randomIdx}"]`);
        if (botCell) {
          botCell.textContent = 'O';
          botCell.style.color = 'var(--muted)';
        }
        
        if (checkWin('O')) {
          status.textContent = 'Bot won! 🤖';
          isGameOver = true;
          return;
        }

        if (board.every(cell => cell !== '')) {
          status.textContent = 'It\'s a tie! 🤝';
          isGameOver = true;
          return;
        }

        status.textContent = 'Your turn!';
      }
    }, 400);
  }

  cells.forEach(cell => cell.addEventListener('click', handleCellClick));
  
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      board = Array(9).fill('');
      isGameOver = false;
      cells.forEach(cell => {
        cell.textContent = '';
        cell.style.color = '';
      });
      status.textContent = 'Your turn! Click empty cells.';
    });
  }
}

/* =========== GISTS BROWSER =========== */
async function loadGists(username, preserveExisting = false) {
  gistsContainer = document.getElementById('gistsContainer');
  if (!gistsContainer) return;
  if (!preserveExisting) gistsContainer.innerHTML = '';
  
  if (!username || username === 'YOUR-GITHUB-USERNAME') {
    gistsContainer.innerHTML = '<div style="color:var(--muted)">Configure <code>gitHubUser</code> parameter in config.json to load public gists.</div>';
    return;
  }

  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/gists`);
    if (!res.ok) throw new Error('API fetch failed');
    const gists = await res.json();
    
    if (!gists || gists.length === 0) {
      gistsContainer.innerHTML = '<div style="color:var(--muted)">No public gists discovered.</div>';
      return;
    }

    gists.forEach(g => {
      const wrapper = document.createElement('div');
      wrapper.style.background = 'var(--panel)';
      wrapper.style.border = '1px solid var(--border)';
      wrapper.style.padding = '14px';
      wrapper.style.borderRadius = 'var(--radius-md)';
      wrapper.style.overflow = 'auto';

      const title = document.createElement('div');
      title.style.fontWeight = '700';
      title.style.marginBottom = '8px';
      title.textContent = g.description || `Gist Archive - ${g.id}`;
      wrapper.appendChild(title);

      const gistTarget = document.createElement('div');
      wrapper.appendChild(gistTarget);
      gistsContainer.appendChild(wrapper);

      // Embedded iframe or direct link fallback
      const script = document.createElement('script');
      script.src = g.html_url + '.js';
      script.async = true;
      gistTarget.appendChild(script);

      const fallback = document.createElement('div');
      fallback.style.marginTop = '8px';
      fallback.innerHTML = `<a href="${g.html_url}" target="_blank" rel="noopener" class="small-link">View gist on GitHub</a>`;
      wrapper.appendChild(fallback);
    });
  } catch (e) {
    gistsContainer.innerHTML = '<div style="color:var(--muted)">Error dynamically loading public gists. View GitHub profile directly.</div>';
  }
}

/* =========== RESUME PREVIEW & ACTIONS =========== */
function getSavedResume() {
  const stored = localStorage.getItem(RESUME_KEY);
  if (stored) return stored;
  if (activeConfig.profile.resumeFile) return activeConfig.profile.resumeFile;
  return '';
}

function filenameFromUrl(url) {
  try {
    if (!url) return '';
    if (url.startsWith('blob:')) return 'Uploaded Resume (session)';
    if (url.startsWith('data:')) return 'Resume Document';
    const parts = url.split('/');
    return decodeURIComponent(parts.filter(Boolean).pop());
  } catch (e) {
    return url;
  }
}

function updateResumeUI() {
  const url = getSavedResume();
  const name = activeConfig.profile?.resumeFileName || filenameFromUrl(url) || 'Not set';
  
  resumeNameEl = document.getElementById('resumeName');
  viewResumeBtn = document.getElementById('viewResumeBtn');
  shareResumeBtn = document.getElementById('shareResumeBtn');
  downloadResume = document.getElementById('downloadResume');
  downloadInModal = document.getElementById('downloadInModal');

  if (resumeNameEl) resumeNameEl.textContent = name;
  
  if (url) {
    if (viewResumeBtn) viewResumeBtn.disabled = false;
    if (shareResumeBtn) shareResumeBtn.disabled = false;
    if (downloadResume) {
      downloadResume.style.display = '';
      downloadResume.href = url;
    }
    if (downloadInModal) downloadInModal.href = url;
  } else {
    if (viewResumeBtn) viewResumeBtn.disabled = true;
    if (shareResumeBtn) shareResumeBtn.disabled = true;
    if (downloadResume) downloadResume.style.display = 'none';
  }
}

function toEmbedResumeUrl(url) {
  if (!url) return url;
  // Convert Google Drive /file/d/<ID>/view links into embeddable /preview links
  const gdriveMatch = url.match(/https?:\/\/drive\.google\.com\/file\/d\/([^/]+)\/view/i);
  if (gdriveMatch) {
    return `https://drive.google.com/file/d/${gdriveMatch[1]}/preview`;
  }
  return url;
}

function openResumeViewer() {
  const url = getSavedResume();
  resumeFrame = document.getElementById('resumeFrame');
  resumeBackdrop = document.getElementById('resumeBackdrop');
  openNewTab = document.getElementById('openNewTab');

  if (!url) {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    simulateReply('Please specify a resume URL in the Admin Panel.');
    return;
  }

  if (resumeFrame && resumeBackdrop) {
    resumeFrame.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.src = toEmbedResumeUrl(url);
    iframe.title = 'Resume PDF';
    iframe.setAttribute('aria-label', 'Resume viewer frame');
    resumeFrame.appendChild(iframe);

    if (openNewTab) {
      openNewTab.onclick = () => window.open(url, '_blank', 'noopener');
    }
    resumeBackdrop.classList.add('open');
    resumeBackdrop.setAttribute('aria-hidden', 'false');
  }
}

function closeResumeViewer() {
  resumeBackdrop = document.getElementById('resumeBackdrop');
  resumeFrame = document.getElementById('resumeFrame');
  if (resumeBackdrop) {
    resumeBackdrop.classList.remove('open');
    resumeBackdrop.setAttribute('aria-hidden', 'true');
  }
  if (resumeFrame) resumeFrame.innerHTML = '';
}

async function shareResume() {
  const url = getSavedResume();
  if (!url) return;
  const fullUrl = /^https?:\/\//i.test(url)
    ? url
    : window.location.origin + '/' + url.replace(/^\/+/, '');
  if (navigator.share) {
    try {
      await navigator.share({ title: 'My Resume', url: fullUrl });
      return;
    } catch (e) {
      // fallback
    }
  }
  try {
    await navigator.clipboard.writeText(fullUrl);
    simulateReply('Resume URL copied to clipboard!');
  } catch (e) {
    simulateReply('Failed to copy. Download resume directly.');
  }
}

function initResume() {
  viewResumeBtn = document.getElementById('viewResumeBtn');
  shareResumeBtn = document.getElementById('shareResumeBtn');
  closeResume = document.getElementById('closeResume');
  resumeBackdrop = document.getElementById('resumeBackdrop');

  if (viewResumeBtn) viewResumeBtn.addEventListener('click', openResumeViewer);
  if (shareResumeBtn) shareResumeBtn.addEventListener('click', shareResume);
  if (closeResume) closeResume.addEventListener('click', closeResumeViewer);
  
  if (resumeBackdrop) {
    resumeBackdrop.addEventListener('click', (ev) => {
      if (ev.target === resumeBackdrop) closeResumeViewer();
    });
  }
  updateResumeUI();
}

/* =========== SEARCH PROJECTS FILTER =========== */
function initProjectSearch() {
  projSearch = document.getElementById('projSearch');
  projectList = document.getElementById('projectList');
  
  if (projSearch) {
    projSearch.addEventListener('input', () => {
      const q = projSearch.value.trim().toLowerCase();
      const projectCards = Array.from(document.querySelectorAll('.project-card'));
      
      projectCards.forEach(card => {
        const title = (card.dataset.title || '').toLowerCase();
        const txt = (card.textContent || '').toLowerCase();
        card.style.display = (!q || title.includes(q) || txt.includes(q)) ? '' : 'none';
      });
    });
  }
}

/* =========== GDPR COOKIE CONSENT =========== */
function initCookieConsent() {
  cookieBanner = document.getElementById('cookieBanner');
  cookieAccept = document.getElementById('cookieAccept');
  cookieDecline = document.getElementById('cookieDecline');

  if (!cookieBanner) return;

  // Helper: add padding to body so footer isn't hidden behind the fixed banner
  function showBanner() {
    cookieBanner.classList.add('show');
    document.body.classList.add('cookie-visible');
  }
  function hideBanner() {
    cookieBanner.classList.remove('show');
    document.body.classList.remove('cookie-visible');
  }

  const userChoice = localStorage.getItem(COOKIE_CONSENT_KEY);
  if (!userChoice) {
    // Show banner after short delay
    setTimeout(showBanner, 1500);
  }

  if (cookieAccept) {
    cookieAccept.addEventListener('click', () => {
      localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
      hideBanner();
    });
  }

  if (cookieDecline) {
    cookieDecline.addEventListener('click', () => {
      localStorage.setItem(COOKIE_CONSENT_KEY, 'declined');
      hideBanner();
    });
  }
}

/* =========== PRIVACY MODAL CONTROLS =========== */
window.openPrivacyModal = function() {
  const backdrop = document.getElementById('privacyBackdrop');
  if (backdrop) {
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
  }
};

window.closePrivacyModal = function() {
  const backdrop = document.getElementById('privacyBackdrop');
  if (backdrop) {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
  }
};

/* =========== HELPER: SET META TAG =========== */
function setMetaTag(selector, attr, value) {
  if (!value) return;
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

function applyDynamicTheme(themeCfg) {
  if (!themeCfg) return;
  let styleEl = document.getElementById('dynamicThemeVars');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'dynamicThemeVars';
    document.head.appendChild(styleEl);
  }
  const d = themeCfg.dark || {};
  const l = themeCfg.light || {};
  styleEl.textContent = `
    :root {
      ${d.bgFrom ? `--bg-from: ${d.bgFrom};` : ''}
      ${d.bgTo ? `--bg-to: ${d.bgTo};` : ''}
      ${d.accent ? `--accent: ${d.accent};` : ''}
      ${d.accent2 ? `--accent2: ${d.accent2};` : ''}
      ${d.text ? `--text: ${d.text};` : ''}
      ${d.muted ? `--muted: ${d.muted};` : ''}
    }
    :root[data-theme="light"] {
      ${l.bgFrom ? `--bg-from: ${l.bgFrom};` : ''}
      ${l.bgTo ? `--bg-to: ${l.bgTo};` : ''}
      ${l.accent ? `--accent: ${l.accent};` : ''}
      ${l.accent2 ? `--accent2: ${l.accent2};` : ''}
      ${l.text ? `--text: ${l.text};` : ''}
      ${l.muted ? `--muted: ${l.muted};` : ''}
    }
  `;
  if (!localStorage.getItem(THEME_KEY) && themeCfg.defaultMode) {
    if (themeCfg.defaultMode === 'light' || themeCfg.defaultMode === 'dark') {
      setTheme(themeCfg.defaultMode);
    }
  }
}

/* =========== DYNAMIC PAGE HYDRATION =========== */
function hydratePage(config, isRemoteHydration = false) {
  // 0. Theme Variables
  applyDynamicTheme(config.theme);

  // 1. SEO elements
  if (config.seo) {
    document.title = config.seo.title || document.title;
    setMetaTag('meta[name="description"]', 'content', config.seo.description);
    setMetaTag('meta[name="keywords"]', 'content', config.seo.keywords);
    setMetaTag('meta[name="author"]', 'content', config.seo.author);
    setMetaTag('meta[name="theme-color"]', 'content', config.seo.themeColor);
    setMetaTag('meta[name="robots"]', 'content', config.seo.robots);
    setMetaTag('meta[name="google-site-verification"]', 'content', config.seo.googleSiteVerification);
    setMetaTag('meta[name="google-adsense-account"]', 'content', config.seo.googleAdsenseAccount);
    setMetaTag('meta[property="og:title"]', 'content', config.seo.ogTitle || config.seo.title);
    setMetaTag('meta[property="og:description"]', 'content', config.seo.ogDescription || config.seo.description);
    setMetaTag('meta[property="og:url"]', 'content', config.seo.url);
    setMetaTag('meta[property="og:image"]', 'content', config.seo.ogImage || config.profile?.avatarUrl);
    setMetaTag('meta[name="twitter:title"]', 'content', config.seo.ogTitle || config.seo.title);
    setMetaTag('meta[name="twitter:description"]', 'content', config.seo.ogDescription || config.seo.description);
    setMetaTag('meta[name="twitter:image"]', 'content', config.seo.ogImage || config.profile?.avatarUrl);
  }

  // Create / Update JSON-LD Person Schema
  let schemaScript = document.getElementById('seoSchema');
  if (!schemaScript) {
    schemaScript = document.createElement('script');
    schemaScript.id = 'seoSchema';
    schemaScript.type = 'application/ld+json';
    document.head.appendChild(schemaScript);
  }
  const locParts = (config.profile?.location || '').split(',');
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "mainEntity": {
      "@type": "Person",
      "name": config.profile?.name || '',
      "jobTitle": config.profile?.role || '',
      "email": config.profile?.email || '',
      "url": config.seo?.url || '',
      "address": {
        "@type": "PostalAddress",
        "addressLocality": (locParts[0] || '').trim(),
        "addressRegion": (locParts[1] || '').trim(),
        "addressCountry": "India"
      },
      "alumniOf": "Computer Engineering Department",
      "knowsAbout": Object.values(config.about?.skills || {}).flat()
    }
  };
  schemaScript.textContent = JSON.stringify(jsonLd, null, 2);

  // 1b. Navigation & Header
  if (config.navigation) {
    const brandTitleEl = document.getElementById('brandTitle');
    if (brandTitleEl && config.navigation.brandTitle) {
      brandTitleEl.textContent = config.navigation.brandTitle;
    }
    updateTime();
    const topNavEl = document.getElementById('topNav');
    if (topNavEl && Array.isArray(config.navigation.navLinks)) {
      topNavEl.innerHTML = config.navigation.navLinks.map(link => {
        const cls = link.isCta ? ' class="cta"' : '';
        return `<a href="${escapeHtml(link.href)}"${cls}>${escapeHtml(link.label)}</a>`;
      }).join('');
    }
    const qlTitleEl = document.getElementById('quickLinksTitle');
    if (qlTitleEl && config.navigation.quickLinksTitle) {
      qlTitleEl.textContent = config.navigation.quickLinksTitle;
    }
    const qlListEl = document.getElementById('quickLinksList');
    if (qlListEl && Array.isArray(config.navigation.quickLinks)) {
      qlListEl.innerHTML = config.navigation.quickLinks.map(link =>
        `<a href="${escapeHtml(link.href)}" class="chip">${escapeHtml(link.label)}</a>`
      ).join('');
    }
  }

  // 2. Profile Details & Social Links
  profileNameEl = document.getElementById('profileName');
  profileRoleEl = document.getElementById('profileRole');
  profileEmailEl = document.getElementById('profileEmail');
  contactEmailEl = document.getElementById('contactEmail');

  if (profileNameEl) profileNameEl.textContent = config.profile.name;
  if (profileRoleEl) profileRoleEl.textContent = config.profile.role;
  if (profileEmailEl) {
    profileEmailEl.textContent = config.profile.email;
    profileEmailEl.href = 'mailto:' + config.profile.email;
  }
  if (contactEmailEl) {
    contactEmailEl.textContent = config.profile.email;
    contactEmailEl.href = 'mailto:' + config.profile.email;
  }

  const socialEntries = Object.entries(config.profile?.social || {}).filter(([, url]) => url && url.trim());
  const socialHtml = socialEntries.map(([key, url]) => {
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    const isExternal = !url.startsWith('mailto:');
    return `<a class="chip" href="${escapeHtml(url)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''}>${escapeHtml(label)}</a>`;
  }).join('');
  const profileSocialEl = document.getElementById('profileSocialLinks');
  if (profileSocialEl) profileSocialEl.innerHTML = socialHtml;
  const contactSocialEl = document.getElementById('contactSocialLinks');
  if (contactSocialEl) contactSocialEl.innerHTML = socialHtml;

  // Header, hero, and panel avatars
  renderAvatar(document.getElementById('avatar'), config.profile.avatarUrl, config.profile.name);
  renderAvatar(document.getElementById('botAvatar'), config.profile.avatarUrl, config.profile.name);
  renderAvatar(document.getElementById('profileImage'), config.profile.avatarUrl, config.profile.name);
  renderAvatar(document.getElementById('heroAvatar'), config.profile.avatarUrl, config.profile.name);

  // Hero Intro Card hydration
  const heroNameEl = document.getElementById('heroName');
  const heroRoleEl = document.getElementById('heroRole');
  const heroStatusEl = document.getElementById('heroStatusBadge');
  const heroLocEl = document.getElementById('heroLocation');
  const heroStreakEl = document.getElementById('heroStreak');
  const heroBioEl = document.getElementById('heroBio');
  const heroSocialEl = document.getElementById('heroSocialLinks');

  if (heroNameEl) heroNameEl.textContent = config.profile.name || 'Developer';
  if (heroRoleEl) heroRoleEl.textContent = config.profile.role || '';
  if (heroStatusEl) heroStatusEl.textContent = config.navigation?.statusPrefix || 'Status: Online';
  if (heroLocEl) {
    heroLocEl.textContent = config.profile.location || '';
    heroLocEl.style.display = config.profile.location ? '' : 'none';
  }
  if (heroStreakEl) {
    heroStreakEl.textContent = config.profile.duolingoStreak ? `Duolingo ${config.profile.duolingoStreak}` : '';
    heroStreakEl.style.display = config.profile.duolingoStreak ? '' : 'none';
  }
  if (heroBioEl && config.seo?.description) {
    heroBioEl.textContent = config.seo.description;
  }
  if (heroSocialEl) heroSocialEl.innerHTML = socialHtml;

  // 2b. Chatbot Customization
  if (config.chatbot) {
    const botNameEl = document.getElementById('botName');
    const botSubEl = document.getElementById('botSubtitle');
    const welcomeEl = document.getElementById('welcomeMsg');
    const inputEl = document.getElementById('userInput');
    const chipsEl = document.getElementById('chips');

    if (botNameEl && config.chatbot.botName) botNameEl.textContent = config.chatbot.botName;
    if (botSubEl && config.chatbot.botSubtitle) botSubEl.textContent = config.chatbot.botSubtitle;
    if (welcomeEl && config.chatbot.welcomeMessage) welcomeEl.innerHTML = config.chatbot.welcomeMessage;
    if (inputEl && config.chatbot.inputPlaceholder) inputEl.placeholder = config.chatbot.inputPlaceholder;

    if (chipsEl && Array.isArray(config.chatbot.chips)) {
      chipsEl.innerHTML = config.chatbot.chips.map(ch =>
        `<div class="chip${ch.primary ? ' primary' : ''}" data-cmd="${escapeHtml(ch.cmd)}">${escapeHtml(ch.label)}</div>`
      ).join('');
      chipsEl.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
          const cmd = chip.dataset.cmd || chip.textContent;
          chip.animate([{ transform: 'scale(0.96)' }, { transform: 'scale(1)' }], { duration: 120 });
          handleCommand(cmd);
        });
      });
    }
  }

  // 3. About Section
  const aboutSec = document.getElementById('about');
  if (aboutSec && config.about) {
    aboutSec.innerHTML = `<h2>${escapeHtml(config.about.heading || 'About')}</h2>`;

    const aboutLayout = document.createElement('div');
    aboutLayout.className = 'about-layout';

    const bioCol = document.createElement('div');
    bioCol.className = 'about-bio';
    (config.about.paragraphs || []).forEach(p => {
      const pEl = document.createElement('p');
      pEl.innerHTML = p;
      bioCol.appendChild(pEl);
    });
    aboutLayout.appendChild(bioCol);

    const skillsSide = document.createElement('div');
    skillsSide.className = 'skills-side';
    const stackHead = document.createElement('h4');
    stackHead.textContent = config.about.skillsHeading || 'My Tech Stack';
    skillsSide.appendChild(stackHead);

    const skillsGrid = document.createElement('div');
    skillsGrid.className = 'skills-grid';
    Object.keys(config.about.skills || {}).forEach(category => {
      const group = document.createElement('div');
      group.className = 'skill-group';
      const tags = (config.about.skills[category] || [])
        .map(item => `<span class="skill-tag">${escapeHtml(item)}</span>`)
        .join('');
      group.innerHTML = `<div class="skill-cat">${escapeHtml(category)}</div><div class="skill-tags">${tags}</div>`;
      skillsGrid.appendChild(group);
    });
    skillsSide.appendChild(skillsGrid);
    aboutLayout.appendChild(skillsSide);

    aboutSec.appendChild(aboutLayout);
  }

  // 4. Terminal Configuration
  codeBlock = document.getElementById('codeBlock');
  if (codeBlock && config.terminal) {
    codeBlock.textContent = config.terminal.code || '';
  }
  const termTitle = document.getElementById('termTitle');
  if (termTitle && config.terminal) {
    termTitle.textContent = config.terminal.title || 'Terminal';
  }
  if (terminal && config.terminal && config.terminal.defaultExpanded === false) {
    terminal.classList.add('collapsed');
    if (toggleTerminal) {
      toggleTerminal.textContent = 'Expand';
      toggleTerminal.setAttribute('aria-pressed', 'false');
    }
  }

  // 5. Projects Section Hydration
  if (config.projectsSection) {
    const pTitle = document.getElementById('projectsSectionTitle');
    if (pTitle && config.projectsSection.title) pTitle.textContent = config.projectsSection.title;
    const pSearch = document.getElementById('projSearch');
    if (pSearch && config.projectsSection.searchPlaceholder) {
      pSearch.placeholder = config.projectsSection.searchPlaceholder;
    }
  }
  projectList = document.getElementById('projectList');
  if (projectList) {
    projectList.innerHTML = '';
    (config.projects || []).forEach(p => {
      const card = document.createElement('div');
      card.className = 'project-card';
      card.dataset.title = p.title;
      const hasUrl = p.url && p.url !== '#';
      const hasLive = p.liveUrl && p.liveUrl !== '#';
      const primaryUrl = hasLive ? p.liveUrl : p.url;
      card.innerHTML = `
        <div class="pc-header">
          <div class="pc-title">${(hasUrl || hasLive) ? `<a href="${escapeHtml(primaryUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.title)}</a>` : escapeHtml(p.title)}</div>
          ${p.subtitle ? `<span class="pc-badge">${escapeHtml(p.subtitle)}</span>` : ''}
        </div>
        <div class="pc-desc">${escapeHtml(p.description)}</div>
        <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;">
          ${hasLive ? `<a class="pc-link" href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Use <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></a>` : ''}
          ${hasUrl ? `<a class="pc-link" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${hasLive ? 'Source Code' : 'View project'} <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></a>` : ''}
        </div>
      `;
      projectList.appendChild(card);
    });
  }

  // 6. Blogs section info & custom posts
  const blogsSec = document.getElementById('blogs');
  if (blogsSec && config.blogs) {
    const heading = blogsSec.querySelector('h2');
    const desc = blogsSec.querySelector('p');
    if (heading) heading.textContent = config.blogs.title || 'Blogs & Gists';
    if (desc) desc.textContent = config.blogs.description || '';
  }

  // 6b. Contact, Cookie Banner, Privacy Modal, Footer
  if (config.contact) {
    const cHead = document.getElementById('contactHeading');
    if (cHead && config.contact.heading) cHead.textContent = config.contact.heading;
    const rLab = document.getElementById('resumeLabel');
    if (rLab && config.contact.resumeLabel) rLab.textContent = config.contact.resumeLabel;
  }

  if (config.cookieBanner) {
    const cbTitle = document.getElementById('cookieBannerTitle');
    const cbMsg = document.getElementById('cookieBannerMsg');
    const cbAcc = document.getElementById('cookieAccept');
    const cbDec = document.getElementById('cookieDecline');
    if (cbTitle && config.cookieBanner.title) cbTitle.textContent = config.cookieBanner.title;
    if (cbMsg && config.cookieBanner.message) cbMsg.textContent = config.cookieBanner.message;
    if (cbAcc && config.cookieBanner.acceptText) cbAcc.textContent = config.cookieBanner.acceptText;
    if (cbDec && config.cookieBanner.declineText) cbDec.textContent = config.cookieBanner.declineText;
    if (config.cookieBanner.enabled === false && cookieBanner) {
      cookieBanner.classList.remove('show');
      document.body.classList.remove('cookie-visible');
    }
  }

  if (config.privacy) {
    const pTitle = document.getElementById('privacyModalTitle');
    const pBody = document.getElementById('privacyModalBody');
    if (pTitle && config.privacy.title) pTitle.textContent = config.privacy.title;
    if (pBody) {
      const paras = (config.privacy.privacyParagraphs || []).map(t =>
        `<p style="margin-bottom:16px;color:var(--muted);">${escapeHtml(t)}</p>`
      ).join('');
      pBody.innerHTML = `
        <h3 style="margin-bottom:12px;color:var(--text);">${escapeHtml(config.privacy.privacyHeading || 'Privacy Policy')}</h3>
        ${paras}
        <hr style="border:none;border-top:1px solid var(--border);margin:24px 0;">
        <h3 style="margin-bottom:12px;color:var(--text);">${escapeHtml(config.privacy.disclaimerHeading || 'Disclaimer')}</h3>
        <p style="margin-bottom:16px;color:var(--muted);">${escapeHtml(config.privacy.disclaimerText || '')}</p>
      `;
    }
  }

  if (config.footer) {
    const fNav = document.getElementById('footerNav');
    const fCopy = document.getElementById('footerCopyright');
    if (fCopy && config.footer.copyrightText) fCopy.textContent = config.footer.copyrightText;
    if (fNav) {
      const links = (config.footer.links || []).map(l => `<a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a>`);
      if (config.footer.showPrivacyLink !== false) {
        links.push('<a href="#" onclick="openPrivacyModal(); return false;">Privacy Policy &amp; Disclaimer</a>');
      }
      fNav.innerHTML = links.join(' • ');
    }
  }

  // 7. AdSense placement visibility
  adPlacements = document.querySelectorAll('.ad-placement');
  if (adPlacements && config.adsense) {
    adPlacements.forEach(ad => {
      ad.style.display = config.adsense.showPlacements ? 'flex' : 'none';
      if (config.adsense.showPlacements && config.adsense.clientId) {
        const ins = ad.querySelector('ins.adsbygoogle');
        if (ins) {
          ins.setAttribute('data-ad-client', config.adsense.clientId);
          if (ad.id === 'adTopPlacement' && config.adsense.topSlotId) {
            ins.setAttribute('data-ad-slot', config.adsense.topSlotId);
          }
          if (ad.id === 'adSidebarPlacement' && config.adsense.sidebarSlotId) {
            ins.setAttribute('data-ad-slot', config.adsense.sidebarSlotId);
          }
        }
      }
    });
    initAdSenseCollapse();
  }

  // Refresh resume attributes
  updateResumeUI();

  // Load custom posts + public gists only after final config fetch (or on initial if needed)
  if (isRemoteHydration) {
    renderBlogsAndGists(config);
    loadCustomAds(config);
  }
}

const recordedAdImpressions = new Set();

function getBackendBaseUrl(config) {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('api');
    if (fromQuery) return fromQuery.trim().replace(/\/+$/, '');
    const stored = localStorage.getItem('portfolio_api_base');
    if (stored && stored.trim()) return stored.trim().replace(/\/+$/, '');
  } catch (e) {}
  return (config?.apiBaseUrl || '').trim().replace(/\/+$/, '');
}

function isStaticOnlyHost(backendBase) {
  if (backendBase) return false;
  try {
    return window.location.hostname.endsWith('github.io');
  } catch (e) {
    return false;
  }
}

async function loadCustomAds(config) {
  const topSlot = document.getElementById('customAdTop');
  const sideSlot = document.getElementById('customAdSidebar');
  const cfg = config.customAds || {};
  const backendBase = getBackendBaseUrl(config);

  if (!cfg.enabled || isStaticOnlyHost(backendBase)) {
    if (topSlot) topSlot.style.display = 'none';
    if (sideSlot) sideSlot.style.display = 'none';
    return;
  }

  try {
    const placement = encodeURIComponent(cfg.placement || 'website');
    const res = await fetch(`${backendBase}/api/ads/serve?placement=${placement}`);
    if (!res.ok) return;
    const data = await res.json();
    const ads = Array.isArray(data.ads) ? data.ads : [];
    if (!data.enabled || ads.length === 0) {
      if (topSlot) topSlot.style.display = 'none';
      if (sideSlot) sideSlot.style.display = 'none';
      return;
    }

    const label = escapeHtml(cfg.label || 'Sponsored');
    const renderMedia = (ad) => {
      if (ad.image_url) {
        return `<img class="custom-ad-media" src="${escapeHtml(ad.image_url)}" alt="${escapeHtml(ad.title || 'Ad')}" loading="lazy">`;
      }
      const creatives = Array.isArray(ad.creatives) ? ad.creatives : [];
      const imgCreative = creatives.find(c => c.type === 'image' && c.url);
      if (imgCreative) {
        return `<img class="custom-ad-media" src="${escapeHtml(imgCreative.url)}" alt="${escapeHtml(ad.title || 'Ad')}" loading="lazy">`;
      }
      const vidCreative = creatives.find(c => c.type === 'video' && c.url);
      if (vidCreative) {
        return `<video class="custom-ad-media" src="${escapeHtml(vidCreative.url)}" autoplay muted loop playsinline></video>`;
      }
      return '';
    };
    const renderAdCard = (ad, isTop) => {
      const targetUrl = escapeHtml(ad.short_url || ad.target_url || '#');
      const imgHtml = renderMedia(ad);
      const ctaText = escapeHtml(ad.cta_text || 'Learn More');
      if (isTop) {
        return `
          <div class="custom-ad-top-inner">
            <div style="display:flex;align-items:center;gap:14px;flex:1;min-width:220px;">
              ${imgHtml}
              <div>
                <span class="custom-ad-badge">${label}</span>
                <div class="custom-ad-title">${escapeHtml(ad.title || '')}</div>
                <div class="custom-ad-desc">${escapeHtml(ad.description || '')}</div>
              </div>
            </div>
            <a class="custom-ad-cta" href="${targetUrl}" target="_blank" rel="noopener noreferrer sponsored">${ctaText}</a>
          </div>
        `;
      }
      return `
        <div>
          <span class="custom-ad-badge">${label}</span>
          ${imgHtml}
          <div class="custom-ad-title">${escapeHtml(ad.title || '')}</div>
          <div class="custom-ad-desc" style="margin-bottom:12px;">${escapeHtml(ad.description || '')}</div>
          <a class="custom-ad-cta" style="width:100%;" href="${targetUrl}" target="_blank" rel="noopener noreferrer sponsored">${ctaText}</a>
        </div>
      `;
    };

    const recordImpression = (adId) => {
      if (!adId || recordedAdImpressions.has(adId)) return;
      recordedAdImpressions.add(adId);
      fetch(`${backendBase}/api/ads/${encodeURIComponent(adId)}/impression`, { method: 'POST' }).catch(() => {});
    };

    if (topSlot && cfg.showTopBanner !== false) {
      const topAd = ads[0];
      topSlot.innerHTML = renderAdCard(topAd, true);
      topSlot.style.display = 'block';
      recordImpression(topAd.id);
    } else if (topSlot) {
      topSlot.style.display = 'none';
    }

    if (sideSlot && cfg.showSidebarCard !== false) {
      const sideAd = ads[1] || ads[0];
      sideSlot.innerHTML = renderAdCard(sideAd, false);
      sideSlot.style.display = 'block';
      recordImpression(sideAd.id);
    } else if (sideSlot) {
      sideSlot.style.display = 'none';
    }
  } catch (e) {
    if (topSlot) topSlot.style.display = 'none';
    if (sideSlot) sideSlot.style.display = 'none';
  }
}

function renderBlogsAndGists(config) {
  gistsContainer = document.getElementById('gistsContainer');
  if (!gistsContainer) return;
  gistsContainer.innerHTML = '';

  const customPosts = Array.isArray(config.blogs?.customPosts) ? config.blogs.customPosts : [];
  customPosts.forEach(post => {
    const card = document.createElement('div');
    card.style.background = 'var(--panel)';
    card.style.border = '1px solid var(--border)';
    card.style.padding = '14px';
    card.style.borderRadius = 'var(--radius-md)';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
        <strong><a href="${escapeHtml(post.url || '#')}" target="_blank" rel="noopener noreferrer">${escapeHtml(post.title || 'Untitled Post')}</a></strong>
        ${post.date ? `<span style="color:var(--muted);font-size:0.85rem;">${escapeHtml(post.date)}</span>` : ''}
      </div>
      <div style="color:var(--muted);font-size:0.95rem;">${escapeHtml(post.summary || '')}</div>
    `;
    gistsContainer.appendChild(card);
  });

  if (config.blogs?.showGithubGists !== false) {
    loadGists(config.profile?.gitHubUser, customPosts.length > 0);
  }
}

/* =========== INITIALIZATION ENTRY POINT =========== */
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  updateTime();
  setInterval(updateTime, 60000);
  initProfilePanel();
  initTerminal();
  initChat();
  initResume();
  initProjectSearch();
  initCookieConsent();

  const privacyBackdrop = document.getElementById('privacyBackdrop');
  if (privacyBackdrop) {
    privacyBackdrop.addEventListener('click', (ev) => {
      if (ev.target === privacyBackdrop) closePrivacyModal();
    });
  }

  // Hydrate page with default config first
  hydratePage(activeConfig, false);

  // Fetch dynamic config from Python + MongoDB Atlas API, with config.json fallback
  let hydrated = false;
  const initialBackendBase = getBackendBaseUrl(activeConfig);
  if (!isStaticOnlyHost(initialBackendBase)) {
    try {
      const apiRes = await fetch(`${initialBackendBase}/api/config`);
      if (apiRes.ok) {
        const payload = await apiRes.json();
        if (payload && payload.config) {
          activeConfig = { ...DEFAULT_CONFIG, ...payload.config };
          hydratePage(activeConfig, true);
          hydrated = true;
          console.log(`Page hydrated from /api/config (source: ${payload.source})`);
        }
      }
    } catch (e) {
      console.log('API /api/config unavailable, trying config.json fallback.');
    }
  }

  if (!hydrated) {
    try {
      const res = await fetch('./config.json');
      if (res.ok) {
        const fetched = await res.json();
        activeConfig = { ...DEFAULT_CONFIG, ...fetched };
        const cfgBackend = getBackendBaseUrl(activeConfig);
        if (cfgBackend && cfgBackend !== initialBackendBase) {
          try {
            const remoteRes = await fetch(`${cfgBackend}/api/config`);
            if (remoteRes.ok) {
              const payload = await remoteRes.json();
              if (payload && payload.config) {
                activeConfig = { ...DEFAULT_CONFIG, ...payload.config };
                console.log(`Page hydrated from remote ${cfgBackend}/api/config`);
              }
            }
          } catch (e) {}
        }
        hydratePage(activeConfig, true);
        hydrated = true;
        console.log('Page hydrated from config.json');
      }
    } catch (e) {
      console.log('Unable to fetch config.json. Working with default configuration preset.');
      renderBlogsAndGists(activeConfig);
    }
  }

  // Initialize GSAP ScrollTrigger animations after final hydration
  setTimeout(initAnimations, 100);
});

/* =========== HTML ESCAPE HELPER =========== */
function escapeHtml(s) {
  if (!s) return '';
  return String(s).replace(/[&<>"'`=\/]/g, function(c) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
      '/': '&#x2F;',
      '`': '&#x60;',
      '=': '&#x3D;'
    }[c];
  });
}

/* =========== GSAP SCROLLTRIGGER & WOW ANIMATIONS =========== */
function initAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  // Register ScrollTrigger plugin
  gsap.registerPlugin(ScrollTrigger);

  // 1. Initial Page Load Entry Animations
  //    Use autoAlpha (opacity+visibility) so elements are invisible before animating in
  gsap.fromTo('.notch-inner',
    { y: -60, autoAlpha: 0 },
    { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out' }
  );

  // Animate sidebar elements — but ONLY those that exist and are NOT the profile panel
  gsap.fromTo('.terminal.resizable, .quick-links-card',
    { x: 40, autoAlpha: 0 },
    { x: 0, autoAlpha: 1, duration: 0.8, delay: 0.35, stagger: 0.15, ease: 'power3.out' }
  );

  // 2. Scroll-triggered reveals for all content sections (About, Blogs, Contact)
  gsap.utils.toArray('.content-section').forEach(section => {
    gsap.fromTo(section,
      { y: 40, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 88%',
          toggleActions: 'play none none none'
        }
      }
    );
  });

  // 3. Projects section heading & search bar reveal
  const projectsHeadEls = document.querySelectorAll('section.projects .section-title, section.projects .projects-search');
  if (projectsHeadEls.length) {
    gsap.fromTo(projectsHeadEls,
      { y: 25, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: 'section.projects',
          start: 'top 88%',
          toggleActions: 'play none none none'
        }
      }
    );
  }

  // 4. Project cards — use onEnter callback to query freshly added DOM nodes
  ScrollTrigger.create({
    trigger: '.project-list',
    start: 'top 88%',
    toggleActions: 'play none none none',
    onEnter: () => {
      const cards = document.querySelectorAll('.project-card');
      if (cards.length) {
        gsap.fromTo(cards,
          { y: 40, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.07, ease: 'power2.out' }
        );
      }
    }
  });

  // Refresh ScrollTrigger after all elements are registered
  ScrollTrigger.refresh();
}

/* =========== ADSENSE AUTO-COLLAPSE MONITOR =========== */
function initAdSenseCollapse() {
  const adUnits = document.querySelectorAll('.ad-placement');
  if (!adUnits.length) return;

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes' && mutation.attributeName === 'data-ad-status') {
        const ins = mutation.target;
        const parent = ins.closest('.ad-placement');
        if (parent) {
          const status = ins.getAttribute('data-ad-status');
          if (status === 'filled') {
            parent.style.setProperty('display', 'flex', 'important');
          } else {
            parent.style.setProperty('display', 'none', 'important');
          }
        }
      }
    });
  });

  adUnits.forEach(unit => {
    const ins = unit.querySelector('ins.adsbygoogle');
    if (ins) {
      observer.observe(ins, { attributes: true });
    }
  });

  // Timeout check: Hide if not successfully filled after 2.5s (blocked or localhost)
  setTimeout(() => {
    adUnits.forEach(unit => {
      const ins = unit.querySelector('ins.adsbygoogle');
      if (ins) {
        const status = ins.getAttribute('data-ad-status');
        if (status !== 'filled') {
          unit.style.setProperty('display', 'none', 'important');
        }
      } else {
        unit.style.setProperty('display', 'none', 'important');
      }
    });
  }, 2500);
}

