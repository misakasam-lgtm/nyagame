import {
  ARENA,
  CHARACTER_SKINS,
  DESIGN_H,
  DESIGN_W,
  ENEMY_SPECS,
  HUD_RECT,
  SKILL_BAR_Y,
  clamp,
  formatTimeMMSS,
} from './data.js';

export function pathRoundedRect(ctx, x, y, w, h, radius) {
  const r = Math.max(0, Math.min(radius, w * 0.5, h * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI * 0.5, 0, false);
  ctx.lineTo(x + w, y + h - r);
  ctx.arc(x + w - r, y + h - r, r, 0, Math.PI * 0.5, false);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + h - r, r, Math.PI * 0.5, Math.PI, false);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  ctx.closePath();
}

export function fillEllipse(ctx, cx, cy, rx, ry) {
  if (rx <= 0 || ry <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx, ry);
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2, false);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function strokeEllipse(ctx, cx, cy, rx, ry) {
  if (rx <= 0 || ry <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx, ry);
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2, false);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

export function pathStar(ctx, cx, cy, spikes, outerR, innerR, rotation = 0) {
  ctx.beginPath();
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rotation + i * step - Math.PI * 0.5;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function drawStarHeart(ctx, cx, cy, size, filled) {
  ctx.save();
  pathStar(ctx, cx, cy, 5, size, size * 0.48, 0);
  if (filled) {
    const grad = ctx.createRadialGradient(cx - size * 0.2, cy - size * 0.2, 1, cx, cy, size);
    grad.addColorStop(0, '#FFF5B8');
    grad.addColorStop(0.55, '#FF7EB6');
    grad.addColorStop(1, '#E0488C');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#FFE8F4';
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 170, 210, 0.34)';
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGuitarPickWeapon(ctx, x, y, orbitAngle, spinAngle, accent) {
  ctx.save();
  ctx.translate(x, y);

  const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
  halo.addColorStop(0, 'rgba(255, 248, 214, 0.72)');
  halo.addColorStop(0.45, accent);
  halo.addColorStop(1, 'rgba(130, 180, 255, 0)');
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2, false);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.rotate(orbitAngle);
  ctx.strokeStyle = 'rgba(255, 240, 195, 0.55)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-4, 0, 20, Math.PI * 0.65, Math.PI * 1.35, false);
  ctx.stroke();
  ctx.restore();

  ctx.rotate(spinAngle);
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(14, -7);
  ctx.lineTo(13, 8);
  ctx.lineTo(0, 20);
  ctx.lineTo(-13, 8);
  ctx.lineTo(-14, -7);
  ctx.closePath();
  const bodyGrad = ctx.createLinearGradient(-14, -18, 14, 20);
  bodyGrad.addColorStop(0, '#FFFDF0');
  bodyGrad.addColorStop(0.5, accent);
  bodyGrad.addColorStop(1, '#7B6BFF');
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  pathStar(ctx, 0, 0, 4, 9, 3.8, Math.PI * 0.25);
  ctx.fillStyle = '#FFFCE6';
  ctx.fill();
  ctx.restore();
}

export function drawEnemy(ctx, e) {
  const spec = ENEMY_SPECS[e.kind];
  const isFlashing = e.flashTimer > 0;
  const pulse = 1 + Math.sin(e.phase * (e.kind === 'fast' ? 11 : 6.5)) * 0.06;
  const r = e.radius;

  // Charger dash telegraph line BEFORE drawing body
  if (e.kind === 'charger' && e.chargeState === 'telegraph') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 92, 92, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(e.x + e.dashDirX * 220, e.y + e.dashDirY * 220);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 190, 140, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(e.x, e.y, r + 10 + Math.sin(e.phase * 25) * 4, 0, Math.PI * 2, false);
    ctx.stroke();
    ctx.restore();
  }

  // Boss dash telegraph
  if (e.kind === 'boss' && e.bossTelegraph > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 82, 119, 0.82)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(e.x, e.y, r + 16 + Math.sin(e.phase * 24) * 6, 0, Math.PI * 2, false);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(e.x, e.y);

  // Ground shadow
  ctx.fillStyle = 'rgba(8, 6, 20, 0.48)';
  fillEllipse(ctx, 0, r * 0.84, r * 0.86, r * 0.32);

  // Slowed frost aura ring
  if (e.slowTimer > 0) {
    ctx.strokeStyle = 'rgba(114, 216, 255, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, r + 6, 0, Math.PI * 2, false);
    ctx.stroke();
  }

  // Stunned thunder spark ring
  if (e.stunTimer > 0) {
    ctx.strokeStyle = '#FFE875';
    ctx.lineWidth = 2.4;
    pathStar(ctx, 0, -r - 8, 4, 9, 3.5, e.phase * 10);
    ctx.stroke();
  }

  // Glow halo
  const glow = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.48);
  glow.addColorStop(0, isFlashing ? 'rgba(255, 255, 255, 0.88)' : spec.glow);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.48, 0, Math.PI * 2, false);
  ctx.fill();

  ctx.scale(pulse, 2 - pulse);

  if (e.kind === 'normal' || e.kind === 'mini') {
    ctx.fillStyle = isFlashing ? '#FFFFFF' : spec.body;
    ctx.strokeStyle = isFlashing ? '#FFFFFF' : spec.rim;
    ctx.lineWidth = e.kind === 'mini' ? 2.4 : 3;
    ctx.beginPath();
    ctx.arc(-2, 3, r * 0.72, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = e.kind === 'mini' ? 3.2 : 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.42, 0);
    ctx.lineTo(r * 0.42, -r * 1.04);
    ctx.lineTo(r * 0.96, -r * 0.65);
    ctx.stroke();

    if (!isFlashing) {
      ctx.fillStyle = e.kind === 'mini' ? '#F2D0FF' : '#9BF6FF';
      const eyeR = e.kind === 'mini' ? 2.2 : 3.2;
      ctx.beginPath();
      ctx.arc(-r * 0.3, 2, eyeR, 0, Math.PI * 2, false);
      ctx.arc(r * 0.18, 2, eyeR, 0, Math.PI * 2, false);
      ctx.fill();
    }
  } else if (e.kind === 'fast') {
    ctx.fillStyle = isFlashing ? '#FFFFFF' : spec.body;
    ctx.strokeStyle = isFlashing ? '#FFFFFF' : spec.rim;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.95);
    ctx.lineTo(r * 0.98, 0);
    ctx.lineTo(0, r * 0.95);
    ctx.lineTo(-r * 0.98, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.45, -r * 0.35);
    ctx.lineTo(r * 0.45, -r * 1.25);
    ctx.lineTo(r * 1.05, -r * 0.92);
    ctx.moveTo(r * 0.45, -r * 0.85);
    ctx.lineTo(r * 1.0, -r * 0.56);
    ctx.stroke();

    if (!isFlashing) {
      ctx.fillStyle = '#FFBCE6';
      ctx.beginPath();
      ctx.arc(-4.5, 0, 2.8, 0, Math.PI * 2, false);
      ctx.arc(4.5, 0, 2.8, 0, Math.PI * 2, false);
      ctx.fill();
    }
  } else if (e.kind === 'shooter') {
    // Hexagonal teal soundwave caster
    ctx.fillStyle = isFlashing ? '#FFFFFF' : spec.body;
    ctx.strokeStyle = isFlashing ? '#FFFFFF' : spec.rim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      ctx.strokeStyle = '#99FFE0';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2, false);
      ctx.stroke();
      ctx.fillStyle = e.shootCharge > 0 ? '#FF8066' : '#6BFFCE';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2, false);
      ctx.fill();
    }
  } else if (e.kind === 'charger') {
    // Crimson horned snare-drum rusher
    ctx.fillStyle = isFlashing ? '#FFFFFF' : spec.body;
    ctx.strokeStyle = isFlashing ? '#FFFFFF' : spec.rim;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.stroke();

    // Spikes / drum lugs
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
      ctx.lineTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18);
      ctx.stroke();
    }

    if (!isFlashing) {
      ctx.fillStyle = '#FF9C88';
      ctx.beginPath();
      ctx.moveTo(-10, -5);
      ctx.lineTo(-2, -1);
      ctx.lineTo(-10, 3);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, -5);
      ctx.lineTo(2, -1);
      ctx.lineTo(10, 3);
      ctx.closePath();
      ctx.fill();
    }
  } else if (e.kind === 'splitter') {
    // Electric-violet twin-note core + optional shield ring
    ctx.fillStyle = isFlashing ? '#FFFFFF' : spec.body;
    ctx.strokeStyle = isFlashing ? '#FFFFFF' : spec.rim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-8, 4, r * 0.46, 0, Math.PI * 2, false);
    ctx.arc(8, -2, r * 0.46, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(-2, -r * 0.95);
    ctx.lineTo(14, -r * 1.08);
    ctx.lineTo(14, -4);
    ctx.stroke();

    if (e.shieldHits > 0 && !isFlashing) {
      ctx.strokeStyle = 'rgba(180, 235, 255, 0.88)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.16, 0, Math.PI * 2, false);
      ctx.stroke();
    }
  } else if (e.kind === 'elite') {
    const ringR = r * (1.12 + Math.sin(e.phase * 5) * 0.08);
    ctx.strokeStyle = isFlashing ? '#FFFFFF' : 'rgba(255, 210, 90, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2, false);
    ctx.stroke();

    ctx.fillStyle = isFlashing ? '#FFFFFF' : spec.body;
    ctx.strokeStyle = isFlashing ? '#FFFFFF' : spec.rim;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      ctx.strokeStyle = '#FFE48C';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2, false);
      ctx.stroke();
      pathStar(ctx, 0, -r * 0.86, 4, 8.5, 3.5, 0);
      ctx.fillStyle = '#FFD966';
      ctx.fill();
      ctx.fillStyle = '#FFE88A';
      ctx.fillRect(-10, -4, 7, 5);
      ctx.fillRect(3, -4, 7, 5);
    }
  } else if (e.kind === 'boss') {
    // Maestro Boss: Rotating sacred rings + crowned dark conductor core
    ctx.save();
    ctx.rotate(e.phase * 1.2);
    ctx.strokeStyle = isFlashing ? '#FFFFFF' : 'rgba(255, 110, 160, 0.68)';
    ctx.lineWidth = 3;
    pathStar(ctx, 0, 0, 8, r * 1.24, r * 0.96, 0);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = isFlashing ? '#FFFFFF' : spec.body;
    ctx.strokeStyle = isFlashing ? '#FFFFFF' : spec.rim;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      // Golden conductor crown
      ctx.fillStyle = '#FFD56B';
      ctx.beginPath();
      ctx.moveTo(-22, -r * 0.72);
      ctx.lineTo(-14, -r * 1.15);
      ctx.lineTo(0, -r * 0.88);
      ctx.lineTo(14, -r * 1.15);
      ctx.lineTo(22, -r * 0.72);
      ctx.closePath();
      ctx.fill();

      // Inner glowing emblem & fierce eyes
      ctx.strokeStyle = '#FF90B8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 4, r * 0.52, 0, Math.PI * 2, false);
      ctx.stroke();

      ctx.fillStyle = '#FFE88A';
      ctx.beginPath();
      ctx.moveTo(-19, -8);
      ctx.lineTo(-5, -2);
      ctx.lineTo(-18, 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(19, -8);
      ctx.lineTo(5, -2);
      ctx.lineTo(18, 4);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();

  // Compact HP bar for non-boss damaged/elite enemies (Boss has giant top bar!)
  if (e.kind !== 'boss' && (e.hp < e.maxHp || e.kind === 'elite' || e.kind === 'splitter')) {
    const bw = e.kind === 'elite' ? 52 : 36;
    const bh = e.kind === 'elite' ? 6 : 4.5;
    const bx = e.x - bw * 0.5;
    const by = e.y - r - 14;
    const ratio = clamp(e.hp / Math.max(1, e.maxHp), 0, 1);
    ctx.fillStyle = 'rgba(10, 8, 22, 0.82)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = spec.rim;
    ctx.fillRect(bx, by, bw * ratio, bh);
  }
}

export function drawUpgradeIcon(ctx, id, cx, cy, accent) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(20, 16, 46, 0.9)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 29, 0, Math.PI * 2, false);
  ctx.fill();
  ctx.stroke();

  if (id === 'weapon_count') {
    pathStar(ctx, -9, -3, 5, 11, 5, 0);
    ctx.fillStyle = accent;
    ctx.fill();
    pathStar(ctx, 9, 6, 5, 9, 4, 0.3);
    ctx.fillStyle = '#FFF5C2';
    ctx.fill();
  } else if (id === 'orbit_speed') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 15, -Math.PI * 0.7, Math.PI * 0.45, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, 15);
    ctx.lineTo(13, 14);
    ctx.lineTo(10, 5);
    ctx.stroke();
  } else if (id === 'global_damage') {
    pathStar(ctx, 0, 0, 6, 17, 7, 0);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (id === 'star_arrow') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.lineTo(13, -13);
    ctx.moveTo(3, -13);
    ctx.lineTo(13, -13);
    ctx.lineTo(13, -3);
    ctx.stroke();
    pathStar(ctx, -10, 8, 4, 7, 3, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  } else if (id === 'homing_note') {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(-5, 7, 7, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1, 5);
    ctx.lineTo(1, -14);
    ctx.lineTo(12, -8);
    ctx.stroke();
  } else if (id === 'thunder_chord') {
    ctx.fillStyle = '#FFE875';
    ctx.beginPath();
    ctx.moveTo(4, -17);
    ctx.lineTo(-10, 2);
    ctx.lineTo(1, 2);
    ctx.lineTo(-5, 17);
    ctx.lineTo(11, -3);
    ctx.lineTo(0, -3);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'star_nova') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2, false);
    ctx.stroke();
    pathStar(ctx, 0, 0, 8, 12, 5, 0);
    ctx.fillStyle = '#FFF7C8';
    ctx.fill();
  } else if (id === 'frost_melody') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -15, Math.sin(a) * -15);
      ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15);
      ctx.stroke();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (id === 'holy_barrier') {
    ctx.strokeStyle = accent;
    ctx.fillStyle = 'rgba(136, 255, 210, 0.24)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(14, -9);
    ctx.lineTo(12, 6);
    ctx.lineTo(0, 17);
    ctx.lineTo(-12, 6);
    ctx.lineTo(-14, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    drawStarHeart(ctx, 0, 1, 16, true);
  }
  ctx.restore();
}

export function drawSkillStrip(ctx, skillLevels, weaponCount, shieldReady, shieldCd) {
  const badges = [
    { label: `拨片×${weaponCount}`, color: '#FF8AD4', active: true },
  ];
  if (skillLevels.star_arrow > 0) {
    badges.push({ label: `星矢Lv${skillLevels.star_arrow}`, color: '#78F0FF', active: true });
  }
  if (skillLevels.homing_note > 0) {
    badges.push({ label: `音符Lv${skillLevels.homing_note}`, color: '#FF9CE6', active: true });
  }
  if (skillLevels.thunder_chord > 0) {
    badges.push({ label: `雷霆Lv${skillLevels.thunder_chord}`, color: '#B59CFF', active: true });
  }
  if (skillLevels.star_nova > 0) {
    badges.push({ label: `星爆Lv${skillLevels.star_nova}`, color: '#FFE07A', active: true });
  }
  if (skillLevels.frost_melody > 0) {
    badges.push({ label: `冰阵Lv${skillLevels.frost_melody}`, color: '#72D8FF', active: true });
  }
  if (skillLevels.holy_barrier > 0) {
    badges.push({
      label: shieldReady ? '护盾就绪' : `护盾${Math.ceil(shieldCd)}s`,
      color: shieldReady ? '#88FFD2' : '#7E969C',
      active: shieldReady,
    });
  }

  ctx.save();
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let curX = 22;
  const h = 34;
  for (const b of badges) {
    const w = Math.max(82, ctx.measureText(b.label).width + 20);
    if (curX + w > DESIGN_W - 18) break;
    pathRoundedRect(ctx, curX, SKILL_BAR_Y, w, h, 17);
    ctx.fillStyle = 'rgba(20, 16, 46, 0.85)';
    ctx.fill();
    ctx.strokeStyle = b.color;
    ctx.globalAlpha = b.active ? 0.9 : 0.45;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = b.active ? b.color : 'rgba(210, 220, 240, 0.65)';
    ctx.fillText(b.label, curX + w * 0.5, SKILL_BAR_Y + h * 0.5 + 1);
    curX += w + 8;
  }
  ctx.restore();
}

export function drawHUD(ctx, state) {
  const skin = CHARACTER_SKINS[state.selectedSkinIndex];
  ctx.save();
  pathRoundedRect(ctx, HUD_RECT.x, HUD_RECT.y, HUD_RECT.w, HUD_RECT.h, 20);
  ctx.fillStyle = 'rgba(18, 15, 44, 0.90)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Left: Star-Heart HP
  const slots = Math.max(state.maxHp, state.hp);
  const spacing = slots > 6 ? 23 : 27;
  const heartSize = slots > 6 ? 9.5 : 11;
  const startHx = HUD_RECT.x + 22;
  const hy = HUD_RECT.y + 28;
  for (let i = 0; i < slots; i++) {
    drawStarHeart(ctx, startHx + i * spacing, hy, heartSize, i < state.hp);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = 'rgba(220, 228, 255, 0.75)';
  const modeTag =
    state.gameMode === 'endless'
      ? `无尽 · WAVE ${state.endlessWave}`
      : `第 ${state.campaignAct} 乐章`;
  ctx.fillText(modeTag, HUD_RECT.x + 16, HUD_RECT.y + 56);

  // Center: Kills + Progress bar
  const cx = DESIGN_W * 0.5 + 4;
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const killLabel =
    state.gameMode === 'endless'
      ? `击杀：${state.kills}`
      : state.bossSpawned
        ? `终极安可 BOSS 战`
        : `击杀：${state.kills} / ${state.campaignTarget}`;
  ctx.fillText(killLabel, cx, HUD_RECT.y + 27);

  const barW = 200;
  const barH = 9;
  const bx = cx - barW * 0.5;
  const by = HUD_RECT.y + 50;
  pathRoundedRect(ctx, bx, by, barW, barH, 4.5);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fill();

  const prog =
    state.gameMode === 'endless'
      ? (state.kills % 100) / 100
      : clamp(state.kills / Math.max(1, state.campaignTarget), 0, 1);
  if (prog > 0) {
    pathRoundedRect(ctx, bx, by, Math.max(9, barW * prog), barH, 4.5);
    const barGrad = ctx.createLinearGradient(bx, by, bx + barW, by);
    barGrad.addColorStop(0, skin.accent);
    barGrad.addColorStop(1, '#FFD56B');
    ctx.fillStyle = barGrad;
    ctx.fill();
  }

  // Right: Timer + Mute + Pause buttons
  ctx.textAlign = 'right';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillStyle = '#FFE89E';
  ctx.fillText(formatTimeMMSS(state.elapsedTime), HUD_RECT.x + HUD_RECT.w - 116, HUD_RECT.y + 38);

  // Mute button
  const mb = state.rects.muteBtn;
  pathRoundedRect(ctx, mb.x, mb.y, mb.w, mb.h, 12);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.fill();
  ctx.strokeStyle = state.muted ? 'rgba(255, 120, 140, 0.6)' : 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = state.muted ? '#FF8899' : '#FFFFFF';
  ctx.fillText(state.muted ? '静' : '音', mb.x + mb.w * 0.5, mb.y + mb.h * 0.5 + 1);

  // Pause button
  const pb = state.rects.pauseBtn;
  pathRoundedRect(ctx, pb.x, pb.y, pb.w, pb.h, 12);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(pb.x + 14, pb.y + 13, 5, 18);
  ctx.fillRect(pb.x + 25, pb.y + 13, 5, 18);

  // Boss HP bar at top inside arena if Boss active
  if (state.activeBoss && !state.activeBoss.dead) {
    const boss = state.activeBoss;
    const bbx = 64;
    const bby = ARENA.top + 14;
    const bbw = DESIGN_W - 128;
    const bbh = 44;
    pathRoundedRect(ctx, bbx, bby, bbw, bbh, 14);
    ctx.fillStyle = 'rgba(32, 10, 36, 0.90)';
    ctx.fill();
    ctx.strokeStyle = '#FF5277';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillStyle = '#FFD56B';
    ctx.fillText(
      `★ BOSS · 暗影指挥家 Maestro (${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp})`,
      DESIGN_W * 0.5,
      bby + 15,
    );

    const hpRatio = clamp(boss.hp / Math.max(1, boss.maxHp), 0, 1);
    pathRoundedRect(ctx, bbx + 18, bby + 27, bbw - 36, 10, 5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fill();
    if (hpRatio > 0) {
      pathRoundedRect(ctx, bbx + 18, bby + 27, Math.max(10, (bbw - 36) * hpRatio), 10, 5);
      const bg = ctx.createLinearGradient(bbx + 18, 0, bbx + bbw - 18, 0);
      bg.addColorStop(0, '#FF477E');
      bg.addColorStop(1, '#FFD56B');
      ctx.fillStyle = bg;
      ctx.fill();
    }
  } else if (state.bannerTimer > 0 && state.bannerText) {
    const a = clamp(state.bannerTimer / 0.45, 0, 1);
    ctx.globalAlpha = a;
    pathRoundedRect(ctx, 84, ARENA.top + 14, DESIGN_W - 168, 44, 22);
    ctx.fillStyle = 'rgba(20, 16, 54, 0.90)';
    ctx.fill();
    ctx.strokeStyle = skin.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillStyle = '#FFF7D6';
    ctx.fillText(state.bannerText, DESIGN_W * 0.5, ARENA.top + 36);
  }

  ctx.restore();
}
