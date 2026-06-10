// js/app.js - App entry point, router
import { render as renderNav } from './components/navbar.js';
import { checkStreak } from './store.js';
import { seedVocabulary } from './data/vocab-seed.js';

// Import module renderers (some may not exist yet - load dynamically)
const pages = {};
const moduleNames = {
  today: './modules/today.js',
  shadowing: './modules/shadowing.js',
  selftalk: './modules/selftalk.js',
  vocab: './modules/vocab.js',
  profile: './modules/profile.js',
};

let view;

function navigate(tabId) {
  view.innerHTML = '<div class="empty-state"><div class="icon">⏳</div><div>加载中...</div></div>';

  // Dynamic import - if module doesn't exist yet, show placeholder
  const modulePath = moduleNames[tabId];
  if (!modulePath) { view.innerHTML = '<div class="empty-state">页面不存在</div>'; return; }

  import(modulePath)
    .then(mod => {
      const renderFn = mod['render' + tabId.charAt(0).toUpperCase() + tabId.slice(1)] || Object.values(mod)[0];
      view.innerHTML = '';
      if (renderFn) renderFn(view);
      else view.innerHTML = `<div class="empty-state"><div class="icon">🚧</div><div>${tabId} 模块开发中</div></div>`;
    })
    .catch(() => {
      view.innerHTML = `<div class="empty-state"><div class="icon">🚧</div><div>${tabId} 模块开发中</div></div>`;
    });
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  view = document.getElementById('view');
  checkStreak();
  seedVocabulary().catch(() => {});
  renderNav(navigate);
  navigate('today');
});
