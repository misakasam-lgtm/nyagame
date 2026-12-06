import {
  ARENA,
  CAMPAIGN_ACTS,
  CAMPAIGN_BOSS_TRIGGER_KILLS,
  CAMPAIGN_MILESTONES,
  CHARACTER_SKINS,
  DESIGN_H,
  DESIGN_W,
  ENDLESS_BOSS_STEP,
  ENEMY_SPECS,
  HUD_RECT,
  INIT_HP,
  INIT_MAX_HP,
  INIT_ORBIT_SPEED_DEG,
  INIT_WEAPON_COUNT,
  INIT_WEAPON_DAMAGE,
  INVULN_DURATION,
  ORBIT_RADIUS,
  PLAYER_BASE_SPEED,
  PLAYER_CLAMP_RADIUS,
  PLAYER_DRAW_SIZE,
  PLAYER_HIT_RADIUS,
  UPGRADE_POOL,
  WEAPON_HIT_COOLDOWN,
  WEAPON_HIT_RADIUS,
  clamp,
  formatTimeMMSS,
  pointInRect,
} from './data.js';
import { SoundEngine } from './audio.js';
import { preloadAllAssets } from './preloader.js';
import {
  drawEnemy,
  drawGuitarPickWeapon,
  drawHUD,
  drawSkillStrip,
  drawUpgradeIcon,
  fillEllipse,
  pathRoundedRect,
  pathStar,
  strokeEllipse,
} from './renderer.js';

const STORAGE_KEY = 'nyagame_starlight_records_v1';

function loadBestRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        endlessBestKills: Number(parsed.endlessBestKills) || 0,
        endlessBestTime: Number(parsed.endlessBestTime) || 0,
        campaignBestTime: Number(parsed.campaignBestTime) || 0,
      };
    }
  } catch {
    // Ignore storage errors in private browsing
  }
  return { endlessBestKills: 0, endlessBestTime: 0, campaignBestTime: 0 };
}

function saveBestRecords(records) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage errors
  }
}

// Shared UI hitboxes (720x1280 logical space)
const RECTS = {
  selectHomeBtn: { x: 24, y: 24, w: 96, h: 48 },
  selectMuteBtn: { x: 640, y: 24, w: 56, h: 48 },
  modeCampaignBtn: { x: 46, y: 604, w: 306, h: 78 },
  modeEndlessBtn: { x: 368, y: 604, w: 306, h: 78 },
  skinCards: CHARACTER_SKINS.map((_, idx) => {
    const cardW = 124;
    const gap = 12;
    const totalW = CHARACTER_SKINS.length * cardW + (CHARACTER_SKINS.length - 1) * gap;
    const startX = Math.round((DESIGN_W - totalW) * 0.5);
    return { x: startX + idx * (cardW + gap), y: 726, w: cardW, h: 162 };
  }),
  startBtn: { x: (DESIGN_W - 380) * 0.5, y: 942, w: 380, h: 86 },
  muteBtn: { x: HUD_RECT.x + HUD_RECT.w - 102, y: HUD_RECT.y + 15, w: 44, h: 44 },
  pauseBtn: { x: HUD_RECT.x + HUD_RECT.w - 50, y: HUD_RECT.y + 15, w: 44, h: 44 },
  upgradeCards: [0, 1, 2].map((idx) => ({
    x: 46,
    y: 320 + idx * 196,
    w: DESIGN_W - 92,
    h: 174,
  })),
  pauseResumeBtn: { x: (DESIGN_W - 340) * 0.5, y: 526, w: 340, h: 74 },
  pauseQuitBtn: { x: (DESIGN_W - 340) * 0.5, y: 620, w: 340, h: 68 },
  pauseHomeBtn: { x: (DESIGN_W - 340) * 0.5, y: 708, w: 340, h: 68 },
  restartBtn: { x: (DESIGN_W - 340) * 0.5, y: 816, w: 340, h: 80 },
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const loaderOverlay = document.getElementById('loader-overlay');
const loaderBarFill = document.getElementById('loader-bar-fill');
const loaderPercent = document.getElementById('loader-percent');
const loaderStatus = document.getElementById('loader-status');
const loaderDetail = document.getElementById('loader-detail');

const sound = new SoundEngine();

let backingScale = Math.max(1.5, Math.min(window.devicePixelRatio || 1.5, 2));
function syncCanvasResolution() {
  backingScale = Math.max(1.5, Math.min(window.devicePixelRatio || 1.5, 2));
  canvas.width = Math.round(DESIGN_W * backingScale);
  canvas.height = Math.round(DESIGN_H * backingScale);
}
syncCanvasResolution();
window.addEventListener('resize', syncCanvasResolution);

// Loaded asset maps
let assetsReady = false;
let skinImages = {};
let skinSmallImages = {};
let bestRecords = loadBestRecords();

// Ambient Livehouse bokeh dots
const bokehColors = ['#77CCEE', '#FF88AA', '#B695FF', '#FFD56B', '#7FF0B2'];
const bokehDots = Array.from({ length: 30 }, (_, i) => ({
  x: Math.random() * DESIGN_W,
  y: 60 + Math.random() * (DESIGN_H - 120),
  r: 3 + Math.random() * 11,
  phase: Math.random() * Math.PI * 2,
  speed: 0.6 + Math.random() * 1.4,
  color: bokehColors[i % bokehColors.length],
}));

// Core game state
let gameState = 'LOADING'; // LOADING | SELECT | PLAYING | PAUSED | UPGRADE | WIN | OVER
let gameMode = 'campaign'; // 'campaign' | 'endless'
let selectedSkinIndex = 0;
let uiTime = 0;
let modalGuardTimer = 0;

// Run state
let hp = INIT_HP;
let maxHp = INIT_MAX_HP;
let invulnTimer = 0;
let damageFlash = 0;
let screenShake = 0;
let kills = 0;
let elapsedTime = 0;
let campaignAct = 1;
let endlessWave = 1;
let nextEndlessBossKills = ENDLESS_BOSS_STEP;
let bossTier = 0;
let bossSpawned = false;
let activeBoss = null;
let milestoneIndex = 0;
let nextEndlessUpgradeKills = 10;
let pendingUpgrades = 0;
let spawnTimer = 0;
let nextEnemyId = 1;

// Player
const player = {
  x: ARENA.centerX,
  y: ARENA.centerY,
  desiredX: ARENA.centerX,
  desiredY: ARENA.centerY,
  facing: 1,
  isMoving: false,
  idlePhase: 0,
  movePhase: 0,
  tiltRad: 0,
  hopY: 0,
  trailTimer: 0,
  moveSpeedMult: 1.0,
};

// Weapons & Magic Build
let weaponCount = INIT_WEAPON_COUNT;
let orbitSpeedDeg = INIT_ORBIT_SPEED_DEG;
let baseWeaponDamage = INIT_WEAPON_DAMAGE;
let globalDamageBonus = 0;
let orbitBaseAngle = 0;
let weaponSpinAngle = 0;

let skillLevels = {};
let arrowTimer = 0;
let homingTimer = 0;
let thunderTimer = 0;
let novaTimer = 0;
let frostTimer = 0;
let shieldReady = false;
let shieldCd = 0;

// Active Entities
let enemies = [];
let playerBullets = []; // Star Arrows + Homing Notes
let enemyBullets = []; // Shooter + Boss orbs
let lightningBolts = []; // Visual thunder strikes
let novaWaves = []; // Expanding starlight shockwaves
let frostZones = []; // Slow + DoT arcane circles
let particles = [];
let floatingTexts = [];
let upgradeChoices = [];
let bannerText = '';
let bannerTimer = 0;

// Input state (Touch/Mouse drag + Keyboard)
let activePointerId = null;
let isDragging = false;
let dragAnchorX = 0;
let dragAnchorY = 0;
let dragPlayerStartX = 0;
let dragPlayerStartY = 0;
const keysHeld = new Set();

function clearPointerState() {
  activePointerId = null;
  isDragging = false;
}

function resetSkillLevels() {
  skillLevels = {};
  for (const up of UPGRADE_POOL) {
    skillLevels[up.id] = 0;
  }
}

function emitParticles(x, y, count, color, spdMin, spdMax, szMin, szMax, isStar) {
  for (let i = 0; i < count; i++) {
    if (particles.length >= 220) particles.shift();
    const a = Math.random() * Math.PI * 2;
    const spd = spdMin + Math.random() * (spdMax - spdMin);
    const life = 0.24 + Math.random() * 0.36;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: szMin + Math.random() * (szMax - szMin),
      life,
      maxLife: life,
      color,
      isStar,
    });
  }
}

function addFloatingText(x, y, text, color, size = 20) {
  if (floatingTexts.length >= 34) floatingTexts.shift();
  floatingTexts.push({ x, y, vy: -58, text, color, life: 0.65, maxLife: 0.65, size });
}

function showBanner(text, duration = 2.2) {
  bannerText = text;
  bannerTimer = duration;
}

function resetCombatData() {
  const skin = CHARACTER_SKINS[selectedSkinIndex] || CHARACTER_SKINS[0];
  const st = skin.stats;

  hp = st.hp;
  maxHp = st.hp;
  invulnTimer = 0;
  damageFlash = 0;
  screenShake = 0;
  kills = 0;
  elapsedTime = 0;
  campaignAct = 1;
  endlessWave = 1;
  nextEndlessBossKills = ENDLESS_BOSS_STEP;
  bossTier = 0;
  bossSpawned = false;
  activeBoss = null;
  milestoneIndex = 0;
  nextEndlessUpgradeKills = 10;
  pendingUpgrades = 0;
  spawnTimer = 0.3;
  nextEnemyId = 1;

  player.x = ARENA.centerX;
  player.y = ARENA.centerY;
  player.desiredX = ARENA.centerX;
  player.desiredY = ARENA.centerY;
  player.facing = 1;
  player.isMoving = false;
  player.idlePhase = 0;
  player.movePhase = 0;
  player.tiltRad = 0;
  player.hopY = 0;
  player.trailTimer = 0;
  player.moveSpeedMult = st.speedMult;

  weaponCount = st.weaponCount;
  orbitSpeedDeg = st.orbitSpeed;
  baseWeaponDamage = st.damage;
  globalDamageBonus = 0;
  orbitBaseAngle = 0;
  weaponSpinAngle = 0;

  resetSkillLevels();
  arrowTimer = 0.2;
  homingTimer = 0.4;
  thunderTimer = 0.8;
  novaTimer = 1.0;
  frostTimer = 0.8;
  shieldReady = false;
  shieldCd = 0;

  if (skin.starterSkill) {
    skillLevels[skin.starterSkill] = 1;
    if (skin.starterSkill === 'holy_barrier') {
      shieldReady = true;
    }
  }

  enemies = [];
  playerBullets = [];
  enemyBullets = [];
  lightningBolts = [];
  novaWaves = [];
  frostZones = [];
  particles = [];
  floatingTexts = [];
  upgradeChoices = [];
  bannerText = '';
  bannerTimer = 0;
}

function enterSelectState(resetSkin = false) {
  clearPointerState();
  resetCombatData();
  if (resetSkin) selectedSkinIndex = 0;
  gameState = 'SELECT';
}

function startBattleRun() {
  clearPointerState();
  resetCombatData();
  gameState = 'PLAYING';
  sound.play('start', 0.85, 100);
  if (gameMode === 'campaign') {
    showBanner('第 1 乐章 · 击败 240 怪迎战终极 BOSS！', 2.6);
  } else {
    showBanner('无尽安可模式 · 挑战你的生存极限！', 2.6);
  }
  spawnEnemy('normal');
  spawnEnemy('normal');
  spawnEnemy('normal');
}

function getNextEndlessMilestone(current) {
  if (current === 10) return 25;
  if (current === 25) return 45;
  if (current === 45) return 70;
  if (current === 70) return 100;
  return current + 35;
}

function pickThreeUpgrades() {
  const available = UPGRADE_POOL.filter((u) => (skillLevels[u.id] || 0) < u.maxLevel);
  const copy = available.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 3);
}

function openUpgradeModal() {
  const choices = pickThreeUpgrades();
  if (choices.length === 0) return;
  clearPointerState();
  upgradeChoices = choices;
  modalGuardTimer = 0.22;
  gameState = 'UPGRADE';
  sound.play('upgrade', 0.85, 120);
}

function applyUpgrade(choice) {
  const prevLv = skillLevels[choice.id] || 0;
  skillLevels[choice.id] = prevLv + 1;
  const lv = skillLevels[choice.id];
  let feedback = choice.title;

  if (choice.id === 'weapon_count') {
    weaponCount += 1;
    feedback = `星光拨片增至 ${weaponCount} 把！`;
  } else if (choice.id === 'orbit_speed') {
    orbitSpeedDeg = Math.round(orbitSpeedDeg * 1.3);
    feedback = `拨片转速提升至 ${orbitSpeedDeg}°/s！`;
  } else if (choice.id === 'global_damage') {
    globalDamageBonus += 12;
    feedback = `全能伤害 +${globalDamageBonus}！`;
  } else if (choice.id === 'star_arrow') {
    arrowTimer = Math.min(arrowTimer, 0.15);
    feedback = lv === 1 ? '解锁远程·星矢弹幕！' : `星矢弹幕升至 Lv.${lv}！`;
  } else if (choice.id === 'homing_note') {
    homingTimer = Math.min(homingTimer, 0.2);
    feedback = lv === 1 ? '解锁远程·追踪荧光音符！' : `追踪音符升至 Lv.${lv}！`;
  } else if (choice.id === 'thunder_chord') {
    thunderTimer = Math.min(thunderTimer, 0.3);
    feedback = lv === 1 ? '解锁魔法·雷霆和弦！' : `雷霆和弦升至 Lv.${lv}！`;
  } else if (choice.id === 'star_nova') {
    novaTimer = Math.min(novaTimer, 0.35);
    feedback = lv === 1 ? '解锁魔法·星爆新星！' : `星爆新星升至 Lv.${lv}！`;
  } else if (choice.id === 'frost_melody') {
    frostTimer = Math.min(frostTimer, 0.35);
    feedback = lv === 1 ? '解锁魔法·冰霜旋律阵！' : `冰霜旋律阵升至 Lv.${lv}！`;
  } else if (choice.id === 'holy_barrier') {
    shieldReady = true;
    shieldCd = 0;
    feedback = lv === 1 ? '解锁防御·圣光护盾！' : `护盾充能！冷却缩短至 ${Math.max(8, 18 - (lv - 1) * 3)}s`;
  } else if (choice.id === 'star_cheer') {
    player.moveSpeedMult = Math.min(2.1, player.moveSpeedMult * 1.12);
    if (hp < maxHp) {
      hp = Math.min(maxHp, hp + 2);
      feedback = '恢复 2 血 · 移速 +12%！';
    } else {
      maxHp = Math.min(10, maxHp + 1);
      hp = maxHp;
      feedback = '生命上限 +1 · 移速 +12%！';
    }
  }

  upgradeChoices = [];
  clearPointerState();
  sound.play('select', 0.85, 60);
  emitParticles(player.x, player.y, 20, choice.accent, 70, 230, 4, 8, true);

  if (pendingUpgrades > 0) {
    pendingUpgrades -= 1;
    openUpgradeModal();
    return;
  }

  gameState = 'PLAYING';
  showBanner(`★ ${feedback}`, 1.8);
}

function getEnemyHpScale() {
  if (gameMode === 'endless') {
    return 1 + (endlessWave - 1) * 0.24 + Math.floor(kills / 120) * 0.2;
  }
  return 1 + (campaignAct - 1) * 0.16;
}

function getEnemySpeedScale() {
  if (gameMode === 'endless') {
    return Math.min(1.55, 1 + (endlessWave - 1) * 0.05);
  }
  return 1 + (campaignAct - 1) * 0.04;
}

function pickSpawnKind() {
  const r = Math.random();
  if (gameMode === 'endless') {
    if (endlessWave <= 1) {
      return r < 0.72 ? 'normal' : 'fast';
    }
    if (endlessWave === 2) {
      if (r < 0.42) return 'normal';
      if (r < 0.74) return 'fast';
      return 'shooter';
    }
    if (endlessWave === 3) {
      if (r < 0.28) return 'normal';
      if (r < 0.52) return 'fast';
      if (r < 0.72) return 'shooter';
      if (r < 0.88) return 'charger';
      return 'elite';
    }
    // High endless waves: full dangerous roster
    if (r < 0.18) return 'normal';
    if (r < 0.38) return 'fast';
    if (r < 0.56) return 'shooter';
    if (r < 0.72) return 'charger';
    if (r < 0.88) return 'splitter';
    return 'elite';
  }

  // Campaign 5 acts
  if (campaignAct === 1) {
    return r < 0.78 ? 'normal' : 'fast';
  }
  if (campaignAct === 2) {
    if (r < 0.44) return 'normal';
    if (r < 0.74) return 'fast';
    return 'shooter';
  }
  if (campaignAct === 3) {
    if (r < 0.26) return 'normal';
    if (r < 0.48) return 'fast';
    if (r < 0.68) return 'shooter';
    if (r < 0.86) return 'charger';
    return 'elite';
  }
  // Acts 4 & 5: full roster including purple splitters & elites
  if (r < 0.18) return 'normal';
  if (r < 0.36) return 'fast';
  if (r < 0.54) return 'shooter';
  if (r < 0.70) return 'charger';
  if (r < 0.86) return 'splitter';
  return 'elite';
}

function pickSafeEdgePoint() {
  const pad = 22;
  let sx = ARENA.centerX;
  let sy = ARENA.top - pad;
  let bestDistSq = -1;
  for (let attempt = 0; attempt < 6; attempt++) {
    const edge = Math.floor(Math.random() * 4);
    let cx = ARENA.centerX;
    let cy = ARENA.top - pad;
    if (edge === 0) {
      cx = ARENA.left + 20 + Math.random() * (ARENA.width - 40);
      cy = ARENA.top - pad;
    } else if (edge === 1) {
      cx = ARENA.left + 20 + Math.random() * (ARENA.width - 40);
      cy = ARENA.bottom + pad;
    } else if (edge === 2) {
      cx = ARENA.left - pad;
      cy = ARENA.top + 20 + Math.random() * (ARENA.height - 40);
    } else {
      cx = ARENA.right + pad;
      cy = ARENA.top + 20 + Math.random() * (ARENA.height - 40);
    }
    const dSq = (cx - player.x) ** 2 + (cy - player.y) ** 2;
    if (dSq > bestDistSq) {
      bestDistSq = dSq;
      sx = cx;
      sy = cy;
    }
    if (dSq >= 260 * 260) break;
  }
  return { x: sx, y: sy };
}

function spawnEnemy(forcedKind = null, customPos = null) {
  const kind = forcedKind || pickSpawnKind();
  const spec = ENEMY_SPECS[kind];
  const hpScale = kind === 'boss' ? 1 + bossTier * 0.48 : getEnemyHpScale();
  const spdScale = kind === 'boss' ? Math.min(1.35, 1 + bossTier * 0.08) : getEnemySpeedScale();
  const pos = customPos || pickSafeEdgePoint();
  const scaledHp = Math.round(spec.hp * hpScale);

  const entity = {
    id: nextEnemyId++,
    kind,
    x: pos.x,
    y: pos.y,
    hp: scaledHp,
    maxHp: scaledHp,
    speed: spec.speed * spdScale,
    radius: spec.radius,
    dead: false,
    phase: Math.random() * Math.PI * 2,
    flashTimer: 0,
    slowTimer: 0,
    stunTimer: 0,
    knockVx: 0,
    knockVy: 0,
    hitCooldowns: {},
    shieldHits: kind === 'splitter' ? 1 : 0,
    // Shooter state
    shootTimer: 1.5 + Math.random() * 1.1,
    shootCharge: 0,
    // Charger state
    chargeState: 'chase', // chase | telegraph | dash
    chargeTimer: 1.8 + Math.random() * 1.2,
    dashDirX: 0,
    dashDirY: 1,
    // Boss state
    bossTimer: 2.2,
    bossPattern: 0,
    bossTelegraph: 0,
    bossDashVx: 0,
    bossDashVy: 0,
  };

  enemies.push(entity);
  if (kind === 'boss') {
    activeBoss = entity;
    bossSpawned = true;
    sound.play('boss', 0.9, 250);
    screenShake = 0.4;
    showBanner('★ WARNING · 暗影指挥家 Maestro 降临！★', 3.0);
  }
  return entity;
}

function damageEnemy(e, dmg, knockX, knockY, knockForce, isMagic = false) {
  if (e.dead) return false;
  if (e.shieldHits > 0) {
    e.shieldHits -= 1;
    e.flashTimer = 0.14;
    emitParticles(e.x, e.y, 10, '#AEEBFF', 60, 170, 3, 6, true);
    addFloatingText(e.x, e.y - e.radius - 8, '破盾!', '#9BEBFF', 19);
    sound.play('hit', 0.65, 55);
    return false;
  }

  const finalDmg = Math.max(1, Math.round(dmg));
  e.hp -= finalDmg;
  e.flashTimer = 0.11;

  const spec = ENEMY_SPECS[e.kind];
  const kf = knockForce * spec.knockResist;
  if (kf > 0) {
    e.knockVx += knockX * kf;
    e.knockVy += knockY * kf;
  }

  addFloatingText(
    e.x + (Math.random() - 0.5) * 16,
    e.y - e.radius - 6,
    `-${finalDmg}`,
    isMagic ? '#D2B8FF' : '#FFE98A',
    e.kind === 'boss' ? 23 : 19,
  );

  if (!e.dead && e.hp <= 0) {
    e.dead = true;
    return handleEnemyKilled(e);
  }
  return false;
}

function handleEnemyKilled(enemy) {
  const spec = ENEMY_SPECS[enemy.kind];
  emitParticles(
    enemy.x,
    enemy.y,
    enemy.kind === 'boss' ? 44 : enemy.kind === 'elite' ? 20 : 10,
    spec.rim,
    60,
    enemy.kind === 'boss' ? 320 : 175,
    3.5,
    enemy.kind === 'boss' ? 10 : 6.5,
    true,
  );

  // Splitter spawns 2 mini-notes on death
  if (enemy.kind === 'splitter') {
    for (let s = 0; s < 2; s++) {
      const ang = Math.random() * Math.PI * 2;
      spawnEnemy('mini', {
        x: clamp(enemy.x + Math.cos(ang) * 26, ARENA.left + 20, ARENA.right - 20),
        y: clamp(enemy.y + Math.sin(ang) * 26, ARENA.top + 20, ARENA.bottom - 20),
      });
    }
  }

  // Boss defeated!
  if (enemy.kind === 'boss') {
    activeBoss = null;
    enemyBullets = [];
    screenShake = 0.45;
    kills += 1;

    if (gameMode === 'campaign') {
      // Campaign Victory!
      if (bestRecords.campaignBestTime === 0 || elapsedTime < bestRecords.campaignBestTime) {
        bestRecords.campaignBestTime = Math.floor(elapsedTime);
        saveBestRecords(bestRecords);
      }
      clearPointerState();
      modalGuardTimer = 0.35;
      gameState = 'WIN';
      sound.play('win', 0.9, 200);
      emitParticles(player.x, player.y, 40, '#FFD56B', 90, 320, 5, 10, true);
      return true;
    }

    // Endless Boss Defeated -> clear screen + heal + bonus upgrade!
    bossTier += 1;
    hp = Math.min(maxHp, hp + 1);
    novaWaves.push({ x: player.x, y: player.y, r: 20, maxR: 420, life: 0.45, maxLife: 0.45, color: '#FFD56B' });
    sound.play('win', 0.85, 200);
    showBanner(`★ 击败安可 BOSS！生命 +1 · 奖励强化！★`, 2.6);
    openUpgradeModal();
    return true;
  }

  kills += 1;

  // Update Campaign acts & boss trigger
  if (gameMode === 'campaign') {
    for (let i = CAMPAIGN_ACTS.length - 1; i >= 0; i--) {
      if (kills >= CAMPAIGN_ACTS[i].minKills) {
        if (CAMPAIGN_ACTS[i].act > campaignAct) {
          campaignAct = CAMPAIGN_ACTS[i].act;
          showBanner(CAMPAIGN_ACTS[i].title, 2.4);
        }
        break;
      }
    }

    if (!bossSpawned && kills >= CAMPAIGN_BOSS_TRIGGER_KILLS) {
      spawnEnemy('boss', { x: ARENA.centerX, y: ARENA.top + 80 });
    }

    if (milestoneIndex < CAMPAIGN_MILESTONES.length && kills >= CAMPAIGN_MILESTONES[milestoneIndex]) {
      milestoneIndex += 1;
      openUpgradeModal();
      return true;
    }
  } else {
    // Endless mode: Boss every 100 kills & continuous upgrades
    if (!activeBoss && kills >= nextEndlessBossKills) {
      nextEndlessBossKills += ENDLESS_BOSS_STEP;
      spawnEnemy('boss', { x: ARENA.centerX, y: ARENA.top + 80 });
    }
    if (kills >= nextEndlessUpgradeKills) {
      nextEndlessUpgradeKills = getNextEndlessMilestone(nextEndlessUpgradeKills);
      openUpgradeModal();
      return true;
    }
  }

  sound.play('kill', 0.58, 70);
  return false;
}

function findNearestEnemy(fromX, fromY, maxDist = Infinity) {
  let best = null;
  let bestD = maxDist * maxDist;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dead) continue;
    const d = (e.x - fromX) ** 2 + (e.y - fromY) ** 2;
    if (d < bestD) {
      bestD = d;
      best = e;
    }
  }
  return best;
}

function triggerPlayerDamage() {
  if (invulnTimer > 0) return;

  // Holy Barrier absorbs 1 hit + blasts enemies & bullets!
  if (shieldReady) {
    shieldReady = false;
    const lv = skillLevels.holy_barrier || 1;
    shieldCd = Math.max(8, 18 - (lv - 1) * 3);
    invulnTimer = 0.65;
    enemyBullets = [];
    novaWaves.push({ x: player.x, y: player.y, r: 24, maxR: 220, life: 0.35, maxLife: 0.35, color: '#88FFD2' });
    emitParticles(player.x, player.y, 20, '#88FFD2', 90, 240, 4, 8, true);
    addFloatingText(player.x, player.y - 46, '护盾抵挡!', '#88FFD2', 24);
    sound.play('nova', 0.78, 100);
    for (const other of enemies) {
      const dx = other.x - player.x;
      const dy = other.y - player.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.01 && d < 230) {
        other.knockVx += (dx / d) * 340 * ENEMY_SPECS[other.kind].knockResist;
        other.knockVy += (dy / d) * 340 * ENEMY_SPECS[other.kind].knockResist;
      }
    }
    return;
  }

  hp = Math.max(0, hp - 1);
  invulnTimer = INVULN_DURATION;
  damageFlash = 0.36;
  screenShake = 0.22;
  emitParticles(player.x, player.y, 18, '#FF6B9D', 80, 220, 4, 7.5, false);
  addFloatingText(player.x, player.y - 46, '-1 ♥', '#FF7AA8', 26);

  for (const other of enemies) {
    const dx = other.x - player.x;
    const dy = other.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d > 0.01 && d < 190) {
      other.knockVx += (dx / d) * 320 * ENEMY_SPECS[other.kind].knockResist;
      other.knockVy += (dy / d) * 320 * ENEMY_SPECS[other.kind].knockResist;
    }
  }

  if (hp <= 0) {
    if (gameMode === 'endless') {
      if (kills > bestRecords.endlessBestKills) bestRecords.endlessBestKills = kills;
      if (elapsedTime > bestRecords.endlessBestTime) bestRecords.endlessBestTime = Math.floor(elapsedTime);
      saveBestRecords(bestRecords);
    }
    clearPointerState();
    modalGuardTimer = 0.3;
    gameState = 'OVER';
    sound.play('over', 0.85, 200);
  } else {
    sound.play('hurt', 0.85, 120);
  }
}

// ==================== ACTIVE SKILLS (RANGED & MAGIC) ====================
function updateRangedAndMagic(dt) {
  const skin = CHARACTER_SKINS[selectedSkinIndex];

  // 1. Holy Barrier regeneration
  if (skillLevels.holy_barrier > 0 && !shieldReady) {
    shieldCd -= dt;
    if (shieldCd <= 0) {
      shieldReady = true;
      shieldCd = 0;
      emitParticles(player.x, player.y, 12, '#88FFD2', 40, 120, 3, 6, true);
      addFloatingText(player.x, player.y - 44, '护盾就绪', '#88FFD2', 18);
    }
  }

  // 2. Ranged: Star Arrows (piercing fan)
  const arrowLv = skillLevels.star_arrow || 0;
  if (arrowLv > 0) {
    arrowTimer -= dt;
    if (arrowTimer <= 0) {
      const target = findNearestEnemy(player.x, player.y, 760);
      if (target) {
        const cd = Math.max(0.42, 0.88 - (arrowLv - 1) * 0.1);
        arrowTimer = cd;
        const count = Math.min(4, arrowLv);
        const baseAngle = Math.atan2(target.y - player.y, target.x - player.x);
        const spread = 0.16;
        const dmg = 16 + (arrowLv - 1) * 5 + Math.round(globalDamageBonus * 0.85);
        const pierce = 1 + Math.floor(arrowLv / 2);
        for (let i = 0; i < count; i++) {
          const offset = (i - (count - 1) * 0.5) * spread;
          const a = baseAngle + offset;
          playerBullets.push({
            kind: 'arrow',
            x: player.x + Math.cos(a) * 20,
            y: player.y + Math.sin(a) * 20,
            vx: Math.cos(a) * 620,
            vy: Math.sin(a) * 620,
            angle: a,
            dmg,
            pierce,
            hitIds: new Set(),
            life: 1.5,
            color: '#78F0FF',
          });
        }
        sound.play('shoot', 0.45, 90);
      } else {
        arrowTimer = 0.15;
      }
    }
  }

  // 3. Ranged: Homing Fluorescent Notes (splash explosion)
  const homingLv = skillLevels.homing_note || 0;
  if (homingLv > 0) {
    homingTimer -= dt;
    if (homingTimer <= 0 && enemies.length > 0) {
      const cd = Math.max(0.85, 1.55 - (homingLv - 1) * 0.15);
      homingTimer = cd;
      const count = Math.min(4, homingLv);
      const dmg = 18 + (homingLv - 1) * 7 + Math.round(globalDamageBonus * 0.9);
      for (let i = 0; i < count; i++) {
        const a = -Math.PI * 0.5 + (i - (count - 1) * 0.5) * 0.75 + (Math.random() - 0.5) * 0.25;
        playerBullets.push({
          kind: 'homing',
          x: player.x,
          y: player.y,
          vx: Math.cos(a) * 320,
          vy: Math.sin(a) * 320,
          angle: a,
          dmg,
          splashR: 58 + homingLv * 6,
          life: 2.8,
          color: '#FF9CE6',
        });
      }
      sound.play('shoot', 0.42, 110);
    }
  }

  // 4. Magic: Thunder Chord (chain lightning bolts + brief stun)
  const thunderLv = skillLevels.thunder_chord || 0;
  if (thunderLv > 0) {
    thunderTimer -= dt;
    if (thunderTimer <= 0 && enemies.length > 0) {
      thunderTimer = Math.max(1.4, 2.55 - (thunderLv - 1) * 0.25);
      const strikes = thunderLv;
      const dmg = 30 + (thunderLv - 1) * 11 + Math.round(globalDamageBonus * 1.15);
      // Prioritize Boss / Elites / nearest
      const candidates = enemies.filter((e) => !e.dead);
      candidates.sort((a, b) => {
        const pa = a.kind === 'boss' ? -1000 : a.kind === 'elite' ? -400 : 0;
        const pb = b.kind === 'boss' ? -1000 : b.kind === 'elite' ? -400 : 0;
        const da = (a.x - player.x) ** 2 + (a.y - player.y) ** 2;
        const db = (b.x - player.x) ** 2 + (b.y - player.y) ** 2;
        return pa + da * 0.001 - (pb + db * 0.001);
      });

      const targets = candidates.slice(0, Math.min(strikes, candidates.length));
      if (targets.length > 0) {
        sound.play('thunder', 0.65, 160);
        for (const t of targets) {
          lightningBolts.push({ x: t.x, y: t.y, life: 0.28, maxLife: 0.28 });
          emitParticles(t.x, t.y, 12, '#FFE875', 60, 190, 3, 6, true);
          // AoE thunder splash (64px)
          for (const other of enemies) {
            if (other.dead) continue;
            const d = Math.hypot(other.x - t.x, other.y - t.y);
            if (d <= 64 + other.radius) {
              other.stunTimer = Math.max(other.stunTimer, other.kind === 'boss' ? 0.18 : 0.55);
              const stop = damageEnemy(other, other === t ? dmg : Math.round(dmg * 0.65), 0, 0, 0, true);
              if (stop) return true;
            }
          }
        }
      }
    }
  }

  // 5. Magic: Starlight Nova (360° shockwave clears bullets & blasts enemies)
  const novaLv = skillLevels.star_nova || 0;
  if (novaLv > 0) {
    novaTimer -= dt;
    if (novaTimer <= 0) {
      novaTimer = Math.max(2.1, 4.1 - (novaLv - 1) * 0.45);
      const maxR = 230 + (novaLv - 1) * 26;
      const dmg = 26 + (novaLv - 1) * 10 + Math.round(globalDamageBonus * 1.1);
      novaWaves.push({ x: player.x, y: player.y, r: 22, maxR, life: 0.42, maxLife: 0.42, color: skin.accent });
      sound.play('nova', 0.72, 160);

      // Clear enemy bullets within nova blast
      enemyBullets = enemyBullets.filter((b) => Math.hypot(b.x - player.x, b.y - player.y) > maxR);

      for (const e of enemies) {
        if (e.dead) continue;
        const dx = e.x - player.x;
        const dy = e.y - player.y;
        const d = Math.hypot(dx, dy);
        if (d <= maxR + e.radius) {
          const nx = d > 0.01 ? dx / d : 1;
          const ny = d > 0.01 ? dy / d : 0;
          const stop = damageEnemy(e, dmg, nx, ny, 340, true);
          if (stop) return true;
        }
      }
    }
  }

  // 6. Magic: Frost Melody Zone (slowing + DoT starlight circle)
  const frostLv = skillLevels.frost_melody || 0;
  if (frostLv > 0) {
    frostTimer -= dt;
    if (frostTimer <= 0 && enemies.length > 0) {
      frostTimer = Math.max(2.0, 3.7 - (frostLv - 1) * 0.38);
      const target = findNearestEnemy(player.x, player.y, 680);
      if (target) {
        frostZones.push({
          x: clamp(target.x, ARENA.left + 80, ARENA.right - 80),
          y: clamp(target.y, ARENA.top + 80, ARENA.bottom - 80),
          radius: 92 + (frostLv - 1) * 10,
          life: 3.3,
          maxLife: 3.3,
          tickTimer: 0.1,
          dmg: 10 + (frostLv - 1) * 5 + Math.round(globalDamageBonus * 0.55),
        });
      }
    }
  }

  // Update active frost zones
  for (let i = frostZones.length - 1; i >= 0; i--) {
    const z = frostZones[i];
    z.life -= dt;
    if (z.life <= 0) {
      frostZones.splice(i, 1);
      continue;
    }
    z.tickTimer -= dt;
    const doTick = z.tickTimer <= 0;
    if (doTick) z.tickTimer = 0.42;

    for (const e of enemies) {
      if (e.dead) continue;
      if (Math.hypot(e.x - z.x, e.y - z.y) <= z.radius + e.radius) {
        e.slowTimer = Math.max(e.slowTimer, 0.3);
        if (doTick) {
          const stop = damageEnemy(e, z.dmg, 0, 0, 0, true);
          if (stop) return true;
        }
      }
    }
  }

  // Update player bullets (Arrows + Homing Notes)
  for (let i = playerBullets.length - 1; i >= 0; i--) {
    const b = playerBullets[i];
    if (!b) continue;
    b.life -= dt;
    if (b.life <= 0) {
      playerBullets.splice(i, 1);
      continue;
    }

    if (b.kind === 'homing') {
      const target = findNearestEnemy(b.x, b.y, 520);
      if (target) {
        const desiredAngle = Math.atan2(target.y - b.y, target.x - b.x);
        let diff = desiredAngle - b.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        b.angle += clamp(diff, -5.8 * dt, 5.8 * dt);
      }
      const spd = 400;
      b.vx = Math.cos(b.angle) * spd;
      b.vy = Math.sin(b.angle) * spd;
    }

    b.x += b.vx * dt;
    b.y += b.vy * dt;

    if (b.x < ARENA.left - 40 || b.x > ARENA.right + 40 || b.y < ARENA.top - 40 || b.y > ARENA.bottom + 40) {
      playerBullets.splice(i, 1);
      continue;
    }

    let consumed = false;
    for (const e of enemies) {
      if (e.dead) continue;
      if (b.kind === 'arrow' && b.hitIds.has(e.id)) continue;
      const dist = Math.hypot(e.x - b.x, e.y - b.y);
      if (dist <= e.radius + 13) {
        if (b.kind === 'arrow') {
          b.hitIds.add(e.id);
          b.pierce -= 1;
          const len = Math.hypot(b.vx, b.vy) || 1;
          emitParticles(b.x, b.y, 4, '#78F0FF', 40, 130, 2.5, 4.5, true);
          const stop = damageEnemy(e, b.dmg, b.vx / len, b.vy / len, 120, false);
          if (stop) return true;
          if (b.pierce <= 0) {
            consumed = true;
            break;
          }
        } else {
          // Homing note AoE splash explosion
          emitParticles(b.x, b.y, 10, '#FF9CE6', 50, 175, 3, 6, true);
          sound.play('hit', 0.45, 70);
          for (const other of enemies) {
            if (other.dead) continue;
            if (Math.hypot(other.x - b.x, other.y - b.y) <= b.splashR + other.radius) {
              const stop = damageEnemy(other, other === e ? b.dmg : Math.round(b.dmg * 0.7), 0, 0, 0, true);
              if (stop) return true;
            }
          }
          consumed = true;
          break;
        }
      }
    }

    if (consumed) {
      playerBullets.splice(i, 1);
    }
  }

  return false;
}

// ==================== MAIN SIMULATION STEP ====================
function updateSimulation(dt) {
  uiTime += dt;
  if (modalGuardTimer > 0) modalGuardTimer = Math.max(0, modalGuardTimer - dt);

  if (gameState === 'WIN') {
    updateVfx(dt);
    if (Math.random() < dt * 14) {
      const c = bokehColors[Math.floor(Math.random() * bokehColors.length)];
      emitParticles(60 + Math.random() * (DESIGN_W - 120), 140 + Math.random() * 160, 1, c, 25, 100, 4, 7.5, true);
    }
    return;
  }

  if (gameState === 'SELECT') {
    player.idlePhase += dt;
    orbitBaseAngle += ((INIT_ORBIT_SPEED_DEG * 0.65) * Math.PI / 180) * dt;
    weaponSpinAngle += 3.6 * dt;
    updateVfx(dt);
    return;
  }

  // PAUSED, UPGRADE, OVER, LOADING strictly freeze all combat
  if (gameState !== 'PLAYING') return;

  elapsedTime += dt;
  if (gameMode === 'endless') {
    const newWave = Math.floor(elapsedTime / 28) + 1;
    if (newWave > endlessWave) {
      endlessWave = newWave;
      showBanner(`无尽 WAVE ${endlessWave} · 音浪强度提升！`, 2.0);
    }
  }

  if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);
  if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
  if (damageFlash > 0) damageFlash = Math.max(0, damageFlash - dt);
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);

  // 1. Player Movement (Touch drag OR Keyboard WASD/Arrows)
  let movedDist = 0;
  let kx = 0;
  let ky = 0;
  if (keysHeld.has('ArrowLeft') || keysHeld.has('KeyA')) kx -= 1;
  if (keysHeld.has('ArrowRight') || keysHeld.has('KeyD')) kx += 1;
  if (keysHeld.has('ArrowUp') || keysHeld.has('KeyW')) ky -= 1;
  if (keysHeld.has('ArrowDown') || keysHeld.has('KeyS')) ky += 1;

  if (kx !== 0 || ky !== 0) {
    const kLen = Math.hypot(kx, ky);
    const step = PLAYER_BASE_SPEED * player.moveSpeedMult * dt;
    player.x += (kx / kLen) * step;
    player.y += (ky / kLen) * step;
    player.desiredX = player.x;
    player.desiredY = player.y;
    movedDist = step;
    if (kx !== 0) player.facing = kx < 0 ? -1 : 1;
  } else if (isDragging) {
    const dx = player.desiredX - player.x;
    const dy = player.desiredY - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.5) {
      const step = Math.min(dist, PLAYER_BASE_SPEED * player.moveSpeedMult * dt);
      player.x += (dx / dist) * step;
      player.y += (dy / dist) * step;
      movedDist = step;
      if (Math.abs(dx) > 1.2) player.facing = dx < 0 ? -1 : 1;
    }
  }

  player.x = clamp(player.x, ARENA.left + PLAYER_CLAMP_RADIUS, ARENA.right - PLAYER_CLAMP_RADIUS);
  player.y = clamp(player.y, ARENA.top + PLAYER_CLAMP_RADIUS, ARENA.bottom - PLAYER_CLAMP_RADIUS);

  if (movedDist > 0.35) {
    player.isMoving = true;
    player.movePhase += dt;
    player.tiltRad = Math.sin(player.movePhase * 13) * ((8 * Math.PI) / 180);
    player.hopY = Math.abs(Math.sin(player.movePhase * 13)) * 9;
    player.trailTimer -= dt;
    if (player.trailTimer <= 0) {
      player.trailTimer = 0.055;
      const skin = CHARACTER_SKINS[selectedSkinIndex];
      emitParticles(player.x + (Math.random() - 0.5) * 18, player.y + 32, 1, skin.accent, 15, 45, 3, 5.5, true);
    }
  } else {
    player.isMoving = false;
    player.idlePhase += dt;
    player.tiltRad *= Math.max(0, 1 - dt * 14);
    player.hopY *= Math.max(0, 1 - dt * 14);
  }

  // 2. Enemy Spawning
  const actCfg = CAMPAIGN_ACTS[Math.min(campaignAct - 1, CAMPAIGN_ACTS.length - 1)];
  const spawnInterval =
    gameMode === 'endless'
      ? Math.max(0.24, 0.68 - (endlessWave - 1) * 0.055)
      : activeBoss
        ? 1.25
        : actCfg.interval;
  const maxEnemies =
    gameMode === 'endless' ? Math.min(34, 18 + (endlessWave - 1) * 2) : actCfg.cap;

  if (enemies.length < maxEnemies) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnEnemy();
      spawnTimer = spawnInterval;
    }
  } else {
    spawnTimer = Math.min(spawnTimer, 0.12);
  }

  // 3. Orbiting Weapons
  orbitBaseAngle += ((orbitSpeedDeg * Math.PI) / 180) * dt;
  weaponSpinAngle += 5.4 * dt;
  const orbitDmg = baseWeaponDamage + globalDamageBonus;
  const weaponPos = [];
  const angleStep = (Math.PI * 2) / Math.max(1, weaponCount);
  for (let i = 0; i < weaponCount; i++) {
    const a = orbitBaseAngle + i * angleStep;
    weaponPos.push({
      id: i,
      x: player.x + Math.cos(a) * ORBIT_RADIUS,
      y: player.y + Math.sin(a) * ORBIT_RADIUS,
    });
  }

  // 4. Ranged & Magic Skills
  if (updateRangedAndMagic(dt)) {
    enemies = enemies.filter((e) => !e.dead);
    updateVfx(dt);
    return;
  }

  // 5. Update Enemies & Weapon Collisions
  let pausedOrEnded = false;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dead) continue;
    e.phase += dt;
    if (e.flashTimer > 0) e.flashTimer = Math.max(0, e.flashTimer - dt);
    if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
    if (e.stunTimer > 0) e.stunTimer = Math.max(0, e.stunTimer - dt);

    for (const wKey in e.hitCooldowns) {
      if (e.hitCooldowns[wKey] > 0) e.hitCooldowns[wKey] = Math.max(0, e.hitCooldowns[wKey] - dt);
    }

    const slowMult = e.slowTimer > 0 ? 0.52 : 1.0;
    const toPx = player.x - e.x;
    const toPy = player.y - e.y;
    const distP = Math.hypot(toPx, toPy) || 1;

    if (e.stunTimer <= 0) {
      if (e.kind === 'shooter') {
        // Maintain ~235px range and fire glowing orbs
        if (distP > 245) {
          e.x += (toPx / distP) * e.speed * slowMult * dt;
          e.y += (toPy / distP) * e.speed * slowMult * dt;
        } else if (distP < 155) {
          e.x -= (toPx / distP) * e.speed * 0.55 * slowMult * dt;
          e.y -= (toPy / distP) * e.speed * 0.55 * slowMult * dt;
        }
        e.shootTimer -= dt * slowMult;
        e.shootCharge = e.shootTimer < 0.45 ? 1 : 0;
        if (e.shootTimer <= 0) {
          e.shootTimer = 2.4 + Math.random() * 0.9;
          e.shootCharge = 0;
          const spd = 235;
          enemyBullets.push({
            x: e.x,
            y: e.y,
            vx: (toPx / distP) * spd,
            vy: (toPy / distP) * spd,
            r: 9,
            life: 3.4,
            color: '#FF6B5C',
          });
        }
      } else if (e.kind === 'charger') {
        if (e.chargeState === 'chase') {
          e.x += (toPx / distP) * e.speed * slowMult * dt;
          e.y += (toPy / distP) * e.speed * slowMult * dt;
          e.chargeTimer -= dt;
          if (e.chargeTimer <= 0 && distP < 340) {
            e.chargeState = 'telegraph';
            e.chargeTimer = 0.62;
            e.dashDirX = toPx / distP;
            e.dashDirY = toPy / distP;
          }
        } else if (e.chargeState === 'telegraph') {
          e.chargeTimer -= dt;
          if (e.chargeTimer <= 0) {
            e.chargeState = 'dash';
            e.chargeTimer = 0.46;
          }
        } else {
          e.x += e.dashDirX * 365 * slowMult * dt;
          e.y += e.dashDirY * 365 * slowMult * dt;
          e.chargeTimer -= dt;
          if (e.chargeTimer <= 0) {
            e.chargeState = 'chase';
            e.chargeTimer = 2.4;
          }
        }
      } else if (e.kind === 'boss') {
        if (e.bossTelegraph > 0) {
          e.bossTelegraph -= dt;
          if (e.bossTelegraph <= 0) {
            const ang = Math.atan2(player.y - e.y, player.x - e.x);
            e.bossDashVx = Math.cos(ang) * 320;
            e.bossDashVy = Math.sin(ang) * 320;
          }
        } else {
          e.x += ((toPx / distP) * e.speed * slowMult + e.bossDashVx) * dt;
          e.y += ((toPy / distP) * e.speed * slowMult + e.bossDashVy) * dt;
          e.bossDashVx *= Math.max(0, 1 - dt * 3.8);
          e.bossDashVy *= Math.max(0, 1 - dt * 3.8);
          e.bossTimer -= dt;
          if (e.bossTimer <= 0) {
            e.bossPattern = (e.bossPattern + 1) % 3;
            e.bossTimer = 2.5;
            if (e.bossPattern === 0) {
              // 10-orb radial soundwave ring
              const count = 10;
              const baseA = e.phase;
              for (let k = 0; k < count; k++) {
                const a = baseA + (k * Math.PI * 2) / count;
                enemyBullets.push({
                  x: e.x,
                  y: e.y,
                  vx: Math.cos(a) * 215,
                  vy: Math.sin(a) * 215,
                  r: 10,
                  life: 4.0,
                  color: '#FF5277',
                });
              }
            } else if (e.bossPattern === 1) {
              // 3-way aimed burst + 2 fast notes
              const aim = Math.atan2(toPy, toPx);
              for (let k = -1; k <= 1; k++) {
                const a = aim + k * 0.24;
                enemyBullets.push({
                  x: e.x,
                  y: e.y,
                  vx: Math.cos(a) * 265,
                  vy: Math.sin(a) * 265,
                  r: 10,
                  life: 3.5,
                  color: '#FFD56B',
                });
              }
              if (enemies.length < maxEnemies) {
                spawnEnemy('fast');
                spawnEnemy('fast');
              }
            } else {
              // Short telegraphed dash
              e.bossTelegraph = 0.55;
            }
          }
        }
        e.x = clamp(e.x, ARENA.left + e.radius, ARENA.right - e.radius);
        e.y = clamp(e.y, ARENA.top + e.radius, ARENA.bottom - e.radius);
      } else {
        e.x += (toPx / distP) * e.speed * slowMult * dt;
        e.y += (toPy / distP) * e.speed * slowMult * dt;
      }
    }

    // Apply knockback
    e.x += e.knockVx * dt;
    e.y += e.knockVy * dt;
    const damp = Math.max(0, 1 - dt * 10);
    e.knockVx *= damp;
    e.knockVy *= damp;

    // Orbit weapon hit checks
    for (let wi = 0; wi < weaponPos.length; wi++) {
      if (e.dead) break;
      const wp = weaponPos[wi];
      const hitR = WEAPON_HIT_RADIUS + e.radius;
      if ((e.x - wp.x) ** 2 + (e.y - wp.y) ** 2 <= hitR * hitR) {
        if ((e.hitCooldowns[wp.id] ?? 0) <= 0) {
          e.hitCooldowns[wp.id] = WEAPON_HIT_COOLDOWN;
          const kdx = e.x - player.x;
          const kdy = e.y - player.y;
          const kLen = Math.hypot(kdx, kdy) || 1;
          emitParticles(wp.x, wp.y, 5, '#FFF5C2', 45, 145, 2.5, 5, true);
          sound.play('hit', 0.52, 65);
          pausedOrEnded = damageEnemy(e, orbitDmg, kdx / kLen, kdy / kLen, 300, false);
          if (pausedOrEnded) break;
        }
      }
    }
    if (pausedOrEnded) break;
  }

  if (enemies.some((e) => e.dead)) {
    enemies = enemies.filter((e) => !e.dead);
  }
  if (pausedOrEnded) {
    updateVfx(dt);
    return;
  }

  // 6. Enemy Bullets update & player collision
  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const b = enemyBullets[i];
    if (!b) continue;
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (
      b.life <= 0 ||
      b.x < ARENA.left - 24 ||
      b.x > ARENA.right + 24 ||
      b.y < ARENA.top - 24 ||
      b.y > ARENA.bottom + 24
    ) {
      enemyBullets.splice(i, 1);
      continue;
    }
    if (Math.hypot(b.x - player.x, b.y - player.y) <= PLAYER_HIT_RADIUS + b.r * 0.75) {
      enemyBullets.splice(i, 1);
      triggerPlayerDamage();
      // Player is now invulnerable (or shield cleared enemyBullets / game ended); stop loop safely
      break;
    }
  }

  // 7. Enemy body contact damage
  if (gameState === 'PLAYING' && invulnTimer <= 0) {
    for (const e of enemies) {
      if (e.dead) continue;
      const touchR = PLAYER_HIT_RADIUS + e.radius * 0.8;
      if ((e.x - player.x) ** 2 + (e.y - player.y) ** 2 <= touchR * touchR) {
        triggerPlayerDamage();
        break;
      }
    }
  }

  updateVfx(dt);
}

function updateVfx(dt) {
  for (let i = lightningBolts.length - 1; i >= 0; i--) {
    lightningBolts[i].life -= dt;
    if (lightningBolts[i].life <= 0) lightningBolts.splice(i, 1);
  }
  for (let i = novaWaves.length - 1; i >= 0; i--) {
    const w = novaWaves[i];
    w.life -= dt;
    if (w.life <= 0) {
      novaWaves.splice(i, 1);
    } else {
      const p = 1 - w.life / w.maxLife;
      w.r = 22 + (w.maxR - 22) * (1 - (1 - p) * (1 - p));
    }
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
    } else {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.max(0, 1 - dt * 3.2);
      p.vy *= Math.max(0, 1 - dt * 3.2);
    }
  }
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.life -= dt;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
    else ft.y += ft.vy * dt;
  }
}

// ==================== POINTER & KEYBOARD INPUT ====================
function clientToDesign(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const rw = rect.width > 0 ? rect.width : DESIGN_W;
  const rh = rect.height > 0 ? rect.height : DESIGN_H;
  return {
    x: ((clientX - rect.left) * DESIGN_W) / rw,
    y: ((clientY - rect.top) * DESIGN_H) / rh,
  };
}

function handlePointer(type, x, y, id) {
  // Hard gate: ignore all interaction until preloader finishes 100%
  if (!assetsReady || gameState === 'LOADING') return;
  if (type === 'down') sound.unlock();

  if (gameState === 'SELECT') {
    if (type !== 'down') return;
    if (pointInRect(x, y, RECTS.selectHomeBtn)) {
      window.location.href = '../';
      return;
    }
    if (pointInRect(x, y, RECTS.selectMuteBtn)) {
      sound.toggleMute();
      return;
    }
    if (pointInRect(x, y, RECTS.modeCampaignBtn)) {
      if (gameMode !== 'campaign') {
        gameMode = 'campaign';
        sound.play('select', 0.75, 50);
      }
      return;
    }
    if (pointInRect(x, y, RECTS.modeEndlessBtn)) {
      if (gameMode !== 'endless') {
        gameMode = 'endless';
        sound.play('select', 0.75, 50);
      }
      return;
    }
    for (let i = 0; i < RECTS.skinCards.length; i++) {
      if (pointInRect(x, y, RECTS.skinCards[i])) {
        if (selectedSkinIndex !== i) {
          selectedSkinIndex = i;
          const skin = CHARACTER_SKINS[i];
          sound.play('select', 0.75, 50);
          emitParticles(DESIGN_W * 0.5, 340, 14, skin.accent, 50, 170, 4, 7.5, true);
        }
        return;
      }
    }
    if (pointInRect(x, y, RECTS.startBtn)) {
      startBattleRun();
    }
    return;
  }

  if (gameState === 'UPGRADE') {
    if (type === 'down' && modalGuardTimer <= 0) {
      for (let i = 0; i < upgradeChoices.length; i++) {
        if (pointInRect(x, y, RECTS.upgradeCards[i])) {
          applyUpgrade(upgradeChoices[i]);
          return;
        }
      }
    }
    return;
  }

  if (gameState === 'PAUSED') {
    if (type === 'down') {
      if (pointInRect(x, y, RECTS.pauseResumeBtn)) {
        sound.play('select', 0.7, 60);
        clearPointerState();
        gameState = 'PLAYING';
      } else if (pointInRect(x, y, RECTS.pauseQuitBtn)) {
        sound.play('select', 0.7, 60);
        enterSelectState(false);
      } else if (pointInRect(x, y, RECTS.pauseHomeBtn)) {
        window.location.href = '../';
      }
    }
    return;
  }

  if (gameState === 'WIN' || gameState === 'OVER') {
    if (type === 'down' && modalGuardTimer <= 0 && pointInRect(x, y, RECTS.restartBtn)) {
      sound.play('select', 0.75, 60);
      enterSelectState(true);
    }
    return;
  }

  // PLAYING
  if (type === 'down') {
    if (pointInRect(x, y, RECTS.muteBtn)) {
      sound.toggleMute();
      return;
    }
    if (pointInRect(x, y, RECTS.pauseBtn)) {
      clearPointerState();
      sound.play('select', 0.65, 60);
      gameState = 'PAUSED';
      return;
    }
    activePointerId = id;
    isDragging = true;
    dragAnchorX = x;
    dragAnchorY = y;
    dragPlayerStartX = player.x;
    dragPlayerStartY = player.y;
    player.desiredX = player.x;
    player.desiredY = player.y;
  } else if (type === 'move' && isDragging && activePointerId === id) {
    const rawX = dragPlayerStartX + (x - dragAnchorX);
    const rawY = dragPlayerStartY + (y - dragAnchorY);
    const minX = ARENA.left + PLAYER_CLAMP_RADIUS;
    const maxX = ARENA.right - PLAYER_CLAMP_RADIUS;
    const minY = ARENA.top + PLAYER_CLAMP_RADIUS;
    const maxY = ARENA.bottom - PLAYER_CLAMP_RADIUS;
    const clampedX = clamp(rawX, minX, maxX);
    const clampedY = clamp(rawY, minY, maxY);
    if (rawX !== clampedX) {
      dragAnchorX = x;
      dragPlayerStartX = clampedX;
    }
    if (rawY !== clampedY) {
      dragAnchorY = y;
      dragPlayerStartY = clampedY;
    }
    player.desiredX = clampedX;
    player.desiredY = clampedY;
  } else if ((type === 'up' || type === 'cancel') && (activePointerId === id || activePointerId === null)) {
    clearPointerState();
    player.desiredX = player.x;
    player.desiredY = player.y;
    player.isMoving = false;
  }
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  canvas.setPointerCapture?.(e.pointerId);
  const pt = clientToDesign(e.clientX, e.clientY);
  handlePointer('down', pt.x, pt.y, e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  e.preventDefault();
  const pt = clientToDesign(e.clientX, e.clientY);
  handlePointer('move', pt.x, pt.y, e.pointerId);
});

const onPointerFinish = (type) => (e) => {
  const pt = clientToDesign(e.clientX, e.clientY);
  handlePointer(type, pt.x, pt.y, e.pointerId);
};
canvas.addEventListener('pointerup', onPointerFinish('up'));
canvas.addEventListener('pointercancel', onPointerFinish('cancel'));

window.addEventListener('keydown', (e) => {
  if (!assetsReady || gameState === 'LOADING') return;
  if (e.code === 'Escape' || e.code === 'Space') {
    if (gameState === 'PLAYING') {
      clearPointerState();
      gameState = 'PAUSED';
    } else if (gameState === 'PAUSED') {
      gameState = 'PLAYING';
    }
    return;
  }
  keysHeld.add(e.code);
});

window.addEventListener('keyup', (e) => {
  keysHeld.delete(e.code);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && gameState === 'PLAYING') {
    clearPointerState();
    keysHeld.clear();
    gameState = 'PAUSED';
  }
});

// ==================== CANVAS RENDERER ====================
function drawLivehouseBackground() {
  const bg = ctx.createLinearGradient(0, 0, 0, DESIGN_H);
  bg.addColorStop(0, '#121026');
  bg.addColorStop(0.35, '#191638');
  bg.addColorStop(0.75, '#15122D');
  bg.addColorStop(1, '#0E0C1E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);

  const beamColors = ['rgba(120, 195, 255, 0.08)', 'rgba(255, 138, 200, 0.08)'];
  for (let b = 0; b < 2; b++) {
    const sway = Math.sin(uiTime * 0.7 + b * 2.1) * 58;
    const originX = b === 0 ? 150 : 570;
    ctx.save();
    ctx.fillStyle = beamColors[b];
    ctx.beginPath();
    ctx.moveTo(originX - 24, 0);
    ctx.lineTo(originX + 24, 0);
    ctx.lineTo(originX + 220 + sway, DESIGN_H * 0.9);
    ctx.lineTo(originX - 220 + sway, DESIGN_H * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  for (const d of bokehDots) {
    const alpha = 0.07 + 0.1 * (0.5 + 0.5 * Math.sin(uiTime * d.speed + d.phase));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(d.x, d.y + Math.sin(uiTime * 0.5 + d.phase) * 8, d.r, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.restore();
  }
}

function drawStageArena() {
  const skin = CHARACTER_SKINS[selectedSkinIndex];
  ctx.save();
  pathRoundedRect(ctx, ARENA.left, ARENA.top, ARENA.width, ARENA.height, 26);
  const floorGrad = ctx.createRadialGradient(ARENA.centerX, ARENA.centerY, 50, ARENA.centerX, ARENA.centerY, 580);
  floorGrad.addColorStop(0, 'rgba(42, 34, 84, 0.82)');
  floorGrad.addColorStop(0.65, 'rgba(25, 21, 54, 0.88)');
  floorGrad.addColorStop(1, 'rgba(16, 14, 36, 0.94)');
  ctx.fillStyle = floorGrad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(155, 165, 255, 0.085)';
  ctx.lineWidth = 1.2;
  const gridStep = 68;
  for (let gx = ARENA.left + gridStep; gx < ARENA.right; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, ARENA.top + 12);
    ctx.lineTo(gx, ARENA.bottom - 12);
    ctx.stroke();
  }
  for (let gy = ARENA.top + gridStep; gy < ARENA.bottom; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(ARENA.left + 12, gy);
    ctx.lineTo(ARENA.right - 12, gy);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255, 220, 250, 0.11)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ARENA.centerX, ARENA.centerY, 145, 0, Math.PI * 2, false);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ARENA.centerX, ARENA.centerY, 164, 0, Math.PI * 2, false);
  ctx.stroke();

  pathRoundedRect(ctx, ARENA.left, ARENA.top, ARENA.width, ARENA.height, 26);
  ctx.strokeStyle = activeBoss ? '#FF5277' : skin.accent;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawCharacterSprite(skinIndex, cx, cy, drawSize, facing, tiltRad, scaleX, scaleY, alpha) {
  const skin = CHARACTER_SKINS[skinIndex];
  const preferSmall = drawSize <= 125 && skinSmallImages[skin.id];
  const img = preferSmall ? skinSmallImages[skin.id] : skinImages[skin.id];
  const snap = tiltRad === 0 && scaleX === 1 && scaleY === 1;
  const dx = snap ? Math.round(cx) : cx;
  const dy = snap ? Math.round(cy) : cy;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(dx, dy);
  ctx.rotate(tiltRad);
  ctx.scale(facing * scaleX, scaleY);
  if (img && img.width > 0) {
    ctx.drawImage(img, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
  } else {
    ctx.fillStyle = skin.accent;
    ctx.beginPath();
    ctx.arc(0, 0, drawSize * 0.34, 0, Math.PI * 2, false);
    ctx.fill();
  }
  ctx.restore();
}

function drawMagicAndBullets() {
  // 1. Frost Melody Zones (on floor)
  for (const z of frostZones) {
    const ratio = clamp(z.life / z.maxLife, 0, 1);
    const fade = Math.min(1, ratio * 3.5);
    ctx.save();
    ctx.translate(z.x, z.y);
    ctx.globalAlpha = fade * 0.85;
    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, z.radius);
    g.addColorStop(0, 'rgba(130, 230, 255, 0.34)');
    g.addColorStop(0.7, 'rgba(90, 185, 255, 0.16)');
    g.addColorStop(1, 'rgba(90, 185, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, z.radius, 0, Math.PI * 2, false);
    ctx.fill();

    ctx.strokeStyle = 'rgba(130, 232, 255, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, z.radius, 0, Math.PI * 2, false);
    ctx.stroke();

    ctx.rotate(uiTime * 0.9);
    ctx.strokeStyle = 'rgba(200, 245, 255, 0.52)';
    ctx.lineWidth = 1.6;
    pathStar(ctx, 0, 0, 6, z.radius * 0.72, z.radius * 0.36, 0);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Expanding Starlight Nova Waves
  for (const w of novaWaves) {
    const ratio = clamp(w.life / w.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = ratio * 0.88;
    ctx.strokeStyle = w.color;
    ctx.lineWidth = 7 * ratio + 2;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2, false);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r * 0.92, 0, Math.PI * 2, false);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Player Bullets (Star Arrows + Homing Notes)
  for (const b of playerBullets) {
    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.kind === 'arrow') {
      ctx.rotate(b.angle);
      ctx.strokeStyle = 'rgba(120, 240, 255, 0.45)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-6, -7);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-6, 7);
      ctx.closePath();
      ctx.fill();
    } else {
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.5, '#FF8AE2');
      g.addColorStop(1, 'rgba(255, 138, 226, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2, false);
      ctx.fill();
      pathStar(ctx, 0, 0, 4, 10, 4.5, uiTime * 7);
      ctx.fillStyle = '#FFF5FC';
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Enemy Bullets (high-contrast glowing crimson/gold orbs)
  for (const b of enemyBullets) {
    ctx.save();
    const g = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, b.r * 1.9);
    g.addColorStop(0, '#FFF6D8');
    g.addColorStop(0.45, b.color);
    g.addColorStop(1, 'rgba(255, 60, 80, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 1.9, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.fillStyle = '#FFF3F0';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 0.65, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.restore();
  }

  // 5. Thunder Chord Bolts (jagged sky-to-target lightning)
  for (const l of lightningBolts) {
    const ratio = clamp(l.life / l.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = ratio;
    const topY = Math.max(ARENA.top, l.y - 260);
    ctx.strokeStyle = '#C9B3FF';
    ctx.lineWidth = 10 * ratio + 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(l.x, topY);
    ctx.lineTo(l.x - 16, topY + (l.y - topY) * 0.33);
    ctx.lineTo(l.x + 15, topY + (l.y - topY) * 0.66);
    ctx.lineTo(l.x, l.y);
    ctx.stroke();

    ctx.strokeStyle = '#FFF8CC';
    ctx.lineWidth = 4 * ratio + 1;
    ctx.stroke();

    ctx.strokeStyle = '#FFE875';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(l.x, l.y, 44 * (1.2 - ratio * 0.4), 0, Math.PI * 2, false);
    ctx.stroke();
    ctx.restore();
  }
}

function drawPlayerAndWeapons() {
  const skin = CHARACTER_SKINS[selectedSkinIndex];

  // Orbit ring
  ctx.save();
  ctx.strokeStyle = skin.accent;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(player.x, player.y, ORBIT_RADIUS, 0, Math.PI * 2, false);
  ctx.stroke();
  ctx.restore();

  // Foot spotlight
  ctx.save();
  ctx.fillStyle = skin.glow;
  ctx.globalAlpha = 0.44;
  fillEllipse(ctx, player.x, player.y + 36, 34, 12);
  ctx.strokeStyle = skin.accent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.6;
  strokeEllipse(ctx, player.x, player.y + 36, 36, 13);
  ctx.restore();

  // Holy Barrier active shield dome
  if (shieldReady) {
    ctx.save();
    const pulse = 44 + Math.sin(uiTime * 6) * 3;
    ctx.strokeStyle = '#88FFD2';
    ctx.fillStyle = 'rgba(136, 255, 210, 0.12)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(player.x, player.y, pulse, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  let alpha = 1;
  if (invulnTimer > 0) {
    alpha = Math.floor(invulnTimer * 18) % 2 === 0 ? 0.38 : 0.88;
  }
  let sx = 1;
  let sy = 1;
  if (!player.isMoving) {
    const breath = Math.sin(player.idlePhase * 3.6);
    sy = 1 + breath * 0.04;
    sx = 1 - breath * 0.02;
  }

  drawCharacterSprite(
    selectedSkinIndex,
    player.x,
    player.y - player.hopY,
    PLAYER_DRAW_SIZE,
    player.facing,
    player.tiltRad,
    sx,
    sy,
    alpha,
  );

  // Orbiting guitar picks
  const step = (Math.PI * 2) / Math.max(1, weaponCount);
  for (let i = 0; i < weaponCount; i++) {
    const a = orbitBaseAngle + i * step;
    drawGuitarPickWeapon(
      ctx,
      player.x + Math.cos(a) * ORBIT_RADIUS,
      player.y + Math.sin(a) * ORBIT_RADIUS,
      a,
      weaponSpinAngle + i * 1.1,
      skin.accent,
    );
  }
}

function drawParticlesAndTexts() {
  for (const p of particles) {
    const ratio = clamp(p.life / p.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = ratio;
    ctx.fillStyle = p.color;
    if (p.isStar) {
      pathStar(ctx, p.x, p.y, 4, p.size * (0.5 + 0.5 * ratio), p.size * 0.32, ratio * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * ratio, 0, Math.PI * 2, false);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const ft of floatingTexts) {
    const ratio = clamp(ft.life / ft.maxLife, 0, 1);
    ctx.globalAlpha = ratio;
    ctx.font = `bold ${ft.size}px sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(14, 10, 32, 0.85)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.restore();
}

function drawSelectScreen() {
  const skin = CHARACTER_SKINS[selectedSkinIndex];
  const st = skin.stats;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top-left back to NyaGame home button
  const hb = RECTS.selectHomeBtn;
  pathRoundedRect(ctx, hb.x, hb.y, hb.w, hb.h, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 190, 224, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#FFE4F3';
  ctx.fillText('‹ 首页', hb.x + hb.w * 0.5, hb.y + hb.h * 0.5 + 1);

  // Top-right mute button
  const sm = RECTS.selectMuteBtn;
  pathRoundedRect(ctx, sm.x, sm.y, sm.w, sm.h, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.fill();
  ctx.strokeStyle = sound.muted ? 'rgba(255, 120, 140, 0.6)' : 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = sound.muted ? '#FF8899' : '#FFFFFF';
  ctx.fillText(sound.muted ? '静音' : '音效', sm.x + sm.w * 0.5, sm.y + sm.h * 0.5 + 1);

  // Header
  pathRoundedRect(ctx, 160, 50, DESIGN_W - 320, 34, 17);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.fill();
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = skin.accent;
  ctx.fillText('★ STARLIGHT LIVEHOUSE ★', DESIGN_W * 0.5, 67);

  ctx.font = 'bold 38px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('星光 Livehouse', DESIGN_W * 0.5, 120);

  // Character Showcase Card
  pathRoundedRect(ctx, 46, 158, DESIGN_W - 92, 420, 28);
  const cg = ctx.createRadialGradient(360, 326, 24, 360, 326, 310);
  cg.addColorStop(0, 'rgba(65, 52, 132, 0.86)');
  cg.addColorStop(1, 'rgba(22, 18, 52, 0.94)');
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.strokeStyle = skin.accent;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  const cx = DESIGN_W * 0.5;
  const cy = 310;
  ctx.fillStyle = skin.glow;
  ctx.globalAlpha = 0.45;
  fillEllipse(ctx, cx, cy + 74, 88, 23);
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = skin.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 120, 0, Math.PI * 2, false);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Preview actual starting weapon count for this character
  const previewStep = (Math.PI * 2) / Math.max(1, st.weaponCount);
  for (let i = 0; i < st.weaponCount; i++) {
    const a = orbitBaseAngle * (st.orbitSpeed / INIT_ORBIT_SPEED_DEG) + i * previewStep;
    drawGuitarPickWeapon(ctx, cx + Math.cos(a) * 120, cy + Math.sin(a) * 86, a, weaponSpinAngle + i, skin.accent);
  }

  const breath = Math.sin(player.idlePhase * 3.4);
  drawCharacterSprite(selectedSkinIndex, cx, cy - 8, 192, 1, 0, 1 - breath * 0.02, 1 + breath * 0.04, 1);

  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`${skin.displayName}  ·  ${skin.role}`, cx, 440);

  // 4-Stat Pill Row showing character differences clearly
  const statPills = [
    { label: `拨片 ${st.weaponCount}`, color: '#FF8AD4' },
    { label: `伤害 ${st.damage}`, color: '#FFD56B' },
    { label: `生命 ${st.hp}`, color: '#FF7EA8' },
    { label: `移速 ${Math.round(st.speedMult * 100)}%`, color: '#7FF0B2' },
  ];
  const pillW = 132;
  const pillGap = 10;
  const pillsTotal = statPills.length * pillW + (statPills.length - 1) * pillGap;
  const pillStartX = Math.round((DESIGN_W - pillsTotal) * 0.5);
  for (let i = 0; i < statPills.length; i++) {
    const p = statPills[i];
    const px = pillStartX + i * (pillW + pillGap);
    pathRoundedRect(ctx, px, 472, pillW, 34, 17);
    ctx.fillStyle = 'rgba(14, 12, 36, 0.72)';
    ctx.fill();
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.font = 'bold 17px sans-serif';
    ctx.fillStyle = p.color;
    ctx.fillText(p.label, px + pillW * 0.5, 490);
  }

  // Character Talent Badge
  pathRoundedRect(ctx, 118, 520, DESIGN_W - 236, 36, 18);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.fill();
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#FFF4C8';
  ctx.fillText(skin.traitText, cx, 538);

  // Mode Selector Tabs (Campaign vs Endless)
  const modes = [
    {
      key: 'campaign',
      rect: RECTS.modeCampaignBtn,
      title: '巡演闯关',
      sub:
        bestRecords.campaignBestTime > 0
          ? `最快通关 ${formatTimeMMSS(bestRecords.campaignBestTime)}`
          : '5 大乐章 · 终极 BOSS',
      color: '#6BE4FF',
    },
    {
      key: 'endless',
      rect: RECTS.modeEndlessBtn,
      title: '无尽安可',
      sub:
        bestRecords.endlessBestKills > 0
          ? `最高 ${bestRecords.endlessBestKills} 杀 · ${formatTimeMMSS(bestRecords.endlessBestTime)}`
          : '无限波次 · 极限生存',
      color: '#FF88CC',
    },
  ];
  for (const m of modes) {
    const active = gameMode === m.key;
    pathRoundedRect(ctx, m.rect.x, m.rect.y, m.rect.w, m.rect.h, 20);
    ctx.fillStyle = active ? 'rgba(62, 48, 128, 0.96)' : 'rgba(24, 20, 52, 0.84)';
    ctx.fill();
    ctx.strokeStyle = active ? m.color : 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = active ? 3.2 : 1.5;
    ctx.stroke();

    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = active ? '#FFFFFF' : 'rgba(220, 226, 250, 0.72)';
    ctx.fillText(active ? `★ ${m.title}` : m.title, m.rect.x + m.rect.w * 0.5, m.rect.y + 28);
    ctx.font = '15px sans-serif';
    ctx.fillStyle = active ? m.color : 'rgba(205, 212, 240, 0.6)';
    ctx.fillText(m.sub, m.rect.x + m.rect.w * 0.5, m.rect.y + 56);
  }

  // 5-Character Selector Row
  for (let i = 0; i < CHARACTER_SKINS.length; i++) {
    const s = CHARACTER_SKINS[i];
    const r = RECTS.skinCards[i];
    const isSelected = i === selectedSkinIndex;

    pathRoundedRect(ctx, r.x, r.y, r.w, r.h, 18);
    ctx.fillStyle = isSelected ? 'rgba(64, 52, 126, 0.96)' : 'rgba(24, 20, 54, 0.86)';
    ctx.fill();
    ctx.strokeStyle = isSelected ? s.accent : 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = isSelected ? 3.5 : 1.6;
    ctx.stroke();

    drawCharacterSprite(i, r.x + r.w * 0.5, r.y + 68, 96, 1, 0, 1, 1, 1);
    ctx.font = isSelected ? 'bold 20px sans-serif' : '18px sans-serif';
    ctx.fillStyle = isSelected ? '#FFFFFF' : 'rgba(230, 230, 250, 0.82)';
    ctx.fillText(s.displayName, r.x + r.w * 0.5, r.y + 138);

    if (isSelected) {
      pathRoundedRect(ctx, r.x + 26, r.y - 12, r.w - 52, 24, 12);
      ctx.fillStyle = s.accent;
      ctx.fill();
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = '#141028';
      ctx.fillText('出战', r.x + r.w * 0.5, r.y);
    }
  }

  // Start Live CTA Button
  const sb = RECTS.startBtn;
  const btnScale = 1 + Math.sin(uiTime * 4) * 0.016;
  ctx.save();
  ctx.translate(sb.x + sb.w * 0.5, sb.y + sb.h * 0.5);
  ctx.scale(btnScale, btnScale);
  pathRoundedRect(ctx, -sb.w * 0.5, -sb.h * 0.5, sb.w, sb.h, 43);
  const bg = ctx.createLinearGradient(-sb.w * 0.5, 0, sb.w * 0.5, 0);
  bg.addColorStop(0, '#FF6FB7');
  bg.addColorStop(0.5, '#9F7BFF');
  bg.addColorStop(1, '#5CD6FF');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = 'bold 31px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(gameMode === 'endless' ? '★ 开启无尽安可 ★' : '★ 开始演出 ★', 0, 1);
  ctx.restore();

  // Simple player-facing control hint
  ctx.font = '18px sans-serif';
  ctx.fillStyle = 'rgba(218, 224, 255, 0.72)';
  ctx.fillText('按住拖动移动 · 武器与魔法自动释放', DESIGN_W * 0.5, 1068);
  ctx.restore();
}

function drawUpgradeModal() {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 6, 24, 0.80)';
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  pathRoundedRect(ctx, 130, 196, DESIGN_W - 260, 38, 19);
  ctx.fillStyle = 'rgba(255, 213, 107, 0.18)';
  ctx.fill();
  ctx.strokeStyle = '#FFD56B';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.font = 'bold 19px sans-serif';
  ctx.fillStyle = '#FFE999';
  ctx.fillText(`STAGE UP · 累计 ${kills} 击杀`, DESIGN_W * 0.5, 215);

  ctx.font = 'bold 38px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('选择 1 项星光强化', DESIGN_W * 0.5, 272);

  for (let i = 0; i < upgradeChoices.length; i++) {
    const up = upgradeChoices[i];
    const r = RECTS.upgradeCards[i];
    const curLv = skillLevels[up.id] || 0;
    const lvText = curLv === 0 ? 'NEW' : `Lv.${curLv} → Lv.${curLv + 1}`;

    pathRoundedRect(ctx, r.x, r.y, r.w, r.h, 24);
    const cg = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    cg.addColorStop(0, 'rgba(40, 32, 84, 0.97)');
    cg.addColorStop(1, 'rgba(22, 18, 52, 0.99)');
    ctx.fillStyle = cg;
    ctx.fill();

    pathRoundedRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 22);
    ctx.fillStyle = up.accentBg;
    ctx.fill();
    ctx.strokeStyle = up.accent;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    drawUpgradeIcon(ctx, up.id, r.x + 60, r.y + r.h * 0.5, up.accent);

    // Category + Badge + Level
    pathRoundedRect(ctx, r.x + 110, r.y + 24, 88, 26, 13);
    ctx.fillStyle = up.accent;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = '#141028';
    ctx.fillText(up.category, r.x + 154, r.y + 37);

    pathRoundedRect(ctx, r.x + 208, r.y + 24, 114, 26, 13);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fill();
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = '#FFE89E';
    ctx.fillText(lvText, r.x + 265, r.y + 37);

    ctx.textAlign = 'left';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`【${up.title}】`, r.x + 102, r.y + 84);

    ctx.font = '19px sans-serif';
    ctx.fillStyle = 'rgba(232, 238, 255, 0.9)';
    ctx.fillText(up.describe(curLv, { weaponCount }), r.x + 110, r.y + 130);
  }

  ctx.textAlign = 'center';
  ctx.font = '19px sans-serif';
  ctx.fillStyle = 'rgba(212, 220, 255, 0.78)';
  ctx.fillText('战斗已暂停 · 点击任意卡片立即生效并继续演出', DESIGN_W * 0.5, 956);
  ctx.restore();
}

function drawPauseModal() {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 6, 24, 0.78)';
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);

  pathRoundedRect(ctx, 90, 412, DESIGN_W - 180, 408, 28);
  ctx.fillStyle = 'rgba(28, 22, 66, 0.97)';
  ctx.fill();
  ctx.strokeStyle = '#77CCEE';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('演出暂停', DESIGN_W * 0.5, 472);

  const rb = RECTS.pauseResumeBtn;
  pathRoundedRect(ctx, rb.x, rb.y, rb.w, rb.h, 37);
  const g1 = ctx.createLinearGradient(rb.x, rb.y, rb.x + rb.w, rb.y);
  g1.addColorStop(0, '#FF6FB7');
  g1.addColorStop(1, '#5CD6FF');
  ctx.fillStyle = g1;
  ctx.fill();
  ctx.font = 'bold 27px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('继续演出', rb.x + rb.w * 0.5, rb.y + rb.h * 0.5 + 1);

  const qb = RECTS.pauseQuitBtn;
  pathRoundedRect(ctx, qb.x, qb.y, qb.w, qb.h, 34);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = 'bold 23px sans-serif';
  ctx.fillStyle = '#E5ECFF';
  ctx.fillText('重新选人', qb.x + qb.w * 0.5, qb.y + qb.h * 0.5 + 1);

  const hb = RECTS.pauseHomeBtn;
  pathRoundedRect(ctx, hb.x, hb.y, hb.w, hb.h, 34);
  ctx.fillStyle = 'rgba(255, 180, 220, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 180, 220, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = 'bold 23px sans-serif';
  ctx.fillStyle = '#FFE4F3';
  ctx.fillText('返回猫猫首页', hb.x + hb.w * 0.5, hb.y + hb.h * 0.5 + 1);
  ctx.restore();
}

function drawResultModal(isWin) {
  const skin = CHARACTER_SKINS[selectedSkinIndex];
  ctx.save();
  ctx.fillStyle = 'rgba(8, 6, 24, 0.80)';
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);

  const mx = 56;
  const my = 310;
  const mw = DESIGN_W - 112;
  const mh = 640;
  pathRoundedRect(ctx, mx, my, mw, mh, 30);
  const mg = ctx.createLinearGradient(mx, my, mx, my + mh);
  mg.addColorStop(0, isWin ? 'rgba(46, 36, 98, 0.97)' : 'rgba(50, 22, 50, 0.97)');
  mg.addColorStop(1, 'rgba(18, 15, 42, 0.98)');
  ctx.fillStyle = mg;
  ctx.fill();
  ctx.strokeStyle = isWin ? '#FFD56B' : '#FF6B9D';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = isWin ? '#FFE89E' : '#FF9EBB';
  ctx.fillText(
    isWin ? '★ GRAND ENCORE CLEAR ★' : gameMode === 'endless' ? 'ENDLESS LIVE FINISHED' : 'STAGE INTERRUPTED',
    DESIGN_W * 0.5,
    my + 48,
  );

  ctx.font = 'bold 42px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(isWin ? '巡演大成功！' : gameMode === 'endless' ? '无尽演出落幕' : '挑战失败', DESIGN_W * 0.5, my + 102);

  ctx.fillStyle = skin.glow;
  ctx.globalAlpha = 0.4;
  ctx.beginPath();
  ctx.arc(DESIGN_W * 0.5, my + 220, 80, 0, Math.PI * 2, false);
  ctx.fill();
  ctx.globalAlpha = 1;
  drawCharacterSprite(selectedSkinIndex, DESIGN_W * 0.5, my + 218, 154, 1, 0, 1, 1, 1);

  pathRoundedRect(ctx, mx + 40, my + 318, mw - 80, 156, 20);
  ctx.fillStyle = 'rgba(12, 10, 32, 0.74)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = isWin ? '#FFE89E' : '#FF9EBB';
  ctx.fillText(
    isWin ? `通关用时：${formatTimeMMSS(elapsedTime)}` : `本局击杀：${kills} 只`,
    DESIGN_W * 0.5,
    my + 358,
  );
  ctx.font = '21px sans-serif';
  ctx.fillStyle = '#E8EEFF';
  ctx.fillText(
    `演出成员：${skin.displayName}  ·  时长 ${formatTimeMMSS(elapsedTime)}`,
    DESIGN_W * 0.5,
    my + 402,
  );
  ctx.font = '18px sans-serif';
  ctx.fillStyle = 'rgba(182, 224, 255, 0.85)';
  if (gameMode === 'endless') {
    ctx.fillText(
      `无尽最高纪录：${bestRecords.endlessBestKills} 杀 · ${formatTimeMMSS(bestRecords.endlessBestTime)}`,
      DESIGN_W * 0.5,
      my + 444,
    );
  } else {
    ctx.fillText(
      `巡演进度：第 ${campaignAct} 乐章  ·  拨片 ${weaponCount} 把`,
      DESIGN_W * 0.5,
      my + 444,
    );
  }

  const rb = RECTS.restartBtn;
  pathRoundedRect(ctx, rb.x, rb.y, rb.w, rb.h, 40);
  const rg = ctx.createLinearGradient(rb.x, rb.y, rb.x + rb.w, rb.y);
  if (isWin) {
    rg.addColorStop(0, '#FFD56B');
    rg.addColorStop(1, '#FF7EC3');
  } else {
    rg.addColorStop(0, '#7B6BFF');
    rg.addColorStop(1, '#5CD6FF');
  }
  ctx.fillStyle = rg;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = isWin ? '#1A1230' : '#FFFFFF';
  ctx.fillText('再来一局', rb.x + rb.w * 0.5, rb.y + rb.h * 0.5 + 1);
  ctx.restore();
}

function renderFrame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(backingScale, backingScale);

  if (screenShake > 0 && gameState === 'PLAYING') {
    const mag = (screenShake / 0.4) * 7;
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
  }

  drawLivehouseBackground();

  if (gameState === 'SELECT' || gameState === 'LOADING') {
    drawSelectScreen();
    drawParticlesAndTexts();
  } else {
    drawStageArena();
    drawMagicAndBullets();
    for (const e of enemies) {
      if (!e.dead) drawEnemy(ctx, e);
    }
    drawPlayerAndWeapons();
    drawParticlesAndTexts();
    drawHUD(ctx, {
      selectedSkinIndex,
      hp,
      maxHp,
      kills,
      elapsedTime,
      gameMode,
      campaignAct,
      campaignTarget: CAMPAIGN_BOSS_TRIGGER_KILLS,
      endlessWave,
      bossSpawned,
      activeBoss,
      bannerText,
      bannerTimer,
      muted: sound.muted,
      rects: RECTS,
    });
    drawSkillStrip(ctx, skillLevels, weaponCount, shieldReady, shieldCd);

    if (damageFlash > 0 && gameState === 'PLAYING') {
      ctx.save();
      ctx.globalAlpha = clamp(damageFlash / 0.36, 0, 1) * 0.32;
      ctx.fillStyle = '#FF3366';
      ctx.fillRect(ARENA.left, ARENA.top, ARENA.width, ARENA.height);
      ctx.restore();
    }

    if (gameState === 'UPGRADE') drawUpgradeModal();
    else if (gameState === 'PAUSED') drawPauseModal();
    else if (gameState === 'WIN') drawResultModal(true);
    else if (gameState === 'OVER') drawResultModal(false);
  }

  ctx.restore();
}

// ==================== BOOTSTRAP & PRELOADER ====================
let lastTimestamp = 0;
function loop(ts) {
  const dt = lastTimestamp === 0 ? 0 : Math.min(Math.max(0, (ts - lastTimestamp) / 1000), 0.05);
  lastTimestamp = ts;
  updateSimulation(dt);
  renderFrame();
  requestAnimationFrame(loop);
}

async function bootstrap() {
  resetSkillLevels();
  requestAnimationFrame(loop);

  const loaded = await preloadAllAssets(sound, ({ loaded: count, total, percent, label }) => {
    if (loaderBarFill) loaderBarFill.style.width = `${percent}%`;
    if (loaderPercent) loaderPercent.textContent = `${percent}%`;
    if (loaderStatus) loaderStatus.textContent = label;
    if (loaderDetail) loaderDetail.textContent = `${count} / ${total} 资源就绪`;
  });

  skinImages = loaded.skinImages;
  skinSmallImages = loaded.skinSmallImages;

  // Brief completion beat so user clearly sees 100% before interaction unlocks
  await new Promise((r) => setTimeout(r, 260));
  assetsReady = true;
  enterSelectState(true);
  if (loaderOverlay) {
    loaderOverlay.classList.add('is-hidden');
    setTimeout(() => {
      loaderOverlay.style.display = 'none';
    }, 380);
  }
}

bootstrap();
