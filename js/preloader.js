import { AUDIO_MANIFEST, CHARACTER_SKINS } from './data.js';

function loadImageWithDecode(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => resolve(img))
          .catch(() => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function fetchAudioBytes(url) {
  return fetch(url)
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .catch(() => null);
}

/**
 * Preloads all character PNGs (large + sharpened small mip) and all audio MP3s.
 * Reports exact progress so the UI blocks interaction until 100% ready.
 */
export async function preloadAllAssets(soundEngine, onProgress) {
  const tasks = [];

  for (const skin of CHARACTER_SKINS) {
    tasks.push({
      type: 'img-lg',
      skinId: skin.id,
      label: `角色立绘 · ${skin.displayName}`,
      run: () => loadImageWithDecode(skin.path),
    });
    tasks.push({
      type: 'img-sm',
      skinId: skin.id,
      label: `高清小图 · ${skin.displayName}`,
      run: () => loadImageWithDecode(skin.smallPath),
    });
  }

  for (const item of AUDIO_MANIFEST) {
    tasks.push({
      type: 'audio',
      key: item.key,
      label: `舞台音效 · ${item.label}`,
      run: () => fetchAudioBytes(item.path),
    });
  }

  const total = tasks.length;
  let completed = 0;

  const skinImages = {};
  const skinSmallImages = {};

  onProgress({ loaded: 0, total, percent: 0, label: '正在连接舞台资源...' });

  await Promise.all(
    tasks.map(async (task) => {
      const result = await task.run();
      if (task.type === 'img-lg') {
        skinImages[task.skinId] = result;
      } else if (task.type === 'img-sm') {
        skinSmallImages[task.skinId] = result;
      } else if (task.type === 'audio' && result) {
        soundEngine.registerRawBuffer(task.key, result);
      }
      completed += 1;
      const percent = Math.round((completed / total) * 100);
      onProgress({
        loaded: completed,
        total,
        percent,
        label: completed === total ? '资源加载完成，准备开演！' : `已加载：${task.label}`,
      });
    }),
  );

  return { skinImages, skinSmallImages, total };
}
