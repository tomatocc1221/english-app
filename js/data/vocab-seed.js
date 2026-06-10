// js/data/vocab-seed.js - Seed vocabulary on first launch
import { getAll, put } from '../db.js';

const seedWords = [
  { word: 'recommend', translation: '推荐' },
  { word: 'reservation', translation: '预订' },
  { word: 'opportunity', translation: '机会' },
  { word: 'experience', translation: '体验；经历' },
  { word: 'definitely', translation: '绝对；肯定' },
  { word: 'available', translation: '可用的；有空的' },
  { word: 'schedule', translation: '日程；安排' },
  { word: 'appointment', translation: '预约' },
  { word: 'comfortable', translation: '舒服的' },
  { word: 'convenient', translation: '方便的' },
  { word: 'environment', translation: '环境' },
  { word: 'responsibility', translation: '责任' },
  { word: 'independent', translation: '独立的' },
  { word: 'especially', translation: '尤其' },
  { word: 'throughout', translation: '贯穿；遍及' },
];

export async function seedVocabulary() {
  try {
    const existing = await getAll('vocab');
    if (existing && existing.length > 0) return;
    for (const w of seedWords) {
      await put({
        id: 'v_seed_' + w.word,
        type: 'vocab',
        word: w.word,
        translation: w.translation,
        date: new Date().toISOString().slice(0, 10),
        nextReview: null,
        reviewCount: 0,
        createdAt: new Date().toISOString(),
      });
    }
  } catch (e) {
    // Silently fail — vocabulary seeding is non-critical
  }
}
