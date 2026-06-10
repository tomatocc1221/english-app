// js/modules/today.js
import { getState } from '../store.js';
import { renderXPBar } from '../components/xp-bar.js';
import { today as todayStr } from '../utils.js';

export function renderToday(view) {
  const s = getState();
  const streakGoal = s.streak >= 30 ? '🎉 月度王者！' : s.streak >= 7 ? '🔥 已坚持一周！' : `再坚持 ${7 - s.streak} 天解锁7天成就`;

  view.innerHTML = `
    <div class="page-title">早上好，超哥 ☀️</div>
    <p class="page-subtitle">${todayStr()} · 坚持就是胜利</p>

    ${renderXPBar()}

    <div class="card" style="background:linear-gradient(135deg, #f97316, #ef4444);color:white">
      <div style="font-size:13px;opacity:0.8">🔥 连续打卡</div>
      <div style="font-size:40px;font-weight:800">${s.streak} <span style="font-size:16px">天</span></div>
      <div style="font-size:13px;margin-top:4px">${streakGoal}</div>
    </div>

    <div style="margin-bottom:12px">
      <div style="font-size:15px;font-weight:700;margin-bottom:10px;margin-top:16px">📋 今日任务</div>
      ${renderTask('🎙️', '#3b82f6', '影子跟读', 'L2 · 餐厅场景', '约15分钟')}
      ${renderTask('💬', '#10b981', '自言语练习', 'L2 · 我的周末', '约10分钟')}
      ${renderTask('📚', '#8b5cf6', '间隔复习', '待复习词', '约5分钟')}
    </div>

    <button class="btn btn-primary btn-block btn-lg" id="btn-start-today">
      🚀 开始今日学习
    </button>
  `;

  document.getElementById('btn-start-today').addEventListener('click', () => {
    // Navigate to shadowing tab
    const shadowTab = document.querySelector('[data-tab="shadowing"]');
    if (shadowTab) shadowTab.click();
  });
}

function renderTask(icon, color, title, subtitle, time) {
  return `
    <div class="card flex items-center gap-12">
      <div style="width:40px;height:40px;border-radius:10px;background:${color};display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">${icon}</div>
      <div style="flex:1"><div style="font-size:14px;font-weight:600">${title}</div><div class="text-muted text-sm">${subtitle}</div></div>
      <div class="text-dim text-sm">${time}</div>
    </div>
  `;
}
