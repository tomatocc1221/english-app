// js/modules/movie.js
import { speak, startRecording, playAudio } from '../speech.js';
import { $, showToast } from '../utils.js';
import { addXP, addStudyMinutes, getState, update } from '../store.js';

let videoId = '';
let subtitles = [];
let currentSubIndex = 0;
let speed = 1;
let subtitleMode = 'bilingual';
let recordingBlob = null;

export function renderMovie(view) {
  view.innerHTML = `
    <div class="page-title">🎬 影视跟读</div>
    <p class="page-subtitle">粘贴YouTube链接，学真实口语</p>

    <div class="card" id="url-section">
      <input type="text" id="yt-url" placeholder="粘贴 YouTube 视频链接..."
        style="width:100%;padding:12px;border-radius:var(--radius-sm);border:1px solid var(--bg-input);background:var(--bg-input);color:var(--text);font-size:14px">
      <button class="btn btn-primary btn-block mt-8" id="btn-load">加载字幕</button>
      <div class="text-muted text-sm mt-8">💡 推荐搜索 "English conversation practice" 或 "Friends clip"</div>
    </div>

    <div id="movie-player" style="display:none">
      <div class="card" style="padding:0;overflow:hidden;border-radius:var(--radius-lg);margin-bottom:12px">
        <div id="yt-player" style="width:100%;height:200px;background:#000;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:14px">
          视频加载中...
        </div>
      </div>

      <div class="card text-center" style="min-height:80px;display:flex;flex-direction:column;justify-content:center">
        <div id="sub-zh" style="font-size:13px;color:var(--text-dim);margin-bottom:6px;display:${subtitleMode==='english'||subtitleMode==='hidden'?'none':'block'}"></div>
        <div id="sub-en" style="font-size:18px;font-weight:600;display:${subtitleMode==='hidden'?'none':'block'}"></div>
        <div id="sub-empty" style="font-size:14px;color:var(--text-muted)">点击"播放"开始跟读</div>
      </div>

      <div class="segment-bar" id="sub-mode-bar">
        <div class="segment-item ${subtitleMode==='bilingual'?'active':''}" data-mode="bilingual">👀 双语</div>
        <div class="segment-item ${subtitleMode==='english'?'active':''}" data-mode="english">🙈 仅英文</div>
        <div class="segment-item ${subtitleMode==='hidden'?'active':''}" data-mode="hidden">🔇 无字幕</div>
      </div>

      <div class="card flex items-center justify-between" style="flex-wrap:wrap;gap:12px">
        <div class="flex gap-8">
          <button class="btn btn-outline btn-sm" id="btn-m-prev">⏪</button>
          <button class="btn btn-primary btn-sm" id="btn-m-play">▶ 播放</button>
          <button class="btn btn-outline btn-sm" id="btn-m-record">🎙️</button>
          <button class="btn btn-outline btn-sm" id="btn-m-next">⏩</button>
        </div>
        <div class="flex gap-8 items-center">
          ${[0.75, 1, 1.25].map(s => `<button class="btn btn-outline btn-sm" data-mspeed="${s}" style="padding:4px 8px;font-size:11px;${speed===s?'background:var(--accent);color:white':''}">${s}x</button>`).join('')}
        </div>
      </div>

      <div id="movie-recording-status" style="margin-top:12px"></div>
      <div id="movie-playback-area" style="margin-top:12px"></div>
    </div>
  `;

  bindEvents(view);
}

function bindEvents(view) {
  $('#btn-load', view).onclick = async () => {
    const url = $('#yt-url', view).value.trim();
    if (!url) return showToast('请粘贴YouTube链接');

    const match = url.match(/(?:v=|\/)([a-zA-Z0-9_-]{11})/);
    if (!match) return showToast('❌ 无法识别YouTube链接');
    videoId = match[1];

    showToast('🔍 正在获取字幕...');

    try {
      const subs = await fetchSubtitles(videoId);
      if (!subs || subs.length === 0) {
        return showToast('❌ 该视频无英文字幕，换个视频试试');
      }
      subtitles = subs;
      currentSubIndex = 0;

      $('#url-section', view).style.display = 'none';
      const player = $('#movie-player', view);
      player.style.display = 'block';
      $('#yt-player', view).innerHTML = `
        <iframe width="100%" height="200" src="https://www.youtube.com/embed/${videoId}?enablejsapi=1&controls=1"
          frameborder="0" allow="autoplay; encrypted-media" allowfullscreen
          style="border-radius:12px"></iframe>
      `;

      showSubtitles(view);
      bindPlayerControls(view);
    } catch (e) {
      console.error(e);
      showToast('❌ 字幕加载失败，请检查链接或换一个视频');
    }
  };

  view.querySelectorAll('[data-mode]').forEach(el => {
    el.onclick = () => { subtitleMode = el.dataset.mode; renderMovie(view); };
  });
  view.querySelectorAll('[data-mspeed]').forEach(el => {
    el.onclick = () => { speed = parseFloat(el.dataset.mspeed); renderMovie(view); };
  });
}

async function fetchSubtitles(videoId) {
  try {
    const resp = await fetch(`https://www.youtube.com/watch?v=${videoId}`);
    const html = await resp.text();
    const match = html.match(/ytInitialPlayerResponse\s*=\s*({.+?});/);
    if (!match) return [];
    const data = JSON.parse(match[1]);
    const captions = data?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
    if (!captions) return [];
    const enTrack = captions.find(t => t.languageCode === 'en') || captions[0];
    const captionUrl = enTrack.baseUrl;
    const captionResp = await fetch(captionUrl);
    const xml = await captionResp.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'text/xml');
    const texts = [...doc.querySelectorAll('text')];
    return texts.map(t => ({
      start: parseFloat(t.getAttribute('start') || 0),
      dur: parseFloat(t.getAttribute('dur') || 2),
      text: t.textContent.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"'),
    }));
  } catch (e) {
    console.error('Subtitle fetch error:', e);
    return [];
  }
}

function showSubtitles(view) {
  if (!subtitles.length || currentSubIndex >= subtitles.length) return;
  const sub = subtitles[currentSubIndex];
  const subZh = $('#sub-zh', view);
  const subEn = $('#sub-en', view);
  const subEmpty = $('#sub-empty', view);
  if (subEmpty) subEmpty.style.display = 'none';
  if (subEn) subEn.textContent = sub.text;
  if (subZh) subZh.textContent = ''; // YouTube captions are English-only
}

function bindPlayerControls(view) {
  $('#btn-m-prev', view).onclick = () => { if (currentSubIndex > 0) { currentSubIndex--; recordingBlob = null; showSubtitles(view); updatePlaybackArea(view); } };
  $('#btn-m-next', view).onclick = () => {
    if (currentSubIndex < subtitles.length - 1) {
      currentSubIndex++;
      recordingBlob = null;
      showSubtitles(view);
      updatePlaybackArea(view);
      addXP(30);
      addStudyMinutes(3);
      update({ movieCount: (getState().movieCount || 0) + 1 });
      showToast('✅ +30 XP');
    }
  };

  $('#btn-m-play', view).onclick = async () => {
    if (!subtitles[currentSubIndex]) return;
    await speak(subtitles[currentSubIndex].text, speed);
  };

  $('#btn-m-record', view).onclick = async () => {
    try {
      const { stop } = await startRecording();
      const statusEl = $('#movie-recording-status', view);
      statusEl.innerHTML = '<div class="card recording text-center" style="border:2px solid var(--red)"><div style="font-size:20px">🔴 录音中</div><div class="text-sm text-dim">点击停止</div></div>';
      statusEl.onclick = async () => {
        const blob = await stop();
        recordingBlob = blob;
        statusEl.innerHTML = '';
        updatePlaybackArea(view);
        showToast('✅ 录音完成');
      };
    } catch (e) {
      showToast('❌ 录音失败');
    }
  };
}

function updatePlaybackArea(view) {
  const area = $('#movie-playback-area', view);
  if (!area) return;
  if (recordingBlob) {
    area.innerHTML = `
      <div class="card flex items-center gap-12">
        <span style="font-size:18px">🎧</span>
        <span style="flex:1;font-size:14px">已录音</span>
        <button class="btn btn-success btn-sm" id="btn-m-playback">▶ 回听</button>
      </div>
    `;
    $('#btn-m-playback', view).onclick = () => playAudio(recordingBlob);
  } else {
    area.innerHTML = '';
  }
}
