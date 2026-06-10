import { sceneCards } from '../data/scenes.js';
import { speak, startRecognition, isRecognitionSupported } from '../speech.js';
import { $, showToast } from '../utils.js';
import { addXP, update, getState } from '../store.js';
import { scoreSimilarity } from '../score.js';
import { renderScoreDisplay } from '../components/score-display.js';

let currentSceneId = 'sc1';
let quizMode = false;
let currentQuizIndex = 0;

export function renderScenes(view) {
  const scene = sceneCards.find(s => s.id === currentSceneId) || sceneCards[0];
  const allPhrases = scene.phrases;

  view.innerHTML = `
    <div class="flex justify-between items-center mb-16">
      <div>
        <div class="page-title">📋 场景口语卡</div>
        <p class="page-subtitle">20+真实场景，开口即用</p>
      </div>
      <button class="btn btn-outline btn-sm" id="btn-back-shadow">🔙 跟读</button>
    </div>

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
  const canScore = isRecognitionSupported();
  return `
    <div class="text-center mb-16"><div class="text-dim text-sm">${index + 1} / ${total}</div></div>
    <div class="card text-center" style="min-height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center">
      <div style="font-size:12px;color:var(--text-dim);margin-bottom:8px">请说出对应的英文</div>
      <div style="font-size:22px;font-weight:700;margin-bottom:8px">${phrase.zh}</div>
      <div class="flex gap-8 mt-8">
        ${canScore ? '<button class="btn btn-primary btn-sm" id="btn-speak-answer">🎙️ 说出答案</button>' : ''}
        <button class="btn btn-outline btn-sm" id="btn-reveal">👁 显示答案</button>
      </div>
      <div id="quiz-score" style="margin-top:12px;width:100%"></div>
      <div id="answer-reveal" style="display:none;margin-top:12px;width:100%">
        <div style="font-size:18px;font-weight:600;color:var(--green)">${phrase.en}</div>
        <div class="flex gap-8 justify-center mt-8">
          <button class="btn btn-outline btn-sm" data-speak-q="${index}">🔊</button>
          <button class="btn btn-success btn-sm" id="btn-next-q">✅ 下一题</button>
        </div>
      </div>
    </div>
  `;
}

function bindSceneEvents(view) {
  view.querySelectorAll('[data-scene]').forEach(el => {
    el.onclick = () => { currentSceneId = el.dataset.scene; quizMode = false; currentQuizIndex = 0; renderScenes(view); };
  });
  $('#btn-back-shadow', view).onclick = () => {
    import('./shadowing.js').then(mod => mod.renderShadowing(view));
  };
  $('#btn-browse', view).onclick = () => { quizMode = false; renderScenes(view); };
  $('#btn-quiz', view).onclick = () => { quizMode = true; currentQuizIndex = 0; renderScenes(view); };
  view.querySelectorAll('[data-speak]').forEach(btn => {
    btn.onclick = () => { const scene = sceneCards.find(s => s.id === currentSceneId); speak(scene.phrases[parseInt(btn.dataset.speak)].en); };
  });
  view.querySelectorAll('[data-speak-q]').forEach(btn => {
    btn.onclick = () => { const scene = sceneCards.find(s => s.id === currentSceneId); speak(scene.phrases[parseInt(btn.dataset.speakQ)].en); };
  });

  // Reveal answer button (fallback)
  const revealBtn = $('#btn-reveal', view);
  if (revealBtn) revealBtn.onclick = () => {
    const speakBtn = $('#btn-speak-answer', view);
    if (speakBtn) speakBtn.style.display = 'none';
    revealBtn.style.display = 'none';
    const a = $('#answer-reveal', view);
    if (a) a.style.display = 'block';
  };

  // Next question
  const nextBtn = $('#btn-next-q', view);
  if (nextBtn) nextBtn.onclick = () => advanceQuiz(view);

  // Speak answer (voice scoring)
  const speakAnswerBtn = $('#btn-speak-answer', view);
  if (speakAnswerBtn) speakAnswerBtn.onclick = async () => {
    const scene = sceneCards.find(s => s.id === currentSceneId);
    const phrase = scene.phrases[currentQuizIndex];
    showToast('🎤 说出你的答案...');
    try {
      const transcript = await startRecognition('en-US');
      if (!transcript || !transcript.trim()) {
        showToast('❌ 未检测到语音，请重试');
        return;
      }
      const result = scoreSimilarity(phrase.en, transcript);
      const scoreArea = $('#quiz-score', view);
      if (scoreArea) scoreArea.innerHTML = renderScoreDisplay(result, false);

      // Hide speak/reveal buttons, show answer
      speakAnswerBtn.style.display = 'none';
      const rBtn = $('#btn-reveal', view);
      if (rBtn) rBtn.style.display = 'none';
      const answer = $('#answer-reveal', view);
      if (answer) answer.style.display = 'block';

      const bonus = result.score >= 95 ? 40 : result.score >= 80 ? 25 : result.score >= 60 ? 10 : 0;
      addXP(20 + bonus);
      const s = getState();
      update({ totalSentences: (s.totalSentences || 0) + 1 });
      if (bonus > 0) {
        showToast(`🎉 得分 ${result.score}% · +${20 + bonus} XP`);
      } else {
        showToast(`得分 ${result.score}% · +20 XP`);
      }
    } catch (err) {
      console.error('Recognition error:', err);
      if (err === 'not-allowed') showToast('❌ 请允许麦克风权限');
      else if (err === 'no-speech') showToast('❌ 未检测到语音');
      else showToast('❌ 评分失败，点击"显示答案"查看');
    }
  };
}

function advanceQuiz(view) {
  currentQuizIndex++;
  const scene = sceneCards.find(s => s.id === currentSceneId);
  if (currentQuizIndex >= scene.phrases.length) { currentQuizIndex = 0; quizMode = false; renderScenes(view); showToast('🎉 全部完成！'); }
  else renderScenes(view);
}
