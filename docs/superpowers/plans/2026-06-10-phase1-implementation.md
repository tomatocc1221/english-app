# 英语学习 App Phase 1 实施方案

> **For agentic workers:** 使用 subagent-driven-development 或 executing-plans 按任务逐步执行。每步使用 `- [ ]` 复选框跟踪。

**Goal:** 构建一个功能完整的 PWA 英语口语训练 App，包含影子跟读、影视跟读、自言语、场景卡、词库、每日计划七大模块

**Architecture:** 纯前端 SPA，HTML 单入口 + 模块化 JS。IndexedDB 存储用户数据，Web Speech API 驱动语音输入输出，Service Worker 实现离线。底部 5 个 Tab 导航，每个 Tab 对应一个主页面。所有数据本地存储，无需后端。

**Tech Stack:** HTML5 + CSS3 + Vanilla JS (ES6+) + Web Speech API + IndexedDB + Service Worker

**Target files (22 files):**
```
index.html, manifest.json, sw.js,
css/main.css,
js/app.js, js/db.js, js/store.js, js/speech.js, js/utils.js,
js/components/navbar.js, js/components/xp-bar.js, js/components/badge.js,
js/modules/today.js, js/modules/shadowing.js, js/modules/movie.js,
js/modules/selftalk.js, js/modules/scenes.js, js/modules/vocab.js,
js/modules/profile.js, js/modules/achievements.js,
js/data/content.js, js/data/scenes.js, js/data/prompts.js, js/data/achievements.js
```

---

## Task 0: 项目脚手架与基础 CSS

**Files:**
- Create: `index.html`, `manifest.json`, `css/main.css`

### Step 0.1: 创建 HTML 入口 + PWA manifest

```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no, viewport-fit=cover">
  <meta name="theme-color" content="#0f172a">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <link rel="manifest" href="manifest.json">
  <link rel="stylesheet" href="css/main.css">
  <title>英语流利说</title>
</head>
<body>
  <div id="app">
    <main id="view"></main>
    <nav id="navbar" class="navbar"></nav>
  </div>
  <div id="toast" class="toast"></div>
  <script type="module" src="js/app.js"></script>
</body>
</html>
```

```json
// manifest.json
{
  "name": "英语流利说",
  "short_name": "流利说",
  "start_url": ".",
  "display": "standalone",
  "background_color": "#0f172a",
  "theme_color": "#0f172a",
  "icons": [
    { "src": "assets/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "assets/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

### Step 0.2: 创建全局 CSS（暗色主题 + CSS 变量 + 基础组件样式）

```css
/* css/main.css */
:root {
  --bg: #0f172a;
  --bg-card: #1e293b;
  --bg-input: #334155;
  --text: #e2e8f0;
  --text-dim: #94a3b8;
  --text-muted: #64748b;
  --accent: #3b82f6;
  --accent-hover: #2563eb;
  --green: #10b981;
  --orange: #f59e0b;
  --red: #ef4444;
  --purple: #8b5cf6;
  --pink: #ec4899;
  --radius: 12px;
  --radius-sm: 8px;
  --radius-lg: 16px;
  --shadow: 0 4px 24px rgba(0,0,0,0.3);
  --font: system-ui, -apple-system, sans-serif;
  --nav-height: 64px;
  --safe-bottom: env(safe-area-inset-bottom, 0px);
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { font-size: 16px; -webkit-tap-highlight-color: transparent; }
body {
  font-family: var(--font);
  background: var(--bg);
  color: var(--text);
  min-height: 100dvh;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}
#app {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}
#view { flex: 1; overflow-y: auto; padding: 20px 16px; padding-bottom: calc(var(--nav-height) + var(--safe-bottom) + 16px); }

/* Cards */
.card {
  background: var(--bg-card);
  border-radius: var(--radius);
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: var(--shadow);
}
.card-header { font-size: 14px; font-weight: 600; margin-bottom: 8px; }

/* Buttons */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  padding: 10px 20px; border-radius: var(--radius-sm); border: none;
  font-size: 14px; font-weight: 600; cursor: pointer; transition: all .2s;
}
.btn-primary { background: var(--accent); color: white; }
.btn-primary:active { background: var(--accent-hover); transform: scale(0.97); }
.btn-outline { background: transparent; border: 1px solid var(--bg-input); color: var(--text); }
.btn-success { background: var(--green); color: white; }
.btn-warning { background: var(--orange); color: #0f172a; }
.btn-block { width: 100%; }
.btn-lg { padding: 14px 28px; font-size: 16px; }
.btn:disabled { opacity: 0.4; pointer-events: none; }

/* Tags */
.tag {
  display: inline-block; padding: 4px 10px; border-radius: 20px;
  font-size: 11px; font-weight: 600;
}
.tag-blue { background: rgba(59,130,246,0.2); color: #60a5fa; }
.tag-green { background: rgba(16,185,129,0.2); color: #34d399; }
.tag-orange { background: rgba(245,158,11,0.2); color: #fbbf24; }
.tag-purple { background: rgba(139,92,246,0.2); color: #a78bfa; }

/* Progress bar */
.progress { height: 6px; background: var(--bg-input); border-radius: 3px; overflow: hidden; }
.progress-fill { height: 100%; border-radius: 3px; transition: width 0.5s; }
.progress-fill.blue { background: linear-gradient(90deg, var(--accent), #6366f1); }
.progress-fill.orange { background: linear-gradient(90deg, var(--orange), var(--red)); }
.progress-fill.green { background: linear-gradient(90deg, var(--green), #34d399); }

/* Toast */
.toast {
  position: fixed; bottom: 100px; left: 50%; transform: translateX(-50%) translateY(20px);
  background: var(--bg-card); color: var(--text); padding: 12px 24px;
  border-radius: var(--radius); font-size: 14px; font-weight: 600;
  box-shadow: var(--shadow); opacity: 0; transition: all 0.3s; pointer-events: none; z-index: 1000;
}
.toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

/* Page title */
.page-title { font-size: 22px; font-weight: 800; margin-bottom: 4px; }
.page-subtitle { font-size: 13px; color: var(--text-dim); margin-bottom: 20px; }

/* Segments / tabs */
.segment-bar { display: flex; background: var(--bg-card); border-radius: var(--radius-sm); padding: 4px; margin-bottom: 16px; }
.segment-item { flex: 1; text-align: center; padding: 8px 12px; border-radius: 6px; font-size: 13px; font-weight: 600; color: var(--text-dim); cursor: pointer; transition: all .2s; }
.segment-item.active { background: var(--accent); color: white; }

/* Empty state */
.empty-state { text-align: center; padding: 40px 20px; color: var(--text-muted); }
.empty-state .icon { font-size: 48px; margin-bottom: 12px; }

/* Recording pulse animation */
@keyframes pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.4); } 50% { box-shadow: 0 0 0 16px rgba(239,68,68,0); } }
.recording { animation: pulse 2s infinite; }

/* Modal overlay */
.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex;
  align-items: center; justify-content: center; z-index: 100; padding: 20px;
}
.modal {
  background: var(--bg-card); border-radius: var(--radius-lg); padding: 24px;
  width: 100%; max-width: 360px; box-shadow: var(--shadow);
}
.modal h3 { margin-bottom: 12px; }

/* Utility */
.flex { display: flex; }
.flex-col { flex-direction: column; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }
.gap-8 { gap: 8px; }
.gap-12 { gap: 12px; }
.gap-16 { gap: 16px; }
.mt-8 { margin-top: 8px; }
.mt-16 { margin-top: 16px; }
.mb-8 { margin-bottom: 8px; }
.mb-16 { margin-bottom: 16px; }
.text-center { text-align: center; }
.text-dim { color: var(--text-dim); }
.text-muted { color: var(--text-muted); }
.text-sm { font-size: 12px; }
.font-bold { font-weight: 700; }
```

### Step 0.3: 验证

```bash
echo "Open index.html in browser - should see empty dark page with no console errors"
```

---

## Task 1: 核心工具模块

**Files:**
- Create: `js/utils.js`, `js/db.js`, `js/store.js`, `js/speech.js`

### Step 1.1: 工具函数 `js/utils.js`

```js
// js/utils.js
export function $(sel, parent = document) { return parent.querySelector(sel); }
export function $$(sel, parent = document) { return [...parent.querySelectorAll(sel)]; }
export function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'className') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v);
    else e.setAttribute(k, v);
  });
  children.forEach(c => e.append(typeof c === 'string' ? document.createTextNode(c) : c));
  return e;
}

export function today() { return new Date().toISOString().slice(0, 10); }
export function daysBetween(d1, d2) { return Math.round((new Date(d2) - new Date(d1)) / 86400000); }

export function showToast(msg, duration = 2000) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timeout);
  t._timeout = setTimeout(() => t.classList.remove('show'), duration);
}

export function plural(n, word) { return n + ' ' + word + (n !== 1 ? 's' : ''); }

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
```

### Step 1.2: IndexedDB 封装 `js/db.js`

```js
// js/db.js
const DB_NAME = 'english_app';
const DB_VER = 1;

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('records')) {
        const store = db.createObjectStore('records', { keyPath: 'id' });
        store.createIndex('type', 'type', { unique: false });
        store.createIndex('date', 'date', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function put(record) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', 'readwrite');
    tx.objectStore('records').put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAll(type = null) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', 'readonly');
    const store = tx.objectStore('records');
    const req = type ? store.index('type').getAll(type) : store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getByDate(date) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', 'readonly');
    const req = tx.objectStore('records').index('date').getAll(date);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function remove(id) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', 'readwrite');
    tx.objectStore('records').delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
```

### Step 1.3: 状态管理 `js/store.js`

```js
// js/store.js
const STORE_KEY = 'english_app_state';

const defaults = {
  xp: 0,
  level: 1,
  streak: 0,
  lastStudyDate: null,
  totalMinutes: 0,
  totalSentences: 0,
  selftalkCount: 0,
  movieCount: 0,
  vocabCount: 0,
  badges: [],
};

function load() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORE_KEY)) }; }
  catch { return { ...defaults }; }
}

function save(state) { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

let state = load();

export function getState() { return { ...state }; }

export function update(patch) {
  state = { ...state, ...patch };
  save(state);
}

export function addXP(amount) {
  state.xp += amount;
  const newLevel = Math.floor(state.xp / 1000) + 1;
  const leveledUp = newLevel > state.level;
  state.level = newLevel;
  save(state);
  return { xp: state.xp, level: state.level, leveledUp };
}

export function addStudyMinutes(minutes) {
  state.totalMinutes += minutes;
  state.lastStudyDate = new Date().toISOString().slice(0, 10);
  save(state);
}

const LEVEL_NAMES = [
  '英语小白', '开口新手', '发音练习生', '勇敢开口者', '初级交流者',
  '日常对话者', '社交达人', '旅行通', '流利表达者', '深度讨论者',
  '辩论选手', '演讲达人', '母语思维者', '文化交流者', '英语大师',
  '语言艺术家', '国际公民', '沟通领袖', '英语传奇', '双语王者'
];

export function getLevelName(level) { return LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)]; }
export function getXPForNextLevel(level) { return level * 1000; }
```

### Step 1.4: 语音 API 封装 `js/speech.js`

```js
// js/speech.js

// TTS
export function speak(text, rate = 1) {
  return new Promise((resolve) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = rate;
    u.onend = resolve;
    u.onerror = resolve;
    window.speechSynthesis.speak(u);
  });
}

// STT
export function startRecognition(lang = 'en-US') {
  return new Promise((resolve, reject) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return reject(new Error('Speech recognition not supported'));
    const rec = new SpeechRecognition();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => resolve(e.results[0][0].transcript);
    rec.onerror = (e) => reject(e.error);
    rec.start();
  });
}

// MediaRecorder for recording user voice
export function startRecording() {
  return navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
    const mr = new MediaRecorder(stream);
    const chunks = [];
    mr.ondataavailable = (e) => chunks.push(e.data);
    const stop = () => new Promise(resolve => {
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        resolve(new Blob(chunks, { type: 'audio/webm' }));
      };
      mr.stop();
    });
    mr.start();
    return { recorder: mr, stop };
  });
}

export function playAudio(blob) {
  return new Promise(resolve => {
    const url = URL.createObjectURL(blob);
    const a = new Audio(url);
    a.onended = () => { URL.revokeObjectURL(url); resolve(); };
    a.play();
  });
}
```

### Step 1.5: 验证

```bash
echo "Create all 4 files, check browser console for any import errors"
```

---

## Task 2: 导航系统

**Files:**
- Create: `js/components/navbar.js`, `js/app.js`

### Step 2.1: 底部导航栏 `js/components/navbar.js`

```js
// js/components/navbar.js
import { $, el } from '../utils.js';

const tabs = [
  { id: 'today', icon: '🏠', label: '今日' },
  { id: 'shadowing', icon: '🎙️', label: '跟读' },
  { id: 'selftalk', icon: '💬', label: '自言语' },
  { id: 'vocab', icon: '📚', label: '词库' },
  { id: 'profile', icon: '👤', label: '我的' },
];

let currentTab = 'today';
let onChange = null;

export function render(onTabChange) {
  onChange = onTabChange;
  const nav = $('#navbar');
  nav.innerHTML = '';
  nav.style.cssText = `
    display:flex; justify-content:space-around; align-items:center;
    position:fixed; bottom:0; left:50%; transform:translateX(-50%);
    width:100%; max-width:480px; height:var(--nav-height);
    background:var(--bg); border-top:1px solid var(--bg-card);
    padding-bottom:var(--safe-bottom); z-index:50;
  `;
  tabs.forEach(t => {
    const item = el('div', {
      className: 'nav-item',
      onclick: () => switchTab(t.id),
      'data-tab': t.id
    }, el('div', { style: 'font-size:20px' }, t.icon),
      el('div', { style: `font-size:10px;color:${currentTab === t.id ? 'var(--accent)' : 'var(--text-muted)'}` }, t.label));
    item.style.cssText = 'text-align:center;cursor:pointer;padding:4px 12px;transition:all .2s';
    if (currentTab === t.id) {
      item.querySelector('div:first-child').style.transform = 'scale(1.15)';
    }
    nav.appendChild(item);
  });
}

export function switchTab(id) {
  currentTab = id;
  render(onChange);
  if (onChange) onChange(id);
}

export function getCurrentTab() { return currentTab; }
```

### Step 2.2: App 入口 `js/app.js`

```js
// js/app.js
import { switchTab } from './components/navbar.js';
import { renderToday } from './modules/today.js';
import { renderShadowing } from './modules/shadowing.js';
import { renderSelftalk } from './modules/selftalk.js';
import { renderVocab } from './modules/vocab.js';
import { renderProfile } from './modules/profile.js';

const view = document.getElementById('view');

const pages = {
  today: renderToday,
  shadowing: renderShadowing,
  selftalk: renderSelftalk,
  vocab: renderVocab,
  profile: renderProfile,
};

function navigate(tabId) {
  view.innerHTML = '';
  const renderFn = pages[tabId];
  if (renderFn) renderFn(view);
}

// Init
switchTab('today');
navigate('today');

// Set up nav callback after navbar module is loaded
// (navbar.js exports set switchTab which we wrap)
import('./components/navbar.js').then(m => {
  const originalSwitch = m.switchTab;
  m.switchTab = (id) => { originalSwitch(id); navigate(id); };
  // Re-render to wire up
  m.render((id) => navigate(id));
});
```

等等，上面的 app.js 逻辑有循环依赖问题。让我重写：

```js
// js/app.js
import { render as renderNav } from './components/navbar.js';
import { renderToday } from './modules/today.js';
import { renderShadowing } from './modules/shadowing.js';
import { renderSelftalk } from './modules/selftalk.js';
import { renderVocab } from './modules/vocab.js';
import { renderProfile } from './modules/profile.js';

const view = document.getElementById('view');

const pages = { today: renderToday, shadowing: renderShadowing, selftalk: renderSelftalk, vocab: renderVocab, profile: renderProfile };

function navigate(tabId) {
  view.innerHTML = '';
  const fn = pages[tabId];
  if (fn) fn(view);
}

renderNav(navigate);
navigate('today');
```

### Step 2.3: 验证

```bash
echo "Open index.html - should see navbar at bottom, click tabs to see view change"
```

---

## Task 3: 内置数据

**Files:**
- Create: `js/data/content.js`, `js/data/scenes.js`, `js/data/prompts.js`, `js/data/achievements.js`

### Step 3.1: 影子跟读内容 `js/data/content.js`

```js
// js/data/content.js — L1-L3 跟读内容
export const shadowingContent = [
  // L1 - 入门 (短句，日常)
  { id: 's1', level: 1, scene: 'daily', title: '自我介绍', text: "Hi, my name is John. Nice to meet you.", translation: "你好，我叫约翰。很高兴认识你。", keywords: ['nice to meet you'], audioText: "Hi, my name is John. Nice to meet you." },
  { id: 's2', level: 1, scene: 'daily', title: '问候', text: "Good morning! How are you today?", translation: "早上好！你今天怎么样？", keywords: ['good morning', 'how are you'], audioText: "Good morning! How are you today?" },
  { id: 's3', level: 1, scene: 'daily', title: '道别', text: "See you later. Have a nice day!", translation: "待会见。祝你有美好的一天！", keywords: ['see you later', 'have a nice day'], audioText: "See you later. Have a nice day!" },
  { id: 's4', level: 1, scene: 'travel', title: '问路', text: "Excuse me, where is the nearest subway station?", translation: "打扰一下，最近的地铁站在哪里？", keywords: ['excuse me', 'nearest', 'subway station'], audioText: "Excuse me, where is the nearest subway station?" },
  { id: 's5', level: 1, scene: 'travel', title: '打车', text: "Could you take me to the airport, please?", translation: "请送我去机场好吗？", keywords: ['take me to', 'airport'], audioText: "Could you take me to the airport, please?" },

  // L2 - 进阶 (中等长度，日常生活+社交)
  { id: 's6', level: 2, scene: 'daily', title: '点餐', text: "I'd like to order a coffee and a sandwich, please. Could I have that to go?", translation: "我想点一杯咖啡和一个三明治。可以打包吗？", keywords: ['order', 'to go'], audioText: "I'd like to order a coffee and a sandwich, please. Could I have that to go?" },
  { id: 's7', level: 2, scene: 'social', title: '相约', text: "Hey, do you want to grab lunch together this weekend? I know a great place nearby.", translation: "嘿，这周末一起吃午饭吗？我知道附近有个好地方。", keywords: ['grab lunch', 'weekend', 'nearby'], audioText: "Hey, do you want to grab lunch together this weekend? I know a great place nearby." },
  { id: 's8', level: 2, scene: 'social', title: '赞美', text: "I really like your outfit! Where did you get it?", translation: "我很喜欢你的穿搭！在哪里买的？", keywords: ['outfit'], audioText: "I really like your outfit! Where did you get it?" },
  { id: 's9', level: 2, scene: 'travel', title: '酒店入住', text: "I have a reservation under the name of Smith. I'd like to check in, please.", translation: "我用史密斯的名字预订了。我想办理入住。", keywords: ['reservation', 'check in'], audioText: "I have a reservation under the name of Smith. I'd like to check in, please." },
  { id: 's10', level: 2, scene: 'work', title: '自我介绍(工作)', text: "I work as a software developer. I've been in this field for about three years.", translation: "我是一名软件开发者。我在这个领域工作了大约三年。", keywords: ['software developer', 'in this field'], audioText: "I work as a software developer. I've been in this field for about three years." },

  // L3 - 中级 (复合句，观点表达)
  { id: 's11', level: 3, scene: 'social', title: '表达观点', text: "I think learning a new language opens up so many opportunities. You get to experience different cultures and meet interesting people.", translation: "我认为学习一门新语言能打开许多机会。你能体验不同的文化，结识有趣的人。", keywords: ['opens up', 'opportunities', 'experience'], audioText: "I think learning a new language opens up so many opportunities. You get to experience different cultures and meet interesting people." },
  { id: 's12', level: 3, scene: 'work', title: '开会', text: "Let's go over the project timeline. We need to finalize the design by Friday and start development next Monday.", translation: "我们过一遍项目时间表。周五前要定稿设计，下周一启动开发。", keywords: ['go over', 'timeline', 'finalize'], audioText: "Let's go over the project timeline. We need to finalize the design by Friday and start development next Monday." },
  { id: 's13', level: 3, scene: 'travel', title: '购物', text: "I'm looking for a gift for my friend. Do you have any recommendations? Something around fifty dollars would be great.", translation: "我在给朋友找礼物。你有什么推荐吗？大概五十美元左右的就行。", keywords: ['looking for', 'recommendations', 'around'], audioText: "I'm looking for a gift for my friend. Do you have any recommendations? Something around fifty dollars would be great." },
  { id: 's14', level: 3, scene: 'daily', title: '看病', text: "I've been feeling a bit under the weather lately. I think I might need to see a doctor.", translation: "我最近有点不舒服。我觉得可能需要去看医生。", keywords: ['under the weather', 'see a doctor'], audioText: "I've been feeling a bit under the weather lately. I think I might need to see a doctor." },
  { id: 's15', level: 3, scene: 'social', title: '推荐', text: "If you're into sci-fi movies, you should definitely check out the new one that just came out. The special effects are amazing.", translation: "如果你喜欢科幻电影，一定要看看刚上映的那部新片。特效太棒了。", keywords: ['sci-fi', 'check out', 'came out', 'special effects'], audioText: "If you're into sci-fi movies, you should definitely check out the new one that just came out. The special effects are amazing." },
];

export function getContentByLevel(level) { return shadowingContent.filter(c => c.level === level); }
export function getContentByScene(scene) { return shadowingContent.filter(c => c.scene === scene); }
export function getContentById(id) { return shadowingContent.find(c => c.id === id); }
export function getLevelLabels() { return { 1: '入门', 2: '进阶', 3: '中级', 4: '中高级', 5: '高级' }; }
```

### Step 3.2: 场景口语卡 `js/data/scenes.js`

```js
// js/data/scenes.js
export const sceneCards = [
  { id: 'sc1', scene: 'daily', title: '点咖啡', phrases: [
    { en: "I'd like a latte, please.", zh: "我要一杯拿铁。", keywords: ['latte'] },
    { en: "For here or to go?", zh: "在这里喝还是带走？", keywords: ['for here', 'to go'] },
    { en: "Can I get a medium one?", zh: "我要中杯的。", keywords: ['medium'] },
    { en: "How much is it?", zh: "多少钱？", keywords: [] },
    { en: "Keep the change.", zh: "不用找了。", keywords: ['keep the change'] },
  ]},
  { id: 'sc2', scene: 'daily', title: '餐厅点餐', phrases: [
    { en: "Table for two, please.", zh: "两位。", keywords: [] },
    { en: "What would you recommend?", zh: "你有什么推荐？", keywords: ['recommend'] },
    { en: "I'll have the steak, medium rare.", zh: "我要牛排，五分熟。", keywords: ['steak', 'medium rare'] },
    { en: "Can I get the bill, please?", zh: "买单。", keywords: ['bill'] },
    { en: "Is service charge included?", zh: "含服务费吗？", keywords: ['service charge'] },
  ]},
  { id: 'sc3', scene: 'travel', title: '酒店入住', phrases: [
    { en: "I'd like to check in.", zh: "我想办理入住。", keywords: ['check in'] },
    { en: "I have a reservation.", zh: "我有预订。", keywords: ['reservation'] },
    { en: "What time is breakfast?", zh: "早餐几点？", keywords: [] },
    { en: "Can I get a wake-up call at 7?", zh: "能7点叫醒我吗？", keywords: ['wake-up call'] },
    { en: "What time is checkout?", zh: "几点退房？", keywords: ['checkout'] },
  ]},
  { id: 'sc4', scene: 'travel', title: '问路', phrases: [
    { en: "How do I get to the museum?", zh: "去博物馆怎么走？", keywords: [] },
    { en: "Is it within walking distance?", zh: "走路能到吗？", keywords: ['within walking distance'] },
    { en: "Which bus goes to downtown?", zh: "哪路公交去市中心？", keywords: ['downtown'] },
    { en: "It's on the left.", zh: "在左边。", keywords: [] },
    { en: "How long does it take?", zh: "要多久？", keywords: [] },
  ]},
  { id: 'sc5', scene: 'social', title: '自我介绍', phrases: [
    { en: "Let me introduce myself.", zh: "让我介绍一下自己。", keywords: ['introduce'] },
    { en: "I'm originally from Beijing.", zh: "我来自北京。", keywords: ['originally'] },
    { en: "I've been learning English for two years.", zh: "我学英语两年了。", keywords: [] },
    { en: "What do you do for a living?", zh: "你是做什么工作的？", keywords: ['for a living'] },
    { en: "It was nice talking to you.", zh: "很高兴和你聊天。", keywords: [] },
  ]},
  { id: 'sc6', scene: 'social', title: '闲聊天气', phrases: [
    { en: "Beautiful day, isn't it?", zh: "天气真好，是吧？", keywords: [] },
    { en: "It's supposed to rain later.", zh: "据说待会要下雨。", keywords: ['supposed to'] },
    { en: "I can't stand this heat.", zh: "我受不了这热。", keywords: ["can't stand"] },
    { en: "It's freezing out there!", zh: "外面冷死了！", keywords: ['freezing'] },
    { en: "The weather has been crazy lately.", zh: "最近天气太疯了。", keywords: ['crazy', 'lately'] },
  ]},
  { id: 'sc7', scene: 'work', title: '电话沟通', phrases: [
    { en: "Could I speak to Mr. Wang, please?", zh: "请问王先生在吗？", keywords: [] },
    { en: "I'm calling about the meeting.", zh: "我打电话是关于会议的事。", keywords: ['calling about'] },
    { en: "Could you repeat that, please?", zh: "请再说一遍？", keywords: ['repeat'] },
    { en: "I'll get back to you soon.", zh: "我很快回复你。", keywords: ['get back to'] },
    { en: "Thanks for your time.", zh: "感谢你的时间。", keywords: [] },
  ]},
  { id: 'sc8', scene: 'work', title: '面试', phrases: [
    { en: "Tell me about yourself.", zh: "介绍一下你自己。", keywords: [] },
    { en: "I'm a team player.", zh: "我善于团队合作。", keywords: ['team player'] },
    { en: "What are my responsibilities?", zh: "我的职责是什么？", keywords: ['responsibilities'] },
    { en: "When can I start?", zh: "我什么时候可以开始？", keywords: [] },
    { en: "I look forward to hearing from you.", zh: "期待您的回复。", keywords: ['look forward to'] },
  ]},
];
```

### Step 3.3: 自言语提示 `js/data/prompts.js`

```js
// js/data/prompts.js
export const selfTalkPrompts = [
  // L1 - 简单描述
  { id: 'p1', level: 1, title: '描述你的早餐', hint: 'What did you eat? How did it taste?', prep: ['P: I had...', 'R: Because...', 'E: For example...'] },
  { id: 'p2', level: 1, title: '今天的计划', hint: 'What are you going to do today?', prep: ['P: Today I plan to...', 'R: I need to do this because...'] },
  { id: 'p3', level: 1, title: '介绍你的房间', hint: 'Describe what your room looks like.', prep: ['P: My room is...', 'E: There is a.../There are...'] },
  { id: 'p4', level: 1, title: '说说你的爱好', hint: 'What do you like to do in your free time? Why?', prep: ['P: I enjoy...', 'R: I like it because...'] },
  { id: 'p5', level: 1, title: '你的一天', hint: 'Walk through your typical day.', prep: ['P: My typical day starts with...', 'R: Then I...'] },

  // L2 - 观点表达
  { id: 'p6', level: 2, title: '最喜欢的季节', hint: 'Which season do you like best and why? Compare with another season.', prep: ['P: My favorite season is...', 'R: The main reason is...', 'E: Last summer/winter...'] },
  { id: 'p7', level: 2, title: '理想的工作', hint: 'What would your dream job be and why?', prep: ['P: My dream job would be...', 'R: Because...', 'E: If I had this job, I would...'] },
  { id: 'p8', level: 2, title: '手机依赖', hint: 'Do you think people spend too much time on phones?', prep: ['P: I think...', 'R: The reason I say this is...', 'E: For example...'] },
  { id: 'p9', level: 2, title: '养宠物', hint: 'Should everyone have a pet? Why or why not?', prep: ['P: In my opinion...', 'R: First of all...', 'E: My friend has a dog...'] },
  { id: 'p10', level: 2, title: '外卖 vs 做饭', hint: 'Which is better: ordering food or cooking at home?', prep: ['P: I prefer...', 'R: There are several reasons...', 'E: Last week...'] },

  // L3 - 深度讨论
  { id: 'p11', level: 3, title: '学英语最好的方法', hint: 'Based on your experience, what works best?', prep: ['P: The most effective way is...', 'R: Research shows...', 'E: In my own experience...'] },
  { id: 'p12', level: 3, title: '旅行的意义', hint: 'Why do people travel? What do they gain from it?', prep: ['P: Travel is important because...', 'R: It broadens...', 'E: When I went to...'] },
  { id: 'p13', level: 3, title: '线上 vs 线下社交', hint: 'Has technology changed how we make friends?', prep: ['P: I believe...', 'R: On one hand... On the other...', 'E: A good example is...'] },
  { id: 'p14', level: 3, title: '城市生活 vs 乡村生活', hint: 'Which is better and why?', prep: ['P: If I had to choose...', 'R: The biggest advantage is...', 'E: When I lived in...'] },
  { id: 'p15', level: 3, title: '未来的英语学习', hint: 'How will people learn languages in 10 years?', prep: ['P: I predict that...', 'R: Technology will...', 'E: Already we see...'] },
];
```

### Step 3.4: 成就定义 `js/data/achievements.js`

```js
// js/data/achievements.js
export const achievements = [
  { id: 'first_shadow', name: '初次开口', desc: '完成第一次影子跟读', icon: '🎙️', check: (s) => s.totalSentences >= 1 },
  { id: 'streak_3', name: '三日之约', desc: '连续学习 3 天', icon: '🔥', check: (s) => s.streak >= 3 },
  { id: 'streak_7', name: '一周坚持', desc: '连续学习 7 天', icon: '🔥', check: (s) => s.streak >= 7 },
  { id: 'streak_30', name: '月度王者', desc: '连续学习 30 天', icon: '👑', check: (s) => s.streak >= 30 },
  { id: 'sentences_50', name: '跟读新手', desc: '累计跟读 50 句', icon: '📖', check: (s) => s.totalSentences >= 50 },
  { id: 'sentences_200', name: '跟读达人', desc: '累计跟读 200 句', icon: '📚', check: (s) => s.totalSentences >= 200 },
  { id: 'minutes_100', name: '百分钟俱乐部', desc: '累计学习 100 分钟', icon: '⏱️', check: (s) => s.totalMinutes >= 100 },
  { id: 'minutes_500', name: '五百分钟修行', desc: '累计学习 500 分钟', icon: '🏃', check: (s) => s.totalMinutes >= 500 },
  { id: 'vocab_20', name: '词汇收集者', desc: '词库收集 20 个词', icon: '📝', check: (s) => s.vocabCount >= 20 },
  { id: 'vocab_100', name: '百词斩', desc: '词库收集 100 个词', icon: '💪', check: (s) => s.vocabCount >= 100 },
  { id: 'level_5', name: '初级交流者', desc: '升到 5 级', icon: '⭐', check: (s) => s.level >= 5 },
  { id: 'level_10', name: '流利表达者', desc: '升到 10 级', icon: '🌟', check: (s) => s.level >= 10 },
  { id: 'level_15', name: '英语大师', desc: '升到 15 级', icon: '💎', check: (s) => s.level >= 15 },
  { id: 'selftalk_10', name: '自言自语者', desc: '完成 10 次自言语', icon: '💬', check: (s) => s.selftalkCount >= 10 },
  { id: 'movie_5', name: '影迷学习者', desc: '完成 5 次影视跟读', icon: '🎬', check: (s) => s.movieCount >= 5 },
];
```

---

## Task 4: 今日 Tab（首页）

**Files:**
- Create: `js/components/xp-bar.js`, `js/modules/today.js`

### Step 4.1: XP 进度条组件 `js/components/xp-bar.js`

```js
// js/components/xp-bar.js
import { getState, getLevelName, getXPForNextLevel } from '../store.js';

export function renderXPBar() {
  const s = getState();
  const xpForNext = getXPForNextLevel(s.level);
  const pct = (s.xp % 1000) / 10; // percentage within current level
  return `
    <div class="card" style="background:linear-gradient(135deg, #1e293b, #1a2340)">
      <div class="flex justify-between items-center mb-8">
        <div>
          <div class="text-dim text-sm">⭐ 当前等级</div>
          <div style="font-size:28px;font-weight:800">Lv.${s.level}</div>
          <div style="font-size:13px;color:var(--orange)">"${getLevelName(s.level)}"</div>
        </div>
        <div style="text-align:right">
          <div class="text-dim text-sm">📊 经验值</div>
          <div style="font-size:20px;font-weight:700">${s.xp} <span style="font-size:12px;color:var(--text-dim)">XP</span></div>
          <div class="text-muted text-sm">距下一级 ${getXPForNextLevel(s.level) - s.xp} XP</div>
        </div>
      </div>
      <div class="progress"><div class="progress-fill orange" style="width:${pct}%"></div></div>
    </div>
  `;
}
```

### Step 4.2: 今日页面 `js/modules/today.js`

```js
// js/modules/today.js
import { getState } from '../store.js';
import { renderXPBar } from '../components/xp-bar.js';
import { $, today as todayStr } from '../utils.js';

export function renderToday(view) {
  const s = getState();
  view.innerHTML = `
    <div class="page-title">早上好，超哥 ☀️</div>
    <p class="page-subtitle">${todayStr()} · 坚持就是胜利</p>

    ${renderXPBar()}

    <!-- 连续打卡 -->
    <div class="card" style="background:linear-gradient(135deg, #f97316, #ef4444);color:white">
      <div style="font-size:13px;opacity:0.8">🔥 连续打卡</div>
      <div style="font-size:40px;font-weight:800">${s.streak} <span style="font-size:16px">天</span></div>
      ${s.streak >= 7 ? '<div style="font-size:13px;margin-top:4px">🎉 太棒了！继续保持！</div>' : '<div style="font-size:13px;margin-top:4px">再坚持 ' + (7 - s.streak) + ' 天解锁7天成就</div>'}
    </div>

    <!-- 今日任务 -->
    <div style="margin-bottom:12px">
      <div style="font-size:15px;font-weight:700;margin-bottom:10px">📋 今日任务</div>
      ${renderTask('🎙️', '#3b82f6', '影子跟读', 'L2 · 餐厅场景', '约15分钟', 'shadowing')}
      ${renderTask('💬', '#10b981', '自言语练习', 'L2 · 我的周末', '约10分钟', 'selftalk')}
      ${renderTask('📚', '#8b5cf6', '间隔复习', '待复习词', '约5分钟', 'vocab')}
    </div>

    <!-- 快速开始 -->
    <button class="btn btn-primary btn-block btn-lg" onclick="document.querySelector('[data-tab=\\'shadowing\\']').click()">
      🚀 开始今日学习
    </button>
  `;
}

function renderTask(icon, color, title, subtitle, time, tabId) {
  return `
    <div class="card flex items-center gap-12" style="cursor:pointer" onclick="document.querySelector('[data-tab=\\'${tabId}\\']').click()">
      <div style="width:40px;height:40px;border-radius:10px;background:${color};display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">${icon}</div>
      <div style="flex:1"><div style="font-size:14px;font-weight:600">${title}</div><div class="text-muted text-sm">${subtitle}</div></div>
      <div class="text-dim text-sm">${time}</div>
    </div>
  `;
}
```

---

## Task 5: 影子跟读模块

**Files:**
- Create: `js/modules/shadowing.js`

### Step 5.1: 影子跟读完整实现

```js
// js/modules/shadowing.js
import { shadowingContent, getContentByLevel, getLevelLabels } from '../data/content.js';
import { speak, startRecording, playAudio } from '../speech.js';
import { $, el, showToast } from '../utils.js';
import { addXP, addStudyMinutes, getState, update } from '../store.js';

let currentLevel = 2;
let currentIndex = 0;
let currentMode = 'sentence'; // 'sentence' | 'full'
let speed = 1;
let recording = null;
let recordingBlob = null;

export function renderShadowing(view) {
  const items = getContentByLevel(currentLevel);
  if (currentIndex >= items.length) currentIndex = 0;
  const item = items[currentIndex];

  view.innerHTML = `
    <div class="flex justify-between items-center mb-16">
      <div class="page-title" style="margin:0">🎙️ 影子跟读</div>
      <div style="font-size:13px;color:var(--text-dim)">${currentIndex + 1}/${items.length}</div>
    </div>

    <!-- Level & mode selector -->
    <div class="segment-bar" id="level-bar">
      ${[1,2,3,4,5].map(l => `
        <div class="segment-item ${l === currentLevel ? 'active' : ''}" data-level="${l}">L${l} ${getLevelLabels()[l]}</div>
      `).join('')}
    </div>

    <div class="flex gap-8 mb-16" style="font-size:12px">
      <button class="btn btn-outline btn-sm" data-mode="sentence" style="flex:1;${currentMode==='sentence'?'background:var(--accent);color:white':''}">逐句模式</button>
      <button class="btn btn-outline btn-sm" data-mode="full" style="flex:1;${currentMode==='full'?'background:var(--accent);color:white':''}">全文模式</button>
    </div>

    <!-- Content card -->
    <div class="card" style="margin-bottom:16px">
      <div style="font-size:12px;color:var(--text-dim);margin-bottom:4px">
        <span class="tag tag-blue">${item.scene}</span>
        <span class="tag tag-orange">L${item.level}</span>
      </div>
      <div style="font-size:20px;font-weight:700;line-height:1.5;margin:12px 0">${item.text}</div>
      <div style="font-size:14px;color:var(--text-dim);margin-bottom:8px">${item.translation}</div>
      <div class="flex gap-8" style="flex-wrap:wrap">
        ${item.keywords.map(k => `<span class="tag tag-green">${k}</span>`).join('')}
      </div>
    </div>

    <!-- Controls -->
    <div class="card flex items-center justify-between" style="flex-wrap:wrap;gap:12px">
      <div class="flex gap-8">
        <button class="btn btn-outline btn-sm" id="btn-play">▶ 播放</button>
        <button class="btn btn-outline btn-sm" id="btn-record" ${recording ? 'disabled' : ''}>🎙️ 跟读</button>
      </div>
      <div class="flex gap-8 items-center">
        <span class="text-dim text-sm">速度</span>
        ${[0.5, 0.75, 1, 1.25, 1.5].map(s => `<button class="btn btn-outline btn-sm" data-speed="${s}" style="padding:4px 8px;font-size:11px;${speed===s?'background:var(--accent);color:white':''}">${s}x</button>`).join('')}
      </div>
    </div>

    <!-- Recording status -->
    <div id="recording-status" style="margin-top:12px"></div>

    <!-- Recordings list -->
    <div id="my-recordings" style="margin-top:16px"></div>

    <!-- Navigation -->
    <div class="flex justify-between mt-16">
      <button class="btn btn-outline" id="btn-prev" ${currentIndex === 0 ? 'disabled' : ''}>⬅ 上一句</button>
      <button class="btn btn-primary" id="btn-next">下一句 ➡</button>
    </div>
  `;

  bindEvents(view, items);
}

function bindEvents(view, items) {
  // Level selector
  view.querySelectorAll('[data-level]').forEach(el => {
    el.onclick = () => { currentLevel = parseInt(el.dataset.level); currentIndex = 0; renderShadowing(view); };
  });

  // Mode
  view.querySelectorAll('[data-mode]').forEach(el => {
    el.onclick = () => { currentMode = el.dataset.mode; renderShadowing(view); };
  });

  // Speed
  view.querySelectorAll('[data-speed]').forEach(el => {
    el.onclick = () => { speed = parseFloat(el.dataset.speed); renderShadowing(view); };
  });

  // Play
  $('#btn-play', view).onclick = async () => {
    const item = items[currentIndex];
    showToast('🔊 播放原音中...');
    await speak(item.text, speed);
  };

  // Record
  $('#btn-record', view).onclick = async () => {
    try {
      showToast('🎙️ 开始录音...');
      const { recorder, stop } = await startRecording();
      recording = { recorder, stop };
      const statusEl = $('#recording-status', view);
      statusEl.innerHTML = '<div class="card recording" style="text-align:center;border:2px solid var(--red)"><div style="font-size:24px">🔴</div><div style="font-weight:600">正在录音...</div><div style="font-size:12px;color:var(--text-dim)">点击停止</div></div>';

      statusEl.onclick = async () => {
        const blob = await stop();
        recordingBlob = blob;
        recording = null;
        statusEl.innerHTML = '';
        renderShadowing(view);
        showToast('✅ 录音完成，点击播放回听');
      };
    } catch (e) {
      showToast('❌ 录音失败，请允许麦克风权限');
    }
  };

  // Progress
  const s = getState();
  const minutes = Math.round((s.totalMinutes || 0) + 5);

  // Navigation
  $('#btn-prev', view).onclick = () => { currentIndex--; renderShadowing(view); };
  $('#btn-next', view).onclick = () => {
    addXP(30);
    addStudyMinutes(5);
    update({ totalSentences: (getState().totalSentences || 0) + 1 });
    showToast('✅ +30 XP');
    currentIndex++;
    if (currentIndex >= items.length) { currentIndex = 0; showToast('🎉 本轮完成！'); }
    renderShadowing(view);
  };

  // Playback of recorded audio
  if (recordingBlob) {
    const statusEl = $('#recording-status', view);
    statusEl.innerHTML = `
      <div class="card flex items-center gap-12">
        <span>✅ 已录音</span>
        <button class="btn btn-success btn-sm" id="btn-playback">▶ 回听</button>
      </div>
    `;
    $('#btn-playback', view).onclick = () => playAudio(recordingBlob);
  }
}
```

---

## Task 6: 影视跟读模块（YouTube）

**Files:**
- Create: `js/modules/movie.js`

### Step 6.1: YouTube 字幕跟读

```js
// js/modules/movie.js
import { speak, startRecording, playAudio } from '../speech.js';
import { $, showToast } from '../utils.js';
import { addXP, addStudyMinutes, update } from '../store.js';

let videoId = '';
let subtitles = [];
let currentSubIndex = 0;
let speed = 1;
let subtitleMode = 'bilingual'; // 'bilingual' | 'english' | 'hidden'
let recordingBlob = null;

export function renderMovie(view) {
  view.innerHTML = `
    <div class="page-title">🎬 影视跟读</div>
    <p class="page-subtitle">粘贴YouTube链接，学真实口语</p>

    <!-- URL input -->
    <div class="card" id="url-section">
      <input type="text" id="yt-url" placeholder="粘贴 YouTube 视频链接..." style="width:100%;padding:12px;border-radius:var(--radius-sm);border:1px solid var(--bg-input);background:var(--bg-input);color:var(--text);font-size:14px">
      <button class="btn btn-primary btn-block mt-8" id="btn-load">加载字幕</button>
      <div class="text-muted text-sm mt-8">💡 推荐搜索 "English conversation practice" 或 "Friends clip"</div>
    </div>

    <div id="movie-player" style="display:none">
      <!-- Video -->
      <div class="card" style="padding:0;overflow:hidden;border-radius:var(--radius-lg);margin-bottom:12px">
        <div id="yt-player" style="width:100%;height:200px;background:#000;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:14px">
          视频加载中...
        </div>
      </div>

      <!-- Subtitle display -->
      <div class="card text-center" style="min-height:80px;display:flex;flex-direction:column;justify-content:center">
        <div id="sub-zh" style="font-size:13px;color:var(--text-dim);margin-bottom:6px;display:${subtitleMode==='english'||subtitleMode==='hidden'?'none':'block'}"></div>
        <div id="sub-en" style="font-size:18px;font-weight:600;display:${subtitleMode==='hidden'?'none':'block'}"></div>
      </div>

      <!-- Subtitle mode -->
      <div class="segment-bar" id="sub-mode-bar">
        <div class="segment-item ${subtitleMode==='bilingual'?'active':''}" data-mode="bilingual">👀 双语</div>
        <div class="segment-item ${subtitleMode==='english'?'active':''}" data-mode="english">🙈 仅英文</div>
        <div class="segment-item ${subtitleMode==='hidden'?'active':''}" data-mode="hidden">🔇 无字幕</div>
      </div>

      <!-- Controls -->
      <div class="card flex items-center justify-between" style="flex-wrap:wrap;gap:12px">
        <div class="flex gap-8">
          <button class="btn btn-outline btn-sm" id="btn-m-prev">⏪</button>
          <button class="btn btn-primary btn-sm" id="btn-m-play">▶ 播放</button>
          <button class="btn btn-outline btn-sm" id="btn-m-record">🎙️</button>
          <button class="btn btn-outline btn-sm" id="btn-m-next">⏩</button>
        </div>
        <div class="flex gap-8 items-center">
          ${[0.75, 1, 1.25].map(s => `<button class="btn btn-outline btn-sm" data-mspeed="${s}" style="padding:4px 8px;font-size:11px;${speed===s?'background:var(--accent);color:white':''}">${s}x</button>`).join('')}
        </div>
      </div>

      <div id="movie-recording-status"></div>
    </div>
  `;

  bindMovieEvents(view);
}

function bindMovieEvents(view) {
  $('#btn-load', view).onclick = async () => {
    const url = $('#yt-url', view).value.trim();
    if (!url) return showToast('请粘贴YouTube链接');

    // Extract video ID
    const match = url.match(/(?:v=|\/)([a-zA-Z0-9_-]{11})/);
    if (!match) return showToast('❌ 无法识别YouTube链接');
    videoId = match[1];

    showToast('🔍 正在获取字幕...');

    try {
      // Use a CORS proxy or YouTube's oEmbed + timedtext API
      const subs = await fetchSubtitles(videoId);
      if (!subs || subs.length === 0) {
        return showToast('❌ 该视频无字幕');
      }
      subtitles = subs;
      currentSubIndex = 0;

      $('#url-section', view).style.display = 'none';
      $('#movie-player', view).style.display = 'block';
      $('#yt-player', view).innerHTML = `
        <iframe width="100%" height="200" src="https://www.youtube.com/embed/${videoId}?enablejsapi=1&controls=1"
          frameborder="0" allow="autoplay; encrypted-media" allowfullscreen
          style="border-radius:12px"></iframe>
      `;

      showSubtitles(view);
      bindPlayerControls(view);
    } catch (e) {
      showToast('❌ 字幕加载失败，请检查链接或换一个视频');
    }
  };
}

async function fetchSubtitles(videoId) {
  // Try to get captions via YouTube's timedtext API
  // This is a simplified approach — YouTube's API may require different endpoints
  try {
    // First get the video page to find caption track URLs
    const resp = await fetch(`https://www.youtube.com/watch?v=${videoId}`);
    const html = await resp.text();

    // Parse caption data from ytInitialPlayerResponse
    const match = html.match(/ytInitialPlayerResponse\s*=\s*({.+?});/);
    if (!match) return [];

    const data = JSON.parse(match[1]);
    const captions = data?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
    if (!captions) return [];

    // Find English captions
    const enTrack = captions.find(t => t.languageCode === 'en') || captions[0];
    const captionUrl = enTrack.baseUrl;

    // Fetch and parse the XML captions
    const captionResp = await fetch(captionUrl);
    const xml = await captionResp.text();

    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'text/xml');
    const texts = [...doc.querySelectorAll('text')];

    return texts.map(t => ({
      start: parseFloat(t.getAttribute('start') || 0),
      dur: parseFloat(t.getAttribute('dur') || 2),
      text: t.textContent.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"'),
    }));
  } catch (e) {
    console.error('Subtitle fetch error:', e);
    return [];
  }
}

function showSubtitles(view) {
  if (!subtitles.length || currentSubIndex >= subtitles.length) return;
  const sub = subtitles[currentSubIndex];
  $('#sub-en', view).textContent = sub.text;
  $('#sub-zh', view).textContent = ''; // YouTube captions are English-only; translation would need extra API
}

function bindPlayerControls(view) {
  $('#btn-m-prev', view).onclick = () => { if (currentSubIndex > 0) { currentSubIndex--; showSubtitles(view); } };
  $('#btn-m-next', view).onclick = () => { if (currentSubIndex < subtitles.length - 1) { currentSubIndex++; showSubtitles(view); } };

  $('#btn-m-play', view).onclick = async () => {
    if (!subtitles[currentSubIndex]) return;
    showToast('▶ 播放中...');
    await speak(subtitles[currentSubIndex].text, speed);
  };

  $('#btn-m-record', view).onclick = async () => {
    try {
      const { recorder, stop } = await startRecording();
      const statusEl = $('#movie-recording-status', view);
      statusEl.innerHTML = '<div class="card recording text-center" style="border:2px solid var(--red)"><div style="font-size:20px">🔴 录音中</div><div class="text-sm text-dim">点击停止</div></div>';
      statusEl.onclick = async () => {
        const blob = await stop();
        recordingBlob = blob;
        statusEl.innerHTML = '<div class="card"><button class="btn btn-success btn-sm btn-block" id="btn-m-playback">▶ 回听录音</button></div>';
        $('#btn-m-playback', view).onclick = () => playAudio(blob);
        addXP(30);
        addStudyMinutes(3);
        update({ movieCount: (getState().movieCount || 0) + 1 });
        showToast('✅ +30 XP');
      };
    } catch (e) {
      showToast('❌ 录音失败');
    }
  };

  // Subtitle mode
  view.querySelectorAll('[data-mode]').forEach(el => {
    el.onclick = () => {
      subtitleMode = el.dataset.mode;
      renderMovie(view);
    };
  });

  // Speed
  view.querySelectorAll('[data-mspeed]').forEach(el => {
    el.onclick = () => { speed = parseFloat(el.dataset.mspeed); renderMovie(view); };
  });
}
```

---

## Task 7: 自言语模块 + 场景卡 + 词库 + 个人页

由于这些都是相对独立的模块，我把它们合并到一个 Task 中，每个模块一个文件。

**Files:**
- Create: `js/modules/selftalk.js`, `js/modules/scenes.js`, `js/modules/vocab.js`, `js/modules/profile.js`, `js/modules/achievements.js`

### Step 7.1: 自言语模块 `js/modules/selftalk.js`

```js
// js/modules/selftalk.js
import { selfTalkPrompts } from '../data/prompts.js';
import { startRecording, playAudio } from '../speech.js';
import { $, showToast } from '../utils.js';
import { addXP, addStudyMinutes, update, getState } from '../store.js';

let currentLevel = 2;
let timerSeconds = 60;
let timerInterval = null;
let recordingBlob = null;
let history = [];

export function renderSelftalk(view) {
  const prompts = selfTalkPrompts.filter(p => p.level === currentLevel);
  const prompt = prompts[Math.floor(Math.random() * prompts.length)];

  view.innerHTML = `
    <div class="page-title">💬 自言语</div>
    <p class="page-subtitle">用英语自言自语，建立思维回路</p>

    <!-- Level -->
    <div class="segment-bar" id="st-level-bar">
      ${[1,2,3].map(l => `<div class="segment-item ${l===currentLevel?'active':''}" data-level="${l}">L${l}</div>`).join('')}
    </div>

    <!-- Prompt card -->
    <div class="card" style="background:linear-gradient(135deg,#1e293b,#1a2330)">
      <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">🎯 今日话题</div>
      <div style="font-size:22px;font-weight:700;margin-bottom:8px">${prompt.title}</div>
      <div style="font-size:13px;color:var(--text-dim);margin-bottom:12px">💡 ${prompt.hint}</div>

      <div style="background:var(--bg);border-radius:var(--radius-sm);padding:12px;margin-bottom:12px">
        <div style="font-size:12px;color:var(--orange);font-weight:600;margin-bottom:6px">PREP 框架提示</div>
        ${prompt.prep.map(p => `<div style="font-size:12px;color:var(--text-dim);margin:3px 0">${p}</div>`).join('')}
      </div>
    </div>

    <!-- Timer -->
    <div class="card text-center">
      <div style="font-size:12px;color:var(--text-dim);margin-bottom:4px">练习时长</div>
      <div class="flex justify-center gap-8 mb-8">
        ${[30, 60, 120, 180].map(t => `<button class="btn btn-outline btn-sm" data-timer="${t}" style="${timerSeconds===t?'background:var(--accent);color:white':''}">${t>=60?t/60+'分钟':t+'秒'}</button>`).join('')}
      </div>
      <div id="st-timer-display" style="font-size:36px;font-weight:800;font-variant-numeric:tabular-nums">${formatTime(timerSeconds)}</div>
      <button class="btn btn-primary btn-block btn-lg mt-8" id="btn-st-start">🎙️ 开始录音</button>
      <div id="st-recording-status"></div>
    </div>

    <!-- History -->
    <div style="margin-top:16px">
      <div style="font-size:14px;font-weight:700;margin-bottom:8px">📝 历史记录</div>
      <div id="st-history"></div>
    </div>
  `;

  bindSelftalkEvents(view, prompts);
}

function formatTime(sec) { const m = Math.floor(sec/60); const s = sec%60; return `${m}:${s.toString().padStart(2,'0')}`; }

function bindSelftalkEvents(view, prompts) {
  view.querySelectorAll('[data-level]').forEach(el => {
    el.onclick = () => { currentLevel = parseInt(el.dataset.level); renderSelftalk(view); };
  });
  view.querySelectorAll('[data-timer]').forEach(el => {
    el.onclick = () => { timerSeconds = parseInt(el.dataset.timer); renderSelftalk(view); };
  });

  $('#btn-st-start', view).onclick = async () => {
    try {
      const { recorder, stop } = await startRecording();
      let remaining = timerSeconds;
      $('#st-timer-display', view).textContent = formatTime(remaining);
      timerInterval = setInterval(() => {
        remaining--;
        $('#st-timer-display', view).textContent = formatTime(remaining);
        if (remaining <= 0) { clearInterval(timerInterval); stopRecording(stop, view); }
      }, 1000);

      $('#btn-st-start', view).textContent = '⏹ 停止';
      $('#st-recording-status', view).innerHTML = '<div class="recording text-center mt-8" style="color:var(--red);font-weight:600">🔴 正在录音...</div>';

      $('#btn-st-start', view).onclick = () => {
        clearInterval(timerInterval);
        stopRecording(stop, view);
      };
    } catch (e) {
      showToast('❌ 录音失败');
    }
  };

  loadHistory(view);
}

async function stopRecording(stop, view) {
  const blob = await stop();
  recordingBlob = blob;
  clearInterval(timerInterval);
  const id = 'st_' + Date.now();
  history.unshift({ id, date: new Date().toISOString().slice(0,10), blob, duration: timerSeconds });
  addXP(50);
  addStudyMinutes(Math.round(timerSeconds/60));
  update({ selftalkCount: (getState().selftalkCount || 0) + 1 });
  showToast('✅ +50 XP');
  renderSelftalk(view);
}

function loadHistory(view) {
  const h = $('#st-history', view);
  if (history.length === 0) { h.innerHTML = '<div class="empty-state"><div class="icon">🎧</div><div>还没有录音</div></div>'; return; }
  h.innerHTML = history.slice(0,5).map(item => `
    <div class="card flex items-center justify-between">
      <div><div style="font-weight:600">${item.date}</div><div class="text-dim text-sm">${Math.round(item.duration/60)} 分钟</div></div>
      <button class="btn btn-success btn-sm" data-play="${item.id}">▶ 回听</button>
    </div>
  `).join('');
  view.querySelectorAll('[data-play]').forEach(btn => {
    btn.onclick = () => {
      const item = history.find(h => h.id === btn.dataset.play);
      if (item) playAudio(item.blob);
    };
  });
}
```

### Step 7.2: 场景口语卡 `js/modules/scenes.js`

```js
// Rename to avoid conflict: this module is for the scenes Tab (not used in tab nav, accessed from shadowing or today)
// Actually per spec, scene cards are a sub-feature accessible from the shadowing tab or today's plan.
// The main tab nav has 5 tabs: today, shadowing, selftalk, vocab, profile.
// Scene cards will be a sub-view within shadowing or today.
```

Let me reconsider the architecture. Per the spec, the 5 tabs are:
- 🏠 今日, 🎙️ 跟读, 💬 自言语, 📚 词库, 👤 我的

Scene cards are part of the content system, accessible within the shadowing tab (as a sub-tab) or from today's tasks. Let me make shadowing tab have two sub-tabs: "影子跟读" and "场景卡".

Let me rewrite the shadowing module to include scene cards as a sub-tab:

```js
// js/modules/scenes.js — Scenes sub-module loaded from shadowing tab
import { sceneCards } from '../data/scenes.js';
import { speak } from '../speech.js';
import { $ } from '../utils.js';

let currentSceneId = 'sc1';
let quizMode = false;
let currentQuizIndex = 0;

export function renderScenes(view) {
  const scene = sceneCards.find(s => s.id === currentSceneId) || sceneCards[0];
  const allPhrases = scene.phrases;
  const phrase = quizMode ? allPhrases[currentQuizIndex] : null;

  view.innerHTML = `
    <div class="page-title">📋 场景口语卡</div>
    <p class="page-subtitle">20+真实场景，开口即用</p>

    <!-- Scene selector -->
    <div class="scene-list" style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:16px">
      ${sceneCards.map(s => `
        <div style="flex-shrink:0;padding:8px 14px;border-radius:20px;font-size:12px;font-weight:600;cursor:pointer;
          ${s.id===currentSceneId?'background:var(--accent);color:white':'background:var(--bg-card);color:var(--text-dim)'}"
          data-scene="${s.id}">${s.title}</div>
      `).join('')}
    </div>

    <!-- Mode toggle -->
    <div class="flex gap-8 mb-16">
      <button class="btn ${quizMode?'btn-outline':'btn-primary'}" id="btn-browse" style="flex:1">📖 浏览</button>
      <button class="btn ${quizMode?'btn-primary':'btn-outline'}" id="btn-quiz" style="flex:1">🧪 测验</button>
    </div>

    <div id="scene-content">
      ${quizMode ? renderQuizMode(scene, currentQuizIndex, allPhrases.length) : renderBrowseMode(scene)}
    </div>
  `;

  bindSceneEvents(view);
}

function renderBrowseMode(scene) {
  return scene.phrases.map((p, i) => `
    <div class="card">
      <div style="font-size:16px;font-weight:600;margin-bottom:4px">${p.en}</div>
      <div style="font-size:13px;color:var(--text-dim);margin-bottom:8px">${p.zh}</div>
      <div class="flex gap-8 items-center">
        <button class="btn btn-outline btn-sm" data-speak="${i}">🔊 听发音</button>
        ${p.keywords.length > 0 ? p.keywords.map(k => `<span class="tag tag-green">${k}</span>`).join('') : ''}
      </div>
    </div>
  `).join('');
}

function renderQuizMode(scene, index, total) {
  const phrase = scene.phrases[index];
  return `
    <div class="text-center" style="margin-bottom:16px">
      <div class="text-dim text-sm">${index + 1} / ${total}</div>
    </div>
    <div class="card text-center" style="min-height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center">
      <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">请说出对应的英文</div>
      <div style="font-size:22px;font-weight:700;margin-bottom:8px">${phrase.zh}</div>
      <button class="btn btn-outline btn-sm mt-8" id="btn-reveal">👁 显示答案</button>
      <div id="answer-reveal" style="display:none;margin-top:12px">
        <div style="font-size:18px;font-weight:600;color:var(--green)">${phrase.en}</div>
        <div class="flex gap-8 justify-center mt-8">
          <button class="btn btn-outline btn-sm" data-speak-q="${index}">🔊</button>
          <button class="btn btn-success btn-sm" id="btn-got-it">✅ 我说对了</button>
          <button class="btn btn-warning btn-sm" id="btn-missed">❌ 没说出来</button>
        </div>
      </div>
    </div>
  `;
}

function bindSceneEvents(view) {
  view.querySelectorAll('[data-scene]').forEach(el => {
    el.onclick = () => { currentSceneId = el.dataset.scene; quizMode = false; renderScenes(view); };
  });

  $('#btn-browse', view).onclick = () => { quizMode = false; renderScenes(view); };
  $('#btn-quiz', view).onclick = () => { quizMode = true; currentQuizIndex = 0; renderScenes(view); };

  view.querySelectorAll('[data-speak]').forEach(btn => {
    btn.onclick = () => {
      const scene = sceneCards.find(s => s.id === currentSceneId);
      speak(scene.phrases[parseInt(btn.dataset.speak)].en);
    };
  });

  const revealBtn = $('#btn-reveal', view);
  if (revealBtn) {
    revealBtn.onclick = () => {
      revealBtn.style.display = 'none';
      $('#answer-reveal', view).style.display = 'block';
    };
  }

  const gotIt = $('#btn-got-it', view);
  if (gotIt) {
    gotIt.onclick = () => {
      currentQuizIndex++;
      const scene = sceneCards.find(s => s.id === currentSceneId);
      if (currentQuizIndex >= scene.phrases.length) { currentQuizIndex = 0; quizMode = false; renderScenes(view); showToast('🎉 全部完成！'); }
      else renderScenes(view);
    };
  }

  const missed = $('#btn-missed', view);
  if (missed) {
    missed.onclick = () => {
      currentQuizIndex++;
      const scene = sceneCards.find(s => s.id === currentSceneId);
      if (currentQuizIndex >= scene.phrases.length) { currentQuizIndex = 0; quizMode = false; renderScenes(view); showToast('完成！多练习就熟了 💪'); }
      else renderScenes(view);
    };
  }
}
```

### Step 7.3: 词库模块 `js/modules/vocab.js`

```js
// js/modules/vocab.js
import { getAll, put, remove } from '../db.js';
import { speak } from '../speech.js';
import { $, showToast } from '../utils.js';

let filter = 'all';
let sortBy = 'newest';
let words = [];

export async function renderVocab(view) {
  words = await getAll('vocab');

  const dueCount = words.filter(w => isDue(w)).length;

  view.innerHTML = `
    <div class="page-title">📚 我的词库</div>
    <p class="page-subtitle">${words.length} 个词汇 · ${dueCount} 个待复习</p>

    <div class="flex gap-8 mb-16">
      <button class="btn ${filter==='all'?'btn-primary':'btn-outline'}" data-filter="all" style="flex:1">全部</button>
      <button class="btn ${filter==='due'?'btn-primary':'btn-outline'}" data-filter="due" style="flex:1">待复习 (${dueCount})</button>
    </div>

    <div id="vocab-list">
      ${renderWordList(view)}
    </div>
  `;

  bindVocabEvents(view);
}

function isDue(w) {
  if (!w.nextReview) return true;
  return new Date(w.nextReview) <= new Date();
}

function renderWordList() {
  let list = filter === 'due' ? words.filter(isDue) : [...words];
  if (sortBy === 'newest') list.reverse();

  if (list.length === 0) return '<div class="empty-state"><div class="icon">📖</div><div>还没有收藏词汇</div></div>';

  return list.map(w => `
    <div class="card flex items-center justify-between">
      <div>
        <div style="font-size:16px;font-weight:600">${w.word}</div>
        <div class="text-dim text-sm">${w.translation || ''}</div>
        <div class="flex gap-4 mt-4">
          ${isDue(w) ? '<span class="tag tag-orange">待复习</span>' : '<span class="tag tag-green">已掌握</span>'}
        </div>
      </div>
      <div class="flex gap-8">
        <button class="btn btn-outline btn-sm" data-speak="${w.id}">🔊</button>
        <button class="btn btn-outline btn-sm" data-reviewed="${w.id}">✅</button>
        <button class="btn btn-outline btn-sm" data-delete="${w.id}" style="color:var(--red)">🗑</button>
      </div>
    </div>
  `).join('');
}

function bindVocabEvents(view) {
  view.querySelectorAll('[data-filter]').forEach(btn => {
    btn.onclick = () => { filter = btn.dataset.filter; renderVocab(view); };
  });

  view.querySelectorAll('[data-speak]').forEach(btn => {
    btn.onclick = () => {
      const w = words.find(w => w.id === btn.dataset.speak);
      if (w) speak(w.word);
    };
  });

  view.querySelectorAll('[data-reviewed]').forEach(btn => {
    btn.onclick = async () => {
      const w = words.find(w => w.id === btn.dataset.reviewed);
      if (!w) return;
      const intervals = [1, 3, 7, 15, 30];
      const idx = w.reviewCount || 0;
      w.reviewCount = (idx || 0) + 1;
      w.nextReview = new Date(Date.now() + intervals[Math.min(idx, intervals.length - 1)] * 86400000).toISOString();
      w.reviewedAt = new Date().toISOString();
      await put(w);
      showToast('✅ 已复习');
      renderVocab(view);
    };
  });

  view.querySelectorAll('[data-delete]').forEach(btn => {
    btn.onclick = async () => {
      await remove(btn.dataset.delete);
      showToast('🗑 已删除');
      renderVocab(view);
    };
  });
}

// Export helper for other modules to use
export async function addWord(word, translation) {
  const id = 'v_' + Date.now();
  await put({
    id, type: 'vocab', word, translation,
    date: new Date().toISOString().slice(0, 10),
    nextReview: null, reviewCount: 0, createdAt: new Date().toISOString()
  });
}
```

### Step 7.4: 成就徽章 `js/modules/achievements.js`

```js
// js/modules/achievements.js
import { achievements } from '../data/achievements.js';
import { getState } from '../store.js';
import { showToast } from '../utils.js';

export function checkAchievements() {
  const s = { ...getState(), vocabCount: 0 }; // vocabCount loaded elsewhere
  const newlyUnlocked = [];

  achievements.forEach(a => {
    if (s.badges.includes(a.id)) return; // already earned
    if (a.check(s)) {
      s.badges.push(a.id);
      newlyUnlocked.push(a);
    }
  });

  // Update badges in store
  const { update } = require('../store.js');
  update({ badges: s.badges });

  newlyUnlocked.forEach(a => {
    showToast(`🏆 解锁成就：${a.icon} ${a.name}`);
  });

  return newlyUnlocked;
}

export function renderAchievements(container) {
  const s = getState();
  container.innerHTML = `
    <div style="font-size:14px;font-weight:700;margin-bottom:12px">🏆 成就徽章 (${s.badges.length}/${achievements.length})</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
      ${achievements.map(a => {
        const earned = s.badges.includes(a.id);
        return `
          <div class="card text-center" style="padding:12px 8px;opacity:${earned?'1':'0.3'}">
            <div style="font-size:28px">${a.icon}</div>
            <div style="font-size:11px;font-weight:600;margin-top:4px">${a.name}</div>
            <div class="text-muted" style="font-size:10px">${a.desc}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}
```

### Step 7.5: 个人页 `js/modules/profile.js`

```js
// js/modules/profile.js
import { getState, getLevelName, getXPForNextLevel } from '../store.js';
import { renderAchievements } from './achievements.js';
import { showToast, today as todayStr } from '../utils.js';

export function renderProfile(view) {
  const s = getState();
  const xpPct = (s.xp % 1000) / 10;

  view.innerHTML = `
    <div class="page-title">👤 我的</div>
    <p class="page-subtitle">学习记录 · 成就 · 设置</p>

    <!-- Stats -->
    <div class="card" style="background:linear-gradient(135deg,#1e293b,#1a2340)">
      <div class="text-center mb-16">
        <div style="font-size:48px">🦊</div>
        <div style="font-size:20px;font-weight:800">Lv.${s.level} · ${getLevelName(s.level)}</div>
        <div class="text-dim text-sm">${s.xp} / ${getXPForNextLevel(s.level)} XP</div>
        <div class="progress mt-8"><div class="progress-fill orange" style="width:${xpPct}%"></div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">
        <div class="card" style="background:rgba(255,255,255,0.05)">
          <div class="text-muted text-sm">🔥 连续打卡</div>
          <div style="font-size:22px;font-weight:800">${s.streak} 天</div>
        </div>
        <div class="card" style="background:rgba(255,255,255,0.05)">
          <div class="text-muted text-sm">⏱️ 总学习时长</div>
          <div style="font-size:22px;font-weight:800">${s.totalMinutes} 分钟</div>
        </div>
        <div class="card" style="background:rgba(255,255,255,0.05)">
          <div class="text-muted text-sm">📖 跟读句子</div>
          <div style="font-size:22px;font-weight:800">${s.totalSentences || 0}</div>
        </div>
        <div class="card" style="background:rgba(255,255,255,0.05)">
          <div class="text-muted text-sm">⭐ 徽章</div>
          <div style="font-size:22px;font-weight:800">${s.badges.length}</div>
        </div>
      </div>
    </div>

    <!-- Badges -->
    <div class="card" id="badges-section"></div>

    <!-- Settings -->
    <div class="card" style="margin-top:16px">
      <div style="font-size:14px;font-weight:700;margin-bottom:12px">⚙️ 设置</div>
      <button class="btn btn-outline btn-block mb-8" id="btn-export">📤 导出学习数据</button>
      <button class="btn btn-outline btn-block mb-8" id="btn-reset" style="color:var(--red)">🔄 重置进度</button>
      <div class="text-muted text-sm text-center">英语流利说 v1.0 · PWA</div>
    </div>
  `;

  renderAchievements(document.getElementById('badges-section'));

  document.getElementById('btn-export').onclick = () => {
    const data = JSON.stringify(getState(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-learning-backup-${todayStr()}.json`;
    a.click();
    showToast('✅ 数据已导出');
  };

  document.getElementById('btn-reset').onclick = () => {
    if (confirm('确定要重置所有学习进度吗？此操作不可恢复。')) {
      localStorage.clear();
      indexedDB.deleteDatabase('english_app');
      location.reload();
    }
  };
}
```

---

## Task 8: PWA Service Worker

**Files:**
- Create: `sw.js`
- Modify: `index.html` (add SW registration)

### Step 8.1: Service Worker `sw.js`

```js
// sw.js
const CACHE = 'english-app-v1';
const URLS = [
  '/',
  'index.html',
  'manifest.json',
  'css/main.css',
  'js/app.js', 'js/utils.js', 'js/db.js', 'js/store.js', 'js/speech.js',
  'js/components/navbar.js', 'js/components/xp-bar.js',
  'js/modules/today.js', 'js/modules/shadowing.js', 'js/modules/movie.js',
  'js/modules/selftalk.js', 'js/modules/scenes.js', 'js/modules/vocab.js',
  'js/modules/profile.js', 'js/modules/achievements.js',
  'js/data/content.js', 'js/data/scenes.js', 'js/data/prompts.js', 'js/data/achievements.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(URLS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => {
      const fetched = fetch(e.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || fetched;
    })
  );
});
```

### Step 8.2: 注册 SW（追加到 index.html 的 `</body>` 前）

```html
<script>
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
</script>
```

---

## Task 9: 打卡逻辑 + 学习记录修复

**Files:**
- Modify: `js/store.js`（添加打卡逻辑）
- Modify: `js/app.js`（启动时检查打卡）

在 `js/store.js` 中添加：

```js
export function checkStreak() {
  const s = getState();
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  if (s.lastStudyDate === today) return s.streak; // Already studied today
  if (s.lastStudyDate === yesterday) {
    // Continued streak
    update({ streak: s.streak + 1, lastStudyDate: today });
    return s.streak + 1;
  } else if (s.lastStudyDate && s.lastStudyDate !== today) {
    // Streak broken
    update({ streak: 1, lastStudyDate: today });
    return 1;
  } else {
    // First time
    update({ streak: 1, lastStudyDate: today });
    return 1;
  }
}
```

---

## Task 10: App 图标

创建简单的 SVG 图标并转换为 PNG。因项目中暂无图标生成工具，先用 emoji 或简单 SVG 代替。

**Files:**
- Create: `assets/icons/icon-192.png`, `assets/icons/icon-512.png`

可以用一个简单的在线工具或等后续再制作。先创建占位符使 PWA 可安装：

```bash
echo "App icon files needed - create via any icon generator with the letter 'E' on dark blue background"
```

暂时用 SVG inline 在 manifest 中做 fallback。

---

## 验证清单

1. 打开 `index.html`，5 个 Tab 正常切换
2. 今日页显示打卡天数、等级、XP进度条
3. 跟读页能切换 L1-L5 内容、播放原音（TTS）、录音并回听
4. 影视跟读页能粘贴 YouTube 链接并加载字幕
5. 自言语页能选题、倒计时录音、存档回听
6. 场景卡页能浏览/测验切换
7. 词库页能查看收藏的生词、标记复习
8. 我的页显示完整数据、徽章、导出功能
9. 学习操作能获得 XP、升级、成就弹窗
10. Chrome DevTools → Application → Manifest 验证 PWA
11. Chrome DevTools → Application → Service Workers 验证离线可用
12. 完整走通一次 30 分钟学习流程
