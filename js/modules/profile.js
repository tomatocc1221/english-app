import { getState, getLevelName, getXPForNextLevel, update } from '../store.js';
import { renderAchievements } from './achievements.js';
import { showToast, today as todayStr } from '../utils.js';

export function renderProfile(view) {
  const s = getState();
  const xpPct = (s.xp % 1000) / 10;

  view.innerHTML = `
    <div class="page-title">👤 我的</div>
    <p class="page-subtitle">学习记录 · 成就 · 设置</p>

    <div class="card" style="background:linear-gradient(135deg,#1e293b,#1a2340)">
      <div class="text-center mb-16">
        <div style="font-size:48px">🦊</div>
        <div style="font-size:20px;font-weight:800">Lv.${s.level} · ${getLevelName(s.level)}</div>
        <div class="text-dim text-sm">${s.xp} / ${getXPForNextLevel(s.level)} XP</div>
        <div class="progress mt-8"><div class="progress-fill orange" style="width:${xpPct}%"></div></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">
        ${statCard('🔥 连续打卡', s.streak + ' 天')}
        ${statCard('⏱️ 总学习时长', s.totalMinutes + ' 分钟')}
        ${statCard('📖 跟读句子', (s.totalSentences || 0) + ' 句')}
        ${statCard('⭐ 徽章', s.badges.length + ' 个')}
      </div>
    </div>

    <div class="card" id="badges-section"></div>

    <div class="card" style="margin-top:16px">
      <div style="font-size:14px;font-weight:700;margin-bottom:12px">⚙️ 设置</div>
      <div class="flex items-center justify-between mb-12">
        <div>
          <div style="font-size:14px;font-weight:600">🔊 发音偏好</div>
          <div class="text-dim text-sm">口音 / 音色</div>
        </div>
        <div class="flex gap-8">
          <button class="btn btn-outline btn-sm" id="btn-accent" style="min-width:60px">
            ${s.accent === 'uk' ? '🇬🇧 英式' : '🇺🇸 美式'}
          </button>
          <button class="btn btn-outline btn-sm" id="btn-gender" style="min-width:60px">
            ${(s.voiceGender || 'male') === 'male' ? '👨 男声' : '👩 女声'}
          </button>
        </div>
      </div>
      <button class="btn btn-outline btn-block mb-8" id="btn-export">📤 导出学习数据</button>
      <button class="btn btn-outline btn-block" id="btn-reset" style="color:var(--red)">🔄 重置进度</button>
      <div class="text-muted text-sm text-center mt-8">英语流利说 v1.1.2 · PWA</div>
    </div>
  `;

  renderAchievements(document.getElementById('badges-section'));

  document.getElementById('btn-accent').onclick = () => {
    const s = getState();
    const newAccent = s.accent === 'uk' ? 'us' : 'uk';
    update({ accent: newAccent });
    showToast(newAccent === 'uk' ? '🇬🇧 已切换为英式发音' : '🇺🇸 已切换为美式发音');
    renderProfile(view);
  };

  document.getElementById('btn-gender').onclick = () => {
    const s = getState();
    const newGender = (s.voiceGender || 'male') === 'male' ? 'female' : 'male';
    update({ voiceGender: newGender });
    showToast(newGender === 'male' ? '👨 已切换为男声' : '👩 已切换为女声');
    renderProfile(view);
  };

  document.getElementById('btn-export').onclick = () => {
    const data = JSON.stringify(getState(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `english-backup-${todayStr()}.json`; a.click();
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

function statCard(label, value) {
  return `<div class="card" style="background:rgba(255,255,255,0.05)"><div class="text-muted text-sm">${label}</div><div style="font-size:22px;font-weight:800">${value}</div></div>`;
}
