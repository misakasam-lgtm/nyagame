export const DESIGN_W = 720;
export const DESIGN_H = 1280;

export const HUD_RECT = {
  x: 18,
  y: 16,
  w: 684,
  h: 74,
};

export const SKILL_BAR_Y = 98;

export const ARENA = {
  left: 20,
  right: 700,
  top: 146,
  bottom: 1256,
  width: 680,
  height: 1110,
  centerX: 360,
  centerY: 700,
};

export const PLAYER_CLAMP_RADIUS = 32;
export const PLAYER_HIT_RADIUS = 22;
export const PLAYER_DRAW_SIZE = 96;
export const PLAYER_BASE_SPEED = 490;

export const INIT_HP = 6;
export const INIT_MAX_HP = 6;
export const INVULN_DURATION = 1.05;

export const INIT_WEAPON_COUNT = 2;
export const ORBIT_RADIUS = 126; // Fixed orbit radius (range-expand upgrade intentionally removed)
export const INIT_ORBIT_SPEED_DEG = 148;
export const INIT_WEAPON_DAMAGE = 12;
export const WEAPON_HIT_RADIUS = 35;
export const WEAPON_HIT_COOLDOWN = 0.24;

export const CAMPAIGN_BOSS_TRIGGER_KILLS = 240;
export const ENDLESS_BOSS_STEP = 100;

export const CAMPAIGN_MILESTONES = [10, 25, 45, 70, 100, 135, 175, 220];

export const CHARACTER_SKINS = [
  {
    id: 'char_tomori',
    displayName: '灯灯',
    role: '主唱',
    accent: '#77CCEE',
    glow: 'rgba(119, 204, 238, 0.45)',
    path: './assets/chars/char_tomori.png',
    smallPath: './assets/chars/char_tomori_sm.png',
    stats: {
      weaponCount: 2,
      damage: 12,
      orbitSpeed: 148,
      hp: 6,
      speedMult: 1.0,
    },
    starterSkill: 'holy_barrier',
    traitText: '天赋：开局自带 圣光音律护盾',
  },
  {
    id: 'char_anon',
    displayName: '小爱',
    role: '吉他',
    accent: '#FF88AA',
    glow: 'rgba(255, 136, 170, 0.45)',
    path: './assets/chars/char_anon.png',
    smallPath: './assets/chars/char_anon_sm.png',
    stats: {
      weaponCount: 3,
      damage: 8,
      orbitSpeed: 174,
      hp: 5,
      speedMult: 1.08,
    },
    starterSkill: null,
    traitText: '天赋：初始 3 把高速拨片 · 攻速出众',
  },
  {
    id: 'char_rana',
    displayName: '猫猫',
    role: '主音',
    accent: '#77DD88',
    glow: 'rgba(119, 221, 136, 0.45)',
    path: './assets/chars/char_rana.png',
    smallPath: './assets/chars/char_rana_sm.png',
    stats: {
      weaponCount: 1,
      damage: 24,
      orbitSpeed: 165,
      hp: 5,
      speedMult: 1.14,
    },
    starterSkill: 'star_arrow',
    traitText: '天赋：单刃超高伤 + 开局 星矢弹幕',
  },
  {
    id: 'char_soyo',
    displayName: '术士',
    role: '贝斯',
    accent: '#FFCC66',
    glow: 'rgba(255, 204, 102, 0.45)',
    path: './assets/chars/char_soyo.png',
    smallPath: './assets/chars/char_soyo_sm.png',
    stats: {
      weaponCount: 2,
      damage: 10,
      orbitSpeed: 138,
      hp: 7,
      speedMult: 0.94,
    },
    starterSkill: 'frost_melody',
    traitText: '天赋：高生命上限 + 开局 冰霜旋律阵',
  },
  {
    id: 'char_taki',
    displayName: '店员',
    role: '鼓手',
    accent: '#A996FF',
    glow: 'rgba(169, 150, 255, 0.45)',
    path: './assets/chars/char_taki.png',
    smallPath: './assets/chars/char_taki_sm.png',
    stats: {
      weaponCount: 2,
      damage: 16,
      orbitSpeed: 132,
      hp: 6,
      speedMult: 0.96,
    },
    starterSkill: 'thunder_chord',
    traitText: '天赋：重鼓高伤 + 开局 雷霆和弦',
  },
];

export const AUDIO_MANIFEST = [
  { key: 'select', label: '选角音效', path: './assets/audio/select.mp3' },
  { key: 'start', label: '开演和弦', path: './assets/audio/start.mp3' },
  { key: 'hit', label: '拨片命中', path: './assets/audio/hit.mp3' },
  { key: 'kill', label: '击破音符', path: './assets/audio/kill.mp3' },
  { key: 'hurt', label: '受击反馈', path: './assets/audio/hurt.mp3' },
  { key: 'upgrade', label: '升级应援', path: './assets/audio/upgrade.mp3' },
  { key: 'win', label: '安可胜利', path: './assets/audio/win.mp3' },
  { key: 'over', label: '演出中断', path: './assets/audio/over.mp3' },
  { key: 'shoot', label: '星矢射击', path: './assets/audio/shoot.mp3' },
  { key: 'thunder', label: '雷霆和弦', path: './assets/audio/thunder.mp3' },
  { key: 'nova', label: '星爆冲击', path: './assets/audio/nova.mp3' },
  { key: 'boss', label: 'Boss警报', path: './assets/audio/boss.mp3' },
];

// 10 Upgrades — NO range-expand upgrade! Includes Orbit, Ranged, Magic, Defense & Support
export const UPGRADE_POOL = [
  {
    id: 'weapon_count',
    category: '环绕',
    title: '星光拨片 +1',
    badge: 'PICK +1',
    maxLevel: 6,
    accent: '#FF8AD4',
    accentBg: 'rgba(255, 138, 212, 0.16)',
    describe: (_lv, ctx) => {
      const cur = ctx?.weaponCount ?? 2;
      return `新增 1 把环绕拨片（当前 ${cur} → ${cur + 1} 把），360° 均分重排`;
    },
  },
  {
    id: 'orbit_speed',
    category: '环绕',
    title: '极速旋刃 +30%',
    badge: 'BPM UP',
    maxLevel: 5,
    accent: '#6BE4FF',
    accentBg: 'rgba(107, 228, 255, 0.16)',
    describe: () => '环绕拨片转速提升 30%，高频斩击与击退更凶猛',
  },
  {
    id: 'global_damage',
    category: '增伤',
    title: '全能增幅 +12',
    badge: 'AMP +12',
    maxLevel: 8,
    accent: '#FFD56B',
    accentBg: 'rgba(255, 213, 107, 0.16)',
    describe: () => '所有近战环绕、远程弹幕与星光魔法伤害全面提升',
  },
  {
    id: 'star_arrow',
    category: '远程',
    title: '星矢弹幕',
    badge: 'RANGED',
    maxLevel: 5,
    accent: '#78F0FF',
    accentBg: 'rgba(120, 240, 255, 0.16)',
    describe: (lv) =>
      lv === 0
        ? '自动瞄准发射穿透星光箭，远程点杀危险敌人'
        : `星矢齐射升级为 ${Math.min(4, lv + 1)} 支扇形箭，射速与穿透提升`,
  },
  {
    id: 'homing_note',
    category: '远程',
    title: '追踪荧光音符',
    badge: 'HOMING',
    maxLevel: 5,
    accent: '#FF9CE6',
    accentBg: 'rgba(255, 156, 230, 0.16)',
    describe: (lv) =>
      lv === 0
        ? '发射自动拐弯追踪敌人的音符弹，命中触发爆破溅射'
        : `追踪音符数量增至 ${Math.min(4, lv + 1)} 枚，爆破威力大幅强化`,
  },
  {
    id: 'thunder_chord',
    category: '魔法',
    title: '雷霆和弦',
    badge: 'MAGIC',
    maxLevel: 5,
    accent: '#B59CFF',
    accentBg: 'rgba(181, 156, 255, 0.18)',
    describe: (lv) =>
      lv === 0
        ? '周期召唤天降雷电劈中强敌，附带范围电击与短暂麻痹'
        : `每次召唤 ${lv + 1} 道连锁落雷，冷却缩短且伤害飙升`,
  },
  {
    id: 'star_nova',
    category: '魔法',
    title: '星爆新星',
    badge: 'MAGIC',
    maxLevel: 5,
    accent: '#FFE07A',
    accentBg: 'rgba(255, 224, 122, 0.16)',
    describe: (lv) =>
      lv === 0
        ? '周期释放 360° 魔法冲击波，击退四周敌人并震碎敌方弹幕'
        : '星爆冲击冷却大幅缩短，伤害与震飞清弹威力提升',
  },
  {
    id: 'frost_melody',
    category: '魔法',
    title: '冰霜旋律阵',
    badge: 'MAGIC',
    maxLevel: 5,
    accent: '#72D8FF',
    accentBg: 'rgba(114, 216, 255, 0.16)',
    describe: (lv) =>
      lv === 0
        ? '在怪群脚下展开冰蓝魔法阵，减速敌人 48% 并持续扣血'
        : '强化冰霜结界持续伤害与覆盖频率，强力控场',
  },
  {
    id: 'holy_barrier',
    category: '防御',
    title: '圣光音律护盾',
    badge: 'SHIELD',
    maxLevel: 4,
    accent: '#88FFD2',
    accentBg: 'rgba(136, 255, 210, 0.16)',
    describe: (lv) =>
      lv === 0
        ? '获得可自动再生的护盾，抵挡 1 次伤害并震开周围怪与弹幕'
        : `立刻补满护盾，再生冷却缩短至 ${Math.max(8, 18 - lv * 3)} 秒`,
  },
  {
    id: 'star_cheer',
    category: '生存',
    title: '星光应援',
    badge: 'CHEER!',
    maxLevel: 99,
    accent: '#7FF0B2',
    accentBg: 'rgba(127, 240, 178, 0.16)',
    describe: () => '恢复 2 点血量且移速 +12%（满血则上限 +1 并回满）',
  },
];

export const ENEMY_SPECS = {
  normal: {
    name: '暗影音符',
    hp: 22,
    speed: 78,
    radius: 21,
    body: '#2C345F',
    rim: '#6EE2FF',
    glow: 'rgba(110, 226, 255, 0.30)',
    knockResist: 1.0,
  },
  fast: {
    name: '疾速节拍',
    hp: 16,
    speed: 132,
    radius: 17,
    body: '#4A1F4E',
    rim: '#FF5CB8',
    glow: 'rgba(255, 92, 184, 0.35)',
    knockResist: 1.05,
  },
  shooter: {
    name: '音浪射手',
    hp: 34,
    speed: 68,
    radius: 22,
    body: '#173E46',
    rim: '#48FFB8',
    glow: 'rgba(72, 255, 184, 0.32)',
    knockResist: 0.9,
  },
  charger: {
    name: '狂拍战鼓',
    hp: 42,
    speed: 74,
    radius: 24,
    body: '#4E1C28',
    rim: '#FF6A5C',
    glow: 'rgba(255, 106, 92, 0.36)',
    knockResist: 0.72,
  },
  splitter: {
    name: '紫电和弦',
    hp: 46,
    speed: 72,
    radius: 25,
    body: '#321E5A',
    rim: '#C884FF',
    glow: 'rgba(200, 132, 255, 0.38)',
    knockResist: 0.85,
  },
  mini: {
    name: '碎裂小音符',
    hp: 12,
    speed: 122,
    radius: 13,
    body: '#3C2368',
    rim: '#DFB0FF',
    glow: 'rgba(223, 176, 255, 0.34)',
    knockResist: 1.25,
  },
  elite: {
    name: '重装低音炮',
    hp: 82,
    speed: 58,
    radius: 31,
    body: '#3C2A1A',
    rim: '#FFD25A',
    glow: 'rgba(255, 210, 90, 0.40)',
    knockResist: 0.45,
  },
  boss: {
    name: '暗影指挥家 · Maestro',
    hp: 680,
    speed: 66,
    radius: 48,
    body: '#2C0F2E',
    rim: '#FF5277',
    glow: 'rgba(255, 82, 119, 0.50)',
    knockResist: 0.14,
  },
};

export const CAMPAIGN_ACTS = [
  { act: 1, minKills: 0, title: '第 1 乐章 · 热身开场', interval: 0.68, cap: 18 },
  { act: 2, minKills: 40, title: '第 2 乐章 · 音浪射手登场', interval: 0.54, cap: 22 },
  { act: 3, minKills: 90, title: '第 3 乐章 · 战鼓与重装突袭', interval: 0.44, cap: 25 },
  { act: 4, minKills: 150, title: '第 4 乐章 · 紫电狂潮全军压境', interval: 0.36, cap: 28 },
  { act: 5, minKills: 210, title: '终章 · 安可决战前奏', interval: 0.32, cap: 30 },
];

export function formatTimeMMSS(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
