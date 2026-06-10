// js/score.js - Word-level similarity scoring for pronunciation feedback

function tokenize(text) {
  return text.toLowerCase()
    .replace(/[.,!?;:'"()]/g, '')
    .split(/\s+/)
    .filter(Boolean);
}

function alignWords(target, transcript) {
  const t = tokenize(target);
  const r = tokenize(transcript);
  const n = t.length;
  const m = r.length;

  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) dp[i][0] = i;
  for (let j = 1; j <= m; j++) dp[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = t[i - 1] === r[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }

  const ops = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (t[i - 1] === r[j - 1] ? 0 : 1)) {
      ops.unshift({ targetIdx: i - 1, recIdx: j - 1, type: t[i - 1] === r[j - 1] ? 'correct' : 'incorrect' });
      i--; j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      ops.unshift({ targetIdx: i - 1, recIdx: null, type: 'missed' });
      i--;
    } else {
      ops.unshift({ targetIdx: null, recIdx: j - 1, type: 'extra' });
      j--;
    }
  }

  const origWords = target.split(/\s+/).filter(Boolean);
  const results = [];
  let correctCount = 0;
  for (const op of ops) {
    const word = op.targetIdx !== null ? origWords[op.targetIdx] : tokenize(transcript)[op.recIdx];
    results.push({ word, status: op.type });
    if (op.type === 'correct') correctCount++;
  }

  return { results, correctCount, totalTarget: n };
}

export function scoreSimilarity(target, transcript) {
  if (!transcript || !transcript.trim()) {
    const words = target.split(/\s+/).filter(Boolean);
    return {
      score: 0,
      grade: 'try again',
      correctWords: [],
      incorrectWords: [],
      missedWords: words,
      extraWords: [],
      wordResults: words.map(w => ({ word: w, status: 'missed' })),
    };
  }

  const { results, correctCount, totalTarget } = alignWords(target, transcript);
  const score = totalTarget > 0 ? Math.round((correctCount / totalTarget) * 100) : 0;

  let grade;
  if (score >= 95) grade = 'perfect';
  else if (score >= 80) grade = 'great';
  else if (score >= 60) grade = 'good';
  else if (score >= 40) grade = 'ok';
  else grade = 'try again';

  return {
    score,
    grade,
    correctWords: results.filter(r => r.status === 'correct').map(r => r.word),
    incorrectWords: results.filter(r => r.status === 'incorrect').map(r => r.word),
    missedWords: results.filter(r => r.status === 'missed').map(r => r.word),
    extraWords: results.filter(r => r.status === 'extra').map(r => r.word),
    wordResults: results,
  };
}

export const gradeLabels = {
  perfect: '完美！发音真棒',
  great: '很不错！继续加油',
  good: '不错，再练练',
  ok: '还需努力',
  'try again': '再试一次',
};

export const gradeColors = {
  perfect: '#10b981',
  great: '#34d399',
  good: '#f59e0b',
  ok: '#f97316',
  'try again': '#ef4444',
};
