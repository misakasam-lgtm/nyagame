/**
 * 「今天吃啥」核心确定性算法模块（零随机，严禁使用纯随机函数）
 * ---------------------------------------------------------
 * 阶段一：dateStr (YYYY-MM-DD, 东八区) + mealSlotId -> seed1 -> 锁定今日该餐次推荐角色
 * 阶段二：seed1 + characterId + answerKey -> seed2 -> 锁定该角色专属菜单池中的最终推荐
 */

const textEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

function toUtf8Bytes(str) {
  if (textEncoder) {
    return textEncoder.encode(str);
  }
  const encoded = unescape(encodeURIComponent(str));
  const bytes = new Array(encoded.length);
  for (let i = 0; i < encoded.length; i += 1) {
    bytes[i] = encoded.charCodeAt(i);
  }
  return bytes;
}

/**
 * 确定性 32 位 FNV-1a 哈希 + Murmur3 fmix32 扩散
 * @param {string} input
 * @returns {number} 无符号 32 位整数
 */
export function fnv1a32(input) {
  const bytes = toUtf8Bytes(String(input));
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i += 1) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/**
 * 获取东八区 (Asia/Shanghai) 当前日期 YYYY-MM-DD 与当前小时/分钟
 * @param {Date} [dateObj]
 */
export function getNowContext(dateObj = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(dateObj);

    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    const hRaw = Number(parts.find((p) => p.type === 'hour')?.value ?? '12');
    const min = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const hour = hRaw === 24 ? 0 : hRaw;

    if (y && m && d) {
      return {
        dateStr: `${y}-${m}-${d}`,
        hour,
        minute: min,
      };
    }
  } catch (_) {
    // fallback to local time
  }

  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return {
    dateStr: `${y}-${m}-${d}`,
    hour: dateObj.getHours(),
    minute: dateObj.getMinutes(),
  };
}

/**
 * 根据东八区当前时间自动识别餐次：早 / 午 / 晚 / 宵夜
 * @param {number} hour
 * @param {number} minute
 * @returns {'breakfast' | 'lunch' | 'dinner' | 'supper'}
 */
export function detectMealSlot(hour, minute = 0) {
  const totalMins = hour * 60 + minute;
  if (totalMins >= 5 * 60 && totalMins < 10 * 60 + 30) return 'breakfast';
  if (totalMins >= 10 * 60 + 30 && totalMins < 15 * 60 + 30) return 'lunch';
  if (totalMins >= 15 * 60 + 30 && totalMins < 21 * 60) return 'dinner';
  return 'supper';
}

/**
 * 阶段一：结合今日日期与餐次计算 seed1，确定性锁定今日推荐角色
 * @param {string} dateStr
 * @param {string} mealSlotId
 * @param {number} characterCount
 */
export function computeMealStageOne(dateStr, mealSlotId, characterCount) {
  const payload = `nya-meal-v1::${dateStr}::${mealSlotId}`;
  const seed1 = fnv1a32(payload);
  const characterIndex = seed1 % characterCount;
  return {
    dateStr,
    mealSlotId,
    seed1,
    characterIndex,
  };
}

/**
 * 阶段二：结合 seed1、角色 ID 与用户互动心念计算 seed2，锁定菜单池中的最终推荐
 * @param {number} seed1
 * @param {string} characterId
 * @param {string} answerKey
 * @param {number} dishCount
 */
export function computeMealStageTwo(seed1, characterId, answerKey, dishCount) {
  const normalizedAnswer = String(answerKey || '').trim();
  const payload = `nya-dish-v1::${seed1}::${characterId}::${normalizedAnswer}`;
  const seed2 = fnv1a32(payload);
  const dishIndex = seed2 % dishCount;
  return {
    seed2,
    dishIndex,
    normalizedAnswer,
  };
}
