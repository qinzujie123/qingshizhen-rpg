/* ===== 青石镇旁观者：艾瑟拉见闻录 - 主循环 ===== */

// 加载进度
let loadProgress = 0;
let loadTotal = 0;

// ==================== 初始化 ====================
function init() {
  initRenderer();
  initSound();
  loadSFXData();
  initBGM();

  // 初始化游戏状态
  GameState.scene = 'loading';
  GameState.party = [
    createCharacter('hero'),
    createCharacter('ela'),
    createCharacter('seraphina'),
  ];
  updateTimeState();
  GameState.messageLog = [];

  // 预加载素材
  preloadAssets(
    (loaded, total, key) => {
      loadProgress = loaded;
      loadTotal = total;
    },
    () => {
      // 加载完成，显示标题
      GameState.scene = 'title';
      GameState.messageLog = [
        { msg: '欢迎来到艾瑟拉大陆！', type: 'important', day: 1 },
        { msg: '目标是攒够10万金币，在青石镇买一栋大房子。', type: '', day: 1 },
      ];
    }
  );

  // 事件监听
  setupEventListeners();

  // 开始主循环
  updateBGMForScene();
  requestAnimationFrame(gameLoop);
}

// ==================== 事件监听 ====================
function setupEventListeners() {
  const canvas = Renderer.canvas;

  // 鼠标点击
  canvas.addEventListener('click', (e) => {
    resumeAudio(); // 浏览器要求用户交互后才能播放声音
    const rect = canvas.getBoundingClientRect();
    const scaleX = GAME_CONST.CANVAS_W / rect.width;
    const scaleY = GAME_CONST.CANVAS_H / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    handleClick(mx, my);
  });

  // 键盘操作
  document.addEventListener('keydown', (e) => {
    handleKeyDown(e);
  });
}

// ==================== 点击处理 ====================
function handleClick(mx, my) {
  // 战斗中的点击(选目标)
  if (GameState.scene === 'combat' && GameState.combat) {
    if (handleCombatClick(mx, my)) return;
  }

  // UI按钮
  checkUIClick(mx, my);
}

// ==================== 键盘处理 ====================
function handleKeyDown(e) {
  // 探索模式下的移动
  if (GameState.scene === 'explore' && !GameState.combat) {
    switch (e.key) {
      case 'ArrowUp': case 'w': case 'W':
        e.preventDefault();
        movePlayer(0, -1);
        break;
      case 'ArrowDown': case 's': case 'S':
        e.preventDefault();
        movePlayer(0, 1);
        break;
      case 'ArrowLeft': case 'a': case 'A':
        e.preventDefault();
        movePlayer(-1, 0);
        break;
      case 'ArrowRight': case 'd': case 'D':
        e.preventDefault();
        movePlayer(1, 0);
        break;
      case 'Escape':
        e.preventDefault();
        returnToTown();
        break;
      case ' ':
        e.preventDefault();
        if (isOnExit()) {
          advanceDay(1);
          returnToTown();
        }
        break;
      case 'i': case 'I':
        e.preventDefault();
        GameState.prevScene = 'explore';
        GameState.scene = 'inventory';
        break;
    }
  }

  // 战斗中的快捷键
  if (GameState.scene === 'combat' && GameState.combat) {
    if (e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      toggleAutoMode();
    }
  }

  // 全局快捷键
  if (e.key === 'Escape' && GameState.scene !== 'explore' && GameState.scene !== 'title' && GameState.scene !== 'combat') {
    e.preventDefault();
    if (GameState.scene === 'status' || GameState.scene === 'inventory') {
      GameState.scene = GameState.prevScene;
    } else {
      GameState.scene = 'town';
    }
  }

  if (e.key === 'c' || e.key === 'C') {
    e.preventDefault();
    if (GameState.scene === 'town') {
      GameState.prevScene = 'town';
      GameState.scene = 'status';
    }
  }

  if (e.key === 'i' || e.key === 'I') {
    e.preventDefault();
    if (GameState.scene === 'town') {
      GameState.prevScene = 'town';
      GameState.scene = 'inventory';
    }
  }

  if (e.key === 'q' || e.key === 'Q') {
    e.preventDefault();
    if (GameState.scene === 'town' || GameState.scene === 'status' || GameState.scene === 'inventory') {
      GameState.prevScene = GameState.scene;
      GameState.scene = 'achievements';
    }
  }
}

// ==================== 主游戏循环 ====================
function gameLoop() {
  const wasShaking = Renderer.screenShake > 0;
  if (wasShaking) applyScreenShake();

  // 根据场景渲染
  switch (GameState.scene) {
    case 'title':
      renderTitleScreen();
      break;
    case 'town':
      renderTownScreen();
      break;
    case 'guild':
      renderGuildScreen();
      break;
    case 'shop':
      renderShopScreen();
      break;
    case 'potion':
      renderPotionScreen();
      break;
    case 'tavern':
      renderTavernScreen();
      break;
    case 'inn':
      renderInnScreen();
      break;
    case 'square':
      renderSquareScreen();
      break;
    case 'exploreSelect':
      renderExploreSelectScreen();
      break;
    case 'explore':
      renderExploreScreen();
      break;
    case 'combat':
      renderCombatScreen();
      advanceCombat();
      break;
    case 'status':
      renderStatusScreen();
      break;
      case 'achievements':
        renderAchievementScreen();
        break;
    case 'inventory':
      renderInventoryScreen();
      break;
    case 'loadMenu':
      renderLoadMenuScreen();
      break;
    case 'loading':
      renderLoadingScreen();
      break;
    case 'ending':
      renderEndingScreen();
      break;
    default:
      clearScreen('#1a1a2e');
      drawPixelTextCenter('场景未找到: ' + GameState.scene, 280, '#f04040', 2);
      break;
  }

  if (wasShaking) endScreenShake();

  // 更新粒子
  checkAchievements();
  updateParticles();

  updateBGMForScene();
  requestAnimationFrame(gameLoop);
}

// ==================== 加载画面 ====================
function renderLoadingScreen() {
  clearScreen('#1a1a2e');
  drawPixelTextCenter('青石镇旁观者', 200, '#f0c040', 3);
  drawPixelTextCenter('素材加载中...', 260, '#d4a84a', 2);

  const barW = 400, barH = 20;
  const barX = (GAME_CONST.CANVAS_W - barW) / 2;
  const barY = 300;
  const pct = loadTotal > 0 ? loadProgress / loadTotal : 0;

  // 进度条背景
  const ctx = Renderer.ctx;
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.strokeStyle = '#4a3a2a';
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, barY, barW, barH);

  // 进度条填充
  ctx.fillStyle = '#40a040';
  ctx.fillRect(barX + 2, barY + 2, (barW - 4) * pct, barH - 4);

  drawPixelTextCenter(`${loadProgress} / ${loadTotal}`, 335, '#e8d5b7', 1);
}

// ==================== 结局画面 ====================
function renderEndingScreen() {
  clearScreen('#1a1a2e');
  const ctx = Renderer.ctx;

  // 星空背景
  for (let i = 0; i < 80; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#f0c040' : i % 3 === 1 ? '#e8e8f0' : '#6080c0';
    const sx = (i * 97 + 13) % GAME_CONST.CANVAS_W;
    const sy = (i * 73 + 31) % 400;
    ctx.fillRect(sx, sy, 2, 2);
  }

  // 房子(简单像素画)
  const hx = 340, hy = 280;
  ctx.fillStyle = '#8a6a4a';
  ctx.fillRect(hx, hy, 120, 90);
  ctx.fillStyle = '#a07040';
  ctx.fillRect(hx - 10, hy, 140, 15);
  ctx.fillStyle = '#c0a040';
  ctx.fillRect(hx + 45, hy + 30, 30, 30);
  ctx.fillStyle = '#604020';
  ctx.fillRect(hx + 25, hy + 55, 25, 35);

  drawPixelTextCenter('结 局', 100, '#f0c040', 3);
  drawPixelTextCenter('终于买房了！', 160, '#d4a84a', 2);

  drawPixelTextCenter(`${GameState.party[0].name}和${GameState.party[1].name}、${GameState.party[2].name}`, 350, '#e8d5b7', 1);
  drawPixelTextCenter(`在青石镇买下了属于他们的房子。`, 370, '#e8d5b7', 1);
  drawPixelTextCenter(`第${GameState.day}天  |  金币剩余: ${GameState.gold - GAME_CONST.HOUSE_PRICE}G`, 400, '#c0a060', 1);
  drawPixelTextCenter('从此过上了平静幸福的生活。', 430, '#e8d5b7', 1);

  drawPixelTextCenter('--- 青石镇旁观者：艾瑟拉见闻录 ---', 480, '#8a8a8a', 1);
  drawPixelTextCenter('感谢游玩！', 510, '#f0c040', 2);

  clearUIButtons();
  drawButton(300, 550, 200, 30, '返回标题画面', false, true);
  registerButton('ending_return', 300, 550, 200, 30, () => {
    GameState.flags.housePurchased = true;
    GameState.gold -= GAME_CONST.HOUSE_PRICE;
    GameState.scene = 'title';
  });
}

// ==================== 启动 ====================
// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', () => {
  init();
});
