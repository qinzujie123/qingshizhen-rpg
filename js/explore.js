/* ===== 青石镇旁观者：艾瑟拉见闻录 - 探索系统 ===== */

// 天气粒子
const WeatherParticles = [];
const MAX_PARTICLES = 60;
let weatherType = 'clear';

function initWeather() {
  WeatherParticles.length = 0;
  const weather = getWeather();
  if (GameState.season === '冬' && weather.includes('雪')) weatherType = 'snow';
  else if (weather.includes('雨') || weather.includes('雷')) weatherType = 'rain';
  else weatherType = 'clear';
  for (let i = 0; i < MAX_PARTICLES; i++) {
    WeatherParticles.push({
      x: Math.random() * GAME_CONST.CANVAS_W,
      y: Math.random() * GAME_CONST.CANVAS_H,
      speed: 1 + Math.random() * 4,
      wind: (Math.random() - 0.5) * 1.5,
      alpha: 0.3 + Math.random() * 0.7,
    });
  }
}

function updateWeather() {
  for (const p of WeatherParticles) {
    p.y += p.speed;
    p.x += p.wind;
    if (p.y > GAME_CONST.CANVAS_H) { p.y = -10; p.x = Math.random() * GAME_CONST.CANVAS_W; }
    if (p.x < 0) p.x = GAME_CONST.CANVAS_W;
    if (p.x > GAME_CONST.CANVAS_W) p.x = 0;
  }
}

function renderWeather() {
  if (weatherType === 'clear') return;
  const ctx = Renderer.ctx;
  for (const p of WeatherParticles) {
    ctx.globalAlpha = p.alpha;
    if (weatherType === 'rain') {
      ctx.fillStyle = '#6080c0';
      ctx.fillRect(p.x, p.y, 1, 4 + p.speed * 2);
    } else {
      ctx.fillStyle = '#e8e8f0';
      const s = 1 + p.speed * 0.5;
      ctx.fillRect(p.x - s, p.y, s, s);
      ctx.fillRect(p.x, p.y - s, s, s);
      ctx.fillRect(p.x + s, p.y, s, s);
      ctx.fillRect(p.x, p.y + s, s, s);
    }
  }
  ctx.globalAlpha = 1;
}

// 生成地图瓦片数据
function generateMapTiles(zoneKey) {
  const zone = MAP_DATA[zoneKey];
  if (zone.tiles) return; // 已生成

  const w = zone.width;
  const h = zone.height;
  const tiles = [];
  for (let y = 0; y < h; y++) {
    tiles[y] = [];
    for (let x = 0; x < w; x++) {
      tiles[y][x] = 0; // 默认草地
    }
  }

  // 生成道路(横向为主 + 纵向分支)
  const roadY = Math.floor(h / 2);
  for (let x = 0; x < w; x++) {
    tiles[roadY][x] = 1;
    tiles[roadY + 1][x] = 1;
    // 分支
    if (x % 8 === 0) {
      for (let dy = -2; dy <= 2; dy++) {
        const ny = roadY + dy;
        if (ny >= 0 && ny < h) tiles[ny][x] = 1;
      }
    }
  }

  // 散落树木
  for (let i = 0; i < Math.floor(w * h * 0.08); i++) {
    const tx = Math.floor(Math.random() * w);
    const ty = Math.floor(Math.random() * h);
    if (tiles[ty][tx] === 0) {
      tiles[ty][tx] = 2;
    }
  }

  // 散落石头
  for (let i = 0; i < Math.floor(w * h * 0.05); i++) {
    const rx = Math.floor(Math.random() * w);
    const ry = Math.floor(Math.random() * h);
    if (tiles[ry][rx] === 0) {
      tiles[ry][rx] = 3;
    }
  }

  // 出口(地图边缘)
  tiles[roadY][0] = 5;
  tiles[roadY][w - 1] = 5;

  zone.tiles = tiles;
}

// 开始探索
function startExploration(zoneKey) {
  const zone = MAP_DATA[zoneKey];
  if (!zone) return;

  generateMapTiles(zoneKey);

  GameState.currentZone = zoneKey;
  GameState.playerX = Math.floor(zone.width / 2);
  GameState.playerY = Math.floor(zone.height / 2);
  GameState.encounterSteps = 0;
  GameState.encounterThreshold = 6 + Math.floor(Math.random() * 8);
  GameState.scene = 'explore';
  GameState.flags.visitedZones = GameState.flags.visitedZones || {};
  GameState.flags.visitedZones[zoneKey] = true;
  initWeather();

  addMessage(`出发前往${zone.name}...`);
}

// 渲染探索画面
function renderExploreScreen() {
  const zone = MAP_DATA[GameState.currentZone];
  if (!zone) return;

  const ctx = Renderer.ctx;
  const ts = GAME_CONST.TILE_SIZE;
  const offsetX = Math.max(0, Math.min(GameState.playerX * ts - GAME_CONST.CANVAS_W / 2,
    zone.width * ts - GAME_CONST.CANVAS_W));
  const offsetY = Math.max(0, Math.min(GameState.playerY * ts - GAME_CONST.CANVAS_H / 2,
    zone.height * ts - GAME_CONST.CANVAS_H));
  const startTileX = Math.floor(offsetX / ts);
  const startTileY = Math.floor(offsetY / ts);
  const tilesX = Math.ceil(GAME_CONST.CANVAS_W / ts) + 1;
  const tilesY = Math.ceil(GAME_CONST.CANVAS_H / ts) + 1;

  // 绘制瓦片
  for (let ty = startTileY; ty < startTileY + tilesY && ty < zone.height; ty++) {
    for (let tx = startTileX; tx < startTileX + tilesX && tx < zone.width; tx++) {
      const tile = zone.tiles[ty] && zone.tiles[ty][tx] !== undefined ? zone.tiles[ty][tx] : 0;
      const sx = tx * ts - offsetX;
      const sy = ty * ts - offsetY;

      // 尝试用PNG素材渲染瓦片
      let imgKey = null;
      switch (tile) {
        case 0: imgKey = 'tile_grass'; break;
        case 1: imgKey = 'tile_path'; break;
        case 2: imgKey = 'tile_tree'; break;
        case 3: imgKey = 'tile_rock'; break;
        case 5: imgKey = null; break; // 出口用代码绘制
      }

      const img = imgKey ? getAssetImage(imgKey) : null;
      if (img) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, sx, sy, ts, ts);
      } else {
        // 回退代码绘制(季节颜色)
        const sc = getSeasonTileColors(zone);
        switch (tile) {
          case 0:
            ctx.fillStyle = sc.grass;
            ctx.fillRect(sx, sy, ts, ts);
            // 春季加花点
            if (GameState.season === '春' && (tx + ty) % 5 === 0) {
              ctx.fillStyle = '#f0c0c0';
              ctx.fillRect(sx + 4, sy + 4, 3, 3);
            }
            break;
          case 1:
            ctx.fillStyle = sc.path;
            ctx.fillRect(sx, sy, ts, ts);
            break;
          case 2:
            ctx.fillStyle = sc.tree;
            ctx.fillRect(sx, sy, ts, ts);
            ctx.fillStyle = GameState.season === '秋' ? '#c06020' : '#204020';
            ctx.fillRect(sx + 2, sy + 2, ts - 4, ts - 4);
            break;
          case 3:
            ctx.fillStyle = GameState.season === '冬' ? '#c8c8d8' : '#808080';
            ctx.fillRect(sx, sy, ts, ts);
            ctx.fillStyle = GameState.season === '冬' ? '#b0b0c0' : '#606060';
            ctx.fillRect(sx + 2, sy + 2, ts - 4, ts / 2);
            break;
          case 5:
            ctx.fillStyle = '#c0a040';
            ctx.fillRect(sx, sy, ts, ts);
            ctx.fillStyle = '#f0c040';
            ctx.fillRect(sx + 2, sy + 2, ts - 4, ts - 4);
            break;
        }
      }

      // 网格线(淡)
      ctx.strokeStyle = 'rgba(0,0,0,0.1)';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(sx, sy, ts, ts);
    }
  }

  // 绘制队伍(主角精灵在地图上，带行走动画)
  const walkFrame = Math.floor(Date.now() / 200) % 2;
  const bounceY = walkFrame * 1; // 简单上下弹跳模拟行走
  const px = GameState.playerX * ts - offsetX;
  const py = GameState.playerY * ts - offsetY - bounceY;
  drawSprite('hero', px - 8, py - 12, 2);

  // 队伍跟随指示(两人跟在后面)
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(px - 12, py + 5, 3, 3);
  ctx.fillRect(px + 14, py + 5, 3, 3);

  // HUD信息
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, GAME_CONST.CANVAS_W, 28);

  drawPixelText(`${zone.name}  |  位置:(${GameState.playerX},${GameState.playerY})`, 10, 5, '#e8d5b7', 1);
  drawPixelText(`遇敌步数:${GameState.encounterSteps}/${GameState.encounterThreshold}`, 400, 5, '#c0a060', 1);
  drawPixelText('[方向键移动] [I]背包 [ESC]回城镇', 10, 18, '#8a8a8a', 1);

  // 遇敌进度条
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(400, 18, 150, 8);
  const encounterPct = GameState.encounterSteps / GameState.encounterThreshold;
  ctx.fillStyle = encounterPct > 0.7 ? '#f04040' : '#c0a040';
  ctx.fillRect(401, 19, 148 * encounterPct, 6);

  // 可通行区域指示
  if (isOnExit()) {
    drawPixelTextCenter('按空格键返回城镇', 560, '#f0c040', 2);
  }

  // 粒子效果
  drawParticles();
  // 天气效果
  updateWeather();
  renderWeather();
  // 委托追踪HUD
  renderQuestTracker();
}

function isOnExit() {
  const zone = MAP_DATA[GameState.currentZone];
  if (!zone || !zone.tiles) return false;
  const tile = zone.tiles[GameState.playerY] && zone.tiles[GameState.playerY][GameState.playerX];
  return tile === 5;
}

// 移动玩家
function movePlayer(dx, dy) {
  if (GameState.scene !== 'explore') return;
  if (GameState.combat) return; // 战斗中不能移动

  const zone = MAP_DATA[GameState.currentZone];
  if (!zone) return;

  const nx = GameState.playerX + dx;
  const ny = GameState.playerY + dy;

  // 边界检查
  if (nx < 0 || nx >= zone.width || ny < 0 || ny >= zone.height) return;

  // 碰撞检查(不能走进树和石头)
  const tile = zone.tiles[ny][nx];
  if (tile === 2 || tile === 3) return;

  GameState.playerX = nx;
  GameState.playerY = ny;

  // 前进遇敌计数
  GameState.encounterSteps++;

  // 检查遇敌
  if (GameState.encounterSteps >= GameState.encounterThreshold) {
    const baseRate = GAME_CONST.ENCOUNTER_BASE_RATE;
    const tideMult = GameState.currentTide === 'active' ? 2 : 1;
    const roll = Math.random();

    if (roll < baseRate * tideMult) {
      triggerEncounter();
    }

    // 重置计数器
    GameState.encounterSteps = 0;
    GameState.encounterThreshold = 5 + Math.floor(Math.random() * 10);
  }
}

// 触发遇敌
function triggerEncounter() {
  const zone = MAP_DATA[GameState.currentZone];
  if (!zone) return;

  // 随机选择怪物
  const monsterKey = weightedRandom(zone.monsters, zone.monsterWeights);
  if (!monsterKey) return;

  // 怪物数量(1-3只)
  const count = 1 + Math.floor(Math.random() * 3);

  // 启动战斗
  startCombat(monsterKey, count, zone);
}

function weightedRandom(items, weights) {
  const totalWeight = weights.reduce((s, w) => s + w, 0);
  let roll = Math.random() * totalWeight;
  for (let i = 0; i < items.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return items[i];
  }
  return items[items.length - 1];
}

// 返回城镇
function returnToTown() {
  GameState.currentZone = null;
  GameState.scene = 'town';
  GameState.encounterSteps = 0;
  addMessage('回到了青石镇。');
}

// 探索中显示委托追踪
function renderQuestTracker() {
  if (GameState.activeQuests.length === 0) return;

  const ctx = Renderer.ctx;
  const px = GAME_CONST.CANVAS_W - 210;
  const py = 32;

  // 面板背景
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillRect(px, py, 200, 10 + GameState.activeQuests.length * 58);
  ctx.strokeStyle = '#4a3a2a';
  ctx.lineWidth = 1;
  ctx.strokeRect(px, py, 200, 10 + GameState.activeQuests.length * 58);

  drawPixelText('委托追踪', px + 5, py + 3, '#f0c040', 1);

  let yOff = py + 18;
  for (const quest of GameState.activeQuests) {
    const progress = GameState.questProgress[quest.name] || {};

    // 任务名
    drawPixelText(quest.name, px + 5, yOff, '#e8d5b7', 1);
    yOff += 14;

    // 每个目标的进度
    for (const target of quest.targets) {
      const monsterName = MONSTERS[target.monster] ? MONSTERS[target.monster].name : target.monster;
      const killed = progress[target.monster] || 0;
      const done = killed >= target.count;
      const color = done ? '#80c040' : '#a09070';
      drawPixelText(`${monsterName}: ${killed}/${target.count} ${done ? 'V' : ''}`, px + 10, yOff, color, 1);
      yOff += 12;
    }
    yOff += 4;
  }
}

// 季节瓦片颜色
function getSeasonTileColors(zone) {
  const seasonColors = {
    '春': { grass: '#60a040', path: '#b0a070', tree: '#408030' },
    '夏': { grass: '#50a030', path: '#c0b080', tree: '#307020' },
    '秋': { grass: '#a09030', path: '#c0a060', tree: '#c06020' },
    '冬': { grass: '#d8d8e0', path: '#c8c8d0', tree: '#a0a8b0' },
  };
  return seasonColors[GameState.season] || seasonColors['春'];
}
