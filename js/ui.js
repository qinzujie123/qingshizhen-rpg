/* ===== 青石镇旁观者：艾瑟拉见闻录 - UI交互系统 ===== */

// UI按钮区域定义(用于鼠标点击检测)
const UIButtons = [];

// 清空UI按钮
function clearUIButtons() {
  UIButtons.length = 0;
}

// 注册按钮
function registerButton(id, x, y, w, h, action) {
  UIButtons.push({ id, x, y, w, h, action });
}

// 检测点击
function checkUIClick(mx, my) {
  for (const btn of UIButtons) {
    if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
      if (btn.action) btn.action();
      return btn.id;
    }
  }
  return null;
}

// ==================== 标题画面 ====================
function renderTitleScreen() {
  clearScreen('#1a1a2e');
  const ctx = Renderer.ctx;

  // 背景装饰
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2a2a3e' : '#1a2a2e';
    ctx.fillRect(0, i * 30, GAME_CONST.CANVAS_W, 15);
  }

  // 标题
  drawPixelTextCenter('青石镇旁观者', 80, '#f0c040', 3);
  drawPixelTextCenter('艾瑟拉见闻录', 120, '#d4a84a', 2);

  // 副标题
  drawPixelTextCenter('16位像素复古·佛系休闲回合制RPG', 180, '#8a8a8a', 1);

  // 像素装饰线
  const lineY = 210;
  for (let x = 100; x < 700; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? '#c0a040' : '#4a3a2a';
    ctx.fillRect(x, lineY, 6, 2);
  }

  // 主角三人组精灵
  drawSprite('hero', 300, 250, 4);
  drawSprite('ela', 370, 250, 4);
  drawSprite('seraphina', 440, 250, 4);

  // 角色名
  drawPixelText('主角', 300, 320, '#4060c0', 1);
  drawPixelText('艾拉', 370, 320, '#c04040', 1);
  drawPixelText('塞拉菲娜', 430, 320, '#f0c040', 1);

  // 按钮
  clearUIButtons();
  const btnW = 180, btnH = 35;
  const startX = (GAME_CONST.CANVAS_W - btnW) / 2;

  drawButton(startX, 380, btnW, btnH, '开 始 新 游 戏', false, true);
  registerButton('newgame', startX, 380, btnW, btnH, () => {
    initGameState();
    GameState.scene = 'town';
    addMessage('青石镇的晨光照在你的脸上，又是和平的一天。');
  });

  drawButton(startX, 425, btnW, btnH, '读 取 存 档', false, false);
  registerButton('load', startX, 425, btnW, btnH, () => {
    GameState.scene = 'loadMenu';
  });

  // 版本信息
  drawPixelText('v1.0  |  纯旁观者视角  |  零压力佛系RPG', 180, 560, '#6a6a6a', 1);
}

// ==================== 城镇主界面 ====================
function renderTownScreen() {
  const bgColor = getSeasonBgColor();
  clearScreen(bgColor);

  clearUIButtons();

  // 左侧：城镇像素缩略图
  drawTownThumbnail(20, 30);

  // 右侧：地点菜单
  drawPanel(270, 30, 500, 400, '青 石 镇');

  const locations = [
    { name: '冒险家公会', icon: '⚔', desc: '接取委托·提交任务', action: () => { GameState.scene = 'guild'; } },
    { name: '铁砧武器店', icon: '🔨', desc: '购买武器·防具·修理', action: () => { GameState.scene = 'shop'; } },
    { name: '绿叶药剂店', icon: '🧪', desc: '购买药剂·增益道具', action: () => { GameState.scene = 'potion'; } },
    { name: '醉汉酒馆', icon: '🍺', desc: '吃饭·听传闻·随机事件', action: () => { GameState.scene = 'tavern'; } },
    { name: '温馨旅馆', icon: '🏨', desc: '休息·存档·读档', action: () => { GameState.scene = 'inn'; } },
    { name: '中央广场', icon: '🏛', desc: '公告栏·小贩·节日活动', action: () => { GameState.scene = 'square'; } },
    { name: '外出探索', icon: '🗺', desc: '前往野外探索区域', action: () => { GameState.scene = 'exploreSelect'; } },
  ];

  let yOff = 58;
  for (const loc of locations) {
    const hovered = false; // 简化为不追踪hover状态
    const x = 290, w = 460, h = 36;

    Renderer.ctx.fillStyle = '#2a1a0a';
    Renderer.ctx.fillRect(x, yOff, w, h);
    Renderer.ctx.strokeStyle = '#4a3a2a';
    Renderer.ctx.lineWidth = 1;
    Renderer.ctx.strokeRect(x, yOff, w, h);

    drawPixelText(`${loc.icon} ${loc.name}`, x + 10, yOff + 5, '#f0c040', 1);
    drawPixelText(loc.desc, x + 200, yOff + 5, '#8a8a8a', 1);

    registerButton('loc_' + loc.name, x, yOff, w, h, loc.action);
    yOff += 40;
  }

  // 买房选项(金币达标时显示)
  if (GameState.gold >= GAME_CONST.HOUSE_PRICE && !GameState.flags.housePurchased) {
    const x = 290, w = 460, h = 40;
    Renderer.ctx.fillStyle = '#4a3020';
    Renderer.ctx.fillRect(x, yOff, w, h);
    Renderer.ctx.strokeStyle = '#f0c040';
    Renderer.ctx.lineWidth = 2;
    Renderer.ctx.strokeRect(x, yOff, w, h);
    drawPixelText('买 房 ！攒够10万金币了！', x + 10, yOff + 10, '#f0c040', 1);
    registerButton('buy_house', x, yOff, w, h, () => {
      GameState.scene = 'ending';
    });
  }

  // 底部状态栏
  renderStatusBar();

  // 消息日志
  renderMessageLog();
}

// 绘制城镇缩略图
function drawTownThumbnail(x, y) {
  const ctx = Renderer.ctx;
  const buildings = [
    { tx: 2, ty: 2, tw: 4, th: 3, color: '#8a7a5a', label: '公会' },
    { tx: 8, ty: 2, tw: 3, th: 3, color: '#6a6a6a', label: '武器' },
    { tx: 3, ty: 6, tw: 3, th: 3, color: '#7a8a5a', label: '药剂' },
    { tx: 8, ty: 6, tw: 4, th: 3, color: '#8a6a4a', label: '酒馆' },
    { tx: 2, ty: 10, tw: 5, th: 3, color: '#e8e8e0', label: '旅馆' },
    { tx: 9, ty: 10, tw: 6, th: 3, color: '#a09070', label: '广场' },
  ];

  const tileSize = 18;

  // 草地背景
  ctx.fillStyle = '#4a7a3a';
  ctx.fillRect(x, y, 14 * tileSize, 14 * tileSize);

  // 道路
  ctx.fillStyle = '#9a8a6a';
  ctx.fillRect(x + 6 * tileSize, y, 2 * tileSize, 14 * tileSize);
  ctx.fillRect(x, y + 7 * tileSize, 14 * tileSize, 1 * tileSize);

  // 建筑
  for (const b of buildings) {
    ctx.fillStyle = b.color;
    ctx.fillRect(x + b.tx * tileSize, y + b.ty * tileSize, b.tw * tileSize, b.th * tileSize);
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + b.tx * tileSize, y + b.ty * tileSize, b.tw * tileSize, b.th * tileSize);
    // 标签
    drawPixelText(b.label, x + b.tx * tileSize + 4, y + b.ty * tileSize + 8, '#ffffff', 1);
  }

  // 围墙
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, 14 * tileSize, 14 * tileSize);

  drawPixelText('青石镇', x + 70, y + 14 * tileSize + 5, '#c0a060', 1);
}

// ==================== 状态栏 ====================
function renderStatusBar() {
  const ctx = Renderer.ctx;
  const y = 530;

  ctx.fillStyle = 'rgba(10, 8, 5, 0.85)';
  ctx.fillRect(0, y, GAME_CONST.CANVAS_W, 65);

  // 天数、季节、日期
  const dateStr = `第${GameState.day}天 · ${getSeasonName(GameState.season)} · 第${getYear(GameState.day)}年`;
  drawPixelText(dateStr, 10, y + 5, '#e8d5b7', 1);

  // 节日/潮汐状态
  let specialStr = '';
  if (GameState.currentFestival) {
    specialStr = `【${GameState.currentFestival.name} 第${getFestivalDay()}天】`;
  }
  if (GameState.currentTide === 'warning') {
    specialStr += ' 【魔力潮汐预警】';
  } else if (GameState.currentTide === 'active') {
    specialStr += ' 【魔力潮汐中】';
  }
  if (specialStr) {
    drawPixelText(specialStr, 10, y + 22, '#f0c040', 1);
  }

  // 金币
  drawPixelText(`金币: ${GameState.gold} G`, 500, y + 5, '#f0c040', 1);

  // 队伍简况
  let px = 500;
  for (const char of GameState.party) {
    drawPixelText(`${char.name} Lv.${char.level}`, px, y + 22, '#a09070', 1);
    px += 80;
  }

  // 买房进度
  const pct = Math.min(1, GameState.gold / GAME_CONST.HOUSE_PRICE);
  drawPixelText(`买房进度: ${Math.floor(pct * 100)}%`, 10, y + 42, '#c0a060', 1);
  ctx.fillStyle = '#2a1a0a';
  ctx.fillRect(130, y + 42, 200, 10);
  ctx.fillStyle = '#c0a040';
  ctx.fillRect(130, y + 42, 200 * pct, 10);
  if (pct >= 1) {
    drawPixelText('你可以买房了!', 340, y + 42, '#f0c040', 1);
  }
}

// ==================== 消息日志 ====================
function renderMessageLog() {
  const ctx = Renderer.ctx;
  // 消息显示在画面底部(状态栏遮挡了下部，显示在上方)
  const recentMsgs = GameState.messageLog.slice(-5);

  let y = 440;
  for (const entry of recentMsgs) {
    const color = entry.type === 'important' ? '#f0c040' :
                  entry.type === 'reward' ? '#80c040' :
                  entry.type === 'combat' ? '#f08080' : '#8a8a8a';
    drawPixelText(`[${entry.day}] ${entry.msg}`, 20, y, color, 1);
    y += 14;
  }
}

// ==================== 状态界面 ====================
function renderStatusScreen() {
  clearScreen(getSeasonBgColor());
  drawPanel(20, 20, 760, 510, '角 色 状 态');

  let yBase = 55;
  for (const char of GameState.party) {
    const eff = getEffectiveStats(char);
    const x = 40;

    // 名字等级
    drawPixelText(`${char.name} Lv.${char.level} ${char.title}`, x, yBase, '#f0c040', 2);
    yBase += 25;

    // 经验条
    drawPixelText(`EXP: ${char.exp}/${char.expToNext}`, x, yBase, '#a09070', 1);
    const ctx = Renderer.ctx;
    ctx.fillStyle = '#1a1a0a';
    ctx.fillRect(x + 120, yBase, 150, 8);
    ctx.fillStyle = '#80c040';
    ctx.fillRect(x + 120, yBase, 150 * (char.exp / char.expToNext), 8);
    yBase += 15;

    // 属性
    drawPixelText(`HP:${char.hp}/${char.maxHp}  MP:${char.mp}/${char.maxMp}`, x, yBase, '#e8d5b7', 1);
    drawPixelText(`ATK:${eff.atk}  DEF:${eff.def}  SPD:${eff.spd}`, x + 280, yBase, '#e8d5b7', 1);
    yBase += 15;

    // 装备
    let eqStr = '装备: ';
    for (const slot of ['weapon', 'helmet', 'armor', 'boots']) {
      const eq = char.equipment[slot];
      eqStr += eq ? `${eq.name} ` : '[无] ';
    }
    drawPixelText(eqStr, x, yBase, '#8a8a8a', 1);
    yBase += 15;

    // 技能
    drawPixelText('技能:', x, yBase, '#c0a060', 1);
    let sx = x + 50;
    for (const skill of char.skills) {
      drawPixelText(`${skill.name}(${skill.mpCost}MP)`, sx, yBase, '#d4a84a', 1);
      sx += 130;
    }
    yBase += 25;

    // 分隔线
    ctx.strokeStyle = '#3a2a1a';
    ctx.beginPath();
    ctx.moveTo(x, yBase);
    ctx.lineTo(740, yBase);
    ctx.stroke();
    yBase += 10;
  }

  // 返回按钮
  clearUIButtons();
  drawButton(250, 540, 100, 30, "成就", false, false);
  registerButton("ach_btn", 250, 540, 100, 30, () => {
    GameState.prevScene = "status";
    GameState.scene = "achievements";
  });

  drawButton(400, 540, 100, 30, "返回", false, false);
  registerButton("back", 400, 540, 100, 30, () => {
    GameState.scene = GameState.prevScene;
  });
}

// ==================== 背包界面 ====================
function renderInventoryScreen() {
  clearScreen(getSeasonBgColor());
  drawPanel(20, 20, 760, 510, '背 包');

  let y = 60;
  drawPixelText(`金币: ${GameState.gold} G`, 40, y, '#f0c040', 1);
  y += 25;

  const items = Object.entries(GameState.inventory);
  if (items.length === 0) {
    drawPixelText('背包是空的', 40, y, '#8a8a8a', 1);
  } else {
    for (const [name, count] of items) {
      const itemDef = ITEMS[name];
      const typeStr = itemDef ? (itemDef.type === 'consumable' ? '消耗品' : '材料') : '未知';
      const priceStr = itemDef ? `${itemDef.price}G` : '?';
      drawPixelText(`${name} x${count}  [${typeStr}]  售价:${priceStr}`, 40, y, '#e8d5b7', 1);
      if (itemDef) {
        drawPixelText(itemDef.desc, 420, y, '#8a8a8a', 1);
      }
      y += 20;
      if (y > 480) break;
    }
  }

  clearUIButtons();
  drawButton(250, 540, 100, 30, "成就", false, false);
  registerButton("ach_btn", 250, 540, 100, 30, () => {
    GameState.prevScene = "status";
    GameState.scene = "achievements";
  });

  drawButton(400, 540, 100, 30, "返回", false, false);
  registerButton('back_inv', 350, 540, 100, 30, () => {
    GameState.scene = GameState.prevScene;
  });
}

// ==================== 成就界面 ====================
function renderAchievementScreen() {
  clearScreen(getSeasonBgColor());
  drawPanel(20, 20, 760, 510, '成 就 系 统');

  const achievements = getAchievementProgress();
  const unlocked = achievements.filter(a => a.unlocked);
  const locked = achievements.filter(a => !a.unlocked);

  drawPixelText(`已解锁: ${unlocked.length} / ${achievements.length}`, 40, 60, '#f0c040', 1);

  let y = 90;
  // 已解锁成就
  if (unlocked.length > 0) {
    drawPixelText('--- 已解锁 ---', 40, y, '#80c040', 1);
    y += 20;
    for (const ach of unlocked) {
      const ctx = Renderer.ctx;
      ctx.fillStyle = '#1a2a0a';
      ctx.fillRect(40, y, 700, 22);
      ctx.strokeStyle = '#80c040';
      ctx.lineWidth = 1;
      ctx.strokeRect(40, y, 700, 22);
      drawPixelText(`[${ach.icon}] ${ach.name}`, 50, y + 5, '#80c040', 1);
      drawPixelText(ach.desc, 250, y + 5, '#a09070', 1);
      y += 28;
    }
    y += 10;
  }

  // 未解锁成就
  if (locked.length > 0) {
    drawPixelText('--- 未解锁 ---', 40, y, '#6a6a6a', 1);
    y += 20;
    for (const ach of locked) {
      drawPixelText(`[${ach.icon}] ${ach.name}`, 50, y, '#4a4a4a', 1);
      drawPixelText(ach.desc, 250, y, '#3a3a3a', 1);
      y += 24;
    }
  }

  clearUIButtons();
  drawButton(250, 540, 100, 30, "成就", false, false);
  registerButton("ach_btn", 250, 540, 100, 30, () => {
    GameState.prevScene = "status";
    GameState.scene = "achievements";
  });

  drawButton(400, 540, 100, 30, "返回", false, false);
  registerButton('ach_back', 350, 540, 100, 30, () => {
    GameState.scene = GameState.prevScene;
  });
}
