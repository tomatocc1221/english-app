// js/components/score-display.js - Score visualization component
import { gradeLabels, gradeColors } from '../score.js';

export function renderScoreDisplay(result, showBonus = true) {
  const color = gradeColors[result.grade] || '#ef4444';
  const score = result.score;
  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference * (1 - score / 100);

  const wordHtml = result.wordResults.map(r => {
    let style = '';
    let label = '';
    if (r.status === 'correct') {
      style = 'color:#10b981';
    } else if (r.status === 'incorrect') {
      style = 'color:#ef4444;text-decoration:line-through';
      label = ' ✗';
    } else if (r.status === 'missed') {
      style = 'color:#64748b;text-decoration:underline;text-decoration-style:dashed';
      label = ' ○';
    } else {
      style = 'color:#a78bfa;font-style:italic';
      label = ' +';
    }
    return `<span style="${style}">${r.word}${label}</span>`;
  }).join(' ');

  let bonusHtml = '';
  if (showBonus && score >= 80) {
    const bonus = score >= 95 ? 30 : 20;
    bonusHtml = `<div style="color:var(--green);font-weight:600;margin-top:8px">🎉 发音奖励 +${bonus} XP</div>`;
  }

  return `
    <div class="card text-center">
      <div style="position:relative;width:80px;height:80px;margin:0 auto 12px">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="36" fill="none" stroke="var(--bg)" stroke-width="6"/>
          <circle cx="40" cy="40" r="36" fill="none" stroke="${color}" stroke-width="6"
            stroke-dasharray="${circumference}" stroke-dashoffset="${dashOffset}"
            stroke-linecap="round" transform="rotate(-90 40 40)"/>
        </svg>
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
          font-size:20px;font-weight:800;color:${color}">${score}%</div>
      </div>
      <div style="font-size:16px;font-weight:700;margin-bottom:8px;color:${color}">${gradeLabels[result.grade]}</div>
      <div style="line-height:2.2;font-size:14px;padding:8px 0">${wordHtml}</div>
      ${bonusHtml}
    </div>
  `;
}
