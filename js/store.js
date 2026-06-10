// js/store.js - State management with localStorage
const STORE_KEY = 'english_app_state';

const defaults = {
  xp: 0,
  level: 1,
  streak: 0,
  lastStudyDate: null,
  totalMinutes: 0,
  totalSentences: 0,
  selftalkCount: 0,
  movieCount: 0,
  vocabCount: 0,
  accent: 'us',
  voiceGender: 'male',
  badges: [],
};

function load() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORE_KEY)) }; }
  catch { return { ...defaults }; }
}

function save(state) { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

let state = load();

export function getState() { return { ...state }; }

export function update(patch) {
  state = { ...state, ...patch };
  save(state);
}

export function addXP(amount) {
  state.xp += amount;
  const newLevel = Math.floor(state.xp / 1000) + 1;
  const leveledUp = newLevel > state.level;
  state.level = newLevel;
  save(state);
  return { xp: state.xp, level: state.level, leveledUp };
}

export function addStudyMinutes(minutes) {
  state.totalMinutes += minutes;
  state.lastStudyDate = new Date().toISOString().slice(0, 10);
  save(state);
}

const LEVEL_NAMES = [
  '英语小白', '开口新手', '发音练习生', '勇敢开口者', '初级交流者',
  '日常对话者', '社交达人', '旅行通', '流利表达者', '深度讨论者',
  '辩论选手', '演讲达人', '母语思维者', '文化交流者', '英语大师',
  '语言艺术家', '国际公民', '沟通领袖', '英语传奇', '双语王者'
];

export function getLevelName(level) { return LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)]; }
export function getXPForNextLevel(level) { return level * 1000; }

export function checkStreak() {
  const s = getState();
  const todayStr = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  if (s.lastStudyDate === todayStr) return s.streak;
  if (s.lastStudyDate === yesterday) {
    update({ streak: s.streak + 1, lastStudyDate: todayStr });
    return s.streak + 1;
  } else if (s.lastStudyDate && s.lastStudyDate !== todayStr) {
    update({ streak: 1, lastStudyDate: todayStr });
    return 1;
  } else {
    update({ streak: 1, lastStudyDate: todayStr });
    return 1;
  }
}
