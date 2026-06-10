import { getAll, put, remove } from '../db.js';
import { speak } from '../speech.js';
import { $, showToast } from '../utils.js';

let filter = 'all';
let words = [];

export async function renderVocab(view) {
  words = await getAll('vocab');
  const dueCount = words.filter(w => isDue(w)).length;

  view.innerHTML = `
    <div class="page-title">📚 我的词库</div>
    <p class="page-subtitle">${words.length} 个词汇 · ${dueCount} 个待复习</p>

    <div class="flex gap-8 mb-16">
      <button class="btn ${filter==='all'?'btn-primary':'btn-outline'}" data-filter="all" style="flex:1">全部</button>
      <button class="btn ${filter==='due'?'btn-primary':'btn-outline'}" data-filter="due" style="flex:1">待复习 (${dueCount})</button>
    </div>

    <div id="vocab-list">${renderWordList()}</div>
  `;

  bindVocabEvents(view);
}

function isDue(w) { if (!w.nextReview) return true; return new Date(w.nextReview) <= new Date(); }

function renderWordList() {
  let list = filter === 'due' ? words.filter(isDue) : [...words];
  if (list.length === 0) return '<div class="empty-state"><div class="icon">📖</div><div>还没有收藏词汇</div></div>';

  return list.map(w => `
    <div class="card flex items-center justify-between">
      <div style="flex:1">
        <div style="font-size:16px;font-weight:600">${w.word}</div>
        <div class="text-dim text-sm">${w.translation || ''}</div>
        <div class="flex gap-4" style="margin-top:4px">
          ${isDue(w) ? '<span class="tag tag-orange">待复习</span>' : '<span class="tag tag-green">已掌握</span>'}
        </div>
      </div>
      <div class="flex gap-8">
        <button class="btn btn-outline btn-sm" data-speak="${w.id}">🔊</button>
        <button class="btn btn-success btn-sm" data-reviewed="${w.id}">✅</button>
        <button class="btn btn-outline btn-sm" data-delete="${w.id}" style="color:var(--red)">🗑</button>
      </div>
    </div>
  `).join('');
}

function bindVocabEvents(view) {
  view.querySelectorAll('[data-filter]').forEach(btn => {
    btn.onclick = () => { filter = btn.dataset.filter; renderVocab(view); };
  });
  view.querySelectorAll('[data-speak]').forEach(btn => {
    btn.onclick = () => { const w = words.find(w => w.id === btn.dataset.speak); if (w) speak(w.word); };
  });
  view.querySelectorAll('[data-reviewed]').forEach(btn => {
    btn.onclick = async () => {
      const w = words.find(w => w.id === btn.dataset.reviewed);
      if (!w) return;
      const intervals = [1, 3, 7, 15, 30];
      const idx = w.reviewCount || 0;
      w.reviewCount = idx + 1;
      w.nextReview = new Date(Date.now() + intervals[Math.min(idx, intervals.length - 1)] * 86400000).toISOString();
      w.reviewedAt = new Date().toISOString();
      await put(w);
      showToast('✅ 已复习');
      renderVocab(view);
    };
  });
  view.querySelectorAll('[data-delete]').forEach(btn => {
    btn.onclick = async () => { await remove(btn.dataset.delete); showToast('🗑 已删除'); renderVocab(view); };
  });
}

export async function addWord(word, translation) {
  const id = 'v_' + Date.now();
  await put({ id, type: 'vocab', word, translation, date: new Date().toISOString().slice(0, 10), nextReview: null, reviewCount: 0, createdAt: new Date().toISOString() });
}
