/* ===== 青石镇旁观者：艾瑟拉见闻录 - 像素渲染引擎 ===== */

const Renderer = {
  canvas: null,
  ctx: null,
  animQueue: [],
  screenShake: 0,
  particles: [],
};

// 初始化渲染器
function initRenderer() {
  Renderer.canvas = document.getElementById('game-canvas');
  Renderer.ctx = Renderer.canvas.getContext('2d');
  // 禁用平滑，保持像素锐利
  Renderer.ctx.imageSmoothingEnabled = false;
}

// 清屏
function clearScreen(color) {
  const ctx = Renderer.ctx;
  ctx.fillStyle = color || '#1a1a2e';
  ctx.fillRect(0, 0, GAME_CONST.CANVAS_W, GAME_CONST.CANVAS_H);
}

// ==================== 像素文字渲染 ====================
// 简易5x7像素字体
const PIXEL_FONT = {
  'A': ['01110','10001','10001','11111','10001','10001','10001'],
  'B': ['11110','10001','10001','11110','10001','10001','11110'],
  'C': ['01110','10001','10000','10000','10000','10001','01110'],
  'D': ['11110','10001','10001','10001','10001','10001','11110'],
  'E': ['11111','10000','10000','11110','10000','10000','11111'],
  'F': ['11111','10000','10000','11110','10000','10000','10000'],
  'G': ['01110','10001','10000','10111','10001','10001','01110'],
  'H': ['10001','10001','10001','11111','10001','10001','10001'],
  'I': ['11111','00100','00100','00100','00100','00100','11111'],
  'J': ['00111','00010','00010','00010','00010','10010','01100'],
  'K': ['10001','10010','10100','11000','10100','10010','10001'],
  'L': ['10000','10000','10000','10000','10000','10000','11111'],
  'M': ['10001','11011','10101','10101','10001','10001','10001'],
  'N': ['10001','11001','10101','10011','10001','10001','10001'],
  'O': ['01110','10001','10001','10001','10001','10001','01110'],
  'P': ['11110','10001','10001','11110','10000','10000','10000'],
  'Q': ['01110','10001','10001','10001','10101','10010','01101'],
  'R': ['11110','10001','10001','11110','10100','10010','10001'],
  'S': ['01110','10001','10000','01110','00001','10001','01110'],
  'T': ['11111','00100','00100','00100','00100','00100','00100'],
  'U': ['10001','10001','10001','10001','10001','10001','01110'],
  'V': ['10001','10001','10001','10001','01010','01010','00100'],
  'W': ['10001','10001','10001','10101','10101','11011','10001'],
  'X': ['10001','10001','01010','00100','01010','10001','10001'],
  'Y': ['10001','10001','01010','00100','00100','00100','00100'],
  'Z': ['11111','00001','00010','00100','01000','10000','11111'],
  '0': ['01110','10001','10011','10101','11001','10001','01110'],
  '1': ['00100','01100','00100','00100','00100','00100','01110'],
  '2': ['01110','10001','00001','00110','01000','10000','11111'],
  '3': ['01110','10001','00001','00110','00001','10001','01110'],
  '4': ['00010','00110','01010','10010','11111','00010','00010'],
  '5': ['11111','10000','11110','00001','00001','10001','01110'],
  '6': ['01110','10001','10000','11110','10001','10001','01110'],
  '7': ['11111','00001','00010','00100','01000','01000','01000'],
  '8': ['01110','10001','10001','01110','10001','10001','01110'],
  '9': ['01110','10001','10001','01111','00001','10001','01110'],
  '!': ['00100','00100','00100','00100','00100','00000','00100'],
  '?': ['01110','10001','00001','00110','00100','00000','00100'],
  '.': ['00000','00000','00000','00000','00000','00000','00100'],
  ',': ['00000','00000','00000','00000','00000','00100','01000'],
  ':': ['00000','00000','00100','00000','00000','00100','00000'],
  ';': ['00000','00000','00100','00000','00000','00100','01000'],
  '-': ['00000','00000','00000','11111','00000','00000','00000'],
  '+': ['00000','00100','00100','11111','00100','00100','00000'],
  '/': ['00001','00010','00010','00100','01000','01000','10000'],
  '(': ['00010','00100','01000','01000','01000','00100','00010'],
  ')': ['01000','00100','00010','00010','00010','00100','01000'],
  '[': ['01110','01000','01000','01000','01000','01000','01110'],
  ']': ['01110','00010','00010','00010','00010','00010','01110'],
  ' ': ['00000','00000','00000','00000','00000','00000','00000'],
  '·': ['00000','00000','00000','00000','00000','01100','01100'],
  '《': ['00110','01000','10000','10000','10000','01000','00110'],
  '》': ['01100','00010','00001','00001','00001','00010','01100'],
  '：': ['00000','01100','01100','00000','01100','01100','00000'],
  '，': ['00000','00000','00000','00000','00100','00100','01000'],
  '。': ['00000','00000','00000','00000','00000','01100','01100'],
  '、': ['00000','00000','00000','00000','00100','00100','01000'],
  '…': ['00000','00000','00000','00000','00000','10101','00000'],
};

// 绘制像素文字(返回文字宽度)，中文fallback到Canvas原生渲染
function drawPixelText(text, x, y, color, scale) {
  scale = scale || 1;
  color = color || '#e8d5b7';
  const ctx = Renderer.ctx;
  let cx = x;

  // 收集连续的ASCII像素字符和非ASCII字符分段渲染
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    const glyph = PIXEL_FONT[ch];

    if (glyph) {
      // 像素文字渲染
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 5; col++) {
          if (glyph[row][col] === '1') {
            ctx.fillStyle = color;
            ctx.fillRect(cx + col * scale, y + row * scale, scale, scale);
          }
        }
      }
      cx += 6 * scale;
      i++;
    } else {
      // 中文字符用Canvas原生fillText渲染
      ctx.fillStyle = color;
      ctx.font = `${11 * scale}px "Press Start 2P", "Courier New", monospace`;
      ctx.textBaseline = 'top';
      ctx.fillText(ch, cx, y - 1);
      cx += ctx.measureText(ch).width;
      i++;
    }
  }
  return cx - x;
}

// 绘制普通文字(用于中文文本，使用Canvas原生渲染)
function drawText(text, x, y, color, size) {
  const ctx = Renderer.ctx;
  ctx.fillStyle = color || '#e8d5b7';
  ctx.font = `${size || 12}px "Press Start 2P", "Courier New", "Microsoft YaHei", monospace`;
  ctx.textBaseline = 'top';
  ctx.fillText(text, x, y);
}

// 绘制居中的普通文字
function drawTextCenter(text, y, color, size) {
  const ctx = Renderer.ctx;
  ctx.fillStyle = color || '#e8d5b7';
  ctx.font = `${size || 12}px "Press Start 2P", "Courier New", "Microsoft YaHei", monospace`;
  ctx.textBaseline = 'top';
  const w = ctx.measureText(text).width;
  ctx.fillText(text, (GAME_CONST.CANVAS_W - w) / 2, y);
}

// 获取像素文字宽度
function getPixelTextWidth(text, scale) {
  scale = scale || 1;
  let w = 0;
  const ctx = Renderer.ctx;
  for (let i = 0; i < text.length; i++) {
    if (PIXEL_FONT[text[i]]) {
      w += 6 * scale;
    } else {
      ctx.font = `${11 * scale}px "Press Start 2P", "Courier New", monospace`;
      w += ctx.measureText(text[i]).width;
    }
  }
  return w;
}

// 绘制居中的像素文字
function drawPixelTextCenter(text, y, color, scale) {
  const w = getPixelTextWidth(text, scale);
  const x = (GAME_CONST.CANVAS_W - w) / 2;
  drawPixelText(text, x, y, color, scale);
}

// ==================== 精灵绘制 ====================
// 优先使用PNG素材，失败回退到代码绘制
function drawSprite(spriteName, x, y, scale) {
  scale = scale || GAME_CONST.SPRITE_SCALE;
  // 尝试PNG素材
  if (drawSpriteImage(spriteName, x, y, scale)) return;
  // 回退代码绘制
  drawCodeSprite(spriteName, x, y, scale);
}

function drawCodeSprite(spriteName, x, y, scale) {
  const data = SPRITE_DATA[spriteName];
  if (!data) return;
  scale = scale || GAME_CONST.SPRITE_SCALE;
  const ctx = Renderer.ctx;
  for (let row = 0; row < data.length; row++) {
    const line = data[row] || '';
    for (let col = 0; col < line.length; col++) {
      const colorKey = line[col] || '0';
      const color = SPRITE_PALETTE[colorKey];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
      }
    }
  }
}

// 绘制彩色精灵(可覆盖颜色) - 始终使用代码绘制
function drawColoredSprite(spriteName, x, y, scale, colorOverrides) {
  const data = SPRITE_DATA[spriteName];
  if (!data) return;
  scale = scale || GAME_CONST.SPRITE_SCALE;
  const ctx = Renderer.ctx;
  for (let row = 0; row < data.length; row++) {
    const line = data[row] || '';
    for (let col = 0; col < line.length; col++) {
      const colorKey = line[col] || '0';
      let color = (colorOverrides && colorOverrides[colorKey]) || SPRITE_PALETTE[colorKey];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
      }
    }
  }
}

// ==================== UI组件渲染 ====================
// 绘制血条
function drawHPBar(x, y, w, h, current, max) {
  const ctx = Renderer.ctx;
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(x, y, w, h);
  const pct = Math.max(0, current / max);
  const fillColor = pct > 0.5 ? '#40c040' : pct > 0.25 ? '#c0c040' : '#c04040';
  ctx.fillStyle = fillColor;
  ctx.fillRect(x + 1, y + 1, (w - 2) * pct, h - 2);
  // 边框
  ctx.strokeStyle = '#4a4a4a';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
}

// 绘制MP条
function drawMPBar(x, y, w, h, current, max) {
  const ctx = Renderer.ctx;
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(x, y, w, h);
  const pct = Math.max(0, current / max);
  ctx.fillStyle = '#4060c0';
  ctx.fillRect(x + 1, y + 1, (w - 2) * pct, h - 2);
  ctx.strokeStyle = '#4a4a4a';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
}

// 绘制面板背景
function drawPanel(x, y, w, h, title) {
  const ctx = Renderer.ctx;
  // 背景
  ctx.fillStyle = 'rgba(20, 15, 10, 0.92)';
  ctx.fillRect(x, y, w, h);
  // 边框
  ctx.strokeStyle = '#6a5a3a';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  // 内边框
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  // 标题
  if (title) {
    ctx.fillStyle = '#2a1a0a';
    ctx.fillRect(x + 10, y - 10, getPixelTextWidth(title, 2) + 20, 24);
    drawPixelText(title, x + 20, y - 6, '#f0c040', 2);
  }
}

// 绘制按钮
function drawButton(x, y, w, h, text, hovered, primary) {
  const ctx = Renderer.ctx;
  const bgColor = hovered ? (primary ? '#6a4a20' : '#5a4a2a') : (primary ? '#4a3020' : '#3a2a1a');
  const borderColor = hovered ? '#c0a040' : '#6a5a3a';
  const textColor = hovered ? '#f0d060' : '#e8d5b7';

  ctx.fillStyle = bgColor;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  const tw = getPixelTextWidth(text, 1);
  drawPixelText(text, x + (w - tw) / 2, y + (h - 7) / 2, textColor, 1);
}

// ==================== 粒子/动画效果 ====================
function spawnDamageNumber(x, y, value, isCrit) {
  Renderer.particles.push({
    type: 'damage',
    x, y,
    value: Math.round(value),
    isCrit: !!isCrit,
    life: 30,
    maxLife: 30,
  });
}

function spawnHealNumber(x, y, value) {
  Renderer.particles.push({
    type: 'heal',
    x, y,
    value: Math.round(value),
    life: 30,
    maxLife: 30,
  });
}

function updateParticles() {
  for (let i = Renderer.particles.length - 1; i >= 0; i--) {
    const p = Renderer.particles[i];
    p.life--;
    p.y -= 0.5;
    if (p.life <= 0) {
      Renderer.particles.splice(i, 1);
    }
  }
}

function drawParticles() {
  const ctx = Renderer.ctx;
  for (const p of Renderer.particles) {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    if (p.type === 'damage') {
      const color = p.isCrit ? '#ff4040' : '#f0c040';
      const scale = p.isCrit ? 2 : 1;
      drawPixelText(String(p.value), p.x, p.y, color, scale);
    } else if (p.type === 'heal') {
      drawPixelText('+' + String(p.value), p.x, p.y, '#40c040', 1);
    }
    ctx.globalAlpha = 1;
  }
}

// 屏幕震动
function triggerScreenShake(intensity) {
  Renderer.screenShake = intensity || 3;
}

function applyScreenShake() {
  if (Renderer.screenShake > 0) {
    const sx = (Math.random() - 0.5) * Renderer.screenShake * 2;
    const sy = (Math.random() - 0.5) * Renderer.screenShake * 2;
    Renderer.ctx.save();
    Renderer.ctx.translate(sx, sy);
    Renderer.screenShake -= 0.3;
    if (Renderer.screenShake < 0) Renderer.screenShake = 0;
    return true;
  }
  return false;
}

function endScreenShake() {
  if (Renderer.screenShake > 0) {
    Renderer.ctx.restore();
    return true;
  }
  return false;
}

// ==================== 简单过渡效果 ====================
function drawFadeOverlay(alpha) {
  const ctx = Renderer.ctx;
  ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
  ctx.fillRect(0, 0, GAME_CONST.CANVAS_W, GAME_CONST.CANVAS_H);
}
