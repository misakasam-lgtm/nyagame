/**
 * 占卜核心确定性算法模块（严禁使用 Math.random()）
 * ---------------------------------------------------------
 * 阶段一：dateStr (YYYY-MM-DD, 东八区) + question.trim() -> seed1 -> 锁定唯一角色与追问
 * 阶段三：seed1 + characterId + answerKey -> seed2 -> 锁定星级与唯一签文
 */

const textEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

/**
 * 将字符串转为 UTF-8 字节数组（兼容无 TextEncoder 环境）
 * @param {string} str
 * @returns {Uint8Array | number[]}
 */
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
 * 确保相似的中文输入也能均匀分布到 41 位角色与全部签文档位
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
  // fmix32 finalizer for crisp avalanche distribution
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/**
 * 获取当天日历日字符串 YYYY-MM-DD（统一按东八区 Asia/Shanghai 计算，
 * 确保同一自然日跨浏览器/设备一致；若环境不支持时区参数则回退本地日期）
 * @param {Date} [dateObj]
 * @returns {string}
 */
export function getTodayDateString(dateObj = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(dateObj);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) {
      return `${y}-${m}-${d}`;
    }
  } catch (_) {
    // Fallback to local calendar date
  }
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 阶段一：计算第一层确定性种子 seed1，并映射到角色索引
 * @param {string} rawQuestion
 * @param {string} dateStr
 * @param {number} characterCount
 */
export function computeStageOne(rawQuestion, dateStr, characterCount) {
  const normalizedQuestion = String(rawQuestion || '').trim();
  const payload = `${dateStr}::${normalizedQuestion}`;
  const seed1 = fnv1a32(payload);
  const characterIndex = seed1 % characterCount;
  return {
    dateStr,
    normalizedQuestion,
    seed1,
    characterIndex,
  };
}

/**
 * 阶段三：结合 seed1 与用户追问答案，计算第二层确定性种子 seed2，
 * 并映射出星级（1~5）与该星级下的签文变体索引
 * @param {number} seed1
 * @param {string} characterId
 * @param {string} answerKey
 * @param {number} variantsPerStar
 */
export function computeStageTwo(seed1, characterId, answerKey, variantsPerStar = 2) {
  const normalizedAnswer = String(answerKey || '').trim();
  const payload = `${seed1}::${characterId}::${normalizedAnswer}`;
  const seed2 = fnv1a32(payload);

  // 使用两次独立切片避免相邻取模相关性
  const star = (seed2 % 5) + 1; // 1 ~ 5 星
  const variantSeed = fnv1a32(`${seed2}::variant::${star}`);
  const variantIndex = variantSeed % variantsPerStar;

  return {
    seed2,
    star,
    variantIndex,
    normalizedAnswer,
  };
}
