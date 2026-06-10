// js/modules/shadowing.js
import { shadowingContent, getContentByLevel, getLevelLabels } from '../data/content.js';
import { speak, startRecording, playAudio, startRecognition, isRecognitionSupported } from '../speech.js';
import { $, showToast } from '../utils.js';
import { addXP, addStudyMinutes, getState, update } from '../store.js';
import { scoreSimilarity } from '../score.js';
import { renderScoreDisplay } from '../components/score-display.js';

let currentLevel = 2;
let currentIndex = 0;
let currentMode = 'sentence'; // 'sentence' | 'full'
let speed = 1;
let recordingBlob = null;
let isRecording = false;

export function renderShadowing(view) {
  const items = getContentByLevel(currentLevel);
  if (currentIndex >= items.length) currentIndex = 0;
  if (items.length === 0) {
    view.innerHTML = '<div class="empty-state"><div class="icon">📖</div><div>该等级暂无内容</div></div>';
    return;
  }
  const item = items[currentIndex];

  view.innerHTML = `
    <div class="flex justify-between items-center mb-16">
      <div>
        <div class="page-title" style="margin:0">🎙️ 影子跟读</div>
        <button class="btn btn-outline btn-sm mt-4" id="btn-scenes">📋 场景口语卡</button>
      </div>
      <div style="font-size:13px;color:var(--text-dim)">${currentIndex + 1}/${items.length}</div>
    </div>

    <div class="segment-bar" id="level-bar">
      ${[1,2,3,4,5].map(l => `
        <div class="segment-item ${l === currentLevel ? 'active' : ''}" data-level="${l}">L${l} ${getLevelLabels()[l]}</div>
      `).join('')}
    </div>

    <div class="flex gap-8 mb-16" style="font-size:12px">
      <button class="btn ${currentMode==='sentence'?'btn-primary':'btn-outline'}" data-mode="sentence" style="flex:1">逐句模式</button>
      <button class="btn ${currentMode==='full'?'btn-primary':'btn-outline'}" data-mode="full" style="flex:1">全文模式</button>
    </div>

    <div class="card" style="margin-bottom:16px">
      <div style="font-size:12px;color:var(--text-dim);margin-bottom:4px">
        <span class="tag tag-blue">${item.scene}</span>
        <span class="tag tag-orange">L${item.level}</span>
        <span style="margin-left:8px;font-size:12px;color:var(--text-dim)">${item.title}</span>
      </div>
      <div style="font-size:20px;font-weight:700;line-height:1.5;margin:12px 0">${item.text}</div>
      <div style="font-size:14px;color:var(--text-dim);margin-bottom:8px">${item.translation}</div>
      <div class="flex gap-8" style="flex-wrap:wrap">
        ${item.keywords.map(k => `<span class="tag tag-green">${k}</span>`).join('')}
      </div>
    </div>

    <div class="card">
      <div class="flex items-center justify-between" style="flex-wrap:wrap;gap:12px">
        <div class="flex gap-8">
          <button class="btn btn-outline btn-sm" id="btn-play">▶ 播放</button>
          <button class="btn ${isRecording?'btn-warning':'btn-outline'} btn-sm" id="btn-record">${isRecording?'⏹ 停止':'🎙️ 跟读'}</button>
        </div>
        <div class="flex gap-8 items-center h-scroll" style="flex:1;min-width:0">
          <span class="text-dim text-sm nowrap">速度</span>
          ${[0.5, 0.75, 1, 1.25, 1.5].map(s => `
            <button class="btn btn-outline btn-sm nowrap" data-speed="${s}" style="padding:4px 6px;font-size:11px;flex-shrink:0;${speed===s?'background:var(--accent);color:white':''}">${s}x</button>
          `).join('')}
        </div>
      </div>
    </div>

    <div id="recording-status" style="margin-top:12px"></div>
    <div id="playback-area" style="margin-top:12px"></div>
    <div id="scoring-area" style="margin-top:12px"></div>

    <div class="flex justify-between mt-16">
      <button class="btn btn-outline" id="btn-prev" ${currentIndex === 0 ? 'disabled' : ''}>⬅ 上一条</button>
      <span style="color:var(--text-dim);font-size:12px;align-self:center">L${item.level} · ${item.scene}</span>
      <button class="btn btn-primary" id="btn-next">下一条 ➡</button>
    </div>
  `;

  bindEvents(view, items);
}

function bindEvents(view, items) {
  const btnScenes = $('#btn-scenes', view);
  if (btnScenes) btnScenes.onclick = () => {
    import('./scenes.js').then(mod => mod.renderScenes(view));
  };

  view.querySelectorAll('[data-level]').forEach(el => {
    el.onclick = () => { currentLevel = parseInt(el.dataset.level); currentIndex = 0; recordingBlob = null; isRecording = false; renderShadowing(view); };
  });

  view.querySelectorAll('[data-mode]').forEach(el => {
    el.onclick = () => { currentMode = el.dataset.mode; renderShadowing(view); };
  });

  view.querySelectorAll('[data-speed]').forEach(el => {
    el.onclick = () => { speed = parseFloat(el.dataset.speed); renderShadowing(view); };
  });

  const btnPlay = $('#btn-play', view);
  if (btnPlay) btnPlay.onclick = async () => {
    const item = items[currentIndex];
    showToast('🔊 播放原音中...');
    await speak(item.text, speed);
  };

  const btnRecord = $('#btn-record', view);
  let recordingStop = null;
  if (btnRecord) btnRecord.onclick = async () => {
    if (isRecording && recordingStop) {
      const blob = await recordingStop();
      recordingBlob = blob;
      isRecording = false;
      showToast('✅ 录音完成');
      renderShadowing(view);
      return;
    }
    try {
      const { stop } = await startRecording();
      recordingStop = stop;
      isRecording = true;
      showToast('🎙️ 正在录音...点击停止');
      const statusEl = $('#recording-status', view);
      if (statusEl) {
        statusEl.innerHTML = '<div class="card recording text-center" style="border:2px solid var(--red)"><div style="font-size:24px">🔴</div><div style="font-weight:600">正在录音...</div><div class="text-dim text-sm">点击"停止"结束录音</div></div>';
      }
    } catch (e) {
      showToast('❌ 录音失败，请允许麦克风权限');
    }
  };

  // Playback + Scoring
  if (recordingBlob) {
    const area = $('#playback-area', view);
    if (area) {
      const canScore = isRecognitionSupported();
      area.innerHTML = `
        <div class="card flex items-center gap-12">
          <span style="font-size:18px">🎧</span>
          <span style="flex:1;font-size:14px">已录音</span>
          <button class="btn btn-success btn-sm" id="btn-playback">▶ 回听</button>
          ${canScore ? '<button class="btn btn-primary btn-sm" id="btn-score">🎯 评分</button>' : ''}
        </div>
      `;
      $('#btn-playback', view).onclick = () => playAudio(recordingBlob);
      const btnScore = $('#btn-score', view);
      if (btnScore) {
        btnScore.onclick = async () => {
          const item = items[currentIndex];
          showToast('🎤 请朗读上方句子...');
          try {
            const transcript = await startRecognition('en-US');
            if (!transcript || !transcript.trim()) {
              showToast('❌ 未检测到语音，请重试');
              return;
            }
            const result = scoreSimilarity(item.text, transcript);
            const scoringArea = $('#scoring-area', view);
            if (scoringArea) scoringArea.innerHTML = renderScoreDisplay(result);

            let bonus = 0;
            if (result.score >= 95) bonus = 30;
            else if (result.score >= 80) bonus = 20;
            else if (result.score >= 60) bonus = 10;
            if (bonus > 0) {
              addXP(bonus);
              showToast(`🎉 发音得分 ${result.score}% · +${bonus} XP`);
            } else {
              showToast(`发音得分 ${result.score}% · 继续加油`);
            }
          } catch (err) {
            console.error('Recognition error:', err);
            if (err === 'not-allowed') showToast('❌ 请允许麦克风权限');
            else if (err === 'no-speech') showToast('❌ 未检测到语音');
            else showToast('❌ 评分失败，请重试');
          }
        };
      }
    }
  }

  $('#btn-prev', view).onclick = () => { currentIndex--; recordingBlob = null; isRecording = false; renderShadowing(view); };
  $('#btn-next', view).onclick = () => {
    addXP(30);
    addStudyMinutes(5);
    const s = getState();
    update({ totalSentences: (s.totalSentences || 0) + 1 });
    showToast('✅ +30 XP');
    currentIndex++;
    if (currentIndex >= items.length) { currentIndex = 0; showToast('🎉 本轮完成！'); }
    recordingBlob = null;
    isRecording = false;
    renderShadowing(view);
  };
}
