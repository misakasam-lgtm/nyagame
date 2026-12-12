/**
 * 「今天吃啥」核心确定性哈希与无碰撞分布映射模块
 * ------------------------------------------------------------------
 * 1. 用户的选择 / 点击次数仅作为确定性盐值，与日期、餐次、角色、题号共同决定洗牌与映射。
 * 2. 彻底打破「选项 -> 餐单」的 1:1 写死绑定：不同日期、不同餐次、不同题号下映射完全变化。
 * 3. 通过确定性 Fisher-Yates 洗牌 + 选项索引无碰撞偏移，确保同一道题的 4 个选项严格映射 4 道不同餐单。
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
 * 纯确定性伪随机数生成器（mulberry32），仅用于给定种子下的 Fisher-Yates 洗牌
 * @param {number} seed32
 */
function createSeededRng(seed32) {
  let a = seed32 >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 确定性 Fisher-Yates 洗牌（返回新数组，不修改原数组）
 * @template T
 * @param {T[]} list
 * @param {number} seed32
 * @returns {T[]}
 */
export function deterministicShuffle(list, seed32) {
  const arr = list.slice();
  const rng = createSeededRng(seed32);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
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
 * 基于角色专属安全菜单池，构建兼顾「角色招牌菜 + 日常大池」的确定性洗牌序列，
 * 并结合 (日期, 餐次, 角色, 题号, 回答盐值) 无碰撞映射出最终推荐餐品。
 *
 * @param {object} params
 * @param {string} params.dateStr
 * @param {string} params.mealSlotId
 * @param {string} params.characterId
 * @param {string} params.questionId
 * @param {string} params.answerKey
 * @param {number | null} [params.optionIndex] - 选择题选项下标 (0..3)，用于保证同题各选项零碰撞
 * @param {Array<object>} params.safePool
 * @param {string | null} [params.avoidDishId] - 同会话换念头重选时尽量避开上一轮刚出过的菜
 */
export function resolveMealFromPool({
  dateStr,
  mealSlotId,
  characterId,
  questionId,
  answerKey,
  optionIndex = null,
  safePool,
  avoidDishId = null,
}) {
  const normalizedAnswer = String(answerKey || '').trim();
  const deckSeed = fnv1a32(`nya-deck-v3::${dateStr}::${mealSlotId}::${characterId}::${questionId}`);
  const sealSeed = fnv1a32(
    `nya-seal-v3::${dateStr}::${mealSlotId}::${characterId}::${questionId}::${normalizedAnswer}`
  );

  // 将角色招牌菜与共享安全池分别确定性洗牌，再交错排布（确保招牌菜与丰富日常菜均衡出现且绝不重复）
  const sigMeals = deterministicShuffle(
    safePool.filter((m) => m.isSignature),
    deckSeed ^ 0x9e3779b9
  );
  const commonMeals = deterministicShuffle(
    safePool.filter((m) => !m.isSignature),
    deckSeed ^ 0x85ebca6b
  );

  // 构造前排窗口：1~2 道招牌菜 + 2~3 道共享日常菜，再把剩余菜品依次接在后面，形成完整无重复牌堆
  const headSigCount = Math.min(sigMeals.length, (deckSeed % 2) + 1); // 1 或 2 道招牌
  const headCommonCount = Math.min(commonMeals.length, 4 - headSigCount);
  const headWindow = deterministicShuffle(
    [...sigMeals.slice(0, headSigCount), ...commonMeals.slice(0, headCommonCount)],
    deckSeed ^ 0xc2b2ae35
  );
  const tailRest = deterministicShuffle(
    [...sigMeals.slice(headSigCount), ...commonMeals.slice(headCommonCount)],
    deckSeed ^ 0x27d4eb2f
  );
  const fullDeck = [...headWindow, ...tailRest];

  let pickedIdx = 0;
  if (typeof optionIndex === 'number' && optionIndex >= 0) {
    // 同一道题的不同选项严格对应不同槽位（0% 碰撞），而跨天/跨餐次/跨题号整个牌堆完全重洗
    pickedIdx = optionIndex % fullDeck.length;
  } else {
    // 点击小游戏（按点击数盐值）或一键拍板：直接映射到完整 24~36 道安全池
    pickedIdx = sealSeed % fullDeck.length;
  }

  let dish = fullDeck[pickedIdx];

  // 若用户在同会话点击「换个念头重选」且回答不同却恰巧撞到上一道菜，则确定性顺移一格确保新鲜感
  if (avoidDishId && dish && dish.id === avoidDishId && fullDeck.length > 1) {
    const altIdx = (pickedIdx + 1) % fullDeck.length;
    dish = fullDeck[altIdx];
  }

  return {
    seed: sealSeed,
    dish,
    poolSize: fullDeck.length,
    normalizedAnswer,
  };
}
