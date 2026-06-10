import { sceneCards } from '../data/scenes.js';
import { speak } from '../speech.js';
import { $, showToast } from '../utils.js';

let currentSceneId = 'sc1';
let quizMode = false;
let currentQuizIndex = 0;

export function renderScenes(view) {
  const scene = sceneCards.find(s => s.id === currentSceneId) || sceneCards[0];
  const allPhrases = scene.phrases;

  view.innerHTML = `
    <div class="page-title">📋 场景口语卡</div>
    <p class="page-subtitle">20+真实场景，开口即用</p>

    <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:16px;-webkit-overflow-scrolling:touch">
      ${sceneCards.map(s => `
        <div style="flex-shrink:0;padding:8px 14px;border-radius:20px;font-size:12px;font-weight:600;cursor:pointer;
          ${s.id===currentSceneId?'background:var(--accent);color:white':'background:var(--bg-card);color:var(--text-dim)'}"
          data-scene="${s.id}">${s.title}</div>
      `).join('')}
    </div>

    <div class="flex gap-8 mb-16">
      <button class="btn ${quizMode?'btn-outline':'btn-primary'}" id="btn-browse" style="flex:1">📖 浏览</button>
      <button class="btn ${quizMode?'btn-primary':'btn-outline'}" id="btn-quiz" style="flex:1">🧪 测验</button>
    </div>

    <div id="scene-content">
      ${quizMode ? renderQuiz(scene, currentQuizIndex, allPhrases.length) : renderBrowse(scene)}
    </div>
  `;

  bindSceneEvents(view);
}

function renderBrowse(scene) {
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

function renderQuiz(scene, index, total) {
  const phrase = scene.phrases[index];
  return `
    <div class="text-center mb-16"><div class="text-dim text-sm">${index + 1} / ${total}</div></div>
    <div class="card text-center" style="min-height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center">
      <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">请说出对应的英文</div>
      <div style="font-size:22px;font-weight:700;margin-bottom:8px">${phrase.zh}</div>
      <button class="btn btn-outline btn-sm mt-8" id="btn-reveal">👁 显示答案</button>
      <div id="answer-reveal" style="display:none;margin-top:12px">
        <div style="font-size:18px;font-weight:600;color:var(--green)">${phrase.en}</div>
        <div class="flex gap-8 justify-center mt-8">
          <button class="btn btn-outline btn-sm" data-speak-q="${index}">🔊</button>
          <button class="btn btn-success btn-sm" id="btn-got-it">✅ 说对了</button>
          <button class="btn btn-warning btn-sm" id="btn-missed">❌ 还要练</button>
        </div>
      </div>
    </div>
  `;
}

function bindSceneEvents(view) {
  view.querySelectorAll('[data-scene]').forEach(el => {
    el.onclick = () => { currentSceneId = el.dataset.scene; quizMode = false; currentQuizIndex = 0; renderScenes(view); };
  });
  $('#btn-browse', view).onclick = () => { quizMode = false; renderScenes(view); };
  $('#btn-quiz', view).onclick = () => { quizMode = true; currentQuizIndex = 0; renderScenes(view); };
  view.querySelectorAll('[data-speak]').forEach(btn => {
    btn.onclick = () => { const scene = sceneCards.find(s => s.id === currentSceneId); speak(scene.phrases[parseInt(btn.dataset.speak)].en); };
  });
  view.querySelectorAll('[data-speak-q]').forEach(btn => {
    btn.onclick = () => { const scene = sceneCards.find(s => s.id === currentSceneId); speak(scene.phrases[parseInt(btn.dataset.speakQ)].en); };
  });
  const revealBtn = $('#btn-reveal', view);
  if (revealBtn) revealBtn.onclick = () => { revealBtn.style.display = 'none'; const a = $('#answer-reveal', view); if (a) a.style.display = 'block'; };
  const gotIt = $('#btn-got-it', view);
  if (gotIt) gotIt.onclick = () => { advanceQuiz(view); showToast('✅ 很棒！'); };
  const missed = $('#btn-missed', view);
  if (missed) missed.onclick = () => { advanceQuiz(view); showToast('💪 多练就熟了'); };
}

function advanceQuiz(view) {
  currentQuizIndex++;
  const scene = sceneCards.find(s => s.id === currentSceneId);
  if (currentQuizIndex >= scene.phrases.length) { currentQuizIndex = 0; quizMode = false; renderScenes(view); showToast('🎉 全部完成！'); }
  else renderScenes(view);
}
