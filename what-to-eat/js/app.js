import { MEAL_CHARACTERS, MEAL_SLOTS, INTERACTION_META } from './meals.js?v=2';
import { getNowContext, detectMealSlot, computeMealResult } from './hash.js?v=2';

// ==================== DOM 引用 ====================
const todayDateTextEl = document.getElementById('today-date-text');
const mealSlotBarEl = document.getElementById('meal-slot-bar');

const viewPickEl = document.getElementById('view-pick');
const viewResultEl = document.getElementById('view-result');

// 阶段一：当前角色与互动
const pickSpriteStageEl = document.getElementById('pick-sprite-stage');
const pickCharImgEl = document.getElementById('pick-char-img');
const pickCharBandEl = document.getElementById('pick-char-band');
const pickTypeBadgeEl = document.getElementById('pick-type-badge');
const pickCharNameEl = document.getElementById('pick-char-name');
const pickSlotLabelEl = document.getElementById('pick-slot-label');
const pickGreetingEl = document.getElementById('pick-greeting');
const pickPromptEl = document.getElementById('pick-prompt');

const switchRandomBtn = document.getElementById('switch-random-btn');
const openPickerBtn = document.getElementById('open-picker-btn');

const panelChoiceEl = document.getElementById('panel-choice');
const choiceListEl = document.getElementById('choice-list');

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
const resSwitchRandomBtn = document.getElementById('res-switch-random-btn');
const resOpenPickerBtn = document.getElementById('res-open-picker-btn');
const copyBtn = document.getElementById('copy-btn');

// 指定角色弹窗抽屉
const pickerModalEl = document.getElementById('char-picker-modal');
const pickerBackdropEl = document.getElementById('picker-backdrop');
const pickerCloseBtn = document.getElementById('picker-close-btn');
const pickerBandTabsEl = document.getElementById('picker-band-tabs');
const pickerScrollBodyEl = document.getElementById('picker-scroll-body');
const pickerGridEl = document.getElementById('picker-grid');

const toastEl = document.getElementById('toast');

// ==================== 乐队筛选列表 ====================
const BAND_FILTERS = [
  { id: 'ALL', label: '全部' },
  { id: "Poppin'Party", label: 'PoPiPa' },
  { id: 'Afterglow', label: 'Afterglow' },
  { id: 'Roselia', label: 'Roselia' },
  { id: 'Hello, Happy World!', label: 'HHW' },
  { id: 'Morfonica', label: 'Morfonica' },
  { id: 'RAISE A SUILEN', label: 'RAS' },
  { id: 'MyGO!!!!!', label: 'MyGO!!!!!' },
  { id: 'Ave Mujica', label: 'Ave Mujica' },
];

// ==================== 运行状态 ====================
let toastTimer = null;
let activeBandFilter = 'ALL';

let state = {
  dateStr: '',
  slot: MEAL_SLOTS[1],
  character: null,
  lastAnswerKey: '',
  lastAnswerDisplay: '',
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

/**
 * 从 41 位角色中随机抽选 1 位，避免与 excludeId 连续重复
 * @param {string | null} [excludeId]
 */
function pickRandomCharacter(excludeId = null) {
  const candidates = excludeId
    ? MEAL_CHARACTERS.filter((c) => c.id !== excludeId)
    : MEAL_CHARACTERS;
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx] || MEAL_CHARACTERS[0];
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
      if (state.slot.id === slot.id) return;
      handleSlotChange(slot.id);
    });
    mealSlotBarEl.appendChild(btn);
  }
}

function handleSlotChange(slotId) {
  const nowCtx = getNowContext();
  const slot = MEAL_SLOTS.find((s) => s.id === slotId) || MEAL_SLOTS[1];
  state.dateStr = nowCtx.dateStr;
  state.slot = slot;
  todayDateTextEl.textContent = nowCtx.dateStr;
  renderSlotBar(slot.id);

  // 切换餐次时保留当前角色；若在结果页则按新餐次刷新该角色的落款与推荐，若在追问页则更新餐次提示
  if (!viewResultEl.hidden && state.character && state.lastAnswerKey) {
    finalizeMeal(state.lastAnswerKey, state.lastAnswerDisplay);
  } else if (state.character) {
    pickSlotLabelEl.textContent = `${slot.emoji} 本顿${slot.label}推荐人`;
  }
}

// ==================== 设置当前角色并进入追问阶段 ====================
function setActiveCharacter(character, { announce = false } = {}) {
  stopTapTimer();
  const nowCtx = getNowContext();
  state.dateStr = nowCtx.dateStr;
  state.character = character;
  state.lastAnswerKey = '';
  state.lastAnswerDisplay = '';
  state.lastShareText = '';

  todayDateTextEl.textContent = nowCtx.dateStr;
  applyCharacterTheme(character.accent);
  renderSlotBar(state.slot.id);
  renderPickStage(character, state.slot);
  setView('pick');

  if (announce) {
    showToast(`已切换为 ${character.name} ✦`);
  }
}

function renderPickStage(character, slot) {
  pickCharImgEl.classList.remove('is-enter', 'is-hop');
  void pickCharImgEl.offsetWidth;
  pickCharImgEl.src = character.image;
  pickCharImgEl.alt = `${character.name} 立绘`;
  pickCharImgEl.classList.add('is-enter');

  pickCharBandEl.textContent = character.band;
  pickCharNameEl.textContent = character.name;
  pickSlotLabelEl.textContent = `${slot.emoji} 本顿${slot.label}推荐人`;
  pickGreetingEl.textContent = character.greeting;
  pickPromptEl.textContent = character.question.prompt;

  const meta = INTERACTION_META[character.question.type] || { label: '直觉快选', icon: '✦' };
  pickTypeBadgeEl.textContent = `${meta.icon} ${meta.label}`;

  panelChoiceEl.classList.add('is-hidden');
  panelTapEl.classList.add('is-hidden');

  const q = character.question;
  if (q.type === 'tap') {
    setupTapPanel(q);
  } else {
    setupChoicePanel(q);
  }
}

function hopHostSprite() {
  pickCharImgEl.classList.remove('is-enter', 'is-hop');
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

// ==================== 形式 B：极简选项快选 ====================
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
      }, 210);
    });
    choiceListEl.appendChild(btn);
  });

  panelChoiceEl.classList.remove('is-hidden');
}

// ==================== 形式 C：3 秒快节奏点击拍板 ====================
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

// 一键直接拍板
instantPickBtn.addEventListener('click', () => {
  stopTapTimer();
  finalizeMeal('全权交给TA拍板', '全权交给TA拍板');
});

// ==================== 阶段二：确定性锁定菜单与契约落款 ====================
function finalizeMeal(answerKey, answerDisplay) {
  const { character, dateStr, slot } = state;
  if (!character) return;

  state.lastAnswerKey = answerKey;
  state.lastAnswerDisplay = answerDisplay;

  const result = computeMealResult(
    dateStr,
    slot.id,
    character.id,
    answerKey,
    character.meals.length
  );
  const dish = character.meals[result.dishIndex];
  const sealCode = `#${result.seed.toString(16).toUpperCase().padStart(8, '0')}`;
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

// ==================== 换个人问问 & 指定角色弹窗抽屉 ====================
function handleSwitchRandom() {
  const nextChar = pickRandomCharacter(state.character?.id || null);
  setActiveCharacter(nextChar, { announce: true });
}

switchRandomBtn.addEventListener('click', handleSwitchRandom);
resSwitchRandomBtn.addEventListener('click', handleSwitchRandom);

repickBtn.addEventListener('click', () => {
  if (!state.character) return;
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

function renderBandTabs() {
  pickerBandTabsEl.innerHTML = '';
  for (const band of BAND_FILTERS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    const isActive = band.id === activeBandFilter;
    btn.className = `picker-band-chip ${isActive ? 'is-active' : ''}`;
    btn.setAttribute('aria-selected', String(isActive));
    btn.textContent = band.label;
    btn.addEventListener('click', () => {
      activeBandFilter = band.id;
      renderBandTabs();
      renderPickerGrid();
      pickerScrollBodyEl.scrollTop = 0;
    });
    pickerBandTabsEl.appendChild(btn);
  }
}

function renderPickerGrid() {
  pickerGridEl.innerHTML = '';
  const list =
    activeBandFilter === 'ALL'
      ? MEAL_CHARACTERS
      : MEAL_CHARACTERS.filter((c) => c.band === activeBandFilter);

  const currentId = state.character?.id;

  for (const ch of list) {
    const isCurrent = ch.id === currentId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `picker-card ${isCurrent ? 'is-current' : ''}`;
    btn.style.setProperty('--tile-accent', ch.accent || '#f27a9e');
    btn.style.setProperty('--tile-accent-soft', hexToSoftRgba(ch.accent, 0.16));
    btn.setAttribute('aria-label', `指定 ${ch.name}（${ch.band}）`);

    btn.innerHTML = `
      ${isCurrent ? '<span class="picker-check" aria-hidden="true">✓</span>' : ''}
      <span class="picker-avatar-wrap">
        <img class="picker-avatar" src="${ch.image}" alt="" loading="lazy" decoding="async" />
      </span>
      <span class="picker-name">${escapeHtml(ch.name)}</span>
    `;

    btn.addEventListener('click', () => {
      closePickerModal();
      setActiveCharacter(ch, { announce: true });
    });

    pickerGridEl.appendChild(btn);
  }
}

function openPickerModal() {
  stopTapTimer();
  activeBandFilter = 'ALL';
  renderBandTabs();
  renderPickerGrid();
  pickerModalEl.hidden = false;
  document.body.classList.add('modal-open');

  // 将当前选中角色滚入可视区
  requestAnimationFrame(() => {
    const currentCard = pickerGridEl.querySelector('.picker-card.is-current');
    if (currentCard) {
      currentCard.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  });
}

function closePickerModal() {
  pickerModalEl.hidden = true;
  document.body.classList.remove('modal-open');
}

openPickerBtn.addEventListener('click', openPickerModal);
resOpenPickerBtn.addEventListener('click', openPickerModal);
pickerCloseBtn.addEventListener('click', closePickerModal);
pickerBackdropEl.addEventListener('click', closePickerModal);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !pickerModalEl.hidden) {
    closePickerModal();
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

// ==================== 启动：默认随机抽选 1 位角色开场 ====================
function bootstrap() {
  const nowCtx = getNowContext();
  const initialSlotId = detectMealSlot(nowCtx.hour, nowCtx.minute);
  state.dateStr = nowCtx.dateStr;
  state.slot = MEAL_SLOTS.find((s) => s.id === initialSlotId) || MEAL_SLOTS[1];

  const initialChar = pickRandomCharacter(null);
  setActiveCharacter(initialChar);
  initAmbientPetals();
}

bootstrap();
