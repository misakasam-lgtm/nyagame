/**
 * NyaGame 游戏目录注册表（统一扩展入口）
 * --------------------------------------------------
 * 未来新增小游戏只需：
 * 1. 在根目录新建 ./<游戏目录>/ 放入新的静态网页游戏（内含入口页）
 * 2. 在下方 GAMES 数组中新增一条对象，href 填 './<游戏目录>/' 即可自动生成无后缀路径入口。
 */
export const GAMES = [
  {
    id: 'starlight-livehouse',
    title: '星光 Livehouse',
    subtitle: '少女乐队竖屏肉鸽 · 闯关 & 无尽安可',
    tag: '肉鸽动作',
    status: 'playable',
    href: './starlight-livehouse/',
    coverImage: './starlight-livehouse/assets/chars/char_rana.png',
    previewSprites: [
      './starlight-livehouse/assets/chars/char_tomori_sm.png',
      './starlight-livehouse/assets/chars/char_anon_sm.png',
      './starlight-livehouse/assets/chars/char_rana_sm.png',
      './starlight-livehouse/assets/chars/char_soyo_sm.png',
      './starlight-livehouse/assets/chars/char_taki_sm.png',
    ],
    accent: '#ff7eb6',
    ctaText: '开始游玩',
  },
  {
    id: 'band-jump',
    title: '乐队跳一跳',
    subtitle: '浅色清爽跳一跳 · 5 关自选挑战 & 无尽 & 道具',
    tag: '休闲跳跳',
    status: 'playable',
    href: './band-jump/',
    coverImage: './band-jump/assets/chars/taotao.png',
    previewSprites: [
      './band-jump/assets/chars/taotao_sm.png',
      './band-jump/assets/chars/lizi_sm.png',
      './band-jump/assets/chars/lanxi_sm.png',
      './band-jump/assets/chars/xiaohui_sm.png',
      './band-jump/assets/chars/xuetuan_sm.png',
    ],
    accent: '#5fd3a6',
    ctaText: '开始游玩',
  },
  {
    id: 'fortune',
    title: '占卜',
    subtitle: '41 位乐队成员直觉追问 · 每日专属签文与参拜契约',
    tag: '每日占卜',
    status: 'playable',
    href: './fortune/',
    coverImage: './fortune/assets/previews/kasumi_sm.webp',
    previewSprites: [
      './fortune/assets/previews/kasumi_sm.webp',
      './fortune/assets/previews/kokoro_sm.webp',
      './fortune/assets/previews/yukina_sm.webp',
      './fortune/assets/previews/tomori_sm.webp',
      './fortune/assets/previews/sakiko_sm.webp',
    ],
    accent: '#f08cc4',
    ctaText: '开始占卜',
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
