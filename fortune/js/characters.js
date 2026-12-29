/**
 * 角色总库（严格 51 位，1:1 绑定「元祖」目录全量 10 支乐队角色素材）
 * 与五星运势档位配置
 */

import { CHARACTERS_PART_1 } from './characters-part1.js?v=6';
import { CHARACTERS_PART_2 } from './characters-part2.js?v=6';
import { CHARACTERS_PART_3 } from './characters-part3.js?v=1';

export const CHARACTERS = [...CHARACTERS_PART_1, ...CHARACTERS_PART_2, ...CHARACTERS_PART_3];

export const STAR_TIERS = {
  1: {
    stars: 1,
    rank: '一星 · 微阴小凶',
    badge: '暂避锋芒 · 休养生息',
    color: '#8f7fa8',
    bgTint: 'rgba(143, 127, 168, 0.12)',
    symbol: '★☆☆☆☆',
  },
  2: {
    stars: 2,
    rank: '二星 · 末吉微澜',
    badge: '积蓄微光 · 稳步前行',
    color: '#5b8dc8',
    bgTint: 'rgba(91, 141, 200, 0.12)',
    symbol: '★★☆☆☆',
  },
  3: {
    stars: 3,
    rank: '三星 · 中吉平和',
    badge: '清风徐来 · 安稳顺遂',
    color: '#34a889',
    bgTint: 'rgba(52, 168, 137, 0.12)',
    symbol: '★★★☆☆',
  },
  4: {
    stars: 4,
    rank: '四星 · 吉运生辉',
    badge: '顺风扬帆 · 心想事成',
    color: '#e87ca8',
    bgTint: 'rgba(232, 124, 168, 0.14)',
    symbol: '★★★★☆',
  },
  5: {
    stars: 5,
    rank: '五星 · 星耀大吉',
    badge: '万物回应 · 满星奇迹',
    color: '#e59a18',
    bgTint: 'rgba(245, 176, 42, 0.16)',
    symbol: '★★★★★',
  },
};

export const QUESTION_TYPE_META = {
  text: { label: '直觉问答', icon: '✎' },
  choice: { label: '心念抉择', icon: '✦' },
  tap: { label: '限时拍击', icon: '⚡' },
};
