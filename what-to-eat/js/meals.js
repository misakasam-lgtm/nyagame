/**
 * 「今天吃啥」角色菜单总库（严格 51 位）与餐次配置
 */

import { MEAL_CHARACTERS_PART_1 } from './meals-part1.js?v=5';
import { MEAL_CHARACTERS_PART_2 } from './meals-part2.js?v=5';
import { MEAL_CHARACTERS_PART_3 } from './meals-part3.js?v=1';

export const MEAL_CHARACTERS = [
  ...MEAL_CHARACTERS_PART_1,
  ...MEAL_CHARACTERS_PART_2,
  ...MEAL_CHARACTERS_PART_3,
];

export const MEAL_SLOTS = [
  { id: 'breakfast', label: '早餐', emoji: '☀️', hint: '元气开场' },
  { id: 'lunch', label: '午餐', emoji: '🍱', hint: '午间充能' },
  { id: 'dinner', label: '晚餐', emoji: '🌆', hint: '暖心犒劳' },
  { id: 'supper', label: '宵夜', emoji: '🌙', hint: '深夜解馋' },
];

export const INTERACTION_META = {
  choice: { label: '直觉快选', icon: '✦' },
  tap: { label: '3 秒拍板', icon: '⚡' },
};
