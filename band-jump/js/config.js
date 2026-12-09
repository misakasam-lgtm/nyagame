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

  /** 闯关模式 & 无尽模式核心规则 */
  rules: {
    /** 闯关模式目标通关分数 */
    challengeTargetScore: 30,
    /** 闯关模式倒计时（秒） */
    challengeTimeLimitSeconds: 50,
    /** 倒计时最后几秒开启紧急珊瑚红脉冲提醒 */
    urgentCountdownSeconds: 10,
    /** 跌落动画时长（秒），结束后弹出结算卡片 */
    fallDurationSeconds: 0.48,
  },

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
   * - shield : 泳圈护盾 —— 失足跳空时自动救回当前平台 1 次
   * - time   : 沙漏加时（仅闯关模式）—— 剩余时间 +6 秒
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
