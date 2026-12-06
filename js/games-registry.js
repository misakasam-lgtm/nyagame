/**
 * NyaGame 游戏目录注册表（统一扩展入口）
 * --------------------------------------------------
 * 未来新增小游戏只需：
 * 1. 在 ./games/<游戏目录>/ 放入新的静态网页游戏（含 index.html）
 * 2. 在下方 GAMES 数组中新增一条对象，首页会自动生成卡片入口。
 *
 * 字段说明：
 * - id: 唯一标识
 * - title: 游戏标题
 * - subtitle: 简短玩家向介绍
 * - tag: 类型标签（如 肉鸽生存 / 音游 / 休闲益智）
 * - status: 'playable' | 'coming_soon'
 * - href: 相对入口路径（status === 'playable' 时生效）
 * - coverImage: 卡片主视觉图片相对路径（可选）
 * - previewSprites: 卡片装饰小角色列表（可选）
 * - accent: 卡片主题强调色
 * - ctaText: 按钮文案
 */
export const GAMES = [
  {
    id: 'starlight-livehouse',
    title: '星光 Livehouse',
    subtitle: '少女乐队竖屏肉鸽 · 闯关 & 无尽安可',
    tag: '肉鸽动作',
    status: 'playable',
    href: './games/starlight-livehouse/index.html',
    coverImage: './games/starlight-livehouse/assets/chars/char_rana.png',
    previewSprites: [
      './games/starlight-livehouse/assets/chars/char_tomori_sm.png',
      './games/starlight-livehouse/assets/chars/char_anon_sm.png',
      './games/starlight-livehouse/assets/chars/char_rana_sm.png',
      './games/starlight-livehouse/assets/chars/char_soyo_sm.png',
      './games/starlight-livehouse/assets/chars/char_taki_sm.png',
    ],
    accent: '#ff7eb6',
    ctaText: '开始游玩',
  },
  {
    id: 'mystery-slot-1',
    title: '神秘小游戏',
    subtitle: '猫猫正在努力打盹与酝酿中…',
    tag: '敬请期待',
    status: 'coming_soon',
    href: '',
    coverImage: '',
    previewSprites: [],
    accent: '#a78bfa',
    ctaText: '准备中',
  },
];
