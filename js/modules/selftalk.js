import { selfTalkPrompts } from '../data/prompts.js';
import { startRecording, playAudio } from '../speech.js';
import { $, showToast } from '../utils.js';
import { addXP, addStudyMinutes, update, getState } from '../store.js';

let currentLevel = 2;
let timerSeconds = 60;
let timerInterval = null;
let recordingBlob = null;
let history = [];
let selectedPrompt = null;

export function renderSelftalk(view) {
  const prompts = selfTalkPrompts.filter(p => p.level === currentLevel);
  if (!selectedPrompt || selectedPrompt.level !== currentLevel) {
    selectedPrompt = prompts[Math.floor(Math.random() * prompts.length)];
  }

  view.innerHTML = `
    <div class="page-title">💬 自言语</div>
    <p class="page-subtitle">用英语自言自语，建立思维回路</p>

    <div class="segment-bar" id="st-level-bar">
      ${[1,2,3,4,5].map(l => `<div class="segment-item ${l===currentLevel?'active':''}" data-level="${l}">L${l}</div>`).join('')}
    </div>

    <div class="card" style="background:linear-gradient(135deg,#1e293b,#1a2330)">
      <div style="font-size:12px;color:var(--text-dim);margin-bottom:6px">🎯 今日话题</div>
      <div style="font-size:22px;font-weight:700;margin-bottom:8px">${selectedPrompt.title}</div>
      <div style="font-size:13px;color:var(--text-dim);margin-bottom:12px">💡 ${selectedPrompt.hint}</div>
      <div style="background:var(--bg);border-radius:var(--radius-sm);padding:12px;margin-bottom:12px">
        <div style="font-size:12px;color:var(--orange);font-weight:600;margin-bottom:6px">PREP 框架提示</div>
        ${selectedPrompt.prep.map(p => `<div style="font-size:12px;color:var(--text-dim);margin:3px 0">${p}</div>`).join('')}
      </div>
      <button class="btn btn-outline btn-block btn-sm" id="btn-st-new">🔄 换一题</button>
    </div>

    <div class="card text-center">
      <div style="font-size:12px;color:var(--text-dim);margin-bottom:4px">练习时长</div>
      <div class="flex justify-center gap-8 mb-8 h-scroll">
        ${[30, 60, 120, 180].map(t => `<button class="btn btn-outline btn-sm nowrap" data-timer="${t}" style="flex-shrink:0;${timerSeconds===t?'background:var(--accent);color:white':''}">${t>=60?t/60+'分钟':t+'秒'}</button>`).join('')}
      </div>
      <div id="st-timer-display" style="font-size:36px;font-weight:800;font-variant-numeric:tabular-nums">${formatTime(timerSeconds)}</div>
      <button class="btn btn-primary btn-block btn-lg mt-8" id="btn-st-start">🎙️ 开始录音</button>
      <div id="st-recording-status"></div>
    </div>

    <div style="margin-top:16px">
      <div style="font-size:14px;font-weight:700;margin-bottom:8px">📝 历史记录</div>
      <div id="st-history">${renderHistory()}</div>
    </div>
  `;

  bindEvents(view, prompts);
}

function formatTime(sec) { const m = Math.floor(sec/60); const s = sec%60; return `${m}:${s.toString().padStart(2,'0')}`; }

function renderHistory() {
  if (history.length === 0) return '<div class="empty-state"><div class="icon">🎧</div><div>还没有录音</div></div>';
  return history.slice(0,5).map(item => `
    <div class="card flex items-center justify-between">
      <div><div style="font-weight:600">${item.date}</div><div class="text-dim text-sm">${Math.round(item.duration/60)} 分钟</div></div>
      <button class="btn btn-success btn-sm" data-play="${item.id}">▶ 回听</button>
    </div>
  `).join('');
}

function bindEvents(view, prompts) {
  view.querySelectorAll('[data-level]').forEach(el => {
    el.onclick = () => { currentLevel = parseInt(el.dataset.level); selectedPrompt = null; renderSelftalk(view); };
  });
  view.querySelectorAll('[data-timer]').forEach(el => {
    el.onclick = () => { timerSeconds = parseInt(el.dataset.timer); renderSelftalk(view); };
  });
  const newBtn = $('#btn-st-new', view);
  if (newBtn) newBtn.onclick = () => { selectedPrompt = null; renderSelftalk(view); };

  const startBtn = $('#btn-st-start', view);
  if (startBtn) startBtn.onclick = async () => {
    try {
      const { stop } = await startRecording();
      let remaining = timerSeconds;
      $('#st-timer-display', view).textContent = formatTime(remaining);
      timerInterval = setInterval(() => {
        remaining--;
        $('#st-timer-display', view).textContent = formatTime(Math.max(0, remaining));
        if (remaining <= 0) { clearInterval(timerInterval); finishRecording(stop, view); }
      }, 1000);
      startBtn.textContent = '⏹ 停止';
      startBtn.className = 'btn btn-warning btn-block btn-lg mt-8';
      $('#st-recording-status', view).innerHTML = '<div class="recording text-center mt-8" style="color:var(--red);font-weight:600">🔴 正在录音...</div>';
      startBtn.onclick = () => { clearInterval(timerInterval); finishRecording(stop, view); };
    } catch (e) { showToast('❌ 录音失败，请允许麦克风权限'); }
  };

  view.querySelectorAll('[data-play]').forEach(btn => {
    btn.onclick = () => { const h = history.find(h => h.id === btn.dataset.play); if (h) playAudio(h.blob); };
  });
}

async function finishRecording(stop, view) {
  const blob = await stop();
  const id = 'st_' + Date.now();
  history.unshift({ id, date: new Date().toISOString().slice(0,10), blob, duration: timerSeconds });
  addXP(50);
  addStudyMinutes(Math.round(timerSeconds/60));
  update({ selftalkCount: (getState().selftalkCount || 0) + 1 });
  clearInterval(timerInterval);
  renderSelftalk(view);
  showToast('✅ +50 XP');
}
