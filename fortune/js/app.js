import { CHARACTERS, STAR_TIERS, QUESTION_TYPE_META } from './characters.js?v=2';
import { computeStageOne, computeStageTwo, getTodayDateString } from './hash.js';

// ==================== DOM 引用 ====================
const todayDateTextEl = document.getElementById('today-date-text');
const stepTrackerEl = document.getElementById('step-tracker');
const stepItems = Array.from(document.querySelectorAll('.step-item'));

const viewHomeEl = document.getElementById('view-home');
const viewQuestionEl = document.getElementById('view-question');
const viewResultEl = document.getElementById('view-result');

// 首页迎客展示
const homeCharNameEl = document.getElementById('home-char-name');
const homeCharBandEl = document.getElementById('home-char-band');
const homeCharGreetingEl = document.getElementById('home-char-greeting');
const homeCharImgEl = document.getElementById('home-char-img');
const homeSpriteStageEl = document.getElementById('home-sprite-stage');

// 阶段一表单
const questionFormEl = document.getElementById('question-form');
const questionInputEl = document.getElementById('question-input');
const homeErrorEl = document.getElementById('home-error');
const quickChipBtns = Array.from(document.querySelectorAll('.quick-chip'));

// 阶段二追问
const qCharImgEl = document.getElementById('q-char-img');
const qCharBandEl = document.getElementById('q-char-band');
const qTypeBadgeEl = document.getElementById('q-type-badge');
const qCharNameEl = document.getElementById('q-char-name');
const qUserQuestionEl = document.getElementById('q-user-question');
const qPromptTextEl = document.getElementById('q-prompt-text');
const cancelQuestionBtn = document.getElementById('cancel-question-btn');

// 形式 A：问答
const answerTextFormEl = document.getElementById('answer-text-form');
const answerTextInputEl = document.getElementById('answer-text-input');
const answerCharCountEl = document.getElementById('answer-char-count');
const answerTextErrorEl = document.getElementById('answer-text-error');

// 形式 B：选项
const answerChoicePanelEl = document.getElementById('answer-choice-panel');
const choiceListEl = document.getElementById('choice-list');

// 形式 C：限时点击小游戏
const answerTapPanelEl = document.getElementById('answer-tap-panel');
const tapTimerTextEl = document.getElementById('tap-timer-text');
const tapCountTextEl = document.getElementById('tap-count-text');
const tapProgressFillEl = document.getElementById('tap-progress-fill');
const tapPadEl = document.getElementById('tap-pad');
const tapFxLayerEl = document.getElementById('tap-fx-layer');
const tapPadTitleEl = document.getElementById('tap-pad-title');
const tapPadSubEl = document.getElementById('tap-pad-sub');
const tapDoneBoxEl = document.getElementById('tap-done-box');
const tapLockedNoteEl = document.getElementById('tap-locked-note');
const tapConfirmBtn = document.getElementById('tap-confirm-btn');

// 阶段三结果
const resStarsEl = document.getElementById('res-stars');
const resRankEl = document.getElementById('res-rank');
const resBadgeEl = document.getElementById('res-badge');
const resCharImgEl = document.getElementById('res-char-img');
const resCharNameEl = document.getElementById('res-char-name');
const resCharBandEl = document.getElementById('res-char-band');
const resFortuneTextEl = document.getElementById('res-fortune-text');
const resQuestionEl = document.getElementById('res-question');
const resCharmEl = document.getElementById('res-charm');
const resFateCodeEl = document.getElementById('res-fate-code');
const resContractTextEl = document.getElementById('res-contract-text');
const retryBtn = document.getElementById('retry-btn');
const copyBtn = document.getElementById('copy-btn');

const toastEl = document.getElementById('toast');

// ==================== 运行时状态 ====================
let toastTimer = null;
let welcomeChar = null;
let sessionState = {
  dateStr: '',
  question: '',
  seed1: 0,
  character: null,
  answerKey: '',
  answerDisplay: '',
  lastShareText: '',
};

let tapState = {
  durationMs: 4000,
  startedAt: 0,
  count: 0,
  status: 'idle', // 'idle' | 'running' | 'locked'
  rafId: 0,
};

// ==================== 工具函数 ====================
function hexToSoftRgba(hex, alpha = 0.14) {
  const clean = String(hex || '#f06aa8').replace('#', '');
  if (clean.length !== 6) return `rgba(240, 106, 168, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyCharacterTheme(accentHex) {
  const accent = accentHex || '#f06aa8';
  document.documentElement.style.setProperty('--char-accent', accent);
  document.documentElement.style.setProperty('--char-accent-soft', hexToSoftRgba(accent, 0.14));
}

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 1900);
}

function triggerShake(el) {
  el.classList.remove('is-shake');
  void el.offsetWidth;
  el.classList.add('is-shake');
}

function setActiveStage(stageNumber) {
  const views = [
    { num: 1, el: viewHomeEl },
    { num: 2, el: viewQuestionEl },
    { num: 3, el: viewResultEl },
  ];

  for (const v of views) {
    const isTarget = v.num === stageNumber;
    v.el.hidden = !isTarget;
    v.el.classList.toggle('is-active', isTarget);
  }

  if (stageNumber === 1) {
    stepTrackerEl.classList.add('is-hidden');
  } else {
    stepTrackerEl.classList.remove('is-hidden');
    for (const item of stepItems) {
      const n = Number(item.dataset.step);
      item.classList.toggle('is-done', n < stageNumber);
      item.classList.toggle('is-active', n === stageNumber);
    }
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== 首页随机迎客展示（仅用于开屏氛围） ====================
function initHomeWelcomeCharacter() {
  // 首页开屏随机展示一位迎客角色（不参与任何占卜确定性计算）
  const idx = Math.floor(Math.random() * CHARACTERS.length);
  welcomeChar = CHARACTERS[idx];
  applyCharacterTheme(welcomeChar.accent);

  homeCharNameEl.textContent = welcomeChar.name;
  homeCharBandEl.textContent = welcomeChar.band;
  homeCharGreetingEl.textContent = welcomeChar.greeting;

  homeCharImgEl.classList.remove('is-ready', 'is-hop');
  homeCharImgEl.alt = `${welcomeChar.name} 立绘`;
  homeCharImgEl.onload = () => {
    homeCharImgEl.classList.add('is-ready');
  };
  homeCharImgEl.src = welcomeChar.image;
  if (homeCharImgEl.complete && homeCharImgEl.naturalWidth > 0) {
    homeCharImgEl.classList.add('is-ready');
  }
}

function hopWelcomeSprite() {
  homeCharImgEl.classList.remove('is-ready', 'is-hop');
  void homeCharImgEl.offsetWidth;
  homeCharImgEl.classList.add('is-hop');
}

homeSpriteStageEl.addEventListener('click', hopWelcomeSprite);
homeSpriteStageEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    hopWelcomeSprite();
  }
});

// ==================== 阶段一：输入问题 -> 确定性锁定角色与追问 ====================
quickChipBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    questionInputEl.value = btn.dataset.q || '';
    homeErrorEl.textContent = '';
    questionInputEl.focus();
  });
});

questionInputEl.addEventListener('input', () => {
  if (homeErrorEl.textContent) homeErrorEl.textContent = '';
});

questionFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const raw = questionInputEl.value;
  const trimmed = raw.trim();
  if (!trimmed) {
    homeErrorEl.textContent = '请先写下今天想占卜的事情哦 ✦';
    triggerShake(questionInputEl);
    questionInputEl.focus();
    return;
  }

  const todayStr = getTodayDateString();
  todayDateTextEl.textContent = todayStr;

  // 第一阶段确定性哈希（严禁 Math.random）
  const stage1 = computeStageOne(trimmed, todayStr, CHARACTERS.length);
  const character = CHARACTERS[stage1.characterIndex];

  sessionState = {
    dateStr: stage1.dateStr,
    question: stage1.normalizedQuestion,
    seed1: stage1.seed1,
    character,
    answerKey: '',
    answerDisplay: '',
    lastShareText: '',
  };

  renderQuestionStage(character, stage1.normalizedQuestion);
  setActiveStage(2);
});

// ==================== 阶段二：渲染 3 种形式互动追问 ====================
function stopTapTimer() {
  if (tapState.rafId) {
    cancelAnimationFrame(tapState.rafId);
    tapState.rafId = 0;
  }
}

function renderQuestionStage(character, userQuestion) {
  stopTapTimer();
  applyCharacterTheme(character.accent);

  qCharImgEl.src = character.image;
  qCharImgEl.alt = `${character.name} 立绘`;
  qCharBandEl.textContent = character.band;
  qCharNameEl.textContent = character.name;
  qUserQuestionEl.textContent = `「${userQuestion}」`;
  qPromptTextEl.textContent = character.question.prompt;

  const typeMeta = QUESTION_TYPE_META[character.question.type] || { label: '直觉追问', icon: '✦' };
  qTypeBadgeEl.textContent = `${typeMeta.icon} ${typeMeta.label}`;

  // 先隐藏全部交互面板
  answerTextFormEl.classList.add('is-hidden');
  answerChoicePanelEl.classList.add('is-hidden');
  answerTapPanelEl.classList.add('is-hidden');

  const q = character.question;
  if (q.type === 'text') {
    setupTextInteraction(q);
  } else if (q.type === 'choice') {
    setupChoiceInteraction(q);
  } else if (q.type === 'tap') {
    setupTapInteraction(q);
  }
}

// 形式 A：问答题
function setupTextInteraction(q) {
  const maxLen = q.maxLength || 16;
  answerTextInputEl.value = '';
  answerTextInputEl.maxLength = maxLen;
  answerTextInputEl.placeholder = q.placeholder || '凭第一直觉写下一个词…';
  answerCharCountEl.textContent = `0/${maxLen}`;
  answerTextErrorEl.textContent = '';
  answerTextFormEl.classList.remove('is-hidden');
}

answerTextInputEl.addEventListener('input', () => {
  const maxLen = answerTextInputEl.maxLength || 16;
  answerCharCountEl.textContent = `${answerTextInputEl.value.length}/${maxLen}`;
  if (answerTextErrorEl.textContent) answerTextErrorEl.textContent = '';
});

answerTextFormEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const ans = answerTextInputEl.value.trim();
  if (!ans) {
    answerTextErrorEl.textContent = '写下一个字或一个词，作为此刻的心念吧 ✦';
    triggerShake(answerTextInputEl);
    answerTextInputEl.focus();
    return;
  }
  finalizeDivination(ans, ans);
});

// 形式 B：选项类
function setupChoiceInteraction(q) {
  choiceListEl.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D', 'E'];
  let chosen = false;

  q.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.innerHTML = `
      <span class="choice-index">${letters[idx] || idx + 1}</span>
      <span class="choice-label">${escapeHtml(optText)}</span>
    `;
    btn.addEventListener('click', () => {
      if (chosen) return;
      chosen = true;
      btn.classList.add('is-selected');
      Array.from(choiceListEl.children).forEach((el) => {
        if (el !== btn) el.disabled = true;
      });
      setTimeout(() => {
        finalizeDivination(optText, optText);
      }, 260);
    });
    choiceListEl.appendChild(btn);
  });

  answerChoicePanelEl.classList.remove('is-hidden');
}

// 形式 C：小游戏类（限时点击计数）
function setupTapInteraction(q) {
  const durationSec = q.duration || 4;
  tapState = {
    durationMs: durationSec * 1000,
    startedAt: 0,
    count: 0,
    status: 'idle',
    rafId: 0,
  };

  tapTimerTextEl.textContent = `${durationSec.toFixed(1)}s`;
  tapCountTextEl.textContent = '0 次';
  tapProgressFillEl.style.width = '100%';
  tapPadEl.classList.remove('is-running', 'is-tapped', 'is-locked');
  tapPadEl.disabled = false;
  tapPadTitleEl.textContent = q.tapLabel || '快速连点！';
  tapPadSubEl.textContent = q.tapSubLabel || `轻触即刻开始 ${durationSec} 秒倒计时`;
  tapFxLayerEl.innerHTML = '';
  tapDoneBoxEl.classList.add('is-hidden');

  answerTapPanelEl.classList.remove('is-hidden');
}

function spawnTapFx(clientX, clientY) {
  const rect = tapPadEl.getBoundingClientRect();
  const relX = typeof clientX === 'number' && clientX > 0 ? clientX - rect.left : rect.width / 2;
  const relY = typeof clientY === 'number' && clientY > 0 ? clientY - rect.top : rect.height / 2;

  const burst = document.createElement('span');
  burst.className = 'tap-burst';
  burst.textContent = '+1';
  burst.style.left = `${relX}px`;
  burst.style.top = `${relY}px`;

  const ring = document.createElement('span');
  ring.className = 'tap-ring';
  ring.style.left = `${relX}px`;
  ring.style.top = `${relY}px`;

  tapFxLayerEl.appendChild(ring);
  tapFxLayerEl.appendChild(burst);

  setTimeout(() => {
    burst.remove();
    ring.remove();
  }, 540);
}

function tickTapTimer(now) {
  if (tapState.status !== 'running') return;
  const elapsed = now - tapState.startedAt;
  const remaining = Math.max(0, tapState.durationMs - elapsed);
  const ratio = remaining / tapState.durationMs;

  tapTimerTextEl.textContent = `${(remaining / 1000).toFixed(1)}s`;
  tapProgressFillEl.style.width = `${(ratio * 100).toFixed(2)}%`;

  if (remaining <= 0) {
    lockTapResult();
    return;
  }
  tapState.rafId = requestAnimationFrame(tickTapTimer);
}

function lockTapResult() {
  stopTapTimer();
  tapState.status = 'locked';
  tapTimerTextEl.textContent = '0.0s';
  tapProgressFillEl.style.width = '0%';
  tapPadEl.classList.remove('is-running', 'is-tapped');
  tapPadEl.classList.add('is-locked');
  tapPadEl.disabled = true;

  tapPadTitleEl.textContent = `计时结束 · ${tapState.count} 次`;
  tapPadSubEl.textContent = '心念点击数已自动锁定';
  tapLockedNoteEl.textContent = `✦ 本轮心念已锁定：共点击 ${tapState.count} 次 ✦`;
  tapDoneBoxEl.classList.remove('is-hidden');
}

function handleTapAction(clientX, clientY) {
  if (tapState.status === 'locked') return;

  if (tapState.status === 'idle') {
    tapState.status = 'running';
    tapState.startedAt = performance.now();
    tapPadEl.classList.add('is-running');
    tapPadSubEl.textContent = '继续连点！时间结束自动锁定！';
    tapState.rafId = requestAnimationFrame(tickTapTimer);
  }

  tapState.count += 1;
  tapCountTextEl.textContent = `${tapState.count} 次`;

  tapPadEl.classList.add('is-tapped');
  setTimeout(() => tapPadEl.classList.remove('is-tapped'), 75);
  spawnTapFx(clientX, clientY);
}

tapPadEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  handleTapAction(e.clientX, e.clientY);
});

tapPadEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    handleTapAction(0, 0);
  }
});

tapConfirmBtn.addEventListener('click', () => {
  if (tapState.status !== 'locked') return;
  const countLabel = `点击${tapState.count}次`;
  finalizeDivination(countLabel, countLabel);
});

cancelQuestionBtn.addEventListener('click', () => {
  stopTapTimer();
  if (welcomeChar) applyCharacterTheme(welcomeChar.accent);
  setActiveStage(1);
});

// ==================== 阶段三：第二层确定性哈希 -> 解签与契约落款 ====================
function finalizeDivination(answerKey, answerDisplay) {
  const { seed1, character, question, dateStr } = sessionState;
  if (!character) return;

  sessionState.answerKey = answerKey;
  sessionState.answerDisplay = answerDisplay;

  // 先确定该星级变体数量（每档 2 条专属人设签文）
  const stage2 = computeStageTwo(seed1, character.id, answerKey, 2);
  const star = stage2.star;
  const tier = STAR_TIERS[star];
  const variants = character.fortunes[star] || character.fortunes[3];
  const rawTemplate = variants[stage2.variantIndex % variants.length];
  const fortuneLine = rawTemplate.replace(/\{q\}/g, question);

  const fateCode = `#${stage2.seed2.toString(16).toUpperCase().padStart(8, '0')}`;
  const contractLine = `「由 ${character.name} 见证 · 凭『${answerDisplay}』之念 · 于 ${dateStr} 参拜」`;

  applyCharacterTheme(character.accent);

  // 渲染星级（带逐颗弹出延迟动效）
  resStarsEl.innerHTML = '';
  resStarsEl.setAttribute('aria-label', `${star} 星`);
  for (let i = 1; i <= 5; i += 1) {
    const span = document.createElement('span');
    span.className = `star-icon ${i <= star ? 'is-lit' : ''}`;
    span.textContent = i <= star ? '★' : '☆';
    if (i <= star) {
      span.style.animationDelay = `${(i - 1) * 75}ms`;
    }
    resStarsEl.appendChild(span);
  }

  resRankEl.textContent = tier.rank;
  resRankEl.style.color = tier.color;
  resBadgeEl.textContent = tier.badge;
  resBadgeEl.style.color = tier.color;
  resBadgeEl.style.background = tier.bgTint;

  resCharImgEl.src = character.image;
  resCharImgEl.alt = `${character.name} 立绘`;
  resCharNameEl.textContent = character.name;
  resCharBandEl.textContent = character.band;
  resFortuneTextEl.textContent = fortuneLine;

  resQuestionEl.textContent = `「${question}」`;
  resCharmEl.textContent = character.luckyCharm;
  resFateCodeEl.textContent = `因果印记 ${fateCode}`;
  resContractTextEl.textContent = contractLine;

  sessionState.lastShareText = [
    `🔮 少女乐队占卜屋 · ${tier.symbol} ${tier.rank}`,
    `所问之事：「${question}」`,
    `${character.name}（${character.band}）：${fortuneLine}`,
    `今日幸运小物：${character.luckyCharm}`,
    contractLine,
  ].join('\n');

  setActiveStage(3);
}

retryBtn.addEventListener('click', () => {
  stopTapTimer();
  questionInputEl.value = '';
  homeErrorEl.textContent = '';
  if (welcomeChar) applyCharacterTheme(welcomeChar.accent);
  setActiveStage(1);
  setTimeout(() => questionInputEl.focus(), 180);
});

copyBtn.addEventListener('click', async () => {
  if (!sessionState.lastShareText) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(sessionState.lastShareText);
    } else {
      const ta = document.createElement('textarea');
      ta.value = sessionState.lastShareText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast('已复制签文与契约凭证 ✦');
  } catch (_) {
    showToast('复制失败，请手动长按文字复制');
  }
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ==================== 轻量氛围花瓣与微星粒子 ====================
function initAmbientPetals() {
  const canvas = document.getElementById('petal-canvas');
  if (!canvas) return;
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;

  const colors = ['#ffb8d8', '#d7c6ff', '#ffe29c', '#bce3ff', '#ffc8dc'];
  const particles = Array.from({ length: 18 }, (_, idx) => ({
    x: (idx / 18) * window.innerWidth,
    y: ((idx * 73) % 100) * 0.01 * window.innerHeight,
    size: 4 + (idx % 5) * 1.4,
    speedY: 0.25 + (idx % 4) * 0.14,
    driftAmp: 0.35 + (idx % 3) * 0.18,
    phase: idx * 0.7,
    rot: idx * 0.5,
    rotSpeed: (idx % 2 === 0 ? 1 : -1) * (0.008 + (idx % 3) * 0.004),
    isStar: idx % 3 === 0,
    color: colors[idx % colors.length],
    alpha: 0.36 + (idx % 4) * 0.1,
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;

    if (p.isStar) {
      const r = p.size * 0.72;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function frame(ts) {
    ctx.clearRect(0, 0, width, height);
    const t = ts * 0.001;
    for (const p of particles) {
      p.y += p.speedY;
      p.x += Math.sin(t + p.phase) * p.driftAmp;
      p.rot += p.rotSpeed;
      if (p.y > height + 16) {
        p.y = -14;
        p.x = ((p.x + width * 0.37) % width + width) % width;
      }
      drawPetal(p);
    }
    rafId = requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      rafId = requestAnimationFrame(frame);
    }
  });
  rafId = requestAnimationFrame(frame);
}

// ==================== 页面初始化 ====================
function bootstrap() {
  todayDateTextEl.textContent = getTodayDateString();
  initHomeWelcomeCharacter();
  initAmbientPetals();
}

bootstrap();
