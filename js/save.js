/* ===== 青石镇旁观者：艾瑟拉见闻录 - 存档系统 ===== */

const SAVE_PREFIX = 'qszSave_';

// 序列化游戏状态
function serializeGameState() {
  return JSON.stringify({
    day: GameState.day,
    gold: GameState.gold,
    party: GameState.party.map(c => ({
      id: c.id,
      key: c.key,
      name: c.name,
      title: c.title,
      level: c.level,
      exp: c.exp,
      expToNext: c.expToNext,
      hp: c.hp,
      maxHp: c.maxHp,
      mp: c.mp,
      maxMp: c.maxMp,
      atk: c.atk,
      def: c.def,
      spd: c.spd,
      skills: c.skills,
      equipment: c.equipment,
      growth: c.growth,
      spriteColors: c.spriteColors,
      buffs: c.buffs,
      shield: c.shield,
      alive: c.alive,
    })),
    inventory: GameState.inventory,
    activeQuests: GameState.activeQuests,
    questProgress: GameState.questProgress,
    completedQuestsToday: GameState.completedQuestsToday,
    knownRumors: GameState.knownRumors,
    flags: GameState.flags,
  });
}

// 反序列化并恢复游戏状态
function deserializeGameState(json) {
  const data = JSON.parse(json);
  if (!data || !data.party) return false;

  GameState.day = data.day || 1;
  GameState.gold = data.gold || 500;
  GameState.party = data.party.map(c => ({
    id: c.id !== undefined ? c.id : (c.key === 'hero' ? 0 : c.key === 'ela' ? 1 : 2),
    key: c.key,
    name: c.name,
    title: c.title,
    level: c.level,
    exp: c.exp,
    expToNext: c.expToNext,
    hp: c.hp,
    maxHp: c.maxHp,
    mp: c.mp,
    maxMp: c.maxMp,
    atk: c.atk,
    def: c.def,
    spd: c.spd,
    skills: c.skills,
    equipment: c.equipment || { weapon: null, helmet: null, armor: null, boots: null },
    growth: c.growth,
    spriteColors: c.spriteColors,
    buffs: c.buffs || [],
    shield: c.shield || 0,
    alive: c.alive !== false,
  }));
  GameState.inventory = data.inventory || {};
  GameState.activeQuests = data.activeQuests || [];
  GameState.questProgress = data.questProgress || {};
  GameState.completedQuestsToday = data.completedQuestsToday || 0;
  GameState.knownRumors = data.knownRumors || [];
  GameState.flags = data.flags || {};

  // 重置运行时状态
  GameState.scene = 'town';
  GameState.prevScene = 'town';
  GameState.currentZone = null;
  GameState.playerX = 15;
  GameState.playerY = 10;
  GameState.encounterSteps = 0;
  GameState.encounterThreshold = 8;
  GameState.combat = null;
  GameState.messageLog = [];
  GameState.rumorDayIndex = 0;

  updateTimeState();
  addMessage('存档读取成功！欢迎回来。');

  return true;
}

// 保存游戏
function saveGame(slot) {
  try {
    const data = serializeGameState();
    localStorage.setItem(SAVE_PREFIX + slot, data);
    return true;
  } catch (e) {
    addMessage('保存失败！可能是浏览器存储已满。');
    return false;
  }
}

// 读取存档数据(不恢复状态，仅查看)
function loadGameData(slot) {
  try {
    const json = localStorage.getItem(SAVE_PREFIX + slot);
    if (!json) return null;
    return JSON.parse(json);
  } catch (e) {
    return null;
  }
}

// 读取游戏(恢复状态)
function loadGame(slot) {
  try {
    const json = localStorage.getItem(SAVE_PREFIX + slot);
    if (!json) {
      addMessage('存档不存在！');
      return false;
    }
    return deserializeGameState(json);
  } catch (e) {
    addMessage('读取存档失败！存档可能已损坏。');
    return false;
  }
}

// 删除存档
function deleteSave(slot) {
  localStorage.removeItem(SAVE_PREFIX + slot);
}

// 获取所有存档信息
function getAllSaveInfo() {
  const saves = [];
  for (let i = 1; i <= GAME_CONST.MAX_SAVE_SLOTS; i++) {
    const data = loadGameData(i);
    saves.push({
      slot: i,
      exists: !!data,
      day: data ? data.day : 0,
      gold: data ? data.gold : 0,
      levels: data ? data.party.map(c => c.level).join('/') : '',
    });
  }
  return saves;
}

// ==================== 读档菜单界面 ====================
function renderLoadMenuScreen() {
  clearScreen('#1a1a2e');

  drawPanel(100, 50, 600, 400, '读 取 存 档');
  clearUIButtons();

  const saves = getAllSaveInfo();
  let y = 100;

  for (const save of saves) {
    if (save.exists) {
      drawPixelText(`存档${save.slot}: 第${save.day}天 | 等级${save.levels} | ${save.gold}G`, 140, y, '#e8d5b7', 1);
      drawButton(500, y - 3, 80, 22, '读取', false, true);
      registerButton('loadslot_' + save.slot, 500, y - 3, 80, 22, () => {
        if (loadGame(save.slot)) {
          GameState.scene = 'town';
        }
      });
      drawButton(590, y - 3, 80, 22, '删除', false, false);
      registerButton('delslot_' + save.slot, 590, y - 3, 80, 22, () => {
        deleteSave(save.slot);
        // 刷新
        GameState.scene = 'loadMenu';
      });
    } else {
      drawPixelText(`存档${save.slot}: --- 空槽位 ---`, 140, y, '#6a6a6a', 1);
    }
    y += 30;
  }

  drawButton(350, 470, 100, 30, '返回标题', false, false);
  registerButton('load_back', 350, 470, 100, 30, () => {
    GameState.scene = 'title';
  });
}
