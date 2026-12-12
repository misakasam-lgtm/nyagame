import { MEAL_CHARACTERS, MEAL_SLOTS, INTERACTION_META } from './meals.js?v=1';
import {
  getNowContext,
  detectMealSlot,
  computeMealStageOne,
  computeMealStageTwo,
} from './hash.js?v=1';

// ==================== DOM 引用 ====================
const todayDateTextEl = document.getElementById('today-date-text');
const mealSlotBarEl = document.getElementById('meal-slot-bar');

const viewPickEl = document.getElementById('view-pick');
const viewResultEl = document.getElementById('view-result');

// 阶段一：推荐角色与互动
const pickSpriteStageEl = document.getElementById('pick-sprite-stage');
const pickCharImgEl = document.getElementById('pick-char-img');
const pickCharBandEl = document.getElementById('pick-char-band');
const pickTypeBadgeEl = document.getElementById('pick-type-badge');
const pickCharNameEl = document.getElementById('pick-char-name');
const pickSlotLabelEl = document.getElementById('pick-slot-label');
const pickGreetingEl = document.getElementById('pick-greeting');
const pickPromptEl = document.getElementById('pick-prompt');

const panelChoiceEl = document.getElementById('panel-choice');
const choiceListEl = document.getElementById('choice-list');

const panelTextEl = document.getElementById('panel-text');
const answerTextInputEl = document.getElementById('answer-text-input');
const answerCharCountEl = document.getElementById('answer-char-count');
const answerTextErrorEl = document.getElementById('answer-text-error');

const panelTapEl = document.getElementById('panel-tap');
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

const instantPickBtn = document.getElementById('instant-pick-btn');

// 阶段二：拍板菜单结果
const resMealRibbonEl = document.getElementById('res-meal-ribbon');
const resDishTagEl = document.getElementById('res-dish-tag');
const resDishTitleEl = document.getElementById('res-dish-title');
const resCharImgEl = document.getElementById('res-char-img');
const resCharNameEl = document.getElementById('res-char-name');
const resCharBandEl = document.getElementById('res-char-band');
const resDishReasonEl = document.getElementById('res-dish-reason');
const resSealCodeEl = document.getElementById('res-seal-code');
const resContractTextEl = document.getElementById('res-contract-text');
const repickBtn = document.getElementById('repick-btn');
const copyBtn = document.getElementById('copy-btn');

const toastEl = document.getElementById('toast');

// ==================== 状态 ====================
let toastTimer = null;
let state = {
  dateStr: '',
  slot: MEAL_SLOTS[1],
  seed1: 0,
  character: null,
  lastShareText: '',
};

let tapState = {
  durationMs: 3000,
  startedAt: 0,
  count: 0,
  status: 'idle',
  rafId: 0,
};

// ==================== 工具函数 ====================
function hexToSoftRgba(hex, alpha = 0.14) {
  const clean = String(hex || '#f27a9e').replace('#', '');
  if (clean.length !== 6) return `rgba(242, 122, 158, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyCharacterTheme(accentHex) {
  const accent = accentHex || '#f27a9e';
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
  }, 1800);
}

function triggerShake(el) {
  el.classList.remove('is-shake');
  void el.offsetWidth;
  el.classList.add('is-shake');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function setView(viewName) {
  const isPick = viewName === 'pick';
  viewPickEl.hidden = !isPick;
  viewPickEl.classList.toggle('is-active', isPick);
  viewResultEl.hidden = isPick;
  viewResultEl.classList.toggle('is-active', !isPick);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function stopTapTimer() {
  if (tapState.rafId) {
    cancelAnimationFrame(tapState.rafId);
    tapState.rafId = 0;
  }
}

// ==================== 餐次切换栏 ====================
function renderSlotBar(activeSlotId) {
  mealSlotBarEl.innerHTML = '';
  for (const slot of MEAL_SLOTS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    const isActive = slot.id === activeSlotId;
    btn.className = `slot-btn ${isActive ? 'is-active' : ''}`;
    btn.setAttribute('aria-selected', String(isActive));
    btn.innerHTML = `
      <span class="slot-emoji" aria-hidden="true">${slot.emoji}</span>
      <span>${slot.label}</span>
    `;
    btn.addEventListener('click', () => {
      if (state.slot.id === slot.id && !viewPickEl.hidden) return;
      selectMealSlot(slot.id);
    });
    mealSlotBarEl.appendChild(btn);
  }
}

// ==================== 阶段一：锁定今日该餐次推荐角色 ====================
function selectMealSlot(slotId) {
  stopTapTimer();
  const nowCtx = getNowContext();
  const slot = MEAL_SLOTS.find((s) => s.id === slotId) || MEAL_SLOTS[1];
  const stage1 = computeMealStageOne(nowCtx.dateStr, slot.id, MEAL_CHARACTERS.length);
  const character = MEAL_CHARACTERS[stage1.characterIndex];

  state = {
    dateStr: stage1.dateStr,
    slot,
    seed1: stage1.seed1,
    character,
    lastShareText: '',
  };

  todayDateTextEl.textContent = stage1.dateStr;
  applyCharacterTheme(character.accent);
  renderSlotBar(slot.id);
  renderPickStage(character, slot);
  setView('pick');
}

function renderPickStage(character, slot) {
  pickCharImgEl.classList.remove('is-hop');
  pickCharImgEl.src = character.image;
  pickCharImgEl.alt = `${character.name} 立绘`;

  pickCharBandEl.textContent = character.band;
  pickCharNameEl.textContent = character.name;
  pickSlotLabelEl.textContent = `${slot.emoji} 今日${slot.label}推荐人`;
  pickGreetingEl.textContent = character.greeting;
  pickPromptEl.textContent = character.question.prompt;

  const meta = INTERACTION_META[character.question.type] || { label: '直觉快选', icon: '✦' };
  pickTypeBadgeEl.textContent = `${meta.icon} ${meta.label}`;

  panelChoiceEl.classList.add('is-hidden');
  panelTextEl.classList.add('is-hidden');
  panelTapEl.classList.add('is-hidden');

  const q = character.question;
  if (q.type === 'choice') {
    setupChoicePanel(q);
  } else if (q.type === 'text') {
    setupTextPanel(q);
  } else if (q.type === 'tap') {
    setupTapPanel(q);
  }
}

function hopHostSprite() {
  pickCharImgEl.classList.remove('is-hop');
  void pickCharImgEl.offsetWidth;
  pickCharImgEl.classList.add('is-hop');
}

pickSpriteStageEl.addEventListener('click', hopHostSprite);
pickSpriteStageEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    hopHostSprite();
  }
});

// 形式 B：选项快选
function setupChoicePanel(q) {
  choiceListEl.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D', 'E'];
  let chosen = false;

  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.innerHTML = `
      <span class="choice-index">${letters[idx] || idx + 1}</span>
      <span class="choice-label">${escapeHtml(opt)}</span>
    `;
    btn.addEventListener('click', () => {
      if (chosen) return;
      chosen = true;
      btn.classList.add('is-selected');
      Array.from(choiceListEl.children).forEach((el) => {
        if (el !== btn) el.disabled = true;
      });
      setTimeout(() => {
        finalizeMeal(opt, opt);
      }, 220);
    });
    choiceListEl.appendChild(btn);
  });

  panelChoiceEl.classList.remove('is-hidden');
}

// 形式 A：一词定味
function setupTextPanel(q) {
  const maxLen = q.maxLength || 12;
  answerTextInputEl.value = '';
  answerTextInputEl.maxLength = maxLen;
  answerTextInputEl.placeholder = q.placeholder || '随口写下一个想吃的词…';
  answerCharCountEl.textContent = `0/${maxLen}`;
  answerTextErrorEl.textContent = '';
  panelTextEl.classList.remove('is-hidden');
}

answerTextInputEl.addEventListener('input', () => {
  const maxLen = answerTextInputEl.maxLength || 12;
  answerCharCountEl.textContent = `${answerTextInputEl.value.length}/${maxLen}`;
  if (answerTextErrorEl.textContent) answerTextErrorEl.textContent = '';
});

panelTextEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const ans = answerTextInputEl.value.trim();
  if (!ans) {
    answerTextErrorEl.textContent = '写下一个字或词，或者点下方直接拍板哦 ✦';
    triggerShake(answerTextInputEl);
    answerTextInputEl.focus();
    return;
  }
  finalizeMeal(ans, ans);
});

// 形式 C：3 秒快节奏点击拍板
function setupTapPanel(q) {
  const durationSec = q.duration || 3;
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
  tapPadTitleEl.textContent = q.tapLabel || '点击开饭！';
  tapPadSubEl.textContent = q.tapSubLabel || `轻触即刻开始 ${durationSec} 秒倒计时`;
  tapFxLayerEl.innerHTML = '';
  tapDoneBoxEl.classList.add('is-hidden');

  panelTapEl.classList.remove('is-hidden');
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

  tapPadTitleEl.textContent = `拍板完成 · ${tapState.count} 次`;
  tapPadSubEl.textContent = '食欲节拍已自动锁定';
  tapLockedNoteEl.textContent = `✦ 本轮食欲节奏已锁定：点击 ${tapState.count} 次 ✦`;
  tapDoneBoxEl.classList.remove('is-hidden');
}

function handleTapAction(clientX, clientY) {
  if (tapState.status === 'locked') return;
  if (tapState.status === 'idle') {
    tapState.status = 'running';
    tapState.startedAt = performance.now();
    tapPadEl.classList.add('is-running');
    tapPadSubEl.textContent = '继续连点！倒计时结束自动出餐！';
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
  const label = `点击${tapState.count}次`;
  finalizeMeal(label, label);
});

// 一键直接拍板（确定性固定心念键）
instantPickBtn.addEventListener('click', () => {
  stopTapTimer();
  finalizeMeal('全权交给TA拍板', '全权交给TA拍板');
});

// ==================== 阶段二：计算 seed2 并呈现拍板菜单与落款 ====================
function finalizeMeal(answerKey, answerDisplay) {
  const { seed1, character, dateStr, slot } = state;
  if (!character) return;

  const stage2 = computeMealStageTwo(seed1, character.id, answerKey, character.meals.length);
  const dish = character.meals[stage2.dishIndex];
  const sealCode = `#${stage2.seed2.toString(16).toUpperCase().padStart(8, '0')}`;
  const contractLine = `「由 ${character.name} 替你拍板 · 凭『${answerDisplay}』之念 · ${dateStr} ${slot.label}」`;

  resMealRibbonEl.textContent = `${slot.emoji} 今日${slot.label} · 拍板菜单`;
  resDishTagEl.textContent = dish.tag;
  resDishTitleEl.textContent = dish.title;

  resCharImgEl.src = character.image;
  resCharImgEl.alt = `${character.name} 立绘`;
  resCharNameEl.textContent = character.name;
  resCharBandEl.textContent = character.band;
  resDishReasonEl.textContent = dish.reason;

  resSealCodeEl.textContent = `拍板印记 ${sealCode}`;
  resContractTextEl.textContent = contractLine;

  state.lastShareText = [
    `🍽️ 今天吃啥 · ${slot.emoji} ${slot.label}拍板：${dish.title}`,
    `${character.name}（${character.band}）：${dish.reason}`,
    contractLine,
  ].join('\n');

  setView('result');
}

repickBtn.addEventListener('click', () => {
  stopTapTimer();
  renderPickStage(state.character, state.slot);
  setView('pick');
});

copyBtn.addEventListener('click', async () => {
  if (!state.lastShareText) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(state.lastShareText);
    } else {
      const ta = document.createElement('textarea');
      ta.value = state.lastShareText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast('已复制今日菜单与拍板凭证 ✦');
  } catch (_) {
    showToast('复制失败，请手动长按文字复制');
  }
});

// ==================== 轻量氛围漂浮花瓣星光 ====================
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

  const colors = ['#ffc5a8', '#ffb8d8', '#ffe19c', '#d8c8ff', '#ffccb8'];
  const particles = Array.from({ length: 16 }, (_, idx) => ({
    x: (idx / 16) * window.innerWidth,
    y: ((idx * 67) % 100) * 0.01 * window.innerHeight,
    size: 4 + (idx % 5) * 1.3,
    speedY: 0.24 + (idx % 4) * 0.12,
    driftAmp: 0.34 + (idx % 3) * 0.16,
    phase: idx * 0.75,
    rot: idx * 0.5,
    rotSpeed: (idx % 2 === 0 ? 1 : -1) * (0.007 + (idx % 3) * 0.004),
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

  function drawParticle(p) {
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
      drawParticle(p);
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

// ==================== 启动 ====================
function bootstrap() {
  const nowCtx = getNowContext();
  const initialSlotId = detectMealSlot(nowCtx.hour, nowCtx.minute);
  selectMealSlot(initialSlotId);
  initAmbientPetals();
}

bootstrap();
