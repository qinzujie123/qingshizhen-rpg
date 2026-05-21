/* ===== 青石镇旁观者：艾瑟拉见闻录 - 时间系统 ===== */

// 获取当前季节(每90天一个季节)
function getSeason(day) {
  const seasonIndex = Math.floor(((day - 1) % 360) / GAME_CONST.DAYS_PER_SEASON);
  return SEASONS[seasonIndex];
}

// 获取季节显示名
function getSeasonName(season) {
  const map = { '春': '春天', '夏': '夏天', '秋': '秋天', '冬': '冬天' };
  return map[season] || season;
}

// 获取当前年份(从第1天开始)
function getYear(day) {
  return Math.floor((day - 1) / 360) + 1;
}

// 获取当前季节中的天数(1-90)
function getDayInSeason(day) {
  return ((day - 1) % GAME_CONST.DAYS_PER_SEASON) + 1;
}

// 获取当前节日(如果有)
function getCurrentFestival() {
  for (const fest of FESTIVALS) {
    if (GameState.day >= fest.startDay && GameState.day <= fest.endDay) {
      return fest;
    }
  }
  return null;
}

// 获取魔力潮汐状态
// 返回: null(无) | 'warning'(预警) | 'active'(进行中)
function getTideStatus() {
  const cycleDay = ((GameState.day - 1) % GAME_CONST.MAGIC_TIDE_INTERVAL) + 1;
  const tideStart = GAME_CONST.MAGIC_TIDE_INTERVAL - GAME_CONST.MAGIC_TIDE_DURATION + 1;
  const warningStart = tideStart - GAME_CONST.MAGIC_TIDE_WARNING;

  if (cycleDay >= tideStart) return 'active';
  if (cycleDay >= warningStart) return 'warning';
  return null;
}

// 获取魔力潮汐剩余天数
function getTideDaysLeft() {
  if (getTideStatus() !== 'active') return 0;
  const cycleDay = ((GameState.day - 1) % GAME_CONST.MAGIC_TIDE_INTERVAL) + 1;
  const tideStart = GAME_CONST.MAGIC_TIDE_INTERVAL - GAME_CONST.MAGIC_TIDE_DURATION + 1;
  return GAME_CONST.MAGIC_TIDE_DURATION - (cycleDay - tideStart);
}

// 获取当日天气(基于季节和随机)
function getWeather() {
  const r = Math.random();
  switch (GameState.season) {
    case '春': return r < 0.3 ? '小雨' : r < 0.6 ? '多云' : '晴朗';
    case '夏': return r < 0.2 ? '雷雨' : r < 0.5 ? '多云' : '晴朗';
    case '秋': return r < 0.35 ? '小雨' : r < 0.5 ? '大风' : '晴朗';
    case '冬': return r < 0.3 ? '小雪' : r < 0.5 ? '阴天' : '晴朗';
  }
}

// 推进天数
function advanceDay(days) {
  days = days || 1;
  const oldSeason = GameState.season;
  const oldTide = GameState.currentTide;

  GameState.day += days;
  updateTimeState();

  // 每日重置
  GameState.completedQuestsToday = 0;

  // 检测事件
  if (GameState.currentFestival && GameState.currentFestival.startDay === GameState.day) {
    addMessage(`【节日】${GameState.currentFestival.name}开始了！${GameState.currentFestival.description}`, 'important');
  }
  if (GameState.currentFestival && GameState.currentFestival.endDay === GameState.day) {
    addMessage(`【节日】${GameState.currentFestival.name}结束了，小镇恢复了日常。`, 'important');
  }
  if (GameState.season !== oldSeason) {
    addMessage(`【季节】${getSeasonName(GameState.season)}到了。`, 'important');
  }
  if (GameState.currentTide === 'warning' && oldTide !== 'warning') {
    addMessage('【魔力潮汐预警】天空变成淡紫色，公告栏发布了魔力潮汐预警！3天后魔力潮汐将到来！', 'important');
  }
  if (GameState.currentTide === 'active' && oldTide !== 'active') {
    addMessage('【魔力潮汐】魔力潮汐来临！野外魔物攻防提升50%，公会发布了双倍奖励守护委托！', 'important');
  }
  if (GameState.currentTide === null && oldTide === 'active') {
    addMessage('【魔力潮汐结束】魔力潮汐消退，魔物恢复了正常。小镇恢复了平静。', 'important');
  }

  // 检查传闻更新(每10天)
  checkRumorUpdate();

  // 旅馆休息恢复
  for (const char of GameState.party) {
    char.hp = Math.min(char.maxHp, char.hp + Math.floor(char.maxHp * 0.3));
    char.mp = Math.min(char.maxMp, char.mp + Math.floor(char.maxMp * 0.5));
    // 清除过期buff
    char.buffs = char.buffs.filter(b => b.duration > 0);
  }
}

// 检查并更新传闻
function checkRumorUpdate() {
  const rumorKeys = Object.keys(RUMORS).map(Number).sort((a, b) => a - b);
  for (const startDay of rumorKeys) {
    if (GameState.day >= startDay && !GameState.knownRumors.includes(startDay)) {
      GameState.knownRumors.push(startDay);
      const batch = RUMORS[startDay];
      for (const rumor of batch) {
        addMessage(rumor, 'important');
      }
      break; // 一次只触发一批
    }
  }
}

// 获取当前可用的所有传闻
function getAllAvailableRumors() {
  const result = [];
  for (const startDay of GameState.knownRumors) {
    const batch = RUMORS[startDay];
    if (batch) {
      for (const rumor of batch) {
        result.push({ day: startDay, text: rumor });
      }
    }
  }
  return result;
}

// 获取今日是节日第几天(如果不是节日返回-1)
function getFestivalDay() {
  if (!GameState.currentFestival) return -1;
  return GameState.day - GameState.currentFestival.startDay + 1;
}

// 获取当前场景的季节背景色
function getSeasonBgColor() {
  const colors = {
    '春': '#1a2a10',
    '夏': '#102030',
    '秋': '#2a1a10',
    '冬': '#1a2028',
  };
  return colors[GameState.season] || '#1a1a2e';
}
