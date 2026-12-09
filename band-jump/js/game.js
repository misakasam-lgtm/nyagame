import { GAME_CONFIG } from './config.js?v=2';
import { SoundEngine } from './audio.js?v=2';

const ISO_COS = 0.8660254;
const ISO_SIN = 0.5;
const TWO_PI = Math.PI * 2;
const FONT_FAMILY =
  '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
const damp = (current, target, halfLife, dt) =>
  target + (current - target) * Math.pow(2, -dt / Math.max(0.001, halfLife));
const pointInRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const randRange = (min, max) => min + (max - min) * Math.random();

// ============================================================================
// 本地最高纪录读写（兼容隐私模式与旧版数据升级）
// ============================================================================
function loadRecords() {
  const base = { endlessBest: 0, challengeStages: {} };
  try {
    const raw = window.localStorage.getItem(GAME_CONFIG.storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      base.endlessBest = Number.isFinite(parsed.endlessBest) ? parsed.endlessBest : 0;
      if (parsed.challengeStages && typeof parsed.challengeStages === 'object') {
        for (const [id, entry] of Object.entries(parsed.challengeStages)) {
          if (entry && entry.cleared) {
            base.challengeStages[id] = {
              cleared: true,
              bestTime:
                Number.isFinite(entry.bestTime) && entry.bestTime > 0 ? entry.bestTime : null,
            };
          }
        }
      }
    }
  } catch {
    // 忽略受限存储环境
  }
  return base;
}

function saveRecords(records) {
  try {
    window.localStorage.setItem(GAME_CONFIG.storageKey, JSON.stringify(records));
  } catch {
    // 忽略存储异常
  }
}

// ============================================================================
// Canvas 2D 基础绘图辅助
// ============================================================================
function traceRoundedRect(ctx, x, y, w, h, radius) {
  const r = Math.max(0, Math.min(radius, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI * 0.5, 0);
  ctx.lineTo(x + w, y + h - r);
  ctx.arc(x + w - r, y + h - r, r, 0, Math.PI * 0.5);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + h - r, r, Math.PI * 0.5, Math.PI);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  ctx.closePath();
}

function drawEllipseFill(ctx, cx, cy, rx, ry) {
  if (rx <= 0 || ry <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TWO_PI);
  ctx.fill();
  ctx.restore();
}

function drawEllipseStroke(ctx, cx, cy, rx, ry) {
  if (rx <= 0 || ry <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TWO_PI);
  ctx.stroke();
  ctx.restore();
}

function drawDashedSegment(ctx, x1, y1, x2, y2, dashLen, gapLen) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return;
  const ux = dx / dist;
  const uy = dy / dist;
  const step = dashLen + gapLen;
  ctx.beginPath();
  for (let d = 0; d < dist; d += step) {
    const end = Math.min(dist, d + dashLen);
    ctx.moveTo(x1 + ux * d, y1 + uy * d);
    ctx.lineTo(x1 + ux * end, y1 + uy * end);
  }
  ctx.stroke();
}

function drawStarShape(ctx, cx, cy, outerR, innerR, points) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI * 0.5 + (i * Math.PI) / points;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// ============================================================================
// 道具视觉元数据
// ============================================================================
const ITEM_META = {
  aim: {
    label: '瞄准',
    buffLabel: '瞄准线',
    color: '#3B9EFF',
    bg: '#E8F4FF',
    border: '#7CC0FF',
  },
  double: {
    label: '双倍',
    buffLabel: '双倍分',
    color: '#E68A1E',
    bg: '#FFF6DE',
    border: '#F6C25B',
  },
  shield: {
    label: '护盾',
    buffLabel: '泳圈盾',
    color: '#25A87D',
    bg: '#E6FAF3',
    border: '#7CE0BC',
  },
  time: {
    label: '+6秒',
    buffLabel: '加时',
    color: '#E85D75',
    bg: '#FFF0F3',
    border: '#FFA4BA',
  },
  magnet: {
    label: '磁吸',
    buffLabel: '精准吸',
    color: '#7C5CE0',
    bg: '#F1EBFF',
    border: '#BEA5F7',
  },
};

function drawItemIcon(ctx, type, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  if (type === 'aim') {
    ctx.strokeStyle = '#3B9EFF';
    ctx.lineWidth = Math.max(2, r * 0.17);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.7, 0, TWO_PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, 0);
    ctx.lineTo(-r * 0.35, 0);
    ctx.moveTo(r * 0.35, 0);
    ctx.lineTo(r * 0.95, 0);
    ctx.moveTo(0, -r * 0.95);
    ctx.lineTo(0, -r * 0.35);
    ctx.moveTo(0, r * 0.35);
    ctx.lineTo(0, r * 0.95);
    ctx.stroke();
    ctx.fillStyle = '#FF6F91';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, TWO_PI);
    ctx.fill();
  } else if (type === 'double') {
    ctx.fillStyle = '#F5B041';
    drawStarShape(ctx, 0, 0, r * 0.95, r * 0.48, 5);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${Math.round(r * 0.9)}px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2', 0, 1);
  } else if (type === 'shield') {
    // 泳圈护盾造型
    ctx.strokeStyle = '#34B38A';
    ctx.lineWidth = Math.max(4, r * 0.36);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, TWO_PI);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, r * 0.16);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, -0.4, 0.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, Math.PI - 0.4, Math.PI + 0.55);
    ctx.stroke();
  } else if (type === 'time') {
    ctx.strokeStyle = '#E85D75';
    ctx.lineWidth = Math.max(2, r * 0.17);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, TWO_PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.42);
    ctx.lineTo(0, 0);
    ctx.lineTo(r * 0.34, r * 0.2);
    ctx.stroke();
  } else if (type === 'magnet') {
    ctx.strokeStyle = '#7C5CE0';
    ctx.lineWidth = Math.max(3, r * 0.28);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -r * 0.05, r * 0.52, Math.PI, 0, false);
    ctx.lineTo(r * 0.52, r * 0.52);
    ctx.moveTo(-r * 0.52, -r * 0.05);
    ctx.lineTo(-r * 0.52, r * 0.52);
    ctx.stroke();
    ctx.fillStyle = '#FF6F91';
    ctx.fillRect(-r * 0.68, r * 0.32, r * 0.32, r * 0.28);
    ctx.fillRect(r * 0.36, r * 0.32, r * 0.32, r * 0.28);
  }
  ctx.restore();
}

// ============================================================================
// 主应用初始化
// ============================================================================
function startApp() {
  const canvas = document.getElementById('game-canvas');
  const stageWrap = document.getElementById('stage-wrap');
  const loaderOverlay = document.getElementById('loader-overlay');
  const loaderBarFill = document.getElementById('loader-bar-fill');
  const loaderPercent = document.getElementById('loader-percent');
  const loaderStatus = document.getElementById('loader-status');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = GAME_CONFIG.viewport.width;
  const H = GAME_CONFIG.viewport.height;
  let renderScale = Math.min(window.devicePixelRatio || 2, GAME_CONFIG.viewport.maxDpr);

  const syncCanvasResolution = () => {
    renderScale = Math.min(window.devicePixelRatio || 2, GAME_CONFIG.viewport.maxDpr);
    const targetW = Math.round(W * renderScale);
    const targetH = Math.round(H * renderScale);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
  };
  syncCanvasResolution();
  window.addEventListener('resize', syncCanvasResolution);

  const sfx = new SoundEngine();
  const records = loadRecords();

  // --------------------------------------------------------------------------
  // 三档清晰成员贴图加载（预加载完成前锁门禁）
  // --------------------------------------------------------------------------
  const characterImages = GAME_CONFIG.characters.map(() => ({
    lg: null,
    md: null,
    sm: null,
  }));

  const preloadAssets = () =>
    new Promise((resolve) => {
      const jobs = [];
      GAME_CONFIG.characters.forEach((spec, idx) => {
        jobs.push({ idx, tier: 'lg', src: spec.image });
        jobs.push({ idx, tier: 'md', src: spec.imageMd });
        jobs.push({ idx, tier: 'sm', src: spec.imageSm });
      });
      let done = 0;
      const total = jobs.length;

      const tickProgress = () => {
        done += 1;
        const pct = Math.round((done / total) * 100);
        if (loaderBarFill) loaderBarFill.style.width = `${pct}%`;
        if (loaderPercent) loaderPercent.textContent = `${pct}%`;
        if (loaderStatus) {
          loaderStatus.textContent = done >= total ? '准备就绪，马上开跳！' : '正在加载成员立绘...';
        }
        if (done >= total) {
          resolve();
        }
      };

      for (const job of jobs) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          characterImages[job.idx][job.tier] = img;
          tickProgress();
        };
        img.onerror = () => {
          tickProgress();
        };
        img.src = job.src;
      }
    });

  // --------------------------------------------------------------------------
  // 游戏状态
  // --------------------------------------------------------------------------
  let phase = 'CHAR_SELECT'; // 'CHAR_SELECT' | 'PLAYING' | 'REVIVING' | 'FALLING' | 'RESULT_WIN' | 'RESULT_LOSE'
  let mode = 'challenge'; // 'challenge' | 'endless'
  let selectedStageIdx = 0;
  let loseReason = 'none'; // 'none' | 'fall' | 'timeout'
  let selectedCharIdx = 0;
  let charBounce = 0;

  const getStage = () =>
    GAME_CONFIG.challengeStages[selectedStageIdx] || GAME_CONFIG.challengeStages[0];
  const hasNextStage = () =>
    mode === 'challenge' && selectedStageIdx < GAME_CONFIG.challengeStages.length - 1;

  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let successfulJumps = 0;
  let jumpsAttempted = 0;
  let fallCount = 0;
  let isNewRecord = false;

  let timeRemaining = getStage().timeLimitSeconds;
  let elapsedTime = 0;
  let finalElapsedTime = 0;
  let worldTime = 0;

  let platforms = [];
  let nextPlatformId = 1;
  let currentPlatformId = 0;
  let targetPlatformId = 0;
  let jumpsSinceLastItem = 0;

  // 道具 Buff 状态
  const buffs = {
    aim: 0, // 剩余瞄准线次数
    double: 0, // 剩余双倍分次数
    shield: 0, // 泳圈护盾数量（上限 2）
    magnet: 0, // 剩余磁吸精准次数
  };

  let camX = 0;
  let camZ = 0;
  let targetCamX = 0;
  let targetCamZ = 0;

  const player = {
    wx: 0,
    wz: 0,
    wy: 0,
    scaleX: 1,
    scaleY: 1,
    tilt: 0,
    facingRight: true,
    charging: false,
    chargeTime: 0,
    jumping: false,
    jumpT: 0,
    jumpDuration: 0.4,
    jumpArcHeight: 160,
    jumpStartWx: 0,
    jumpStartWz: 0,
    jumpEndWx: 0,
    jumpEndWz: 0,
    jumpDirX: 1,
    jumpDirZ: 0,
    landingBounce: 0,
    shieldFlash: 0,
    reviveFlash: 0,
    reviveTimer: 0,
    fallTimer: 0,
    fallVy: 0,
    fallTiltDir: 1,
  };

  let particles = [];
  let ripples = [];
  let popups = [];

  const clouds = [
    { x: 110, y: 195, scale: 1.05, speed: 9.5, alpha: 0.72 },
    { x: 540, y: 295, scale: 0.84, speed: 6.8, alpha: 0.62 },
    { x: 220, y: 520, scale: 0.94, speed: 7.8, alpha: 0.52 },
    { x: 610, y: 710, scale: 0.76, speed: 5.8, alpha: 0.48 },
  ];

  // --------------------------------------------------------------------------
  // 网页版优化交互热区（无抖音遮挡，布局舒展居中）
  // --------------------------------------------------------------------------
  const uiRects = {
    homeBtn: { x: 26, y: 30, w: 158, h: 50 },
    muteBtn: { x: 636, y: 30, w: 58, h: 50 },
    inGameBackBtn: { x: 24, y: 34, w: 58, h: 58 },
    inGameMuteBtn: { x: 638, y: 34, w: 58, h: 58 },
    modeChallengeBtn: { x: 122, y: 182, w: 234, h: 52 },
    modeEndlessBtn: { x: 364, y: 182, w: 234, h: 52 },
    stageBtns: [],
    charCards: [],
    startBtn: { x: 150, y: 956, w: 420, h: 94 },
    retryBtn: { x: 160, y: 724, w: 400, h: 82 },
    reselectBtn: { x: 160, y: 826, w: 192, h: 60 },
    resultHomeBtn: { x: 368, y: 826, w: 192, h: 60 },
    winReplayBtn: { x: 126, y: 826, w: 148, h: 58 },
    winReselectBtn: { x: 286, y: 826, w: 148, h: 58 },
    winHomeBtn: { x: 446, y: 826, w: 148, h: 58 },
  };

  const computeStageBtnRects = () => {
    const count = GAME_CONFIG.challengeStages.length;
    const btnW = 114;
    const btnH = 54;
    const gap = 10;
    const totalW = count * btnW + (count - 1) * gap;
    const startX = Math.round((W - totalW) * 0.5);
    const y = 254;
    uiRects.stageBtns = [];
    for (let i = 0; i < count; i++) {
      uiRects.stageBtns.push({
        x: startX + i * (btnW + gap),
        y,
        w: btnW,
        h: btnH,
      });
    }
  };
  computeStageBtnRects();

  const computeCharCardRects = () => {
    const count = GAME_CONFIG.characters.length;
    const cardW = 118;
    const cardH = 156;
    const gap = 14;
    const totalW = count * cardW + (count - 1) * gap;
    const startX = Math.round((W - totalW) * 0.5);
    const y = 752;
    uiRects.charCards = [];
    for (let i = 0; i < count; i++) {
      uiRects.charCards.push({
        x: startX + i * (cardW + gap),
        y,
        w: cardW,
        h: cardH,
      });
    }
  };
  computeCharCardRects();

  // --------------------------------------------------------------------------
  // 2.5D 等轴投影与跳跃预测
  // --------------------------------------------------------------------------
  const BASE_SCREEN_X = W * 0.5;
  const BASE_SCREEN_Y = 790;

  const projectToScreen = (wx, wz, wy) => {
    const dx = wx - camX;
    const dz = wz - camZ;
    return {
      x: BASE_SCREEN_X + (dx - dz) * ISO_COS,
      y: BASE_SCREEN_Y - (dx + dz) * ISO_SIN - wy,
    };
  };

  const findPlatform = (id) => platforms.find((p) => p.id === id);

  const computeJumpTrajectory = (chargeTime) => {
    const nxt = findPlatform(targetPlatformId);
    const clampedCharge = clamp(chargeTime, 0, GAME_CONFIG.jump.maxChargeSeconds);
    const chargeRatio = clampedCharge / GAME_CONFIG.jump.maxChargeSeconds;
    const distance =
      GAME_CONFIG.jump.minJumpDistance + clampedCharge * GAME_CONFIG.jump.chargeDistancePerSec;

    let dirX = 1;
    let dirZ = 0;
    if (nxt) {
      const aimDx = nxt.baseWx - player.wx;
      const aimDz = nxt.baseWz - player.wz;
      const aimLen = Math.hypot(aimDx, aimDz);
      if (aimLen > 1) {
        dirX = aimDx / aimLen;
        dirZ = aimDz / aimLen;
      } else {
        dirX = nxt.axisFromPrev === 'right' ? 1 : 0;
        dirZ = nxt.axisFromPrev === 'left' ? 1 : 0;
      }
    }

    return {
      chargeRatio,
      distance,
      dirX,
      dirZ,
      duration:
        GAME_CONFIG.jump.baseFlightDuration + GAME_CONFIG.jump.extraFlightDuration * chargeRatio,
      arcHeight:
        GAME_CONFIG.jump.baseArcHeight + GAME_CONFIG.jump.extraArcHeight * chargeRatio,
      endWx: player.wx + dirX * distance,
      endWz: player.wz + dirZ * distance,
    };
  };

  // --------------------------------------------------------------------------
  // 平台与道具随机生成 + 旧台回收
  // --------------------------------------------------------------------------
  const pickPalette = (excludeTop) => {
    const list = GAME_CONFIG.palette.platforms;
    let chosen = list[Math.floor(Math.random() * list.length)];
    if (excludeTop && list.length > 1 && chosen.top === excludeTop) {
      const idx = list.indexOf(chosen);
      chosen = list[(idx + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length];
    }
    return chosen;
  };

  const pickShape = () => {
    const r = Math.random();
    if (r < 0.44) return 'box';
    if (r < 0.76) return 'cylinder';
    return 'layered';
  };

  const rollItemType = () => {
    const weights =
      mode === 'endless' ? GAME_CONFIG.items.weightsEndless : GAME_CONFIG.items.weightsChallenge;
    const entries = Object.entries(weights).filter(([key]) => {
      // 护盾满 2 层时不再刷护盾
      if (key === 'shield' && buffs.shield >= 2) return false;
      return true;
    });
    const totalW = entries.reduce((sum, [, w]) => sum + w, 0);
    let r = Math.random() * totalW;
    for (const [key, w] of entries) {
      r -= w;
      if (r <= 0) return key;
    }
    return 'aim';
  };

  const spawnNextPlatform = (prev, currentScore, allowItems = true) => {
    const cfg = GAME_CONFIG.platform;
    const st = mode === 'challenge' ? getStage() : null;

    // 闯关模式读取当前关卡难度参数；无尽模式随分数平滑渐进封顶
    const diffScale = st ? st.targetScore : 55;
    const diff = clamp(currentScore / Math.max(1, diffScale), 0, 1);

    let axis = Math.random() < 0.5 ? 'right' : 'left';
    if (platforms.length >= 2) {
      const lastTwoSame =
        platforms[platforms.length - 1].axisFromPrev ===
        platforms[platforms.length - 2].axisFromPrev;
      if (lastTwoSame && Math.random() < 0.78) {
        axis = prev.axisFromPrev === 'right' ? 'left' : 'right';
      }
    }

    const narrowStart = st ? st.narrowStartScore : cfg.narrowStartScore;
    const narrowBaseChance = st ? st.narrowChance : cfg.narrowChance;
    const narrowMinR = st ? st.narrowMinRadius : cfg.narrowMinRadius;
    const narrowMaxR = st ? st.narrowMaxRadius : cfg.narrowMaxRadius;

    const isNarrow =
      currentScore >= narrowStart && Math.random() < narrowBaseChance + diff * 0.12;
    const radius = isNarrow
      ? randRange(narrowMinR, narrowMaxR)
      : randRange(cfg.normalMinRadius - diff * 7, cfg.normalMaxRadius - diff * 6);

    const minSafeGap = Math.max(cfg.minGap, prev.radius + radius + 34);
    const gapBonus = st ? st.gapMaxBonus : 0;
    const maxPhysGap = Math.min(
      cfg.maxGap + gapBonus + diff * 20,
      GAME_CONFIG.jump.minJumpDistance +
        GAME_CONFIG.jump.chargeDistancePerSec * GAME_CONFIG.jump.maxChargeSeconds * 0.8,
    );
    const gap = randRange(minSafeGap, Math.max(minSafeGap + 26, maxPhysGap));

    const baseWx = prev.baseWx + (axis === 'right' ? gap : 0);
    const baseWz = prev.baseWz + (axis === 'left' ? gap : 0);

    const movingStart = st ? st.movingStartScore : cfg.movingStartScore;
    const movingBaseChance = st ? st.movingChance : cfg.movingChance;
    const movingSpeedMult = st ? st.movingSpeedMult : 1.0;

    const canMove = currentScore >= movingStart && !prev.moving;
    const moving = canMove && Math.random() < movingBaseChance + diff * 0.1;
    const moveAmp = moving ? randRange(cfg.movingAmpMin, cfg.movingAmpMax) : 0;
    const moveSpeed = moving
      ? randRange(cfg.movingSpeedMin, cfg.movingSpeedMax) * movingSpeedMult
      : 0;
    const movePhase = Math.random() * TWO_PI;

    // 决定是否在此新跳台上刷出可拾取道具
    let item = null;
    if (allowItems && successfulJumps >= GAME_CONFIG.items.startAfterJumps && !prev.item) {
      jumpsSinceLastItem += 1;
      const pityGap = st ? st.itemPityGap : GAME_CONFIG.items.pityGap;
      const spawnChance = st ? st.itemSpawnChance : GAME_CONFIG.items.spawnChance;
      const hitPity = jumpsSinceLastItem >= pityGap;
      if (hitPity || Math.random() < spawnChance) {
        item = {
          type: rollItemType(),
          collected: false,
          bobPhase: Math.random() * TWO_PI,
        };
        jumpsSinceLastItem = 0;
      }
    }

    const plat = {
      id: nextPlatformId++,
      baseWx,
      baseWz,
      wx: baseWx,
      wz: baseWz,
      radius,
      height: randRange(cfg.minHeight, cfg.maxHeight),
      shape: pickShape(),
      palette: pickPalette(prev.palette.top),
      axisFromPrev: axis,
      moving,
      moveAmp,
      moveSpeed,
      movePhase,
      pressOffset: 0,
      spawnAnim: 0,
      item,
    };
    platforms.push(plat);
    return plat;
  };

  const recycleOldPlatforms = () => {
    const curIdx = platforms.findIndex((p) => p.id === currentPlatformId);
    if (curIdx <= GAME_CONFIG.platform.keepBehindCount) return;
    platforms.splice(0, curIdx - GAME_CONFIG.platform.keepBehindCount);
  };

  const updateCameraTarget = (snap) => {
    const cur = findPlatform(currentPlatformId);
    const nxt = findPlatform(targetPlatformId);
    if (cur && nxt) {
      targetCamX = (cur.baseWx + nxt.baseWx) * 0.5;
      targetCamZ = (cur.baseWz + nxt.baseWz) * 0.5;
    } else if (cur) {
      targetCamX = cur.baseWx;
      targetCamZ = cur.baseWz;
    }
    if (snap) {
      camX = targetCamX;
      camZ = targetCamZ;
    }
  };

  // --------------------------------------------------------------------------
  // 特效对象池
  // --------------------------------------------------------------------------
  const clearVfx = () => {
    particles = [];
    ripples = [];
    popups = [];
  };

  const spawnRipple = (wx, wz, maxRadius, color, lineWidth, maxLife) => {
    if (ripples.length >= GAME_CONFIG.limits.maxRipples) ripples.shift();
    ripples.push({ wx, wz, radius: 14, maxRadius, color, lineWidth, life: 0, maxLife });
  };

  const spawnBurstParticles = (sx, sy, count, colors, strong = false) => {
    for (let i = 0; i < count; i++) {
      if (particles.length >= GAME_CONFIG.limits.maxParticles) particles.shift();
      const angle = (TWO_PI * i) / count + randRange(-0.25, 0.25);
      const speed = strong ? randRange(125, 290) : randRange(65, 145);
      particles.push({
        x: sx + randRange(-8, 8),
        y: sy + randRange(-6, 6),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (strong ? 125 : 60),
        size: strong ? randRange(6, 12) : randRange(4, 7),
        color: colors[i % colors.length],
        alpha: 1,
        life: 0,
        maxLife: strong ? randRange(0.55, 0.92) : randRange(0.35, 0.58),
        rot: randRange(0, TWO_PI),
        vrot: randRange(-7, 7),
        shape: strong && i % 2 === 0 ? 'diamond' : 'circle',
      });
    }
  };

  const spawnWinConfetti = () => {
    const colors = ['#FF8FAB', '#FFD166', '#6EE7B7', '#7DD3FC', '#C4B5FD', '#FFA987'];
    for (let i = 0; i < 38; i++) {
      if (particles.length >= GAME_CONFIG.limits.maxParticles) particles.shift();
      const angle = randRange(-Math.PI * 0.9, -Math.PI * 0.1);
      const speed = randRange(190, 440);
      particles.push({
        x: W * 0.5 + randRange(-95, 95),
        y: 440 + randRange(-40, 40),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        size: randRange(8, 15),
        color: colors[i % colors.length],
        alpha: 1,
        life: 0,
        maxLife: randRange(1.2, 1.9),
        rot: randRange(0, TWO_PI),
        vrot: randRange(-9, 9),
        shape: 'ribbon',
      });
    }
  };

  const spawnPopup = (sx, sy, text, subText, color, scale = 1.0) => {
    if (popups.length >= GAME_CONFIG.limits.maxPopups) popups.shift();
    popups.push({
      x: sx,
      y: sy,
      vy: -90,
      text,
      subText,
      color,
      life: 0,
      maxLife: 0.96,
      scale,
    });
  };

  // --------------------------------------------------------------------------
  // 状态切换与重开清理
  // --------------------------------------------------------------------------
  const clearBuffs = () => {
    buffs.aim = 0;
    buffs.double = 0;
    buffs.shield = 0;
    buffs.magnet = 0;
  };

  const resetPlayerOnPlatform = (plat) => {
    player.wx = plat.wx;
    player.wz = plat.wz;
    player.wy = 0;
    player.scaleX = 1;
    player.scaleY = 1;
    player.tilt = 0;
    player.charging = false;
    player.chargeTime = 0;
    player.jumping = false;
    player.jumpT = 0;
    player.landingBounce = 0;
    player.shieldFlash = 0;
    player.reviveFlash = 0;
    player.reviveTimer = 0;
    player.fallTimer = 0;
    player.fallVy = 0;
  };

  const buildInitialPlatforms = () => {
    platforms = [];
    const first = {
      id: nextPlatformId++,
      baseWx: 0,
      baseWz: 0,
      wx: 0,
      wz: 0,
      radius: GAME_CONFIG.platform.startRadius,
      height: 56,
      shape: 'box',
      palette: GAME_CONFIG.palette.platforms[0],
      axisFromPrev: 'right',
      moving: false,
      moveAmp: 0,
      moveSpeed: 0,
      movePhase: 0,
      pressOffset: 0,
      spawnAnim: 1,
      item: null,
    };
    platforms.push(first);
    currentPlatformId = first.id;

    // 第二个跳台开局有概率附带一个「瞄准镜」道具（极难/挑战略降低初始赠送概率）
    const second = spawnNextPlatform(first, 0, false);
    second.spawnAnim = 1;
    const starterAimChance = mode === 'challenge' && selectedStageIdx >= 3 ? 0.38 : 0.65;
    if (Math.random() < starterAimChance) {
      second.item = { type: 'aim', collected: false, bobPhase: 0 };
      jumpsSinceLastItem = 0;
    }
    targetPlatformId = second.id;
    player.facingRight = second.axisFromPrev === 'right';
    resetPlayerOnPlatform(first);
    updateCameraTarget(true);
  };

  const enterCharSelect = () => {
    clearVfx();
    clearBuffs();
    activePointerId = null;
    spaceHeld = false;
    phase = 'CHAR_SELECT';
    loseReason = 'none';
    score = 0;
    combo = 0;
    maxCombo = 0;
    successfulJumps = 0;
    jumpsAttempted = 0;
    fallCount = 0;
    jumpsSinceLastItem = 0;
    isNewRecord = false;
    timeRemaining = getStage().timeLimitSeconds;
    elapsedTime = 0;
    finalElapsedTime = 0;
    buildInitialPlatforms();
  };

  const startNewRound = () => {
    clearVfx();
    clearBuffs();
    activePointerId = null;
    spaceHeld = false;
    phase = 'PLAYING';
    loseReason = 'none';
    score = 0;
    combo = 0;
    maxCombo = 0;
    successfulJumps = 0;
    jumpsAttempted = 0;
    fallCount = 0;
    jumpsSinceLastItem = 0;
    isNewRecord = false;
    timeRemaining = getStage().timeLimitSeconds;
    elapsedTime = 0;
    finalElapsedTime = 0;
    buildInitialPlatforms();
  };

  const triggerChallengeWin = () => {
    if (phase !== 'PLAYING') return;
    phase = 'RESULT_WIN';
    loseReason = 'none';
    finalElapsedTime = elapsedTime;
    player.charging = false;
    player.jumping = false;
    activePointerId = null;
    spaceHeld = false;

    const st = getStage();
    const prevRec = records.challengeStages[st.id];
    const tVal = Number(finalElapsedTime.toFixed(1));
    if (!prevRec || !prevRec.cleared || prevRec.bestTime === null || tVal < prevRec.bestTime) {
      records.challengeStages[st.id] = { cleared: true, bestTime: tVal };
      isNewRecord = true;
      saveRecords(records);
    }
    sfx.play('win');
    spawnWinConfetti();
  };

  const triggerTimeoutLose = () => {
    if (phase !== 'PLAYING' && phase !== 'REVIVING') return;
    phase = 'RESULT_LOSE';
    loseReason = 'timeout';
    timeRemaining = 0;
    finalElapsedTime = elapsedTime;
    player.charging = false;
    player.jumping = false;
    activePointerId = null;
    spaceHeld = false;
    sfx.play('fall');
  };

  const triggerChallengeRevive = (tiltDir) => {
    if (phase !== 'PLAYING') return;
    const st = getStage();
    const deducted = Math.min(score, st.fallPenalty);
    score = Math.max(0, score - st.fallPenalty);
    combo = 0;
    fallCount += 1;

    phase = 'REVIVING';
    player.charging = false;
    player.jumping = false;
    player.reviveTimer = 0;
    player.fallVy = 30;
    player.fallTiltDir = tiltDir;
    activePointerId = null;
    spaceHeld = false;
    sfx.play('fall');

    const pos = projectToScreen(player.wx, player.wz, 0);
    spawnBurstParticles(pos.x, pos.y - 16, 10, ['#FF8FAB', '#E85D75', '#FFFFFF'], false);
    if (deducted > 0) {
      spawnPopup(pos.x, pos.y - 108, `-${deducted} 分`, '失足复活', '#E85D75', 1.15);
    } else {
      spawnPopup(pos.x, pos.y - 108, '失足复活', '回到跳台', '#E85D75', 1.06);
    }
  };

  const triggerFall = (tiltDir) => {
    if (phase !== 'PLAYING') return;
    phase = 'FALLING';
    loseReason = 'fall';
    finalElapsedTime = elapsedTime;
    player.charging = false;
    player.jumping = false;
    player.fallTimer = 0;
    player.fallVy = 40;
    player.fallTiltDir = tiltDir;
    activePointerId = null;
    spaceHeld = false;

    if (mode === 'endless' && score > records.endlessBest) {
      records.endlessBest = score;
      isNewRecord = true;
      saveRecords(records);
    }
    sfx.play('fall');
  };

  // --------------------------------------------------------------------------
  // 道具拾取处理
  // --------------------------------------------------------------------------
  const collectPlatformItem = (plat, screenPos) => {
    if (!plat.item || plat.item.collected) return;
    const type = plat.item.type;
    plat.item.collected = true;
    const meta = ITEM_META[type];

    sfx.play('item');
    spawnBurstParticles(
      screenPos.x,
      screenPos.y - 46,
      14,
      [meta.color, '#FFFFFF', '#FFD166', meta.border],
      true,
    );

    if (type === 'aim') {
      buffs.aim += GAME_CONFIG.items.aimCharges;
      spawnPopup(
        screenPos.x,
        screenPos.y - 165,
        `瞄准线 ×${GAME_CONFIG.items.aimCharges}`,
        '获得道具',
        meta.color,
        1.04,
      );
    } else if (type === 'double') {
      buffs.double += GAME_CONFIG.items.doubleCharges;
      spawnPopup(
        screenPos.x,
        screenPos.y - 165,
        `双倍分 ×${GAME_CONFIG.items.doubleCharges}`,
        '获得道具',
        meta.color,
        1.04,
      );
    } else if (type === 'shield') {
      buffs.shield = Math.min(2, buffs.shield + 1);
      spawnPopup(
        screenPos.x,
        screenPos.y - 165,
        '泳圈护盾 +1',
        mode === 'challenge' ? '失足免扣分救回' : '失足自动救回',
        meta.color,
        1.04,
      );
    } else if (type === 'time') {
      const st = getStage();
      const addSec = st.timeBonusSeconds ?? GAME_CONFIG.items.timeBonusSeconds;
      timeRemaining = Math.min(st.timeLimitSeconds + 10, timeRemaining + addSec);
      spawnPopup(
        screenPos.x,
        screenPos.y - 165,
        `时间 +${addSec}秒`,
        '沙漏加时',
        meta.color,
        1.06,
      );
    } else if (type === 'magnet') {
      buffs.magnet += GAME_CONFIG.items.magnetCharges;
      spawnPopup(
        screenPos.x,
        screenPos.y - 165,
        `精准磁吸 ×${GAME_CONFIG.items.magnetCharges}`,
        '中心判定扩大',
        meta.color,
        1.04,
      );
    }
  };

  // --------------------------------------------------------------------------
  // 跳跃与落点判定
  // --------------------------------------------------------------------------
  const isPointInsidePlatform = (wx, wz, plat, extraMargin = 1.0) => {
    const dx = wx - plat.wx;
    const dz = wz - plat.wz;
    const r = plat.radius * GAME_CONFIG.jump.edgeForgiveness * extraMargin;
    if (plat.shape === 'cylinder') {
      return Math.hypot(dx, dz) <= r;
    }
    return Math.abs(dx) <= r && Math.abs(dz) <= r;
  };

  const beginCharge = () => {
    if (phase !== 'PLAYING' || player.jumping || player.charging) return;
    player.charging = true;
    player.chargeTime = 0;
  };

  const cancelCharge = () => {
    if (!player.charging) return;
    player.charging = false;
    player.chargeTime = 0;
    const cur = findPlatform(currentPlatformId);
    if (cur) cur.pressOffset = 0;
  };

  const releaseJump = () => {
    if (phase !== 'PLAYING' || !player.charging || player.jumping) return;
    const nxt = findPlatform(targetPlatformId);
    if (!nxt) {
      cancelCharge();
      return;
    }

    const traj = computeJumpTrajectory(player.chargeTime);
    if (buffs.aim > 0) {
      buffs.aim -= 1;
    }

    player.charging = false;
    player.chargeTime = 0;
    player.jumping = true;
    player.jumpT = 0;
    player.jumpDuration = traj.duration;
    player.jumpArcHeight = traj.arcHeight;
    player.jumpStartWx = player.wx;
    player.jumpStartWz = player.wz;
    player.jumpEndWx = traj.endWx;
    player.jumpEndWz = traj.endWz;
    player.jumpDirX = traj.dirX;
    player.jumpDirZ = traj.dirZ;
    player.facingRight = nxt.axisFromPrev === 'right';
    jumpsAttempted += 1;

    sfx.play('jump');
  };

  const resolveLanding = () => {
    player.jumping = false;
    player.wy = 0;
    player.wx = player.jumpEndWx;
    player.wz = player.jumpEndWz;

    const cur = findPlatform(currentPlatformId);
    const nxt = findPlatform(targetPlatformId);

    const hasMagnet = buffs.magnet > 0;
    const magnetMargin = hasMagnet ? 1.14 : 1.0;

    // 1. 成功落在下一目标跳台
    if (nxt && isPointInsidePlatform(player.wx, player.wz, nxt, magnetMargin)) {
      if (hasMagnet) {
        buffs.magnet -= 1;
        // 磁吸道具轻柔把边缘落点拉回平台内并放大中心区
        const dx = player.wx - nxt.wx;
        const dz = player.wz - nxt.wz;
        player.wx = nxt.wx + dx * 0.58;
        player.wz = nxt.wz + dz * 0.58;
      }

      const centerDist = Math.hypot(player.wx - nxt.wx, player.wz - nxt.wz);
      const basePerfectRatio =
        mode === 'challenge'
          ? getStage().perfectRadiusRatio
          : GAME_CONFIG.scoring.perfectRadiusRatio;
      const perfectRatio = hasMagnet ? GAME_CONFIG.scoring.magnetPerfectRatio : basePerfectRatio;
      const isPerfect = centerDist <= nxt.radius * perfectRatio;

      let baseGain = GAME_CONFIG.scoring.normalScore;
      if (isPerfect) {
        combo += 1;
        if (combo > maxCombo) maxCombo = combo;
        baseGain = Math.min(
          GAME_CONFIG.scoring.maxPerfectScore,
          GAME_CONFIG.scoring.perfectScore + (combo - 1) * GAME_CONFIG.scoring.comboStepBonus,
        );
      } else {
        combo = 0;
      }

      let doubled = false;
      if (buffs.double > 0) {
        buffs.double -= 1;
        doubled = true;
      }
      const gained = doubled ? baseGain * 2 : baseGain;

      score += gained;
      successfulJumps += 1;
      player.landingBounce = 1;
      nxt.pressOffset = 10;

      // 无尽模式即时更新历史最高
      if (mode === 'endless' && score > records.endlessBest) {
        records.endlessBest = score;
        isNewRecord = true;
        saveRecords(records);
      }

      const screenPos = projectToScreen(player.wx, player.wz, 0);
      if (isPerfect) {
        sfx.play('perfect', combo);
        spawnRipple(player.wx, player.wz, nxt.radius * 1.38, '#F5B041', 5, 0.58);
        spawnRipple(player.wx, player.wz, nxt.radius * 0.95, '#34B38A', 3.5, 0.44);
        spawnBurstParticles(
          screenPos.x,
          screenPos.y - 10,
          18,
          ['#FFD166', '#FF8FAB', '#6EE7B7', '#7DD3FC', '#C4B5FD'],
          true,
        );
        const prefix = doubled ? '双倍' : '';
        const title = combo >= 2 ? `${prefix}连跳 ×${combo}` : `${prefix}完美中心`;
        spawnPopup(
          screenPos.x,
          screenPos.y - 122,
          `+${gained}`,
          title,
          doubled ? '#D97706' : '#E68A1E',
          combo >= 2 || doubled ? 1.18 : 1.08,
        );
      } else {
        sfx.play('land');
        spawnRipple(
          player.wx,
          player.wz,
          nxt.radius * 0.9,
          doubled ? '#F5B041' : '#FFFFFF',
          4,
          0.42,
        );
        spawnBurstParticles(
          screenPos.x,
          screenPos.y - 8,
          8,
          doubled ? ['#FFD166', '#FFF2B8', '#FF8FAB'] : ['#FFFFFF', '#FFE699', '#B8F2E6'],
          false,
        );
        spawnPopup(
          screenPos.x,
          screenPos.y - 108,
          `+${gained}`,
          doubled ? '双倍得分' : '',
          doubled ? '#E68A1E' : '#473B35',
          doubled ? 1.08 : 1.0,
        );
      }

      // 拾取该平台上的道具
      collectPlatformItem(nxt, screenPos);

      // 推进跳台并回收旧台
      currentPlatformId = nxt.id;
      const upcoming = spawnNextPlatform(nxt, score, true);
      targetPlatformId = upcoming.id;
      player.facingRight = upcoming.axisFromPrev === 'right';
      recycleOldPlatforms();
      updateCameraTarget(false);

      if (mode === 'challenge' && score >= getStage().targetScore) {
        triggerChallengeWin();
      }
      return;
    }

    // 2. 蓄力较短，安全落回当前跳台
    if (cur && isPointInsidePlatform(player.wx, player.wz, cur, 1.0)) {
      player.landingBounce = 0.65;
      cur.pressOffset = 6;
      sfx.play('land');
      spawnRipple(player.wx, player.wz, cur.radius * 0.6, '#FFFFFF', 3, 0.35);
      return;
    }

    // 3. 跳空失足 -> 若持有「泳圈护盾」则自动救回当前平台（闯关模式免扣分）
    if (buffs.shield > 0 && cur) {
      buffs.shield -= 1;
      combo = 0;
      player.wx = cur.wx;
      player.wz = cur.wz;
      player.wy = 0;
      player.landingBounce = 1.1;
      player.shieldFlash = 1.0;
      cur.pressOffset = 10;
      sfx.play('shield');
      const savePos = projectToScreen(cur.wx, cur.wz, 0);
      spawnRipple(cur.wx, cur.wz, cur.radius * 1.45, '#34B38A', 5, 0.62);
      spawnBurstParticles(savePos.x, savePos.y - 25, 16, ['#34B38A', '#7DD3FC', '#FFFFFF'], true);
      spawnPopup(
        savePos.x,
        savePos.y - 130,
        '泳圈救场！',
        mode === 'challenge' ? '护盾免扣分' : '护盾生效',
        '#25A87D',
        1.12,
      );
      return;
    }

    // 4. 无护盾跳空 -> 闯关模式扣分并在当前跳台复活；无尽模式直接跌落结算
    const tiltDir = player.jumpDirX >= player.jumpDirZ ? 1 : -1;
    if (mode === 'challenge' && cur) {
      triggerChallengeRevive(tiltDir);
    } else {
      triggerFall(tiltDir);
    }
  };

  // --------------------------------------------------------------------------
  // 统一输入控制（手机触屏 + 桌面鼠标 + 键盘空格，全面防默认冲突）
  // --------------------------------------------------------------------------
  let activePointerId = null;
  let spaceHeld = false;

  const clientToLogical = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const rw = rect.width > 0 ? rect.width : W;
    const rh = rect.height > 0 ? rect.height : H;
    return {
      x: ((clientX - rect.left) * W) / rw,
      y: ((clientY - rect.top) * H) / rh,
    };
  };

  const handlePointerDown = (x, y, id) => {
    sfx.unlock();

    if (phase === 'CHAR_SELECT') {
      if (pointInRect(x, y, uiRects.homeBtn)) {
        sfx.play('select');
        window.location.href = GAME_CONFIG.homeHref;
        return;
      }
      if (pointInRect(x, y, uiRects.muteBtn)) {
        sfx.toggle();
        return;
      }
      if (pointInRect(x, y, uiRects.modeChallengeBtn)) {
        if (mode !== 'challenge') {
          mode = 'challenge';
          sfx.play('select');
        }
        return;
      }
      if (pointInRect(x, y, uiRects.modeEndlessBtn)) {
        if (mode !== 'endless') {
          mode = 'endless';
          sfx.play('select');
        }
        return;
      }
      if (mode === 'challenge') {
        for (let i = 0; i < uiRects.stageBtns.length; i++) {
          if (pointInRect(x, y, uiRects.stageBtns[i])) {
            if (selectedStageIdx !== i) {
              selectedStageIdx = i;
              sfx.play('select');
            }
            return;
          }
        }
      }
      for (let i = 0; i < uiRects.charCards.length; i++) {
        if (pointInRect(x, y, uiRects.charCards[i])) {
          if (selectedCharIdx !== i) {
            selectedCharIdx = i;
            charBounce = 1;
            sfx.play('select');
          }
          return;
        }
      }
      if (pointInRect(x, y, uiRects.startBtn)) {
        sfx.play('select');
        startNewRound();
        return;
      }
      return;
    }

    if (phase === 'RESULT_WIN' || phase === 'RESULT_LOSE') {
      const canAdvance = phase === 'RESULT_WIN' && hasNextStage();
      if (pointInRect(x, y, uiRects.retryBtn)) {
        sfx.play('select');
        if (canAdvance) {
          selectedStageIdx += 1;
        }
        startNewRound();
        return;
      }
      if (canAdvance) {
        if (pointInRect(x, y, uiRects.winReplayBtn)) {
          sfx.play('select');
          startNewRound();
          return;
        }
        if (pointInRect(x, y, uiRects.winReselectBtn)) {
          sfx.play('select');
          enterCharSelect();
          return;
        }
        if (pointInRect(x, y, uiRects.winHomeBtn)) {
          sfx.play('select');
          window.location.href = GAME_CONFIG.homeHref;
          return;
        }
      } else {
        if (pointInRect(x, y, uiRects.reselectBtn)) {
          sfx.play('select');
          enterCharSelect();
          return;
        }
        if (pointInRect(x, y, uiRects.resultHomeBtn)) {
          sfx.play('select');
          window.location.href = GAME_CONFIG.homeHref;
          return;
        }
      }
      return;
    }

    if (phase === 'PLAYING' || phase === 'REVIVING') {
      if (pointInRect(x, y, uiRects.inGameBackBtn)) {
        sfx.play('select');
        enterCharSelect();
        return;
      }
      if (pointInRect(x, y, uiRects.inGameMuteBtn)) {
        sfx.toggle();
        return;
      }
      if (phase !== 'PLAYING' || activePointerId !== null) return;
      activePointerId = id;
      beginCharge();
    }
  };

  const handlePointerUp = (id) => {
    if (activePointerId !== id) return;
    activePointerId = null;
    if (phase === 'PLAYING') releaseJump();
  };

  const handlePointerCancel = (id) => {
    if (activePointerId !== id) return;
    activePointerId = null;
    cancelCharge();
  };

  canvas.addEventListener(
    'pointerdown',
    (e) => {
      e.preventDefault();
      try {
        canvas.setPointerCapture?.(e.pointerId);
      } catch {
        // 忽略捕获失败
      }
      const pt = clientToLogical(e.clientX, e.clientY);
      handlePointerDown(pt.x, pt.y, e.pointerId);
    },
    { passive: false },
  );

  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (activePointerId === e.pointerId) {
        e.preventDefault();
      }
    },
    { passive: false },
  );

  canvas.addEventListener(
    'pointerup',
    (e) => {
      e.preventDefault();
      handlePointerUp(e.pointerId);
    },
    { passive: false },
  );

  canvas.addEventListener(
    'pointercancel',
    (e) => {
      e.preventDefault();
      handlePointerCancel(e.pointerId);
    },
    { passive: false },
  );

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  if (stageWrap) {
    stageWrap.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  // 桌面键盘快捷支持（空格蓄力跳跃/开玩，R 快捷重开）
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (e.repeat) return;
      sfx.unlock();
      if (phase === 'CHAR_SELECT') {
        sfx.play('select');
        startNewRound();
      } else if (phase === 'RESULT_WIN' || phase === 'RESULT_LOSE') {
        sfx.play('select');
        if (phase === 'RESULT_WIN' && hasNextStage()) {
          selectedStageIdx += 1;
        }
        startNewRound();
      } else if (phase === 'PLAYING' && !spaceHeld) {
        spaceHeld = true;
        beginCharge();
      }
    } else if (e.code === 'KeyR' && (phase === 'RESULT_WIN' || phase === 'RESULT_LOSE')) {
      sfx.play('select');
      startNewRound();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && spaceHeld) {
      e.preventDefault();
      spaceHeld = false;
      if (phase === 'PLAYING') releaseJump();
    }
  });

  window.addEventListener('blur', () => {
    activePointerId = null;
    spaceHeld = false;
    cancelCharge();
  });

  // --------------------------------------------------------------------------
  // 逻辑帧更新
  // --------------------------------------------------------------------------
  const update = (dt) => {
    worldTime += dt;
    charBounce = Math.max(0, charBounce - dt * 4.5);
    player.shieldFlash = Math.max(0, player.shieldFlash - dt * 2.2);
    player.reviveFlash = Math.max(0, player.reviveFlash - dt * 2.4);

    for (const c of clouds) {
      c.x += c.speed * dt;
      if (c.x > W + 150) c.x = -150;
    }

    const activePlay = phase === 'PLAYING' || phase === 'REVIVING';
    for (const p of platforms) {
      if (p.spawnAnim < 1) {
        p.spawnAnim = Math.min(1, p.spawnAnim + dt * 4.2);
      }
      if (p.pressOffset > 0.05) {
        p.pressOffset = damp(p.pressOffset, 0, 0.07, dt);
      } else {
        p.pressOffset = 0;
      }
      if (p.moving && activePlay && p.id !== currentPlatformId) {
        const offset = Math.sin(worldTime * p.moveSpeed + p.movePhase) * p.moveAmp;
        p.wx = p.baseWx + offset * 0.707;
        p.wz = p.baseWz - offset * 0.707;
      }
    }

    if (activePlay) {
      elapsedTime += dt;
      if (mode === 'challenge') {
        timeRemaining = Math.max(0, timeRemaining - dt);
        if (timeRemaining <= 0) {
          triggerTimeoutLose();
        }
      }
    }

    if (phase === 'PLAYING') {
      const cur = findPlatform(currentPlatformId);
      if (player.charging) {
        player.chargeTime = Math.min(GAME_CONFIG.jump.maxChargeSeconds, player.chargeTime + dt);
        const ratio = player.chargeTime / GAME_CONFIG.jump.maxChargeSeconds;
        player.scaleY = 1 - 0.3 * ratio;
        player.scaleX = 1 + 0.16 * ratio;
        if (cur) cur.pressOffset = 14 * ratio;
      } else if (player.jumping) {
        player.jumpT += dt / Math.max(0.08, player.jumpDuration);
        if (player.jumpT >= 1) {
          resolveLanding();
        } else {
          const t = player.jumpT;
          player.wx = player.jumpStartWx + (player.jumpEndWx - player.jumpStartWx) * t;
          player.wz = player.jumpStartWz + (player.jumpEndWz - player.jumpStartWz) * t;
          player.wy = 4 * player.jumpArcHeight * t * (1 - t);
          const stretch = Math.sin(t * Math.PI) * 0.12;
          player.scaleX = 1 - stretch * 0.5;
          player.scaleY = 1 + stretch;
          player.tilt = Math.sin(t * Math.PI) * 0.16 * (player.facingRight ? 1 : -1);
        }
      } else {
        player.landingBounce = Math.max(0, player.landingBounce - dt * 4.8);
        const bounce = Math.sin(player.landingBounce * Math.PI) * 0.14;
        const breath = Math.sin(worldTime * 3.4) * 0.022;
        player.scaleX = 1 + bounce - breath * 0.5;
        player.scaleY = 1 - bounce + breath;
        player.tilt = damp(player.tilt, 0, 0.06, dt);
      }
    } else if (phase === 'REVIVING') {
      player.reviveTimer += dt;
      player.fallVy += 1100 * dt;
      player.wy -= player.fallVy * dt;
      player.tilt += 3.8 * dt * player.fallTiltDir;
      player.scaleX = 1;
      player.scaleY = 1;
      if (player.reviveTimer >= GAME_CONFIG.rules.reviveDurationSeconds) {
        const cur = findPlatform(currentPlatformId);
        if (cur) {
          player.wx = cur.wx;
          player.wz = cur.wz;
          cur.pressOffset = 8;
          spawnRipple(cur.wx, cur.wz, cur.radius * 1.2, '#FF8FAB', 4, 0.45);
        }
        player.wy = 0;
        player.tilt = 0;
        player.scaleX = 1;
        player.scaleY = 1;
        player.landingBounce = 1.0;
        player.reviveFlash = 1.0;
        phase = 'PLAYING';
        sfx.play('land');
      }
    } else if (phase === 'FALLING') {
      player.fallTimer += dt;
      player.fallVy += 1450 * dt;
      player.wy -= player.fallVy * dt;
      player.tilt += 4.2 * dt * player.fallTiltDir;
      player.scaleX = 1;
      player.scaleY = 1;
      if (player.fallTimer >= GAME_CONFIG.rules.fallDurationSeconds) {
        phase = 'RESULT_LOSE';
        loseReason = 'fall';
      }
    } else if (phase === 'CHAR_SELECT') {
      const breath = Math.sin(worldTime * 3.2) * 0.025;
      player.scaleX = 1 - breath * 0.5;
      player.scaleY = 1 + breath;
      player.tilt = 0;
    }

    camX = damp(camX, targetCamX, 0.13, dt);
    camZ = damp(camZ, targetCamZ, 0.13, dt);

    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        ripples.splice(i, 1);
      } else {
        const u = r.life / r.maxLife;
        r.radius = 12 + (r.maxRadius - 12) * (1 - Math.pow(1 - u, 2));
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
      } else {
        p.vy += (p.shape === 'ribbon' ? 380 : 560) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        p.alpha = 1 - p.life / p.maxLife;
      }
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life += dt;
      if (pop.life >= pop.maxLife) {
        popups.splice(i, 1);
      } else {
        pop.y += pop.vy * dt;
        pop.vy *= Math.pow(0.25, dt);
      }
    }
  };

  // --------------------------------------------------------------------------
  // 浅色清爽画面绘制
  // --------------------------------------------------------------------------
  const drawBackground = () => {
    const pal = GAME_CONFIG.palette;
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, pal.skyTop);
    grad.addColorStop(0.54, pal.skyMid);
    grad.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const sun = ctx.createRadialGradient(580, 200, 12, 580, 200, 240);
    sun.addColorStop(0, 'rgba(255, 245, 205, 0.65)');
    sun.addColorStop(1, 'rgba(255, 245, 205, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(320, 0, 400, 460);

    for (const c of clouds) {
      ctx.save();
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = '#FFFFFF';
      const s = c.scale;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 34 * s, 0, TWO_PI);
      ctx.arc(c.x - 32 * s, c.y + 8 * s, 24 * s, 0, TWO_PI);
      ctx.arc(c.x + 34 * s, c.y + 8 * s, 26 * s, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }
  };

  const drawPlatform = (plat, isTarget) => {
    const ease = plat.spawnAnim >= 1 ? 1 : 1 - Math.pow(1 - plat.spawnAnim, 3);
    const dropY = (1 - ease) * 65;
    const center = projectToScreen(plat.wx, plat.wz, -plat.pressOffset + dropY);
    const r = plat.radius * (0.75 + 0.25 * ease);
    const h = plat.height;

    if (plat.moving) {
      const leftEnd = projectToScreen(
        plat.baseWx - plat.moveAmp * 0.707,
        plat.baseWz + plat.moveAmp * 0.707,
        -h - 6,
      );
      const rightEnd = projectToScreen(
        plat.baseWx + plat.moveAmp * 0.707,
        plat.baseWz - plat.moveAmp * 0.707,
        -h - 6,
      );
      ctx.save();
      ctx.strokeStyle = 'rgba(130, 145, 165, 0.42)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      drawDashedSegment(ctx, leftEnd.x, leftEnd.y, rightEnd.x, rightEnd.y, 10, 10);
      ctx.fillStyle = 'rgba(130, 145, 165, 0.55)';
      ctx.beginPath();
      ctx.arc(leftEnd.x, leftEnd.y, 4.5, 0, TWO_PI);
      ctx.arc(rightEnd.x, rightEnd.y, 4.5, 0, TWO_PI);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = 'rgba(128, 118, 138, 0.16)';
    drawEllipseFill(ctx, center.x, center.y + h + 14, r * 1.12, r * 0.62);
    ctx.restore();

    if (plat.shape === 'cylinder') {
      const rx = r * 1.12;
      const ry = r * 0.64;
      const sideGrad = ctx.createLinearGradient(center.x - rx, center.y, center.x + rx, center.y);
      sideGrad.addColorStop(0, plat.palette.left);
      sideGrad.addColorStop(0.55, plat.palette.top);
      sideGrad.addColorStop(1, plat.palette.right);

      ctx.save();
      ctx.fillStyle = sideGrad;
      ctx.beginPath();
      ctx.moveTo(center.x - rx, center.y);
      ctx.lineTo(center.x - rx, center.y + h);
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const a = Math.PI - (i / steps) * Math.PI;
        ctx.lineTo(center.x + Math.cos(a) * rx, center.y + h + Math.sin(a) * ry);
      }
      ctx.lineTo(center.x + rx, center.y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = plat.palette.stroke;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.fillStyle = plat.palette.top;
      drawEllipseFill(ctx, center.x, center.y, rx, ry);
      ctx.strokeStyle = plat.palette.stroke;
      ctx.lineWidth = 2.4;
      drawEllipseStroke(ctx, center.x, center.y, rx, ry);
      ctx.restore();
    } else {
      const topX = center.x;
      const topY = center.y - r * ISO_SIN * 2;
      const rightX = center.x + r * ISO_COS * 2;
      const rightY = center.y;
      const botX = center.x;
      const botY = center.y + r * ISO_SIN * 2;
      const leftX = center.x - r * ISO_COS * 2;
      const leftY = center.y;

      ctx.save();
      ctx.fillStyle = plat.palette.left;
      ctx.beginPath();
      ctx.moveTo(leftX, leftY);
      ctx.lineTo(botX, botY);
      ctx.lineTo(botX, botY + h);
      ctx.lineTo(leftX, leftY + h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = plat.palette.stroke;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.fillStyle = plat.palette.right;
      ctx.beginPath();
      ctx.moveTo(botX, botY);
      ctx.lineTo(rightX, rightY);
      ctx.lineTo(rightX, rightY + h);
      ctx.lineTo(botX, botY + h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (plat.shape === 'layered') {
        const bandY1 = h * 0.34;
        const bandY2 = h * 0.58;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.moveTo(leftX + 1, leftY + bandY1);
        ctx.lineTo(botX, botY + bandY1);
        ctx.lineTo(botX, botY + bandY2);
        ctx.lineTo(leftX + 1, leftY + bandY2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.moveTo(botX, botY + bandY1);
        ctx.lineTo(rightX - 1, rightY + bandY1);
        ctx.lineTo(rightX - 1, rightY + bandY2);
        ctx.lineTo(botX, botY + bandY2);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = plat.palette.top;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(rightX, rightY);
      ctx.lineTo(botX, botY);
      ctx.lineTo(leftX, leftY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = plat.palette.stroke;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2;
      const inset = 0.84;
      ctx.beginPath();
      ctx.moveTo(center.x, center.y - r * ISO_SIN * 2 * inset);
      ctx.lineTo(center.x + r * ISO_COS * 2 * inset, center.y);
      ctx.lineTo(center.x, center.y + r * ISO_SIN * 2 * inset);
      ctx.lineTo(center.x - r * ISO_COS * 2 * inset, center.y);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // 磁吸道具生效时，给目标台中心画一层柔和紫色提示光环
    if (isTarget && buffs.magnet > 0) {
      const mRx = r * GAME_CONFIG.scoring.magnetPerfectRatio * 1.1;
      ctx.save();
      ctx.strokeStyle = 'rgba(124, 92, 224, 0.45)';
      ctx.fillStyle = 'rgba(124, 92, 224, 0.10)';
      ctx.lineWidth = 2.5;
      drawEllipseFill(ctx, center.x, center.y, mRx, mRx * 0.58);
      drawEllipseStroke(ctx, center.x, center.y, mRx, mRx * 0.58);
      ctx.restore();
    }

    // 顶面中心靶心
    const pulse = isTarget ? 1 + Math.sin(worldTime * 5.2) * 0.14 : 1;
    const dotRx = Math.max(8, r * 0.22) * pulse;
    const dotRy = dotRx * 0.58;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    drawEllipseFill(ctx, center.x, center.y, dotRx * 1.38, dotRy * 1.38);
    ctx.fillStyle = plat.palette.dot;
    drawEllipseFill(ctx, center.x, center.y, dotRx * 0.78, dotRy * 0.78);
    ctx.restore();

    // 平台漂浮道具球
    if (plat.item && !plat.item.collected) {
      const meta = ITEM_META[plat.item.type];
      const bob = Math.sin(worldTime * 4.2 + plat.item.bobPhase) * 7;
      const ix = center.x;
      const iy = center.y - 54 + bob;
      const haloScale = 1 + Math.sin(worldTime * 5.2 + plat.item.bobPhase) * 0.08;

      ctx.save();
      // 柔和地面小投影
      ctx.fillStyle = 'rgba(71, 59, 53, 0.14)';
      drawEllipseFill(ctx, center.x, center.y - 2, 16, 8);

      // 发光外圈
      ctx.fillStyle = meta.bg;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(ix, iy, 31 * haloScale, 0, TWO_PI);
      ctx.fill();
      ctx.globalAlpha = 1;

      // 道具泡泡主体
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ix, iy, 24, 0, TWO_PI);
      ctx.fill();
      ctx.stroke();

      drawItemIcon(ctx, plat.item.type, ix, iy, 14);

      // 泡泡上方简短标签，一眼识别道具用途（沙漏加时随关卡动态显示秒数）
      const tagLabel =
        plat.item.type === 'time' ? `+${getStage().timeBonusSeconds}秒` : meta.label;
      const tagW = 58;
      const tagH = 22;
      ctx.fillStyle = meta.color;
      traceRoundedRect(ctx, ix - tagW * 0.5, iy - 46, tagW, tagH, 11);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold 14px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagLabel, ix, iy - 35);
      ctx.restore();
    }
  };

  // --------------------------------------------------------------------------
  // 瞄准镜道具：实时抛物线与落点瞄准线绘制
  // --------------------------------------------------------------------------
  const drawAimGuide = () => {
    if (!player.charging || phase !== 'PLAYING' || buffs.aim <= 0) return;
    const traj = computeJumpTrajectory(player.chargeTime);
    const nxt = findPlatform(targetPlatformId);
    const cur = findPlatform(currentPlatformId);
    const press = cur ? cur.pressOffset : 0;

    // 根据当前预测落点是否落在中心 / 平台内 / 跳空动态变色
    let guideColor = '#FF7B9C';
    let ringLabel = '';
    if (nxt && isPointInsidePlatform(traj.endWx, traj.endWz, nxt, buffs.magnet > 0 ? 1.14 : 1.0)) {
      const distToCenter = Math.hypot(traj.endWx - nxt.wx, traj.endWz - nxt.wz);
      const basePerfect =
        mode === 'challenge'
          ? getStage().perfectRadiusRatio
          : GAME_CONFIG.scoring.perfectRadiusRatio;
      const pRatio = buffs.magnet > 0 ? GAME_CONFIG.scoring.magnetPerfectRatio : basePerfect;
      if (distToCenter <= nxt.radius * pRatio) {
        guideColor = '#F5B041';
        ringLabel = '完美';
      } else {
        guideColor = '#34B38A';
      }
    }

    ctx.save();
    // 绘制 15 颗沿真实抛物线的半透明弧线光点
    const steps = 15;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const wx = player.wx + (traj.endWx - player.wx) * t;
      const wz = player.wz + (traj.endWz - player.wz) * t;
      const wy = 4 * traj.arcHeight * t * (1 - t) - press * (1 - t);
      const pt = projectToScreen(wx, wz, wy);
      const dotR = i === steps ? 6 : 3.5 + Math.sin(t * Math.PI) * 1.8;
      ctx.globalAlpha = 0.45 + 0.5 * t;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, dotR + 1.8, 0, TWO_PI);
      ctx.fill();
      ctx.fillStyle = guideColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, dotR, 0, TWO_PI);
      ctx.fill();
    }

    // 预测落点瞄准靶环
    const landPt = projectToScreen(traj.endWx, traj.endWz, 0);
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    drawEllipseStroke(ctx, landPt.x, landPt.y, 24, 14);
    ctx.strokeStyle = guideColor;
    ctx.lineWidth = 3.2;
    drawEllipseStroke(ctx, landPt.x, landPt.y, 24, 14);

    // 十字准星短线
    ctx.beginPath();
    ctx.moveTo(landPt.x - 10, landPt.y);
    ctx.lineTo(landPt.x + 10, landPt.y);
    ctx.moveTo(landPt.x, landPt.y - 6);
    ctx.lineTo(landPt.x, landPt.y + 6);
    ctx.stroke();

    if (ringLabel) {
      ctx.font = `bold 18px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(ringLabel, landPt.x, landPt.y - 26);
      ctx.fillStyle = '#E68A1E';
      ctx.fillText(ringLabel, landPt.x, landPt.y - 26);
    }
    ctx.restore();
  };

  const drawChargeRing = () => {
    if (!player.charging || phase !== 'PLAYING') return;
    const ratio = clamp(player.chargeTime / GAME_CONFIG.jump.maxChargeSeconds, 0, 1);
    const cur = findPlatform(currentPlatformId);
    const press = cur ? cur.pressOffset : 0;
    const foot = projectToScreen(player.wx, player.wz, -press);

    const outerRx = 72 - 36 * ratio;
    const outerRy = outerRx * 0.58;
    ctx.save();
    ctx.strokeStyle = ratio > 0.78 ? '#FF6F91' : '#34B38A';
    ctx.globalAlpha = 0.42 + 0.45 * ratio;
    ctx.lineWidth = 4;
    drawEllipseStroke(ctx, foot.x, foot.y, outerRx, outerRy);

    ctx.fillStyle = ratio > 0.78 ? 'rgba(255, 111, 145, 0.20)' : 'rgba(52, 179, 138, 0.20)';
    drawEllipseFill(ctx, foot.x, foot.y, 44 * (0.5 + 0.5 * ratio), 25 * (0.5 + 0.5 * ratio));
    ctx.restore();
  };

  const drawRipples = () => {
    for (const r of ripples) {
      const u = clamp(r.life / r.maxLife, 0, 1);
      const pos = projectToScreen(r.wx, r.wz, 0);
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth * (1 - u * 0.5);
      drawEllipseStroke(ctx, pos.x, pos.y, r.radius, r.radius * 0.58);
      ctx.restore();
    }
  };

  const pickCharacterImage = (charIdx, targetH) => {
    const set = characterImages[charIdx];
    if (!set) return null;
    if (targetH <= 110) return set.sm || set.md || set.lg;
    if (targetH <= 170) return set.md || set.lg || set.sm;
    return set.lg || set.md || set.sm;
  };

  const drawCharacterSprite = (
    charIdx,
    footX,
    footY,
    targetH,
    scaleX,
    scaleY,
    tilt,
    drawShadow,
    shadowScale,
    maxWidth,
  ) => {
    if (drawShadow) {
      ctx.save();
      ctx.fillStyle = 'rgba(71, 59, 53, 0.22)';
      drawEllipseFill(ctx, footX, footY + 2, 34 * shadowScale, 16 * shadowScale);
      ctx.restore();
    }

    const img = pickCharacterImage(charIdx, targetH);
    const spec = GAME_CONFIG.characters[charIdx];

    ctx.save();
    const tx = tilt === 0 ? Math.round(footX) : footX;
    const ty = tilt === 0 ? Math.round(footY) : footY;
    ctx.translate(tx, ty);
    if (tilt !== 0) ctx.rotate(tilt);
    ctx.scale(scaleX, scaleY);

    if (img) {
      const iw = img.naturalWidth || img.width || 120;
      const ih = img.naturalHeight || img.height || 228;
      let drawH = targetH;
      let drawW = (iw / ih) * drawH;
      if (maxWidth && drawW > maxWidth) {
        const k = maxWidth / drawW;
        drawW *= k;
        drawH *= k;
      }
      ctx.drawImage(img, Math.round(-drawW * 0.5), Math.round(-drawH + 4), Math.round(drawW), Math.round(drawH));
    } else {
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.arc(0, -targetH * 0.42, targetH * 0.28, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();
  };

  const drawGameplayCharacter = () => {
    const cur = findPlatform(currentPlatformId);
    const isFallingAnim = phase === 'FALLING' || phase === 'REVIVING';
    const press = !player.jumping && phase === 'PLAYING' && cur ? cur.pressOffset : 0;
    const groundPos = projectToScreen(player.wx, player.wz, -press);
    const airPos = projectToScreen(player.wx, player.wz, player.wy - press);
    const shadowScale = clamp(1 - Math.max(0, player.wy) / 340, 0.38, 1);

    if (!isFallingAnim) {
      ctx.save();
      ctx.fillStyle = 'rgba(71, 59, 53, 0.22)';
      drawEllipseFill(ctx, groundPos.x, groundPos.y + 2, 34 * shadowScale, 16 * shadowScale);
      ctx.restore();
    }

    // 若持有泳圈护盾，在角色周围绘制柔和浅青守护光环
    if (buffs.shield > 0 && !isFallingAnim) {
      ctx.save();
      const pulse = 1 + Math.sin(worldTime * 4.5) * 0.05;
      ctx.strokeStyle = 'rgba(52, 179, 138, 0.55)';
      ctx.fillStyle = 'rgba(110, 231, 183, 0.12)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(airPos.x, airPos.y - 68, 66 * pulse, 0, TWO_PI);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 闯关失足复活瞬间，柔和粉色光环提示已回到跳台
    if (player.reviveFlash > 0 && phase === 'PLAYING') {
      ctx.save();
      ctx.globalAlpha = player.reviveFlash * 0.72;
      ctx.strokeStyle = '#FF8FAB';
      ctx.lineWidth = 4;
      const r = 56 + (1 - player.reviveFlash) * 28;
      ctx.beginPath();
      ctx.arc(airPos.x, airPos.y - 66, r, 0, TWO_PI);
      ctx.stroke();
      ctx.restore();
    }

    drawCharacterSprite(
      selectedCharIdx,
      airPos.x,
      airPos.y,
      148,
      player.scaleX,
      player.scaleY,
      player.tilt,
      false,
      1,
    );

    if (isFallingAnim) {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E85D75';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(airPos.x + 48, airPos.y - 122, 20, 0, TWO_PI);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E85D75';
      ctx.font = `bold 24px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', airPos.x + 48, airPos.y - 121);
      ctx.restore();
    }
  };

  const drawParticlesAndPopups = () => {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = clamp(p.alpha, 0, 1);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, TWO_PI);
        ctx.fill();
      } else if (p.shape === 'diamond') {
        drawStarShape(ctx, 0, 0, p.size * 0.72, p.size * 0.32, 4);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.55, -p.size * 0.28, p.size * 1.1, p.size * 0.56);
      }
      ctx.restore();
    }

    for (const pop of popups) {
      const u = clamp(pop.life / pop.maxLife, 0, 1);
      const alpha = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
      const s = pop.scale * (u < 0.16 ? 0.75 + (u / 0.16) * 0.35 : 1.0);
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(pop.x, pop.y);
      ctx.scale(s, s);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (pop.subText) {
        ctx.font = `bold 22px ${FONT_FAMILY}`;
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#FFFFFF';
        ctx.strokeText(pop.subText, 0, -34);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.subText, 0, -34);
      }

      ctx.font = `bold 36px ${FONT_FAMILY}`;
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      ctx.restore();
    }
  };

  // --------------------------------------------------------------------------
  // 通用小图标按钮（返回 / 音效开关）
  // --------------------------------------------------------------------------
  const drawMuteButton = (r) => {
    const pal = GAME_CONFIG.palette;
    ctx.save();
    ctx.fillStyle = pal.cardBg;
    ctx.strokeStyle = pal.cardBorder;
    ctx.lineWidth = 2.2;
    traceRoundedRect(ctx, r.x, r.y, r.w, r.h, r.h * 0.5);
    ctx.fill();
    ctx.stroke();

    const cx = r.x + r.w * 0.5;
    const cy = r.y + r.h * 0.5;
    ctx.fillStyle = sfx.enabled ? pal.inkDark : '#B5A9A2';
    // 喇叭主体
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 5);
    ctx.lineTo(cx - 5, cy - 5);
    ctx.lineTo(cx + 2, cy - 11);
    ctx.lineTo(cx + 2, cy + 11);
    ctx.lineTo(cx - 5, cy + 5);
    ctx.lineTo(cx - 12, cy + 5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = sfx.enabled ? '#34B38A' : '#E85D75';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    if (sfx.enabled) {
      ctx.beginPath();
      ctx.arc(cx + 4, cy, 7, -0.75, 0.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 4, cy, 12, -0.75, 0.75);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx + 6, cy - 6);
      ctx.lineTo(cx + 15, cy + 6);
      ctx.moveTo(cx + 15, cy - 6);
      ctx.lineTo(cx + 6, cy + 6);
      ctx.stroke();
    }
    ctx.restore();
  };

  // --------------------------------------------------------------------------
  // 网页版游玩顶部 HUD + 道具 Buff 条
  // --------------------------------------------------------------------------
  const drawTopHud = () => {
    const pal = GAME_CONFIG.palette;

    // 左上角返回选人小圆钮
    const back = uiRects.inGameBackBtn;
    ctx.save();
    ctx.fillStyle = pal.cardBg;
    ctx.strokeStyle = pal.cardBorder;
    ctx.lineWidth = 2.2;
    traceRoundedRect(ctx, back.x, back.y, back.w, back.h, 29);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = pal.inkDark;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const bcx = back.x + back.w * 0.5;
    const bcy = back.y + back.h * 0.5;
    ctx.beginPath();
    ctx.moveTo(bcx + 4, bcy - 9);
    ctx.lineTo(bcx - 5, bcy);
    ctx.lineTo(bcx + 4, bcy + 9);
    ctx.stroke();
    ctx.restore();

    // 右上角静音切换
    drawMuteButton(uiRects.inGameMuteBtn);

    // 居中双核心信息胶囊
    const hudY = 34;
    const hudH = 58;
    const scoreRect = { x: 96, y: hudY, w: 256, h: hudH };
    ctx.save();
    ctx.fillStyle = pal.cardBg;
    ctx.strokeStyle = pal.cardBorder;
    ctx.lineWidth = 2.4;
    traceRoundedRect(ctx, scoreRect.x, scoreRect.y, scoreRect.w, scoreRect.h, 29);
    ctx.fill();
    ctx.stroke();

    const st = getStage();

    ctx.fillStyle = pal.goldAccent;
    drawStarShape(ctx, scoreRect.x + 32, scoreRect.y + hudH * 0.5, 14, 6.5, 5);
    ctx.fill();

    ctx.fillStyle = pal.inkDark;
    const scoreText =
      mode === 'challenge' ? `得分 ${score} / ${st.targetScore}` : `得分 ${score}`;
    ctx.font = `bold ${mode === 'challenge' && st.targetScore >= 100 ? 24 : 26}px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(scoreText, scoreRect.x + 56, scoreRect.y + hudH * 0.5 + 1);
    ctx.restore();

    // 右侧胶囊：闯关显示剩余倒计时 / 无尽显示历史最高分
    const rightRect = { x: 366, y: hudY, w: 258, h: hudH };
    if (mode === 'challenge') {
      const secs = Math.ceil(timeRemaining);
      const isUrgent = secs <= GAME_CONFIG.rules.urgentCountdownSeconds;
      const urgentPulse = isUrgent ? 1 + Math.sin(worldTime * 9) * 0.045 : 1;

      ctx.save();
      ctx.translate(rightRect.x + rightRect.w * 0.5, rightRect.y + rightRect.h * 0.5);
      ctx.scale(urgentPulse, urgentPulse);
      ctx.translate(-(rightRect.x + rightRect.w * 0.5), -(rightRect.y + rightRect.h * 0.5));

      ctx.fillStyle = isUrgent ? 'rgba(255, 240, 244, 0.96)' : pal.cardBg;
      ctx.strokeStyle = isUrgent ? '#FF9EB5' : pal.cardBorder;
      ctx.lineWidth = 2.4;
      traceRoundedRect(ctx, rightRect.x, rightRect.y, rightRect.w, rightRect.h, 29);
      ctx.fill();
      ctx.stroke();

      const clkX = rightRect.x + 36;
      const clkY = rightRect.y + hudH * 0.5;
      ctx.strokeStyle = isUrgent ? pal.urgentRed : '#5FA8E6';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(clkX, clkY, 12, 0, TWO_PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(clkX, clkY - 6);
      ctx.lineTo(clkX, clkY);
      ctx.lineTo(clkX + 5, clkY + 3);
      ctx.stroke();

      ctx.fillStyle = isUrgent ? pal.urgentRed : pal.inkDark;
      ctx.font = `bold 26px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`剩余 ${secs}s`, rightRect.x + 62, rightRect.y + hudH * 0.5 + 1);
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = isNewRecord ? 'rgba(255, 249, 232, 0.96)' : pal.cardBg;
      ctx.strokeStyle = isNewRecord ? '#F5C451' : pal.cardBorder;
      ctx.lineWidth = 2.4;
      traceRoundedRect(ctx, rightRect.x, rightRect.y, rightRect.w, rightRect.h, 29);
      ctx.fill();
      ctx.stroke();

      // 皇冠标志
      const crX = rightRect.x + 36;
      const crY = rightRect.y + hudH * 0.5 + 2;
      ctx.fillStyle = isNewRecord ? '#F5B041' : pal.endlessViolet;
      ctx.beginPath();
      ctx.moveTo(crX - 12, crY + 6);
      ctx.lineTo(crX - 14, crY - 6);
      ctx.lineTo(crX - 5, crY);
      ctx.lineTo(crX, crY - 10);
      ctx.lineTo(crX + 5, crY);
      ctx.lineTo(crX + 14, crY - 6);
      ctx.lineTo(crX + 12, crY + 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isNewRecord ? '#C87812' : pal.inkDark;
      ctx.font = `bold 26px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`最高 ${records.endlessBest}`, rightRect.x + 62, rightRect.y + hudH * 0.5 + 1);
      ctx.restore();
    }

    // 闯关模式第二行：紧凑关卡难度徽章（含失足扣分提示）
    if (mode === 'challenge') {
      const badgeText = `第 ${st.stageNum} 关 · ${st.name} · 失足 -${st.fallPenalty} 分`;
      const bw = 278;
      const bh = 36;
      const bx = (W - bw) * 0.5;
      const by = 104;
      ctx.save();
      ctx.fillStyle = st.tint;
      ctx.strokeStyle = st.accent;
      ctx.lineWidth = 2;
      traceRoundedRect(ctx, bx, by, bw, bh, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = st.accent;
      ctx.font = `bold 18px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, W * 0.5, by + bh * 0.5 + 1);
      ctx.restore();
    }

    // 活跃道具 Buff 胶囊条（仅持有道具时显示，干净清爽）
    const activeBuffs = [];
    if (buffs.aim > 0) activeBuffs.push({ type: 'aim', text: `瞄准线 ×${buffs.aim}` });
    if (buffs.double > 0) activeBuffs.push({ type: 'double', text: `双倍分 ×${buffs.double}` });
    if (buffs.shield > 0) activeBuffs.push({ type: 'shield', text: `泳圈盾 ×${buffs.shield}` });
    if (buffs.magnet > 0) activeBuffs.push({ type: 'magnet', text: `精准吸 ×${buffs.magnet}` });

    if (activeBuffs.length > 0) {
      const chipH = 40;
      const chipW = 148;
      const gap = 10;
      const totalW = activeBuffs.length * chipW + (activeBuffs.length - 1) * gap;
      let cx = (W - totalW) * 0.5;
      const cy = mode === 'challenge' ? 150 : 108;

      for (const b of activeBuffs) {
        const meta = ITEM_META[b.type];
        ctx.save();
        ctx.fillStyle = meta.bg;
        ctx.strokeStyle = meta.border;
        ctx.lineWidth = 2;
        traceRoundedRect(ctx, cx, cy, chipW, chipH, 20);
        ctx.fill();
        ctx.stroke();

        drawItemIcon(ctx, b.type, cx + 22, cy + chipH * 0.5, 11);

        ctx.fillStyle = meta.color;
        ctx.font = `bold 19px ${FONT_FAMILY}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.text, cx + 40, cy + chipH * 0.5 + 1);
        ctx.restore();

        cx += chipW + gap;
      }
    }

    // 首跳轻提示
    if (phase === 'PLAYING' && jumpsAttempted === 0 && !player.charging) {
      const hintW = 352;
      const hintH = 52;
      const hintX = (W - hintW) * 0.5;
      const hintY = 1030 + Math.sin(worldTime * 4) * 5;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
      ctx.strokeStyle = '#EFE5DC';
      ctx.lineWidth = 2;
      traceRoundedRect(ctx, hintX, hintY, hintW, hintH, 26);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.inkDark;
      ctx.font = `bold 24px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('长按屏幕蓄力，松手起跳', W * 0.5, hintY + hintH * 0.5 + 1);
      ctx.restore();
    }
  };

  // --------------------------------------------------------------------------
  // 网页版首屏（双模式切换 + 5 档自选关卡 + 成员选择 + 道具提示）
  // --------------------------------------------------------------------------
  const drawCharSelectScreen = () => {
    const pal = GAME_CONFIG.palette;
    const spec = GAME_CONFIG.characters[selectedCharIdx];
    const st = getStage();

    // 左上角「← 猫猫小站」返回目录页按钮
    const hb = uiRects.homeBtn;
    ctx.save();
    ctx.fillStyle = pal.cardBg;
    ctx.strokeStyle = pal.cardBorder;
    ctx.lineWidth = 2.2;
    traceRoundedRect(ctx, hb.x, hb.y, hb.w, hb.h, 25);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.inkDark;
    ctx.font = `bold 21px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('← 猫猫小站', hb.x + hb.w * 0.5, hb.y + hb.h * 0.5 + 1);
    ctx.restore();

    // 右上角静音按钮
    drawMuteButton(uiRects.muteBtn);

    // 主标题
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold 52px ${FONT_FAMILY}`;
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeText(GAME_CONFIG.gameTitle, W * 0.5, 132);
    ctx.fillStyle = pal.inkDark;
    ctx.fillText(GAME_CONFIG.gameTitle, W * 0.5, 132);
    ctx.restore();

    // 双模式切换分段控件（闯关模式 / 无尽模式）
    const switchX = 116;
    const switchY = 176;
    const switchW = 488;
    const switchH = 64;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.strokeStyle = pal.cardBorder;
    ctx.lineWidth = 2.5;
    traceRoundedRect(ctx, switchX, switchY, switchW, switchH, 32);
    ctx.fill();
    ctx.stroke();

    const activeRect = mode === 'challenge' ? uiRects.modeChallengeBtn : uiRects.modeEndlessBtn;
    const tabGrad = ctx.createLinearGradient(
      activeRect.x,
      activeRect.y,
      activeRect.x,
      activeRect.y + activeRect.h,
    );
    if (mode === 'challenge') {
      tabGrad.addColorStop(0, '#FF90AC');
      tabGrad.addColorStop(1, '#FF6F91');
    } else {
      tabGrad.addColorStop(0, '#A18CFF');
      tabGrad.addColorStop(1, '#7D64F0');
    }
    ctx.fillStyle = tabGrad;
    traceRoundedRect(ctx, activeRect.x, activeRect.y, activeRect.w, activeRect.h, 26);
    ctx.fill();

    ctx.font = `bold 24px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = mode === 'challenge' ? '#FFFFFF' : pal.inkMuted;
    ctx.fillText(
      '闯关模式',
      uiRects.modeChallengeBtn.x + uiRects.modeChallengeBtn.w * 0.5,
      uiRects.modeChallengeBtn.y + uiRects.modeChallengeBtn.h * 0.5 + 1,
    );
    ctx.fillStyle = mode === 'endless' ? '#FFFFFF' : pal.inkMuted;
    ctx.fillText(
      '无尽模式',
      uiRects.modeEndlessBtn.x + uiRects.modeEndlessBtn.w * 0.5,
      uiRects.modeEndlessBtn.y + uiRects.modeEndlessBtn.h * 0.5 + 1,
    );
    ctx.restore();

    // 闯关模式：5 档自选难度关卡栏（简单 / 普通 / 困难 / 极难 / 挑战）
    if (mode === 'challenge') {
      for (let i = 0; i < uiRects.stageBtns.length; i++) {
        const r = uiRects.stageBtns[i];
        const stageItem = GAME_CONFIG.challengeStages[i];
        const isSel = i === selectedStageIdx;
        const cleared = Boolean(records.challengeStages[stageItem.id]?.cleared);

        ctx.save();
        ctx.fillStyle = isSel ? stageItem.accent : 'rgba(255, 255, 255, 0.90)';
        ctx.strokeStyle = isSel ? stageItem.accent : pal.cardBorder;
        ctx.lineWidth = isSel ? 3 : 2;
        traceRoundedRect(ctx, r.x, r.y, r.w, r.h, 18);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isSel ? '#FFFFFF' : pal.inkDark;
        ctx.font = `bold 20px ${FONT_FAMILY}`;
        const label = cleared ? `${stageItem.name} ✓` : stageItem.name;
        ctx.fillText(label, r.x + r.w * 0.5, r.y + 21);

        ctx.fillStyle = isSel ? 'rgba(255, 255, 255, 0.92)' : pal.inkMuted;
        ctx.font = `bold 14px ${FONT_FAMILY}`;
        ctx.fillText(`${stageItem.targetScore}分 · ${stageItem.timeLimitSeconds}s`, r.x + r.w * 0.5, r.y + 42);
        ctx.restore();
      }
    }

    // 当前模式/关卡玩法轻提示胶囊
    const tipText =
      mode === 'challenge'
        ? `${st.timeLimitSeconds}秒内达${st.targetScore}分通关 · 失足扣${st.fallPenalty}分原地复活`
        : '长按蓄力松手跳 · 失足即结算 · 收集道具冲击无尽高分';
    const tipW = 608;
    const tipH = 40;
    const tipX = (W - tipW) * 0.5;
    const tipY = mode === 'challenge' ? 320 : 262;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
    ctx.strokeStyle = mode === 'challenge' ? st.accent : '#EFE5DC';
    ctx.lineWidth = 2;
    traceRoundedRect(ctx, tipX, tipY, tipW, tipH, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.inkDark;
    ctx.font = `bold 20px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tipText, W * 0.5, tipY + tipH * 0.5 + 1);
    ctx.restore();

    // 中央展示舞台卡片（闯关模式让出选关栏高度，无尽模式更舒展）
    const stageX = 86;
    const stageY = mode === 'challenge' ? 374 : 322;
    const stageW = W - 172;
    const stageH = mode === 'challenge' ? 308 : 360;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    traceRoundedRect(ctx, stageX, stageY, stageW, stageH, 40);
    ctx.fill();
    ctx.stroke();

    // 闯关模式舞台左上角：当前关卡徽章
    if (mode === 'challenge') {
      const lw = 144;
      const lh = 34;
      const lx = stageX + 18;
      const ly = stageY + 18;
      ctx.fillStyle = st.tint;
      ctx.strokeStyle = st.accent;
      ctx.lineWidth = 1.8;
      traceRoundedRect(ctx, lx, ly, lw, lh, 17);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = st.accent;
      ctx.font = `bold 18px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`第 ${st.stageNum} 关 · ${st.name}`, lx + lw * 0.5, ly + lh * 0.5 + 1);
    }

    // 若已有纪录，在舞台卡片右上角展示轻量纪录徽章
    const stageRec = records.challengeStages[st.id];
    const recText =
      mode === 'challenge'
        ? stageRec?.cleared && stageRec.bestTime !== null
          ? `最快 ${stageRec.bestTime.toFixed(1)}s`
          : ''
        : records.endlessBest > 0
          ? `最高 ${records.endlessBest} 分`
          : '';
    if (recText) {
      const rw = 148;
      const rh = 34;
      const rx = stageX + stageW - rw - 18;
      const ry = stageY + 18;
      ctx.fillStyle = '#FFF7E0';
      ctx.strokeStyle = '#F6D379';
      ctx.lineWidth = 1.8;
      traceRoundedRect(ctx, rx, ry, rw, rh, 17);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C87812';
      ctx.font = `bold 18px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(recText, rx + rw * 0.5, ry + rh * 0.5 + 1);
    }

    // 柔和底盘
    const baseY = stageY + stageH - 92;
    ctx.fillStyle = spec.tint;
    drawEllipseFill(ctx, W * 0.5, baseY, 132, 36);
    ctx.strokeStyle = spec.accent;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    drawEllipseStroke(ctx, W * 0.5, baseY, 132, 36);
    ctx.restore();

    // 中央预览立绘
    const popScale = 1 + Math.sin(charBounce * Math.PI) * 0.1;
    const breathY = Math.sin(worldTime * 3.1) * 5;
    const spriteH = mode === 'challenge' ? 202 : 228;
    drawCharacterSprite(
      selectedCharIdx,
      W * 0.5,
      baseY + 2 + breathY,
      spriteH,
      popScale,
      popScale,
      0,
      true,
      1.05,
      280,
    );

    // 成员名称胶囊
    const badgeW = 152;
    const badgeH = 42;
    const badgeX = (W - badgeW) * 0.5;
    const badgeY = stageY + stageH - 60;
    ctx.save();
    ctx.fillStyle = spec.accent;
    traceRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 21);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold 25px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.name, W * 0.5, badgeY + badgeH * 0.5 + 1);
    ctx.restore();

    // “选择成员”标签
    ctx.save();
    ctx.fillStyle = pal.inkMuted;
    ctx.font = `bold 23px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('选择成员', W * 0.5, 718);
    ctx.restore();

    // 5 张成员卡片
    for (let i = 0; i < uiRects.charCards.length; i++) {
      const r = uiRects.charCards[i];
      const item = GAME_CONFIG.characters[i];
      const selected = i === selectedCharIdx;
      const liftY = selected ? -10 : 0;

      ctx.save();
      ctx.fillStyle = selected ? item.tint : 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = selected ? item.accent : pal.cardBorder;
      ctx.lineWidth = selected ? 4 : 2;
      traceRoundedRect(ctx, r.x, r.y + liftY, r.w, r.h, 24);
      ctx.fill();
      ctx.stroke();

      drawCharacterSprite(i, r.x + r.w * 0.5, r.y + liftY + 110, 96, 1, 1, 0, false, 1, 98);

      ctx.fillStyle = selected ? pal.inkDark : pal.inkMuted;
      ctx.font = `${selected ? 'bold ' : ''}22px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.name, r.x + r.w * 0.5, r.y + liftY + 135);
      ctx.restore();
    }

    // 开始跳跃主按钮
    const btn = uiRects.startBtn;
    const btnGrad = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
    if (mode === 'challenge') {
      btnGrad.addColorStop(0, pal.primaryBtnTop);
      btnGrad.addColorStop(1, pal.primaryBtnBottom);
    } else {
      btnGrad.addColorStop(0, '#A18CFF');
      btnGrad.addColorStop(1, '#7D64F0');
    }

    ctx.save();
    ctx.fillStyle = mode === 'challenge' ? pal.primaryBtnShadow : 'rgba(125, 100, 240, 0.28)';
    traceRoundedRect(ctx, btn.x, btn.y + 8, btn.w, btn.h, 47);
    ctx.fill();

    ctx.fillStyle = btnGrad;
    traceRoundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 47);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 3;
    traceRoundedRect(ctx, btn.x + 3, btn.y + 3, btn.w - 6, btn.h - 6, 44);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold 34px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('开始跳跃', btn.x + btn.w * 0.5, btn.y + btn.h * 0.5 + 1);

    // 底部道具趣味提示
    ctx.fillStyle = pal.inkMuted;
    ctx.font = `20px ${FONT_FAMILY}`;
    const itemHint =
      mode === 'challenge'
        ? '局内道具：瞄准线 · 双倍分 · 泳圈盾 · 加时沙漏'
        : '局内道具：瞄准线 · 双倍分 · 泳圈盾 · 精准磁吸';
    ctx.fillText(itemHint, W * 0.5, 1104);
    ctx.restore();
  };

  // --------------------------------------------------------------------------
  // 居中结算弹窗（同时适配多关卡闯关模式与无尽模式）
  // --------------------------------------------------------------------------
  const drawResultModal = () => {
    const pal = GAME_CONFIG.palette;
    const isWin = phase === 'RESULT_WIN';
    const isEndless = mode === 'endless';
    const st = getStage();
    const canAdvance = isWin && hasNextStage();
    const nextStage = canAdvance ? GAME_CONFIG.challengeStages[selectedStageIdx + 1] : null;

    let title = '掉下去啦';
    let themeColor = pal.urgentRed;
    let bannerBg = '#FFF0F3';
    if (isWin) {
      title = canAdvance ? '挑战成功' : '全关制霸！';
      themeColor = pal.winMint;
      bannerBg = '#E8FAF3';
    } else if (isEndless) {
      title = isNewRecord ? '新纪录达成！' : '无尽结算';
      themeColor = isNewRecord ? '#D97706' : pal.endlessViolet;
      bannerBg = isNewRecord ? '#FFF7E0' : '#F2EDFF';
    } else if (loseReason === 'timeout') {
      title = '时间到';
    }

    ctx.save();
    ctx.fillStyle = 'rgba(255, 251, 244, 0.64)';
    ctx.fillRect(0, 0, W, H);

    const cardW = 540;
    const cardH = 602;
    const cardX = (W - cardW) * 0.5;
    const cardY = (H - cardH) * 0.5;

    ctx.fillStyle = 'rgba(120, 108, 128, 0.16)';
    traceRoundedRect(ctx, cardX, cardY + 12, cardW, cardH, 38);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#F0E6DC';
    ctx.lineWidth = 3;
    traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 38);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = bannerBg;
    traceRoundedRect(ctx, cardX + 14, cardY + 14, cardW - 28, 112, 28);
    ctx.fill();

    ctx.fillStyle = themeColor;
    ctx.font = `bold 40px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, W * 0.5, isEndless ? cardY + 70 : cardY + 56);

    // 闯关模式在标题下方显示当前关卡标签
    if (!isEndless) {
      ctx.fillStyle = st.accent;
      ctx.font = `bold 20px ${FONT_FAMILY}`;
      ctx.fillText(`第 ${st.stageNum} 关 · ${st.name}`, W * 0.5, cardY + 98);
    }

    // 选中成员立绘
    drawCharacterSprite(selectedCharIdx, W * 0.5, cardY + 236, 110, 1, 1, 0, true, 0.72, 136);

    // 两格核心数据
    const statY = cardY + 256;
    const statW = 224;
    const statH = 88;
    const leftStatX = cardX + 36;
    const rightStatX = cardX + cardW - 36 - statW;

    const stats = isEndless
      ? [
          { x: leftStatX, label: '本局得分', value: `${score} 分` },
          { x: rightStatX, label: '历史最高', value: `${records.endlessBest} 分` },
        ]
      : [
          {
            x: leftStatX,
            label: '本局得分',
            value: `${score} / ${st.targetScore}`,
          },
          { x: rightStatX, label: '本局用时', value: `${finalElapsedTime.toFixed(1)} 秒` },
        ];

    for (const box of stats) {
      ctx.fillStyle = '#FAF6F1';
      ctx.strokeStyle = '#EFE5DC';
      ctx.lineWidth = 2;
      traceRoundedRect(ctx, box.x, statY, statW, statH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.inkMuted;
      ctx.font = `21px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(box.label, box.x + statW * 0.5, statY + 28);

      ctx.fillStyle = pal.inkDark;
      ctx.font = `bold 29px ${FONT_FAMILY}`;
      ctx.fillText(box.value, box.x + statW * 0.5, statY + 62);
    }

    // 紧凑附加统计行（跳数、连跳、闯关失足次数）
    ctx.fillStyle = pal.inkMuted;
    ctx.font = `18px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const baseStatsText = isEndless
      ? `成功 ${successfulJumps} 跳 · 最高连跳 ×${maxCombo}`
      : `成功 ${successfulJumps} 跳 · 连跳 ×${maxCombo} · 失足 ${fallCount} 次`;
    const subSummary = isWin && isNewRecord ? `🎉 新纪录！${baseStatsText}` : baseStatsText;
    ctx.fillText(subSummary, W * 0.5, statY + statH + 22);

    // 主按钮：通关且有下一关时为「下一关（XX）」，其余为「再来一次」
    const retry = uiRects.retryBtn;
    const retryGrad = ctx.createLinearGradient(retry.x, retry.y, retry.x, retry.y + retry.h);
    if (isWin) {
      retryGrad.addColorStop(0, '#45C99C');
      retryGrad.addColorStop(1, '#2BA67D');
    } else if (isEndless) {
      retryGrad.addColorStop(0, '#A18CFF');
      retryGrad.addColorStop(1, '#7D64F0');
    } else {
      retryGrad.addColorStop(0, pal.primaryBtnTop);
      retryGrad.addColorStop(1, pal.primaryBtnBottom);
    }

    ctx.fillStyle = isWin
      ? 'rgba(52, 179, 138, 0.28)'
      : isEndless
        ? 'rgba(125, 100, 240, 0.28)'
        : pal.primaryBtnShadow;
    traceRoundedRect(ctx, retry.x, retry.y + 6, retry.w, retry.h, 41);
    ctx.fill();

    ctx.fillStyle = retryGrad;
    traceRoundedRect(ctx, retry.x, retry.y, retry.w, retry.h, 41);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold 30px ${FONT_FAMILY}`;
    const mainBtnText = canAdvance && nextStage ? `下一关（${nextStage.name}）` : '再来一次';
    ctx.fillText(mainBtnText, retry.x + retry.w * 0.5, retry.y + retry.h * 0.5 + 1);

    // 底部次按钮行
    const secondaryPairs = canAdvance
      ? [
          [uiRects.winReplayBtn, '重玩本关'],
          [uiRects.winReselectBtn, '选择关卡'],
          [uiRects.winHomeBtn, '猫猫小站'],
        ]
      : [
          [uiRects.reselectBtn, isEndless ? '选择成员' : '选择关卡'],
          [uiRects.resultHomeBtn, '猫猫小站'],
        ];

    for (const [rect, text] of secondaryPairs) {
      ctx.fillStyle = pal.secondaryBtnBg;
      traceRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 29);
      ctx.fill();
      ctx.fillStyle = pal.inkDark;
      ctx.font = `bold ${canAdvance ? 21 : 23}px ${FONT_FAMILY}`;
      ctx.fillText(text, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 + 1);
    }

    ctx.restore();
  };

  // --------------------------------------------------------------------------
  // 主渲染入口
  // --------------------------------------------------------------------------
  const render = () => {
    ctx.save();
    ctx.scale(renderScale, renderScale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.clearRect(0, 0, W, H);
    drawBackground();

    if (phase === 'CHAR_SELECT') {
      drawCharSelectScreen();
      ctx.restore();
      return;
    }

    const ordered = platforms.slice().sort((a, b) => b.baseWx + b.baseWz - (a.baseWx + a.baseWz));
    for (const p of ordered) {
      drawPlatform(p, p.id === targetPlatformId);
    }

    drawRipples();
    drawChargeRing();
    drawAimGuide();
    drawGameplayCharacter();
    drawParticlesAndPopups();
    drawTopHud();

    if (phase === 'RESULT_WIN' || phase === 'RESULT_LOSE') {
      drawResultModal();
    }
    ctx.restore();
  };

  // --------------------------------------------------------------------------
  // 主循环启动（等待贴图全部加载后隐藏加载层）
  // --------------------------------------------------------------------------
  let lastTs = 0;
  const loop = (ts) => {
    const dt = lastTs === 0 ? 0 : Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;
    update(dt);
    render();
    window.requestAnimationFrame(loop);
  };

  enterCharSelect();
  preloadAssets().then(() => {
    if (loaderOverlay) {
      loaderOverlay.classList.add('is-hidden');
      setTimeout(() => {
        loaderOverlay.style.display = 'none';
      }, 360);
    }
    window.requestAnimationFrame(loop);
  });
}

startApp();
