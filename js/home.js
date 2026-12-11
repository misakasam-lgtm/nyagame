import { GAMES } from './games-registry.js?v=7';

const dockGridEl = document.getElementById('app-dock-grid');
const playableCountEl = document.getElementById('playable-count');
const gridEl = document.getElementById('game-grid');
const toastEl = document.getElementById('nya-toast');
let toastTimer = null;

function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 1800);
}

function createPawSvg(className = 'paw-icon') {
  return `
    <svg class="${className}" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
      <circle cx="17" cy="24" r="7" />
      <circle cx="32" cy="17" r="7.5" />
      <circle cx="47" cy="24" r="7" />
      <path d="M18 41c0-9 6.5-15 14-15s14 6 14 15c0 6.5-5 10.5-10 10.5-2.6 0-3.2-1.2-4-1.2s-1.4 1.2-4 1.2c-5 0-10-4-10-10.5z" />
    </svg>
  `;
}

function renderAppDock() {
  if (!dockGridEl) return;
  dockGridEl.innerHTML = '';

  const playableTotal = GAMES.filter((g) => g.status === 'playable' && Boolean(g.href)).length;
  if (playableCountEl) {
    playableCountEl.textContent = `${playableTotal} 款可玩`;
  }

  for (const game of GAMES) {
    const isPlayable = game.status === 'playable' && Boolean(game.href);
    const item = document.createElement(isPlayable ? 'a' : 'button');
    item.className = `app-icon-item ${isPlayable ? 'is-playable' : 'is-soon'}`;
    item.style.setProperty('--card-accent', game.accent || '#ff7eb6');

    if (isPlayable) {
      item.href = game.href;
      item.setAttribute('aria-label', `快速进入 ${game.title}`);
    } else {
      item.type = 'button';
      item.addEventListener('click', () => {
        item.classList.remove('wobble');
        void item.offsetWidth;
        item.classList.add('wobble');
        showToast('喵～ 新游戏还在酝酿中哦');
      });
    }

    const iconSrc = game.iconImage || game.coverImage;
    const tileStyle = isPlayable && game.iconBg ? `style="background: ${game.iconBg};"` : '';
    const tileInner = isPlayable
      ? `${iconSrc ? `<img class="app-icon-img" src="${iconSrc}" alt="" loading="eager" />` : ''}`
      : `${createPawSvg('app-icon-paw')}`;

    item.innerHTML = `
      <span class="app-icon-tile ${isPlayable ? '' : 'is-soon-tile'}" ${tileStyle}>
        ${tileInner}
      </span>
      <span class="app-icon-name">${game.shortTitle || game.title}</span>
    `;

    dockGridEl.appendChild(item);
  }
}

function renderGames() {
  if (!gridEl) return;
  gridEl.innerHTML = '';

  for (const game of GAMES) {
    const isPlayable = game.status === 'playable' && Boolean(game.href);
    const card = document.createElement(isPlayable ? 'a' : 'button');
    card.className = `game-card ${isPlayable ? 'is-playable' : 'is-soon'}`;
    card.style.setProperty('--card-accent', game.accent || '#ff7eb6');

    if (isPlayable) {
      card.href = game.href;
      card.setAttribute('aria-label', `进入 ${game.title}`);
    } else {
      card.type = 'button';
      card.addEventListener('click', () => {
        card.classList.remove('wobble');
        void card.offsetWidth;
        card.classList.add('wobble');
        showToast('喵～ 新游戏还在酝酿中哦');
      });
    }

    const spritesHtml =
      game.previewSprites && game.previewSprites.length > 0
        ? `<div class="card-sprites">${game.previewSprites
            .map((src) => `<img src="${src}" alt="" loading="lazy" />`)
            .join('')}</div>`
        : '';

    const coverHtml = isPlayable
      ? `
        <div class="card-visual">
          <div class="visual-glow"></div>
          ${game.coverImage ? `<img class="card-hero-img" src="${game.coverImage}" alt="${game.title}" />` : ''}
          ${spritesHtml}
        </div>
      `
      : `
        <div class="card-visual visual-soon">
          ${createPawSvg()}
          <span class="soon-sparkles">✦ ✧ ✦</span>
        </div>
      `;

    card.innerHTML = `
      <div class="card-top-row">
        <span class="card-tag">${game.tag}</span>
        ${isPlayable ? '<span class="card-live-dot">可玩</span>' : '<span class="card-soon-dot">待开放</span>'}
      </div>
      ${coverHtml}
      <div class="card-body">
        <h2 class="card-title">${game.title}</h2>
        <p class="card-sub">${game.subtitle}</p>
        <div class="card-cta">
          <span>${game.ctaText}</span>
          ${isPlayable ? '<span class="cta-arrow">▶</span>' : ''}
        </div>
      </div>
    `;

    gridEl.appendChild(card);
  }
}

renderAppDock();
renderGames();
