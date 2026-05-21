/* ===== 青石镇旁观者：艾瑟拉见闻录 - 游戏状态管理 ===== */

// 全局游戏状态
const GameState = {
  // 时间
  day: 1,
  season: '春',

  // 场景
  scene: 'title',        // title | town | guild | shop | potion | tavern | inn | square | explore | combat | status
  prevScene: 'town',

  // 经济
  gold: 500,

  // 队伍
  party: [],

  // 背包 { itemName: count }
  inventory: {},

  // 委托
  activeQuests: [],     // 当前接取的委托
  questProgress: {},    // { questName: { monsterType: killedCount } }
  completedQuestsToday: 0,

  // 传闻记录
  knownRumors: [],
  rumorDayIndex: 0,

  // 探索
  currentZone: null,
  playerX: 15,
  playerY: 10,
  encounterSteps: 0,
  encounterThreshold: 8,

  // 战斗
  combat: null,         // 战斗状态对象，非null表示正在战斗

  // 标记
  flags: {},
  messageLog: [],

  // 节日/潮汐缓存
  currentFestival: null,
  currentTide: null,    // null | 'warning' | 'active'
  tideDaysLeft: 0,
};

// 初始化游戏状态
function initGameState() {
  // 深拷贝角色数据
  GameState.party = [
    createCharacter('hero'),
    createCharacter('ela'),
    createCharacter('seraphina'),
  ];

  GameState.day = 1;
  GameState.season = '春';
  GameState.scene = 'title';
  GameState.gold = 500;
  GameState.inventory = {
    '小回复药': 3,
    '小魔力药': 2,
  };
  GameState.activeQuests = [];
  GameState.questProgress = {};
  GameState.completedQuestsToday = 0;
  GameState.knownRumors = [];
  GameState.rumorDayIndex = 0;
  GameState.currentZone = null;
  GameState.playerX = 15;
  GameState.playerY = 10;
  GameState.encounterSteps = 0;
  GameState.encounterThreshold = 8;
  GameState.combat = null;
  GameState.flags = {};
  GameState.messageLog = [];
  GameState.currentFestival = null;
  GameState.currentTide = null;
  GameState.tideDaysLeft = 0;

  updateTimeState();
  addMessage('欢迎来到艾瑟拉大陆！你是从21世纪穿越来的程序员，在青石镇开始了新生活。');
  addMessage('艾拉·星火和塞拉菲娜·圣光陪伴在你身边，你们的目标是攒够10万金币买房养老。');
}

function createCharacter(key) {
  const template = CHARACTERS[key];
  return {
    key: key,
    name: template.name,
    title: template.title,
    level: template.level,
    exp: template.exp,
    expToNext: template.expToNext,
    hp: template.hp,
    maxHp: template.maxHp,
    mp: template.mp,
    maxMp: template.maxMp,
    atk: template.atk,
    def: template.def,
    spd: template.spd,
    skills: template.skills.map(s => ({ ...s })),
    equipment: { ...template.equipment },
    growth: { ...template.growth },
    spriteColors: { ...template.spriteColors },
    id: key === 'hero' ? 0 : key === 'ela' ? 1 : 2,
    buffs: [],        // { stat, value, duration }
    shield: 0,
    alive: true,
  };
}

// 计算角色实际属性(含装备加成)
function getEffectiveStats(char) {
  let atk = char.atk, def = char.def, spd = char.spd,
      maxHp = char.maxHp, maxMp = char.maxMp;

  // 装备加成
  for (const slot of ['weapon', 'helmet', 'armor', 'boots']) {
    const eq = char.equipment[slot];
    if (eq) {
      atk += eq.atk || 0;
      def += eq.def || 0;
      spd += eq.spd || 0;
      maxHp += eq.hp || 0;
      maxMp += eq.mp || 0;
    }
  }

  // Buff加成
  for (const buff of char.buffs) {
    if (buff.stat === 'atk') atk = Math.floor(atk * (1 + buff.value));
    if (buff.stat === 'def') def = Math.floor(def * (1 + buff.value));
    if (buff.stat === 'spd') spd = Math.floor(spd * (1 + buff.value));
  }

  return { atk, def, spd, maxHp, maxMp };
}

// 角色获得经验
function gainExp(char, amount) {
  char.exp += amount;
  while (char.exp >= char.expToNext && char.level < GAME_CONST.MAX_LEVEL) {
    char.exp -= char.expToNext;
    levelUp(char);
  }
}

function levelUp(char) {
  char.level++;
  char.maxHp += char.growth.hp;
  char.hp = char.maxHp;
  char.maxMp += char.growth.mp;
  char.mp = char.maxMp;
  char.atk += char.growth.atk;
  char.def += char.growth.def;
  char.spd += char.growth.spd;
  char.expToNext = Math.floor(char.expToNext * 1.3);
  addMessage(`${char.name} 升到了 ${char.level} 级！`, 'reward');
  sfxLevelUp();
}

// 添加消息到日志
function addMessage(msg, type) {
  GameState.messageLog.push({ msg, type: type || '', day: GameState.day });
  if (GameState.messageLog.length > 50) {
    GameState.messageLog.shift();
  }
}

// 获取背包中物品数量
function getItemCount(itemName) {
  return GameState.inventory[itemName] || 0;
}

// 添加物品
function addItem(itemName, count) {
  GameState.inventory[itemName] = (GameState.inventory[itemName] || 0) + count;
  addMessage(`获得了 ${itemName} x${count}`, 'reward');
}

// 移除物品
function removeItem(itemName, count) {
  if ((GameState.inventory[itemName] || 0) >= count) {
    GameState.inventory[itemName] -= count;
    if (GameState.inventory[itemName] <= 0) {
      delete GameState.inventory[itemName];
    }
    return true;
  }
  return false;
}

// 更新时间和相关状态
function updateTimeState() {
  GameState.season = getSeason(GameState.day);
  GameState.currentFestival = getCurrentFestival();
  GameState.currentTide = getTideStatus();
}

// 获取NPC对话(带轮换和节日/潮汐变体)
function getNPCGreeting(npcKey) {
  const npc = NPC_DIALOGUES[npcKey];
  if (!npc) return '欢迎！';

  // 潮汐期间有特殊对话
  if (GameState.currentTide === 'active' && npc.tide) {
    return npc.tide;
  }
  if (GameState.currentTide === 'warning' && npc.tide) {
    if (Math.random() < 0.5) return npc.tide;
  }

  // 节日期间有特殊对话
  if (GameState.currentFestival && npc.festival && npc.festival[GameState.currentFestival.name]) {
    if (Math.random() < 0.5) return npc.festival[GameState.currentFestival.name];
  }

  // 日常轮换对话
  const greets = npc.greets || [npc.greet];
  return greets[GameState.day % greets.length];
}

// ==================== 成就系统 ====================
function checkAchievements() {
  if (!GameState.flags.unlockedAchievements) {
    GameState.flags.unlockedAchievements = [];
  }
  const unlocked = GameState.flags.unlockedAchievements;

  for (const ach of ACHIEVEMENTS) {
    if (!unlocked.includes(ach.id) && ach.check()) {
      unlocked.push(ach.id);
      addMessage(`🏆 成就解锁: ${ach.name} - ${ach.desc}`, 'reward');
      sfxLevelUp();
    }
  }
}

function getUnlockedAchievements() {
  return GameState.flags.unlockedAchievements || [];
}

function getAchievementProgress() {
  const unlocked = getUnlockedAchievements();
  return ACHIEVEMENTS.map(a => ({
    ...a,
    unlocked: unlocked.includes(a.id)
  }));
}
