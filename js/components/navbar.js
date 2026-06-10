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
    const isActive = currentTab === t.id;
    const item = el('div', {
      'data-tab': t.id,
      onclick: () => switchTab(t.id)
    },
      el('div', { style: 'font-size:20px' }, t.icon),
      el('div', { style: `font-size:10px;color:${isActive ? 'var(--accent)' : 'var(--text-muted)'}` }, t.label)
    );
    item.style.cssText = 'text-align:center;cursor:pointer;padding:4px 12px;transition:all .2s';
    if (isActive) {
      item.querySelector('div:first-child').style.transform = 'scale(1.15)';
    }
    nav.appendChild(item);
  });
}

export function switchTab(id) {
  if (id === currentTab) return;
  currentTab = id;
  render(onChange);
  if (onChange) onChange(id);
}

export function getCurrentTab() { return currentTab; }
