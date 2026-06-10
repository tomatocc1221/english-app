import { achievements } from '../data/achievements.js';
import { getState, update } from '../store.js';
import { showToast } from '../utils.js';

export function checkAchievements() {
  const s = getState();
  const newlyUnlocked = [];

  achievements.forEach(a => {
    if (s.badges.includes(a.id)) return;
    if (a.check(s)) {
      s.badges.push(a.id);
      newlyUnlocked.push(a);
    }
  });

  if (newlyUnlocked.length > 0) {
    update({ badges: s.badges });
    newlyUnlocked.forEach(a => showToast(`🏆 ${a.icon} ${a.name}`));
  }

  return newlyUnlocked;
}

export function renderAchievements(container) {
  const s = getState();
  if (!container) return;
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
