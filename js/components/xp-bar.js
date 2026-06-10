// js/components/xp-bar.js
import { getState, getLevelName, getXPForNextLevel } from '../store.js';

export function renderXPBar() {
  const s = getState();
  const xpForNext = getXPForNextLevel(s.level);
  const pct = (s.xp % 1000) / 10;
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
          <div class="text-muted text-sm">距下一级 ${xpForNext - s.xp} XP</div>
        </div>
      </div>
      <div class="progress"><div class="progress-fill orange" style="width:${pct}%"></div></div>
    </div>
  `;
}
