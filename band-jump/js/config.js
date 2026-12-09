/**
 * 乐队跳一跳（Web 网页版）白盒统一配置表（GAME_CONFIG）
 * ----------------------------------------------------------------------------
 * 修改下方任意数值、模式规则、道具概率或成员图片路径后刷新网页即可生效。
 */
export const GAME_CONFIG = {
  /** 游戏显示标题 */
  gameTitle: '乐队跳一跳',

  /** 主页返回链接（对应 NyaGame 猫猫游乐屋根目录） */
  homeHref: '../',

  /** 画布逻辑分辨率（9:16 竖屏，实际渲染自动乘以设备 DPR 最高 3x） */
  viewport: {
    width: 720,
    height: 1280,
    maxDpr: 3,
  },

  /** 闯关模式 & 无尽模式通用规则 */
  rules: {
    /** 倒计时最后几秒开启紧急珊瑚红脉冲提醒 */
    urgentCountdownSeconds: 10,
    /** 无尽模式跌落动画时长（秒），结束后弹出结算卡片 */
    fallDurationSeconds: 0.48,
    /** 闯关模式失足复活时长（秒），期间扣分后回到当前跳台继续计时 */
    reviveDurationSeconds: 0.42,
  },

  /**
   * 闯关模式 5 大自选难度关卡配置（可自由调整目标分数、限时、失足扣分与地形强度）
   * - 闯关模式失足不会直接判负，而是扣除 fallPenalty 分并在当前跳台复活，最终由倒计时决定胜负
   * - 极难 / 挑战难度要求稳定连跳（×2～×5）与合理利用瞄准线/双倍道具，几乎不容多次失误
   */
  challengeStages: [
    {
      id: 'easy',
      stageNum: 1,
      name: '简单',
      targetScore: 20,
      timeLimitSeconds: 45,
      fallPenalty: 2,
      narrowStartScore: 8,
      narrowChance: 0.08,
      narrowMinRadius: 52,
      narrowMaxRadius: 60,
      movingStartScore: 10,
      movingChance: 0.08,
      movingSpeedMult: 0.85,
      gapMaxBonus: 0,
      perfectRadiusRatio: 0.29,
      itemSpawnChance: 0.4,
      itemPityGap: 3,
      timeBonusSeconds: 6,
      accent: '#34B38A',
      tint: '#E8FAF3',
    },
    {
      id: 'normal',
      stageNum: 2,
      name: '普通',
      targetScore: 50,
      timeLimitSeconds: 65,
      fallPenalty: 3,
      narrowStartScore: 5,
      narrowChance: 0.2,
      narrowMinRadius: 48,
      narrowMaxRadius: 57,
      movingStartScore: 6,
      movingChance: 0.22,
      movingSpeedMult: 1.0,
      gapMaxBonus: 14,
      perfectRadiusRatio: 0.27,
      itemSpawnChance: 0.34,
      itemPityGap: 4,
      timeBonusSeconds: 5,
      accent: '#3B9EFF',
      tint: '#E8F4FF',
    },
    {
      id: 'hard',
      stageNum: 3,
      name: '困难',
      targetScore: 80,
      timeLimitSeconds: 75,
      fallPenalty: 4,
      narrowStartScore: 4,
      narrowChance: 0.3,
      narrowMinRadius: 45,
      narrowMaxRadius: 54,
      movingStartScore: 4,
      movingChance: 0.32,
      movingSpeedMult: 1.12,
      gapMaxBonus: 24,
      perfectRadiusRatio: 0.26,
      itemSpawnChance: 0.3,
      itemPityGap: 4,
      timeBonusSeconds: 4,
      accent: '#F59E0B',
      tint: '#FFF6DE',
    },
    {
      id: 'extreme',
      stageNum: 4,
      name: '极难',
      targetScore: 120,
      timeLimitSeconds: 80,
      fallPenalty: 6,
      narrowStartScore: 2,
      narrowChance: 0.42,
      narrowMinRadius: 42,
      narrowMaxRadius: 51,
      movingStartScore: 3,
      movingChance: 0.42,
      movingSpeedMult: 1.24,
      gapMaxBonus: 34,
      perfectRadiusRatio: 0.245,
      itemSpawnChance: 0.27,
      itemPityGap: 5,
      timeBonusSeconds: 3,
      accent: '#F97316',
      tint: '#FFF1E6',
    },
    {
      id: 'challenge',
      stageNum: 5,
      name: '挑战',
      targetScore: 165,
      timeLimitSeconds: 85,
      fallPenalty: 8,
      narrowStartScore: 1,
      narrowChance: 0.52,
      narrowMinRadius: 40,
      narrowMaxRadius: 49,
      movingStartScore: 2,
      movingChance: 0.5,
      movingSpeedMult: 1.36,
      gapMaxBonus: 42,
      perfectRadiusRatio: 0.23,
      itemSpawnChance: 0.24,
      itemPityGap: 5,
      timeBonusSeconds: 2,
      accent: '#E85D75',
      tint: '#FFF0F3',
    },
  ],

  /** 得分与中心精准连跳配置 */
  scoring: {
    /** 普通落台基础分 */
    normalScore: 1,
    /** 首次中心精准落台基础分 */
    perfectScore: 2,
    /** 连续中心精准落台每次递增奖励 */
    comboStepBonus: 1,
    /** 单跳连跳基础分封顶（双倍道具可在此基础上 ×2） */
    maxPerfectScore: 5,
    /** 判定“完美中心”的距离比例（落点距平台中心 <= 半径 * 该比例） */
    perfectRadiusRatio: 0.27,
    /** 磁吸道具生效时的完美中心扩大比例 */
    magnetPerfectRatio: 0.52,
  },

  /** 蓄力速度与抛物线跳跃参数 */
  jump: {
    /** 蓄力每秒增加的跳跃距离（世界像素） */
    chargeDistancePerSec: 320,
    /** 轻点最短跳跃距离 */
    minJumpDistance: 56,
    /** 最大蓄力时长（秒） */
    maxChargeSeconds: 1.22,
    /** 基础飞行时长（秒） */
    baseFlightDuration: 0.37,
    /** 随蓄力比例增加的额外飞行时长（秒） */
    extraFlightDuration: 0.14,
    /** 基础抛物线高度（像素） */
    baseArcHeight: 145,
    /** 随蓄力比例增加的额外抛物线高度（像素） */
    extraArcHeight: 95,
    /** 平台边缘微小容错比例 */
    edgeForgiveness: 1.07,
  },

  /** 跳台随机生成与旧台回收参数 */
  platform: {
    startRadius: 78,
    minGap: 158,
    maxGap: 274,
    normalMinRadius: 62,
    normalMaxRadius: 76,
    narrowMinRadius: 46,
    narrowMaxRadius: 56,
    narrowStartScore: 5,
    narrowChance: 0.24,
    movingStartScore: 4,
    movingChance: 0.28,
    movingAmpMin: 26,
    movingAmpMax: 44,
    movingSpeedMin: 1.75,
    movingSpeedMax: 2.55,
    minHeight: 46,
    maxHeight: 62,
    /** 当前跳台后方最多保留的旧跳台数（超出的自动回收） */
    keepBehindCount: 2,
  },

  /**
   * 道具系统配置
   * - aim    : 瞄准镜 —— 下 3 次跳跃蓄力时显示实时抛物线与落点瞄准线
   * - double : 双倍星光 —— 下 3 次成功落台得分翻倍
   * - shield : 泳圈护盾 —— 失足跳空时自动救回当前平台 1 次（闯关免扣分，无尽免结算）
   * - time   : 沙漏加时（仅闯关模式）—— 增加剩余时间（按关卡难度 +2～+6 秒）
   * - magnet : 精准磁铁（仅无尽模式）—— 下 3 跳扩大完美中心区并自动吸附微偏落点
   */
  items: {
    /** 从第几跳后开始刷出道具（确保开局第 2～3 跳就能体验到道具乐趣） */
    startAfterJumps: 1,
    /** 每个新跳台携带道具的概率（连续两个台不会重复刷道具） */
    spawnChance: 0.34,
    /** 最多连续多少个跳台未出道具时强制保底刷一个道具 */
    pityGap: 4,
    /** 各道具效果数值与权重 */
    aimCharges: 3,
    doubleCharges: 3,
    magnetCharges: 3,
    timeBonusSeconds: 6,
    weightsChallenge: {
      aim: 38,
      double: 24,
      shield: 20,
      time: 18,
    },
    weightsEndless: {
      aim: 38,
      double: 24,
      shield: 20,
      magnet: 18,
    },
  },

  /**
   * 可选成员配置与三档清晰贴图映射
   * - image   : 舞台大图预览
   * - imageMd : 局内跳跃中图（228px 抗锯齿预过滤）
   * - imageSm : 选人卡片小图（144px 抗锯齿预过滤）
   */
  characters: [
    {
      id: 'xiaoai',
      name: '小爱',
      image: './assets/chars/taotao.png',
      imageMd: './assets/chars/taotao_md.png',
      imageSm: './assets/chars/taotao_sm.png',
      accent: '#FF8FAB',
      tint: '#FFF0F4',
    },
    {
      id: 'dianyuan',
      name: '店员',
      image: './assets/chars/lizi.png',
      imageMd: './assets/chars/lizi_md.png',
      imageSm: './assets/chars/lizi_sm.png',
      accent: '#C49A6C',
      tint: '#FDF5EB',
    },
    {
      id: 'shushi',
      name: '术士',
      image: './assets/chars/lanxi.png',
      imageMd: './assets/chars/lanxi_md.png',
      imageSm: './assets/chars/lanxi_sm.png',
      accent: '#68B5F5',
      tint: '#EEF7FF',
    },
    {
      id: 'dengdeng',
      name: '灯灯',
      image: './assets/chars/xiaohui.png',
      imageMd: './assets/chars/xiaohui_md.png',
      imageSm: './assets/chars/xiaohui_sm.png',
      accent: '#9197AE',
      tint: '#F3F4F8',
    },
    {
      id: 'maomao',
      name: '猫猫',
      image: './assets/chars/xuetuan.png',
      imageMd: './assets/chars/xuetuan_md.png',
      imageSm: './assets/chars/xuetuan_sm.png',
      accent: '#F4A261',
      tint: '#FFF6EE',
    },
  ],

  /** 浅色清爽色板 */
  palette: {
    skyTop: '#FFFBF3',
    skyMid: '#EAF6FF',
    skyBottom: '#FDEFF3',
    inkDark: '#473B35',
    inkMuted: '#8B7D76',
    cardBg: 'rgba(255, 255, 255, 0.94)',
    cardBorder: '#EFE5DC',
    primaryBtnTop: '#FF8BA7',
    primaryBtnBottom: '#FF6F91',
    primaryBtnShadow: 'rgba(255, 111, 145, 0.30)',
    secondaryBtnBg: '#F4EFEA',
    urgentRed: '#E85D75',
    winMint: '#34B38A',
    goldAccent: '#F5B041',
    endlessViolet: '#8B74F5',
    platforms: [
      { top: '#FFF2B8', left: '#F3CF71', right: '#DEAF48', stroke: '#9E7B2F', dot: '#E8833A' },
      { top: '#D2F7E5', left: '#8EE0B9', right: '#63C296', stroke: '#32785A', dot: '#2A9D74' },
      { top: '#FFDCE5', left: '#FFA4BA', right: '#EA7996', stroke: '#9E425B', dot: '#E64D73' },
      { top: '#D2ECFF', left: '#8ECBF9', right: '#61A8E5', stroke: '#326596', dot: '#3182CE' },
      { top: '#EAE0FF', left: '#C2AAF7', right: '#9C80E0', stroke: '#5C4396', dot: '#7C5CE0' },
    ],
  },

  /** 粒子与飘字上限 */
  limits: {
    maxParticles: 72,
    maxRipples: 12,
    maxPopups: 14,
  },

  /** 本地最高纪录存储键 */
  storageKey: 'nyagame_band_jump_records_v1',
};
