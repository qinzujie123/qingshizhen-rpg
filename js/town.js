/* ===== 青石镇旁观者：艾瑟拉见闻录 - 城镇交互系统 ===== */

// ==================== 冒险家公会 ====================
function renderGuildScreen() {
  clearScreen(getSeasonBgColor());
  drawPanel(20, 20, 760, 510, '冒 险 家 公 会');

  clearUIButtons();

  // NPC问候
  const tideActive = GameState.currentTide === 'active';
  drawPixelText(`会长马库斯: "${getNPCGreeting('marcus')}"`, 40, 60, '#f0c040', 1);
  if (tideActive) {
    drawPixelText('【魔力潮汐期间，守护委托奖励翻倍！】', 40, 80, '#ff6040', 1);
  }

  // 生成今日委托
  const quests = generateTodayQuests();
  let y = 100;

  drawPixelText('--- 今日委托 ---', 40, y, '#d4a84a', 1);
  y += 22;

  for (const quest of quests) {
    const isActive = GameState.activeQuests.find(q => q.name === quest.name);
    const statusStr = isActive ? '[进行中]' : '[可接取]';
    const color = isActive ? '#80c040' : '#e8d5b7';

    drawPixelText(`${statusStr} ${quest.name} (${quest.tier}级)`, 40, y, color, 1);
    drawPixelText(`目标: ${quest.desc}`, 60, y + 16, '#a09070', 1);
    drawPixelText(`奖励: ${quest.reward}G + ${quest.expBonus}额外EXP`, 500, y, '#f0c040', 1);

    if (!isActive) {
      drawButton(500, y + 12, 80, 22, '接取', false, true);
      registerButton('accept_' + quest.name, 500, y + 12, 80, 22, () => acceptQuest(quest));
    }

    y += 42;
    if (y > 480) break;
  }

  // 返回按钮
  drawButton(350, 540, 100, 30, '返回城镇', false, false);
  registerButton('guild_back', 350, 540, 100, 30, () => {
    GameState.prevScene = 'guild';
    GameState.scene = 'town';
  });
}

function generateTodayQuests() {
  const quests = [];
  const tideActive = GameState.currentTide === 'active';

  // 根据天数决定可用难度
  const availableTiers = getAvailableTiers();

  // 选择3个委托
  let attempts = 0;
  while (quests.length < GAME_CONST.DAILY_QUEST_COUNT && attempts < 50) {
    attempts++;
    const tier = availableTiers[Math.floor(Math.random() * availableTiers.length)];
    const templates = QUEST_TEMPLATES[tier];
    if (!templates || templates.length === 0) continue;
    const template = templates[Math.floor(Math.random() * templates.length)];
    // 避免重复
    if (quests.find(q => q.name === template.name)) continue;
    quests.push({ ...template, tier: tier });
  }

  // 魔力潮汐时额外添加2个守护委托
  if (tideActive && quests.length >= 3) {
    for (const tq of TIDE_QUESTS) {
      if (!quests.find(q => q.name === tq.name)) {
        quests.push({
          ...tq,
          tier: 'C',
          reward: tq.doubleReward ? tq.reward * 2 : tq.reward,
        });
      }
    }
  }

  return quests;
}

function getAvailableTiers() {
  const tiers = [];
  const avgLevel = GameState.party.reduce((s, c) => s + c.level, 0) / GameState.party.length;
  if (avgLevel >= 1) tiers.push('F');
  if (avgLevel >= 3) tiers.push('E');
  if (avgLevel >= 7) tiers.push('D');
  if (avgLevel >= 12) tiers.push('C');
  if (avgLevel >= 20) tiers.push('B');
  if (avgLevel >= 30) tiers.push('A');
  return tiers.length === 0 ? ['F'] : tiers;
}

function acceptQuest(quest) {
  if (GameState.activeQuests.length >= 5) {
    addMessage('你已经接了太多委托了，先完成一些吧。');
    return;
  }
  if (GameState.activeQuests.find(q => q.name === quest.name)) {
    addMessage('这个委托已经接过了。');
    return;
  }
  GameState.activeQuests.push(quest);
  // 初始化进度
  if (!GameState.questProgress[quest.name]) {
    GameState.questProgress[quest.name] = {};
  }
  addMessage(`接取了委托: ${quest.name}`, 'reward');
}

// ==================== 武器店 ====================
function renderShopScreen() {
  clearScreen(getSeasonBgColor());
  drawPanel(20, 20, 760, 510, '铁 砧 武 器 店');

  clearUIButtons();

  drawPixelText(`矮人铁匠格鲁尔: "${getNPCGreeting('grul')}"`, 40, 60, '#d4a060', 1);

  const discount = (GameState.currentFestival && GameState.currentFestival.effects.weaponDiscount) ? 0.8 : 1.0;
  if (discount < 1) {
    drawPixelText('【节日特惠！全部装备8折！】', 40, 78, '#f0c040', 1);
  }

  // 装备分类标签
  let y = 90;
  const categories = [
    { name: '武器', items: EQUIPMENT.weapons, slot: 'weapon' },
    { name: '头盔', items: EQUIPMENT.helmets, slot: 'helmet' },
    { name: '铠甲', items: EQUIPMENT.armors, slot: 'armor' },
    { name: '靴子', items: EQUIPMENT.boots, slot: 'boots' },
  ];

  for (const cat of categories) {
    drawPixelText(`【${cat.name}】`, 40, y, '#d4a84a', 1);
    y += 20;
    // 显示前4个(根据队伍等级解锁)
      const availableItems = getAvailableEquipment(cat.items);
      for (const eq of availableItems.slice(0, 4)) {
        const price = Math.floor(eq.price * discount);
        const qualityColor = { white: '#e8e8e8', green: '#40c040', blue: '#4080f0', purple: '#c040f0', orange: '#f0a040' }[eq.quality] || '#e8e8e8';
        drawPixelText(`${eq.name}`, 50, y, qualityColor, 1);
        drawPixelText(`ATK+${eq.atk} DEF+${eq.def} HP+${eq.hp} MP+${eq.mp} SPD+${eq.spd}`, 180, y, '#a09070', 1);
        drawPixelText(`${price}G`, 500, y, '#f0c040', 1);

        drawButton(560, y - 3, 60, 18, '购买', false, true);
        registerButton('buy_' + eq.id, 560, y - 3, 60, 18, () => buyEquipment(eq, price));
        y += 16;

        // 装备对比：显示各角色当前装备和属性差
        for (const char of GameState.party) {
          const curEq = char.equipment[cat.slot];
          if (curEq) {
            const dAtk = (eq.atk||0) - (curEq.atk||0);
            const dDef = (eq.def||0) - (curEq.def||0);
            const dHp = (eq.hp||0) - (curEq.hp||0);
            const dMp = (eq.mp||0) - (curEq.mp||0);
            const dSpd = (eq.spd||0) - (curEq.spd||0);
            const totalDelta = dAtk + dDef + dHp + dMp + dSpd;
            if (totalDelta > 0) {
              const deltaStrs = [];
              if (dAtk!==0) deltaStrs.push(`ATK${dAtk>0?'+':''}${dAtk}`);
              if (dDef!==0) deltaStrs.push(`DEF${dDef>0?'+':''}${dDef}`);
              if (dHp!==0) deltaStrs.push(`HP${dHp>0?'+':''}${dHp}`);
              if (dMp!==0) deltaStrs.push(`MP${dMp>0?'+':''}${dMp}`);
              if (dSpd!==0) deltaStrs.push(`SPD${dSpd>0?'+':''}${dSpd}`);
              drawPixelText(`${char.name}: ${curEq.name} -> ${deltaStrs.join(' ')}`, 55, y, '#80c040', 1);
            } else if (totalDelta === 0) {
              drawPixelText(`${char.name}: ${curEq.name} (属性相同)`, 55, y, '#8a8a8a', 1);
            }
          } else {
            drawPixelText(`${char.name}: [空] -> 新装备!`, 55, y, '#f0c040', 1);
          }
          y += 12;
        }
        y += 4;
      }
    }
    y += 8;
    if (y > 480) break;
  }

  // 返回按钮
  drawButton(350, 540, 100, 30, '返回城镇', false, false);
  registerButton('shop_back', 350, 540, 100, 30, () => {
    GameState.prevScene = 'shop';
    GameState.scene = 'town';
  });
}

function getAvailableEquipment(items) {
  const avgLevel = GameState.party.reduce((s, c) => s + c.level, 0) / GameState.party.length;
  // 根据队伍等级解锁装备
  const tierMap = { 'F': 1, 'D': 5, 'C': 10, 'B': 18, 'A': 30 };
  return items.filter(eq => avgLevel >= (tierMap[eq.tier] || 1));
}

function buyEquipment(eq, price) {
  if (GameState.gold < price) {
    addMessage('金币不够！');
    return;
  }
  GameState.gold -= price;
  // 自动装备到第一个同类型空槽位或替换
  for (const char of GameState.party) {
    if (!char.equipment[eq.slot] || char.equipment[eq.slot].quality === 'white') {
      // 把旧装备放入背包
      if (char.equipment[eq.slot]) {
        addItem(char.equipment[eq.slot].name, 1);
      }
      char.equipment[eq.slot] = eq;
      addMessage(`${char.name} 装备了 ${eq.name}！`, 'reward');
      return;
    }
  }
  // 如果所有角色都有了，放入背包
  addItem(eq.name, 1);
  addMessage(`购买了 ${eq.name}，已放入背包。`, 'reward');
}

// ==================== 药剂店 ====================
function renderPotionScreen() {
  clearScreen(getSeasonBgColor());
  drawPanel(20, 20, 760, 510, '绿 叶 药 剂 店');

  clearUIButtons();

  drawPixelText(`药剂师艾莉亚: "${getNPCGreeting('elia')}"`, 40, 60, '#80c060', 1);

  const discount = (GameState.currentFestival && GameState.currentFestival.effects.potionDiscount) ? 0.7 : 1.0;
  if (discount < 1) {
    drawPixelText('【星光节特惠！全部药剂7折！】', 40, 78, '#f0c040', 1);
  }
  if (GameState.currentTide === 'active') {
    drawPixelText('【魔力潮汐期间，小回复药免费提供！】', 40, 96, '#ff6040', 1);
  }

  let y = 115;
  const potions = [
    { name: '小回复药', price: ITEMS['小回复药'].price },
    { name: '中回复药', price: ITEMS['中回复药'].price },
    { name: '大回复药', price: ITEMS['大回复药'].price },
    { name: '小魔力药', price: ITEMS['小魔力药'].price },
    { name: '中魔力药', price: ITEMS['中魔力药'].price },
    { name: '力量药剂', price: ITEMS['力量药剂'].price },
    { name: '防御药剂', price: ITEMS['防御药剂'].price },
    { name: '速度药剂', price: ITEMS['速度药剂'].price },
  ];

  for (const pot of potions) {
    const itemDef = ITEMS[pot.name];
    let price = Math.floor(pot.price * discount);
    if (pot.name === '小回复药' && GameState.currentTide === 'active') price = 0;

    drawPixelText(`${pot.name}`, 50, y, '#e8d5b7', 1);
    drawPixelText(itemDef.desc, 180, y, '#8a8a8a', 1);
    drawPixelText(price === 0 ? '免费!' : `${price}G`, 500, y, price === 0 ? '#40c040' : '#f0c040', 1);

    drawButton(560, y - 3, 60, 18, '购买', false, true);
    registerButton('pot_' + pot.name, 560, y - 3, 60, 18, () => buyItem(pot.name, price));
    y += 22;
  }

  drawButton(350, 540, 100, 30, '返回城镇', false, false);
  registerButton('potion_back', 350, 540, 100, 30, () => {
    GameState.prevScene = 'potion';
    GameState.scene = 'town';
  });
}

function buyItem(itemName, price) {
  if (GameState.gold < price) {
    addMessage('金币不够！');
    return;
  }
  GameState.gold -= price;
  addItem(itemName, 1);
  addMessage(`购买了 ${itemName}。`, 'reward');
}

// ==================== 酒馆 ====================
function renderTavernScreen() {
  clearScreen(getSeasonBgColor());
  drawPanel(20, 20, 760, 510, '醉 汉 酒 馆');

  clearUIButtons();

  drawPixelText(`酒馆老板汤姆: "${getNPCGreeting('tom')}"`, 40, 60, '#d4a060', 1);

  const tavernSpecial = GameState.currentFestival && GameState.currentFestival.effects.tavernSpecial;
  if (tavernSpecial) {
    drawPixelText(`【${GameState.currentFestival.name}特色套餐热卖中！】`, 40, 78, '#f0c040', 1);
  }

  let y = 100;

  // 吃饭选项
  drawPixelText('--- 用餐 ---', 40, y, '#d4a84a', 1);
  y += 22;

  const meals = [
    { name: '简单面包', price: 5, heal: 20 },
    { name: '热汤套餐', price: 15, heal: 60 },
    { name: '丰盛大餐', price: 40, heal: 200 },
  ];
  if (tavernSpecial) {
    meals.push({ name: '节日特色套餐', price: 50, heal: 400 });
  }

  for (const meal of meals) {
    drawPixelText(`${meal.name} - ${meal.price}G (恢复${meal.heal}HP)`, 50, y, '#e8d5b7', 1);
    drawButton(400, y - 3, 60, 18, '点餐', false, false);
    registerButton('meal_' + meal.name, 400, y - 3, 60, 18, () => eatMeal(meal));
    y += 22;
  }

  y += 10;

  // 传闻区域
  drawPixelText('--- 大陆传闻 ---', 40, y, '#d4a84a', 1);
  y += 22;

  const rumors = getAllAvailableRumors();
  if (rumors.length === 0) {
    drawPixelText('暂时还没有有趣的传闻...', 50, y, '#8a8a8a', 1);
  } else {
    for (const rumor of rumors.slice(-8)) {
      drawPixelText(rumor.text, 50, y, '#c0a060', 1);
      y += 18;
      if (y > 470) break;
    }
  }

  drawButton(350, 540, 100, 30, '返回城镇', false, false);
  registerButton('tavern_back', 350, 540, 100, 30, () => {
    GameState.prevScene = 'tavern';
    GameState.scene = 'town';
  });
}

function eatMeal(meal) {
  if (GameState.gold < meal.price) {
    addMessage('金币不够！');
    return;
  }
  GameState.gold -= meal.price;
  for (const char of GameState.party) {
    char.hp = Math.min(char.maxHp, char.hp + meal.heal);
  }
  addMessage(`享用了${meal.name}，全队恢复了${meal.heal}HP！`, 'reward');
}

// ==================== 旅馆 ====================
function renderInnScreen() {
  clearScreen(getSeasonBgColor());
  drawPanel(20, 20, 760, 510, '温 馨 旅 馆');

  clearUIButtons();

  drawPixelText(`旅馆老约翰: "${getNPCGreeting('john')}"`, 40, 60, '#e8d5b7', 1);

  const innGift = GameState.currentFestival && GameState.currentFestival.effects.innGift;
  if (innGift) {
    drawPixelText(`【${GameState.currentFestival.name}期间住宿有礼物哦！】`, 40, 78, '#f0c040', 1);
  }

  let y = 110;

  // 休息
  drawPixelText('--- 休息 ---', 40, y, '#d4a84a', 1);
  y += 22;

  drawPixelText('在旅馆休息可以恢复全部HP和MP，时间推进1天。', 50, y, '#a09070', 1);
  y += 20;
  drawPixelText('住宿费: 10G', 50, y, '#e8d5b7', 1);

  drawButton(50, y + 20, 120, 28, '休息一晚(10G)', false, true);
  registerButton('rest', 50, y + 20, 120, 28, () => restAtInn());

  y += 60;

  // 存档
  drawPixelText('--- 存档 ---', 40, y, '#d4a84a', 1);
  y += 22;

  for (let i = 1; i <= GAME_CONST.MAX_SAVE_SLOTS; i++) {
    const saveData = loadGameData(i);
    const saveInfo = saveData ? `第${saveData.day}天 | ${saveData.party[0].name} Lv.${saveData.party[0].level} | ${saveData.gold}G` : '空槽位';
    drawPixelText(`存档${i}: ${saveInfo}`, 50, y, saveData ? '#e8d5b7' : '#6a6a6a', 1);

    drawButton(420, y - 3, 60, 18, '保存', false, false);
    registerButton('save_' + i, 420, y - 3, 60, 18, () => {
      if (saveGame(i)) {
        addMessage(`已保存到存档${i}！`, 'reward');
        // 刷新旅馆界面
        GameState.scene = 'inn';
      }
    });

    if (saveData) {
      drawButton(490, y - 3, 60, 18, '读取', false, true);
      registerButton('load_' + i, 490, y - 3, 60, 18, () => {
        if (loadGame(i)) {
          addMessage(`已从存档${i}读取！`, 'reward');
          GameState.scene = 'town';
        }
      });
    }
    y += 22;
  }

  drawButton(350, 540, 100, 30, '返回城镇', false, false);
  registerButton('inn_back', 350, 540, 100, 30, () => {
    GameState.prevScene = 'inn';
    GameState.scene = 'town';
  });
}

function restAtInn() {
  if (GameState.gold < 10) {
    addMessage('金币不够！连10G都没有...');
    return;
  }
  GameState.gold -= 10;
  for (const char of GameState.party) {
    char.hp = char.maxHp;
    char.mp = char.maxMp;
  }
  // 节日礼物
  if (GameState.currentFestival && GameState.currentFestival.effects.innGift) {
    addItem('小回复药', 3);
    addMessage('老约翰夫妇送了你3个小回复药作为节日礼物！', 'reward');
  }
  advanceDay(1);
  addMessage('在旅馆好好休息了一晚，恢复了全部HP和MP。');
}

// ==================== 中央广场 ====================
function renderSquareScreen() {
  clearScreen(getSeasonBgColor());
  drawPanel(20, 20, 760, 510, '中 央 广 场');

  clearUIButtons();

  drawPixelText('你来到了中央广场，喷泉在阳光下闪闪发光。', 40, 60, '#e8d5b7', 1);

  let y = 90;

  // 公告栏
  drawPixelText('【公告栏】', 40, y, '#d4a84a', 1);
  y += 22;

  // 节日信息
  if (GameState.currentFestival) {
    drawPixelText(`当前节日: ${GameState.currentFestival.name} (第${getFestivalDay()}天)`, 50, y, '#f0c040', 1);
    y += 18;
    drawPixelText(GameState.currentFestival.description, 50, y, '#c0a060', 1);
    y += 18;
  } else {
    // 显示下一个节日的预告
    const nextFest = getNextFestival();
    if (nextFest) {
      const daysUntil = nextFest.startDay - GameState.day;
      if (daysUntil > 0 && daysUntil <= 10) {
        drawPixelText(`${daysUntil}天后是${nextFest.name}！`, 50, y, '#c0a060', 1);
        y += 18;
      }
    }
  }

  // 魔力潮汐预警
  if (GameState.currentTide === 'warning') {
    drawPixelText('【魔力潮汐预警】天空呈淡紫色，魔力波动明显。', 50, y, '#ff6040', 1);
    y += 18;
    drawPixelText(`${getTideDaysLeft() + 3}天后魔力潮汐将到来，请做好准备。`, 50, y, '#ff6040', 1);
    y += 18;
  } else if (GameState.currentTide === 'active') {
    drawPixelText(`【魔力潮汐中】剩余${getTideDaysLeft()}天，野外魔物狂暴化！`, 50, y, '#ff2020', 1);
    y += 18;
  } else {
    const daysUntilTide = getDaysUntilNextTide();
    if (daysUntilTide <= 5) {
      drawPixelText(`${daysUntilTide}天后将有魔力潮汐。`, 50, y, '#c0a060', 1);
      y += 18;
    }
  }

  y += 10;

  // 王国政令
  drawPixelText('--- 王国政令 ---', 40, y, '#d4a84a', 1);
  y += 22;
  drawPixelText('奥兰王国通告：边境局势紧张，请各城镇加强防备。', 50, y, '#8a8a8a', 1);
  y += 18;
  drawPixelText('（青石镇备注：我们离战场远着呢，不用担心。）', 50, y, '#6a6a6a', 1);
  y += 25;

  // 流动小贩
  drawPixelText('--- 流动小贩 ---', 40, y, '#d4a84a', 1);
  y += 22;
  drawPixelText('今天的流动小贩出售一些杂物：', 50, y, '#a09070', 1);
  y += 20;

  const vendorItems = [
    { name: '小回复药', price: 25 },
    { name: '小魔力药', price: 35 },
    { name: '力量药剂', price: 55 },
  ];
  for (const item of vendorItems) {
    drawPixelText(`${item.name} - ${item.price}G`, 50, y, '#e8d5b7', 1);
    drawButton(250, y - 3, 60, 18, '购买', false, false);
    registerButton('vendor_' + item.name, 250, y - 3, 60, 18, () => buyItem(item.name, item.price));
    y += 22;
  }

  drawButton(350, 540, 100, 30, '返回城镇', false, false);
  registerButton('square_back', 350, 540, 100, 30, () => {
    GameState.prevScene = 'square';
    GameState.scene = 'town';
  });
}

function getNextFestival() {
  let next = null;
  for (const fest of FESTIVALS) {
    if (fest.startDay > GameState.day) {
      if (!next || fest.startDay < next.startDay) {
        next = fest;
      }
    }
  }
  return next;
}

function getDaysUntilNextTide() {
  const cycleDay = ((GameState.day - 1) % GAME_CONST.MAGIC_TIDE_INTERVAL) + 1;
  const tideStart = GAME_CONST.MAGIC_TIDE_INTERVAL - GAME_CONST.MAGIC_TIDE_DURATION + 1;
  if (cycleDay < tideStart) {
    return tideStart - cycleDay;
  }
  return GAME_CONST.MAGIC_TIDE_INTERVAL - cycleDay + tideStart;
}

// ==================== 探索选择界面 ====================
function renderExploreSelectScreen() {
  clearScreen(getSeasonBgColor());
  drawPanel(20, 20, 760, 510, '外 出 探 索');

  clearUIButtons();

  drawPixelText('选择要前往的探索区域：', 40, 60, '#e8d5b7', 1);

  if (GameState.currentTide === 'active') {
    drawPixelText('【警告】魔力潮汐中！野外魔物攻防提升50%！', 40, 80, '#ff4040', 1);
  }

  let y = 110;
  const zones = [
    { key: 'blackPineForest', data: MAP_DATA.blackPineForest, minLvl: 1 },
    { key: 'rockyValley', data: MAP_DATA.rockyValley, minLvl: 5 },
    { key: 'mistySwamp', data: MAP_DATA.mistySwamp, minLvl: 12 },
    { key: 'abandonedMine', data: MAP_DATA.abandonedMine, minLvl: 25 },
  ];

  const distances = { blackPineForest: '5', rockyValley: '15', mistySwamp: '30', abandonedMine: '45' };
  for (const zone of zones) {
    drawPixelText(`${zone.data.name}`, 50, y, '#f0c040', 1);
    drawPixelText(`难度: ${zone.data.difficulty}  |  距离青石镇${distances[zone.key]}公里`, 180, y, '#a09070', 1);
    drawPixelText(`常见魔物: ${zone.data.monsters.map(m => MONSTERS[m] ? MONSTERS[m].name : m).join('、')}`, 180, y + 16, '#8a8a8a', 1);

    const avgLevel = getAvgPartyLevel();
    const minLevel = zone.minLvl || 1;
    if (avgLevel < minLevel) {
      drawPixelText('【建议等级不足，可能很危险】', 500, y, '#ff6040', 1);
    }

    drawButton(500, y + 12, 80, 24, '前往', false, true);
    registerButton('explore_' + zone.key, 500, y + 12, 80, 24, () => {
      startExploration(zone.key);
    });

    y += 50;
  }

  drawButton(350, 540, 100, 30, '返回城镇', false, false);
  registerButton('explore_back', 350, 540, 100, 30, () => {
    GameState.scene = 'town';
  });
}

function getAvgPartyLevel() {
  return Math.floor(GameState.party.reduce((s, c) => s + c.level, 0) / GameState.party.length);
}
