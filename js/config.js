/* ===== 青石镇旁观者：艾瑟拉见闻录 - 游戏配置数据 ===== */

// ==================== 常量 ====================
const GAME_CONST = {
  HOUSE_PRICE: 100000,        // 买房目标金币
  MAX_LEVEL: 50,
  DAYS_PER_SEASON: 90,
  FESTIVAL_DURATION: 3,
  MAGIC_TIDE_INTERVAL: 30,
  MAGIC_TIDE_DURATION: 2,
  MAGIC_TIDE_WARNING: 3,
  DAILY_QUEST_COUNT: 3,
  MAX_SAVE_SLOTS: 3,
  ENCOUNTER_BASE_RATE: 0.15,  // 基础遇敌概率
  CANVAS_W: 800,
  CANVAS_H: 600,
  TILE_SIZE: 16,              // 基础瓦片大小
  SPRITE_SCALE: 3,            // 精灵放大倍数
};

// ==================== 季节 ====================
const SEASONS = ['春', '夏', '秋', '冬'];
const SEASON_COLORS = {
  '春': { sky: '#87ceeb', ground: '#90c050', name: '春天' },
  '夏': { sky: '#4a90d9', ground: '#60a030', name: '夏天' },
  '秋': { sky: '#c0a060', ground: '#c09040', name: '秋天' },
  '冬': { sky: '#a0b8d0', ground: '#e8e8f0', name: '冬天' },
};

// ==================== 节日定义 ====================
const FESTIVALS = [
  { name: '丰收节', startDay: 60, endDay: 62, description: '庆祝农作物丰收，广场举办美食节',
    effects: { weaponDiscount: 0.8, tavernSpecial: true } },
  { name: '星光节', startDay: 150, endDay: 152, description: '纪念星辰之神，夜晚放孔明灯',
    effects: { potionDiscount: 0.7, magicEvent: true } },
  { name: '冬幕节', startDay: 270, endDay: 272, description: '迎接冬天，装饰圣诞树互赠礼物',
    effects: { tavernSpecial: true, innGift: true } },
  { name: '新年节', startDay: 363, endDay: 365, description: '庆祝新年，张灯结彩吃年夜饭',
    effects: { questDoubleReward: true, innGift: true } },
];

// ==================== 角色初始数据 ====================
const CHARACTERS = {
  hero: {
    name: '主角', title: '编程穿越者',
    level: 1, exp: 0, expToNext: 100,
    hp: 120, maxHp: 120, mp: 40, maxMp: 40,
    atk: 18, def: 12, spd: 10,
    skills: [
      { name: '普通攻击', type: 'attack', desc: '用剑攻击敌人', mpCost: 0, power: 1.0 },
      { name: '重斩', type: 'attack', desc: '蓄力一击，1.5倍伤害', mpCost: 10, power: 1.5 },
      { name: '旋风斩', type: 'aoe', desc: '旋转攻击所有敌人', mpCost: 20, power: 0.8 },
    ],
    equipment: { weapon: null, helmet: null, armor: null, boots: null },
    growth: { hp: 15, mp: 5, atk: 3, def: 2, spd: 1 },
    spriteColors: { body: '#4060c0', hair: '#202020', skin: '#e8c8a0' },
  },
  ela: {
    name: '艾拉·星火', title: '伊斯塔战灵',
    level: 1, exp: 0, expToNext: 100,
    hp: 100, maxHp: 100, mp: 30, maxMp: 30,
    atk: 24, def: 8, spd: 16,
    skills: [
      { name: '连续刺击', type: 'attack', desc: '快速刺击敌人', mpCost: 0, power: 1.0 },
      { name: '碎霸', type: 'aoe', desc: '范围攻击所有敌人', mpCost: 15, power: 0.9 },
      { name: '煌龙偃月', type: 'attack', desc: '强力单体攻击，高暴击', mpCost: 25, power: 2.0, critBonus: 0.3 },
      { name: '觉醒', type: 'buff', desc: '变身伊斯塔战灵，全属性提升3回合', mpCost: 30, power: 0, buffAtk: 0.5, duration: 3 },
    ],
    equipment: { weapon: null, helmet: null, armor: null, boots: null },
    growth: { hp: 10, mp: 4, atk: 4, def: 1, spd: 2 },
    spriteColors: { body: '#c04040', hair: '#d04040', skin: '#f0d0b0' },
  },
  seraphina: {
    name: '塞拉菲娜·圣光', title: '炽天使',
    level: 1, exp: 0, expToNext: 100,
    hp: 140, maxHp: 140, mp: 60, maxMp: 60,
    atk: 12, def: 16, spd: 8,
    skills: [
      { name: '圣光弹', type: 'attack', desc: '发射圣光弹攻击', mpCost: 0, power: 1.0 },
      { name: '治愈之光', type: 'heal', desc: '恢复单个队友大量HP', mpCost: 15, power: 2.5 },
      { name: '神圣护盾', type: 'shield', desc: '为队友施加护盾吸收伤害', mpCost: 20, power: 0, shieldHp: 80 },
      { name: '复活术', type: 'revive', desc: '复活倒下的队友恢复50%HP', mpCost: 40, power: 0, revivePct: 0.5 },
    ],
    equipment: { weapon: null, helmet: null, armor: null, boots: null },
    growth: { hp: 18, mp: 8, atk: 2, def: 3, spd: 1 },
    spriteColors: { body: '#e8e8f0', hair: '#f0d060', skin: '#f8e8d0' },
  },
};

// ==================== 怪物数据 ====================
const MONSTERS = {
  slime: {
    name: '史莱姆', tier: 'F',
    hp: 30, atk: 8, def: 2, spd: 3,
    exp: 15, gold: 10, dropRate: 0.3,
    drops: [{ item: '史莱姆凝胶', rate: 0.5 }, { item: '小回复药', rate: 0.15 }],
    spriteData: 'slime',
    color: '#40c040',
  },
  goblin: {
    name: '哥布林', tier: 'E',
    hp: 50, atk: 12, def: 5, spd: 6,
    exp: 30, gold: 20, dropRate: 0.3,
    drops: [{ item: '哥布林短剑', rate: 0.2 }, { item: '破布', rate: 0.4 }],
    spriteData: 'goblin',
    color: '#80a040',
  },
  wolf: {
    name: '野狼', tier: 'E',
    hp: 45, atk: 15, def: 4, spd: 12,
    exp: 35, gold: 18, dropRate: 0.35,
    drops: [{ item: '狼牙', rate: 0.3 }, { item: '狼皮', rate: 0.35 }],
    spriteData: 'wolf',
    color: '#808080',
  },
  goblinWarrior: {
    name: '哥布林战士', tier: 'D',
    hp: 90, atk: 20, def: 10, spd: 8,
    exp: 60, gold: 40, dropRate: 0.35,
    drops: [{ item: '铁剑', rate: 0.15 }, { item: '哥布林护符', rate: 0.2 }],
    spriteData: 'goblinWarrior',
    color: '#a08030',
  },
  ogre: {
    name: '食人魔', tier: 'C',
    hp: 160, atk: 30, def: 15, spd: 5,
    exp: 100, gold: 70, dropRate: 0.4,
    drops: [{ item: '巨力护腕', rate: 0.15 }, { item: '食人魔之血', rate: 0.3 }],
    spriteData: 'ogre',
    color: '#c08060',
  },
  rockGolem: {
    name: '岩石傀儡', tier: 'C',
    hp: 200, atk: 22, def: 25, spd: 4,
    exp: 120, gold: 80, dropRate: 0.4,
    drops: [{ item: '岩石核心', rate: 0.2 }, { item: '坚固石皮', rate: 0.35 }],
    spriteData: 'rockGolem',
    color: '#a0a0a0',
  },
  poisonToad: {
    name: '毒蛙', tier: 'C',
    hp: 140, atk: 28, def: 12, spd: 10,
    exp: 110, gold: 60, dropRate: 0.4,
    drops: [{ item: '毒囊', rate: 0.35 }, { item: '蛙皮', rate: 0.3 }],
    spriteData: 'poisonToad',
    color: '#80a040',
  },
  swampWorm: {
    name: '沼泽巨虫', tier: 'B',
    hp: 280, atk: 35, def: 18, spd: 7,
    exp: 180, gold: 120, dropRate: 0.4,
    drops: [{ item: '巨虫黏液', rate: 0.35 }, { item: '虫壳碎片', rate: 0.25 }],
    spriteData: 'swampWorm',
    color: '#a06080',
  },
  mineBat: {
    name: '矿洞蝙蝠', tier: 'B',
    hp: 180, atk: 32, def: 14, spd: 18,
    exp: 160, gold: 90, dropRate: 0.4,
    drops: [{ item: '蝙蝠牙', rate: 0.3 }, { item: '暗影之翼', rate: 0.2 }],
    spriteData: 'mineBat',
    color: '#604080',
  },
  stoneGiant: {
    name: '石巨人', tier: 'A',
    hp: 500, atk: 45, def: 35, spd: 3,
    exp: 300, gold: 250, dropRate: 0.45,
    drops: [{ item: '巨人核心', rate: 0.2 }, { item: '远古石板', rate: 0.15 }],
    spriteData: 'stoneGiant',
    color: '#606060',
  },
};

// ==================== 装备数据 ====================
const EQUIPMENT = {
  // 武器
  weapons: [
    { id: 'w1', name: '木剑', slot: 'weapon', atk: 3, def: 0, hp: 0, mp: 0, spd: 0, price: 50, quality: 'white', tier: 'F' },
    { id: 'w2', name: '铁剑', slot: 'weapon', atk: 8, def: 0, hp: 0, mp: 0, spd: 0, price: 200, quality: 'green', tier: 'D' },
    { id: 'w3', name: '钢剑', slot: 'weapon', atk: 15, def: 0, hp: 0, mp: 0, spd: 0, price: 600, quality: 'blue', tier: 'C' },
    { id: 'w4', name: '秘银长剑', slot: 'weapon', atk: 25, def: 0, hp: 0, mp: 5, spd: 3, price: 1800, quality: 'purple', tier: 'B' },
    { id: 'w5', name: '龙牙剑', slot: 'weapon', atk: 38, def: 0, hp: 10, mp: 10, spd: 5, price: 5000, quality: 'orange', tier: 'A' },
    { id: 'w6', name: '短杖', slot: 'weapon', atk: 2, def: 0, hp: 0, mp: 10, spd: 0, price: 50, quality: 'white', tier: 'F' },
    { id: 'w7', name: '魔力杖', slot: 'weapon', atk: 6, def: 0, hp: 0, mp: 25, spd: 0, price: 200, quality: 'green', tier: 'D' },
    { id: 'w8', name: '贤者之杖', slot: 'weapon', atk: 12, def: 0, hp: 0, mp: 50, spd: 2, price: 700, quality: 'blue', tier: 'C' },
    { id: 'w9', name: '天使权杖', slot: 'weapon', atk: 20, def: 5, hp: 10, mp: 80, spd: 3, price: 2000, quality: 'purple', tier: 'B' },
    { id: 'w10', name: '圣光之杖', slot: 'weapon', atk: 30, def: 10, hp: 20, mp: 120, spd: 5, price: 5500, quality: 'orange', tier: 'A' },
  ],
  // 头盔
  helmets: [
    { id: 'h1', name: '布帽', slot: 'helmet', atk: 0, def: 2, hp: 5, mp: 0, spd: 0, price: 30, quality: 'white', tier: 'F' },
    { id: 'h2', name: '皮帽', slot: 'helmet', atk: 0, def: 5, hp: 15, mp: 0, spd: 0, price: 120, quality: 'green', tier: 'D' },
    { id: 'h3', name: '铁盔', slot: 'helmet', atk: 0, def: 10, hp: 30, mp: 0, spd: -1, price: 400, quality: 'blue', tier: 'C' },
    { id: 'h4', name: '秘银头盔', slot: 'helmet', atk: 0, def: 16, hp: 50, mp: 10, spd: 0, price: 1200, quality: 'purple', tier: 'B' },
    { id: 'h5', name: '龙鳞头盔', slot: 'helmet', atk: 2, def: 22, hp: 80, mp: 15, spd: 2, price: 3500, quality: 'orange', tier: 'A' },
  ],
  // 铠甲
  armors: [
    { id: 'a1', name: '布衣', slot: 'armor', atk: 0, def: 3, hp: 10, mp: 0, spd: 0, price: 40, quality: 'white', tier: 'F' },
    { id: 'a2', name: '皮甲', slot: 'armor', atk: 0, def: 8, hp: 25, mp: 0, spd: 0, price: 150, quality: 'green', tier: 'D' },
    { id: 'a3', name: '铁铠', slot: 'armor', atk: 0, def: 14, hp: 50, mp: 0, spd: -2, price: 500, quality: 'blue', tier: 'C' },
    { id: 'a4', name: '秘银铠甲', slot: 'armor', atk: 0, def: 20, hp: 80, mp: 10, spd: -1, price: 1500, quality: 'purple', tier: 'B' },
    { id: 'a5', name: '龙鳞铠甲', slot: 'armor', atk: 3, def: 28, hp: 120, mp: 20, spd: 0, price: 4500, quality: 'orange', tier: 'A' },
  ],
  // 靴子
  boots: [
    { id: 'b1', name: '草鞋', slot: 'boots', atk: 0, def: 1, hp: 0, mp: 0, spd: 2, price: 25, quality: 'white', tier: 'F' },
    { id: 'b2', name: '皮鞋', slot: 'boots', atk: 0, def: 3, hp: 10, mp: 0, spd: 4, price: 100, quality: 'green', tier: 'D' },
    { id: 'b3', name: '铁靴', slot: 'boots', atk: 0, def: 6, hp: 20, mp: 0, spd: 1, price: 300, quality: 'blue', tier: 'C' },
    { id: 'b4', name: '秘银靴', slot: 'boots', atk: 0, def: 10, hp: 35, mp: 5, spd: 6, price: 1000, quality: 'purple', tier: 'B' },
    { id: 'b5', name: '风行者之靴', slot: 'boots', atk: 2, def: 14, hp: 50, mp: 10, spd: 10, price: 3000, quality: 'orange', tier: 'A' },
  ],
};

// ==================== 消耗品 ====================
const ITEMS = {
  '小回复药': { type: 'consumable', effect: { hp: 50 }, price: 30, desc: '恢复50点HP' },
  '中回复药': { type: 'consumable', effect: { hp: 150 }, price: 80, desc: '恢复150点HP' },
  '大回复药': { type: 'consumable', effect: { hp: 400 }, price: 200, desc: '恢复400点HP' },
  '小魔力药': { type: 'consumable', effect: { mp: 30 }, price: 40, desc: '恢复30点MP' },
  '中魔力药': { type: 'consumable', effect: { mp: 80 }, price: 100, desc: '恢复80点MP' },
  '力量药剂': { type: 'consumable', effect: { atkBuff: 0.3, duration: 3 }, price: 60, desc: '战斗中使用，攻击力+30%持续3回合' },
  '防御药剂': { type: 'consumable', effect: { defBuff: 0.3, duration: 3 }, price: 50, desc: '战斗中使用，防御力+30%持续3回合' },
  '速度药剂': { type: 'consumable', effect: { spdBuff: 0.3, duration: 3 }, price: 50, desc: '战斗中使用，速度+30%持续3回合' },
  // 材料
  '史莱姆凝胶': { type: 'material', price: 8, desc: '史莱姆掉落的凝胶，用途广泛' },
  '哥布林短剑': { type: 'material', price: 15, desc: '哥布林使用的简陋武器' },
  '破布': { type: 'material', price: 5, desc: '粗糙的布片' },
  '狼牙': { type: 'material', price: 20, desc: '锋利的狼牙' },
  '狼皮': { type: 'material', price: 18, desc: '完整的狼皮' },
  '铁剑': { type: 'material', price: 30, desc: '普通的铁制长剑' },
  '哥布林护符': { type: 'material', price: 25, desc: '哥布林战士携带的神秘护符' },
  '巨力护腕': { type: 'material', price: 40, desc: '蕴含力量的护腕' },
  '食人魔之血': { type: 'material', price: 35, desc: '食人魔的血液，炼金材料' },
  '岩石核心': { type: 'material', price: 50, desc: '岩石傀儡的能量核心' },
  '坚固石皮': { type: 'material', price: 30, desc: '岩石傀儡的外壳碎片' },
  '毒囊': { type: 'material', price: 35, desc: '毒蛙体内的毒液囊' },
  '蛙皮': { type: 'material', price: 25, desc: '光滑的毒蛙外皮' },
  '巨虫黏液': { type: 'material', price: 45, desc: '沼泽巨虫分泌的黏液' },
  '虫壳碎片': { type: 'material', price: 40, desc: '巨虫脱落的甲壳' },
  '蝙蝠牙': { type: 'material', price: 35, desc: '矿洞蝙蝠的锋利牙齿' },
  '暗影之翼': { type: 'material', price: 50, desc: '蕴含暗影能量的蝙蝠翼膜' },
  '巨人核心': { type: 'material', price: 100, desc: '石巨人体内的能量核心' },
  '远古石板': { type: 'material', price: 80, desc: '刻有古代符文的石板碎片' },
};

// ==================== 委托模板 ====================
const QUEST_TEMPLATES = {
  F: [
    { name: '清理史莱姆', desc: '黑松林出现了大量史莱姆，请前去清理。', targets: [{ monster: 'slime', count: 3 }], reward: 80, expBonus: 20,
      intro: '最近黑松林的史莱姆繁殖得太快了，帮我们清理一下吧！', complete: '感谢你清理了那些史莱姆，这是报酬。' },
    { name: '驱赶哥布林', desc: '几只哥布林在黑松林边缘徘徊，需要驱赶。', targets: [{ monster: 'goblin', count: 2 }], reward: 100, expBonus: 30,
      intro: '哥布林在森林边上晃悠，村民们很不安，拜托你了。', complete: '哥布林被赶跑了，村民们可以安心了。' },
    { name: '讨伐野狼', desc: '黑松林里的野狼越来越多了，消灭几只。', targets: [{ monster: 'wolf', count: 2 }], reward: 100, expBonus: 30,
      intro: '野狼最近很猖獗，帮我们减少它们的数量吧。', complete: '干得好！这下森林安全多了。' },
  ],
  E: [
    { name: '扫荡哥布林营地', desc: '哥布林在乱石峡谷建立了小营地，清除它们。', targets: [{ monster: 'goblin', count: 3 }, { monster: 'goblinWarrior', count: 1 }], reward: 200, expBonus: 50,
      intro: '乱石峡谷出现了哥布林营地，必须趁它们壮大之前解决掉。', complete: '营地被摧毁了，不愧是专业的冒险家！' },
    { name: '猎杀野狼群', desc: '乱石峡谷的野狼群威胁着过往的商人。', targets: [{ monster: 'wolf', count: 4 }], reward: 220, expBonus: 55,
      intro: '商人们抱怨峡谷里的狼太多了，你能帮忙吗？', complete: '商人们托我向你道谢，路上安全多了。' },
  ],
  D: [
    { name: '挑战哥布林战士', desc: '乱石峡谷出现了一些强壮的哥布林战士。', targets: [{ monster: 'goblinWarrior', count: 3 }], reward: 350, expBonus: 80,
      intro: '这些哥布林战士比普通哥布林强得多，小心应对！', complete: '连哥布林战士都不是你的对手，厉害！' },
    { name: '清除食人魔', desc: '一只食人魔在乱石峡谷出没，请消灭它。', targets: [{ monster: 'ogre', count: 1 }, { monster: 'goblin', count: 2 }], reward: 400, expBonus: 90,
      intro: '食人魔可是很危险的，你有把握吗？', complete: '食人魔被干掉了！这下峡谷安全了！' },
  ],
  C: [
    { name: '讨伐食人魔部落', desc: '乱石峡谷深处发现了食人魔的部落。', targets: [{ monster: 'ogre', count: 2 }, { monster: 'goblinWarrior', count: 2 }], reward: 600, expBonus: 120,
      intro: '几个食人魔聚在一起，这可是个大麻烦。', complete: '食人魔部落被清除了，这是重赏！' },
    { name: '击败岩石傀儡', desc: '乱石峡谷的岩石傀儡开始活动了。', targets: [{ monster: 'rockGolem', count: 1 }, { monster: 'ogre', count: 1 }], reward: 650, expBonus: 130,
      intro: '岩石傀儡刀枪不入，只有强大的冒险家才能对付。', complete: '连岩石傀儡都能击败，你的实力已经很强了！' },
    { name: '清除毒蛙群', desc: '毒蛙在迷雾沼泽边缘繁殖，需要清理。', targets: [{ monster: 'poisonToad', count: 3 }], reward: 550, expBonus: 110,
      intro: '毒蛙的毒素很麻烦，记得带够解毒药！', complete: '毒蛙被清理干净了，沼泽边安全多了！' },
  ],
  B: [
    { name: '讨伐沼泽巨虫', desc: '迷雾沼泽深处有巨型虫类出没。', targets: [{ monster: 'swampWorm', count: 2 }, { monster: 'poisonToad', count: 2 }], reward: 1000, expBonus: 200,
      intro: '沼泽巨虫体型庞大，小心它的黏液攻击。', complete: '巨虫被消灭了！你是真正的沼泽征服者！' },
    { name: '清理矿洞蝙蝠', desc: '废弃矿洞里蝙蝠泛滥成灾。', targets: [{ monster: 'mineBat', count: 4 }], reward: 900, expBonus: 180,
      intro: '矿洞里的蝙蝠越来越多，矿工们不敢进去了。', complete: '矿洞又可以安全开采了，矿工们很感激！' },
    { name: '讨伐石巨人', desc: '废弃矿洞深处发现了古老石巨人。', targets: [{ monster: 'stoneGiant', count: 1 }, { monster: 'rockGolem', count: 2 }], reward: 1500, expBonus: 300,
      intro: '石巨人极其危险！没有足够实力千万别去！', complete: '石巨人被击败了！这可是S级冒险家才有的实力！' },
  ],
  A: [
    { name: '深渊挑战', desc: '废弃矿洞最深处，挑战石巨人和巨虫。', targets: [{ monster: 'stoneGiant', count: 2 }, { monster: 'swampWorm', count: 2 }], reward: 3000, expBonus: 600,
      intro: '这是最高难度的委托...你确定要接吗？', complete: '难以置信！你完成了深渊挑战！青石镇无人能及！' },
  ],
};

// 魔力潮汐专属委托
const TIDE_QUESTS = [
  { name: '守护城墙·魔力潮汐', desc: '魔力潮汐期间，协助卫兵防御魔物袭击城墙。', targets: [{ monster: 'goblinWarrior', count: 3 }, { monster: 'ogre', count: 1 }], reward: 500, expBonus: 100, doubleReward: true,
    intro: '魔力潮汐来了！魔物都在狂暴化，快来帮忙守城墙！', complete: '潮汐过去了，在你的帮助下城墙完好无损！' },
  { name: '镇压狂暴魔物', desc: '魔力潮汐使魔物狂暴化，请前往镇压。', targets: [{ monster: 'rockGolem', count: 1 }, { monster: 'ogre', count: 2 }], reward: 700, expBonus: 150, doubleReward: true,
    intro: '狂暴的魔物比平时强得多，一定要小心！', complete: '连狂暴的魔物都被你镇压了，太了不起了！' },
];

// ==================== 传闻数据 ====================
// 每10天一批，按起始天数索引
const RUMORS = {
  1: [
    '【传闻】奥兰王国边境传来消息，一支神秘的军队正在集结...',
    '【传闻】据说南方人类联盟的使节团正在访问矮人王国。',
    '【传闻】永夜城堡方向似乎有异常的魔力波动。',
  ],
  10: [
    '【传闻】一个叫林浩的年轻人被召唤到了艾瑟拉大陆，据说是新勇者。',
    '【传闻】精灵银月王国宣布保持中立，不参与任何大陆纷争。',
    '【传闻】魔王巴尔的封印似乎出现了裂痕，永夜城堡附近魔物增多。',
  ],
  20: [
    '【传闻】新勇者林浩击败了魔王巴尔！大陆各地都在庆祝！',
    '【传闻】据说庆功宴将在奥兰王都举行，各国王室都会出席。',
    '【传闻】青石镇的居民们对远方的消息并不太在意。',
  ],
  30: [
    '【传闻】令人震惊！庆功宴上勇者林浩被多国王室联手毒杀！',
    '【传闻】据说林浩的尸体被抛入了王都外的荒野...',
    '【传闻】酒馆里的冒险家们议论纷纷，都觉得王室做得太过分了。',
  ],
  40: [
    '【传闻】有传言说林浩的尸体被野兽拖走了，但没人亲眼看到。',
    '【传闻】魔王巴尔似乎没有死透，永夜城堡方向又有动静了。',
    '【传闻】各国王室正在紧急商讨应对方案，气氛紧张。',
  ],
  50: [
    '【传闻】震惊！魔王巴尔复活了！而且和林浩联手了！',
    '【传闻】据说林浩还活着，身边多了一位金发少女。',
    '【传闻】林浩和巴尔宣布向王室复仇，大陆局势彻底改变。',
  ],
  60: [
    '【传闻】王室紧急征召了五个来自现代的"新勇者"，但据说都是恶人。',
    '【传闻】新勇者之一的赵天在矮人王国烧杀抢掠，杀死了不少平民。',
    '【传闻】大陆民众纷纷支持魔王和旧勇者，痛恨新勇者和王室。',
  ],
  70: [
    '【传闻】林浩和巴尔的联军已经攻下了三座王室城池。',
    '【传闻】新勇者们在各地为非作歹，民众苦不堪言。',
    '【传闻】矮人钢铁王国宣布与魔王军结盟，共同对抗王室。',
  ],
  80: [
    '【传闻】精灵银月王国打破了中立，秘密援助魔王军。',
    '【传闻】奥兰王都陷入混乱，王室紧急调集全国兵力。',
    '【传闻】青石镇依然平静，远离战火，一切如常。',
  ],
  90: [
    '【传闻】林浩的军队正在向王都进军，沿途百姓夹道欢迎。',
    '【传闻】五个新勇者中的两人已被林浩击败。',
    '【传闻】南方人类联盟内部出现分裂，部分领主倒向魔王军。',
  ],
  120: [
    '【传闻】林浩的军队已抵达王都城下，决战一触即发。',
    '【传闻】兽人部落宣布与魔王军结盟，派出精锐部队支援。',
    '【传闻】青石镇的冒险家公会表示，不管谁赢，生意照做。',
  ],
  150: [
    '【传闻】王都之战即将打响，林浩的军队已经包围了王都。',
    '【传闻】三个新勇者已被击败，剩余两个在王都做最后的抵抗。',
    '【传闻】兽人部落的精锐部队抵达了前线，与魔王军会师。',
  ],
  160: [
    '【传闻】王都之战结束，王室投降，新勇者势力被彻底清除。',
    '【传闻】五个新勇者全部被击败，大陆民众欢呼雀跃。',
    '【传闻】林浩宣布建立新的秩序，不再有王室贵族垄断权力。',
  ],
  170: [
    '【传闻】魔王巴尔选择回到永夜城堡，大陆重归和平。',
    '【传闻】各国代表齐聚奥兰王都，商议建立新的联合议会制度。',
    '【传闻】矮人王国宣布将参与新秩序的建立。',
  ],
  180: [
    '【传闻】精灵银月王国正式加入联合议会，大陆终于团结了。',
    '【传闻】林浩和索菲亚决定在青石镇附近的村庄隐居。',
    '【传闻】青石镇的居民们笑着说："和平了，生意应该会更好吧。"',
  ],
  200: [
    '【传闻】联合议会正式成立，艾瑟拉大陆进入了新的时代。',
    '【传闻】林浩说："真正的和平不是靠勇者，而是靠每个人的选择。"',
    '【传闻】青石镇依然平静如初，仿佛一切纷争都与它无关。',
  ],
};

// ==================== 地图数据 ====================
// 0=草地 1=路 2=树 3=石头 4=水 5=入口/出口
const MAP_DATA = {
  blackPineForest: {
    name: '黑松林',
    difficulty: 'F-E',
    width: 30,
    height: 20,
    tiles: null, // 运行时生成
    monsters: ['slime', 'goblin', 'wolf'],
    monsterWeights: [0.5, 0.3, 0.2],
    bgColor: '#2a4020',
    pathColor: '#5a7040',
    grassColor: '#3a5020',
    treeColor: '#1a3010',
  },
  rockyValley: {
    name: '乱石峡谷',
    difficulty: 'D-C',
    width: 35,
    height: 22,
    tiles: null,
    monsters: ['goblin', 'goblinWarrior', 'ogre', 'rockGolem'],
    monsterWeights: [0.15, 0.4, 0.3, 0.15],
    bgColor: '#604030',
    pathColor: '#807060',
    grassColor: '#705030',
    treeColor: '#403020',
  },
  mistySwamp: {
    name: '迷雾沼泽',
    difficulty: 'C-B',
    width: 38,
    height: 24,
    tiles: null,
    monsters: ['poisonToad', 'swampWorm', 'goblinWarrior', 'ogre'],
    monsterWeights: [0.35, 0.2, 0.25, 0.2],
    bgColor: '#2a3020',
    pathColor: '#4a5040',
    grassColor: '#1a3020',
    treeColor: '#0a2010',
  },
  abandonedMine: {
    name: '废弃矿洞',
    difficulty: 'B-A',
    width: 36,
    height: 24,
    tiles: null,
    monsters: ['mineBat', 'stoneGiant', 'rockGolem', 'swampWorm'],
    monsterWeights: [0.3, 0.15, 0.3, 0.25],
    bgColor: '#1a1a1a',
    pathColor: '#3a3a2a',
    grassColor: '#2a2a2a',
    treeColor: '#0a0a0a',
  },
};

// ==================== NPC对话数据 ====================
const NPC_DIALOGUES = {
  marcus: {
    name: '会长马库斯',
    greets: [
      '哟，来了啊。想接委托就去公告板看看吧。',
      '今天状态不错啊，要不要接个委托练练手？',
      '别整天窝在旅馆里，冒险家就该出去活动活动。',
    ],
    talk: [
      '王室那帮混蛋，害死了真正的勇者，现在又找来五个恶人，呸！',
      '我在战场上见过太多黑暗了，现在只想守着这个小镇。',
      '魔力潮汐要来了记得做好准备，双倍奖励可不是天天有的。',
      '别看我们公会小，发布的委托可都是货真价实的。',
      '你最近很活跃啊，继续保持。',
    ],
    festival: {
      '丰收节': '丰收节到了！这是小镇最热闹的时候，你也来分享丰收的喜悦吧。',
      '星光节': '星光节快乐！今晚别出城了，留在镇上看放灯吧。',
      '冬幕节': '冬幕节快乐！天冷了就少往外跑，来公会喝杯热茶。',
      '新年节': '新年快乐！今年也请多多关照这个小镇了。',
    },
    tide: '魔力潮汐来了！怪物会变强但奖励翻倍，是磨练自己的好机会！',
  },
  lily: {
    name: '接待员莉莉',
    greets: [
      '欢迎来到冒险家公会！有什么需要帮忙的吗？',
      '今天又有新的委托贴出来了呢！',
      '啊，是你！来看看今天的委托吗？',
    ],
    talk: [
      '我以前是旧勇者林浩的粉丝呢...谁知道王室居然会做出那种事。',
      '现在的五个新勇者，简直比魔物还可怕...',
      '节日期间公会会发布特别委托哦！',
      '我每天都会把最新的委托贴在公告板上。',
      '听说东方的大陆有龙在飞翔呢，不知道是不是真的。',
    ],
    festival: {
      '丰收节': '丰收节的时候公会特别热闹，大家都来领额外奖励呢！',
      '星光节': '今晚的星空一定很美，要不要一起去广场放灯？',
      '冬幕节': '我给你准备了一份小礼物，放在公会柜台上了~',
      '新年节': '新的一年也要加油哦！',
    },
    tide: '魔力潮汐预警！请各位冒险家注意安全，量力而行！',
  },
  grul: {
    name: '矮人铁匠格鲁尔',
    greets: [
      '哼，要买装备还是修理？别耽误我打铁。',
      '来了？看看有什么需要的，新货刚出炉。',
      '嗯？要买装备？算你有眼光，矮人出品必属精品。',
    ],
    talk: [
      '我的侄子...被新勇者赵天那个混蛋杀了。他只是个普通的矿工啊！',
      '这把剑？矮人工艺，三代传承。质量你放心。',
      '节日来买装备有折扣，我心情好的时候也会便宜点。',
      '听说乱石峡谷那边有上好的矿石，可惜现在不安全了。',
      '以前我哥在矿场干活，现在...唉，不说也罢。',
    ],
    festival: {
      '丰收节': '丰收节大促销！矿石丰收了，装备成本也降了，便宜卖给你！',
      '星光节': '星光节打折？行吧，看在你常来的份上，全场8折。',
      '冬幕节': '冷死了...这种天气最适合窝在火炉边打铁。装备给你算便宜点。',
      '新年节': '新的一年我还要打出更强的装备，你等着瞧吧！',
    },
    tide: '魔力潮汐期间矿洞里的怪物变强了，矿石也变珍贵了。装备价格稍微上调了，理解一下。',
  },
  elia: {
    name: '药剂师艾莉亚',
    greets: [
      '欢迎光临绿叶药剂店，愿自然之光照亮你的旅途。',
      '今天需要什么药剂？我新调了一批回复药。',
      '你的气息...最近战斗了很多吧？来瓶舒缓药水如何？',
    ],
    talk: [
      '别看我才20岁的样子，我已经活了120年了哦。精灵的寿命可是很长的。',
      '魔力潮汐期间我会免费提供小治疗药剂，毕竟大家的安全最重要。',
      '星光节的时候我会演奏竖琴，记得来听哦。',
      '这片森林教会了我很多，每种草药都有它的故事。',
      '人类的时间太短暂了，但正因如此才格外珍贵。',
    ],
    festival: {
      '丰收节': '我用新鲜的草药制作了特别配方，来看看吧！',
      '星光节': '星光下的药剂效果最好，今晚我要在星光下熬制一整晚。',
      '冬幕节': '冬天药材不好采，但我存了不少，放心吧。',
      '新年节': '新年特惠！买三送一，这是精灵族的传统。',
    },
    tide: '魔力潮汐来临时，回复药的效果会提升。这是大自然给予我们的补偿。',
  },
  tom: {
    name: '酒馆老板汤姆',
    greets: [
      '来啦！想吃点什么？或者喝一杯听听消息？',
      '嘿！好久不见，还是老样子来杯麦酒？',
      '今天厨房有特制的炖肉，要不要尝尝？',
    ],
    talk: [
      '我这酒馆可是小镇的信息交流中心，什么消息都能打听到。',
      '最近的传闻你也听说了吧？王室那边闹得可凶了。',
      '冬幕节来我这，有特制暖身套餐，保证你喜欢！',
      '今天刚从一个旅行商人那听到个有趣的消息...',
      '别忘了，酒馆里的传闻有时候比委托还有价值。',
    ],
    festival: {
      '丰收节': '丰收节特制大餐！用最新鲜的食材做的，吃饱了再去冒险！',
      '星光节': '今晚酒馆延长营业！来和大家一起庆祝星光节吧！',
      '冬幕节': '特制暖身红酒和烤肉套餐，冬幕节限定哦！',
      '新年节': '新年快乐！第一杯免费！',
    },
    tide: '潮汐期间冒险家们都不敢出门，酒馆里倒是热闹了不少...来听听大家都在聊什么？',
  },
  john: {
    name: '旅馆老约翰',
    greets: [
      '欢迎欢迎！要住店还是休息？',
      '旅途劳累了吧？来，坐下歇歇。',
      '今天天气不错，不过记得早点回来休息哦。',
    ],
    talk: [
      '我和老伴在这开了三十年旅馆了，什么冒险家都见过。',
      '我们不关心什么政治，只希望大家都能平安。',
      '节日期间住店有礼物哦，这是我们夫妇的一点心意。',
      '每天都有新面孔，但老顾客回来的时候最让人开心。',
      '我和老伴的故事？哈哈，那可是很长的故事了...',
    ],
    festival: {
      '丰收节': '丰收节快乐！住店的客人都送一份自制的苹果派！',
      '星光节': '晚上记得去广场看灯，回来我给你留门。',
      '冬幕节': '每个房间都生了火炉，暖暖和和的。节日快乐！',
      '新年节': '新年快乐！今年也请多关照了。',
    },
    tide: '魔力潮汐的夜晚总是格外不安宁...今晚住下吧，我给你打个折。',
  },
};

// ==================== 成就定义 ====================
const ACHIEVEMENTS = [
  { id: "first_quest", name: "初次冒险", desc: "完成第一次委托", icon: "Q", check: () => GameState.flags.totalQuestsCompleted >= 1 },
  { id: "hundred_battles", name: "百战勇士", desc: "赢得100场战斗", icon: "B", check: () => (GameState.flags.totalBattlesWon || 0) >= 100 },
  { id: "golem_slayer", name: "岩石克星", desc: "击败10只岩石傀儡", icon: "G", check: () => (GameState.flags.rockGolemsKilled || 0) >= 10 },
  { id: "rich", name: "万元户", desc: "攒够10000金币", icon: "R", check: () => GameState.gold >= 10000 },
  { id: "house", name: "买房达人", desc: "买到房子(通关)", icon: "H", check: () => GameState.flags.housePurchased },
  { id: "quest_master", name: "委托大师", desc: "完成20个委托", icon: "M", check: () => GameState.flags.totalQuestsCompleted >= 20 },
  { id: "explorer", name: "探索者", desc: "去过所有4个区域", icon: "E", check: () => { const z = GameState.flags.visitedZones || {}; return z.blackPineForest && z.rockyValley && z.mistySwamp && z.abandonedMine; } },
  { id: "tide_survivor", name: "潮汐幸存者", desc: "在魔力潮汐期间赢得10场战斗", icon: "T", check: () => (GameState.flags.tideBattlesWon || 0) >= 10 },
  { id: "collector", name: "收藏家", desc: "拥有10件不同装备", icon: "C", check: () => { const eq = new Set(); for (const c of GameState.party) for (const s of ["weapon","helmet","armor","boots"]) if (c.equipment[s]) eq.add(c.equipment[s].name); for (const k of Object.keys(GameState.inventory)) if (ITEMS[k] && ["剑","斧","弓","杖","盔","甲","靴"].some(t => k.includes(t))) eq.add(k); return eq.size >= 10; } },
  { id: "veteran", name: "老兵不死", desc: "任意角色达到20级", icon: "V", check: () => GameState.party.some(c => c.level >= 20) },
];

// ==================== 精灵定义(像素画数据) ====================
// 16x16颜色索引，用于Canvas绘制放大
// 颜色索引: 0=透明 1=黑 2=深灰 3=浅灰 4=白 5=肤色 6=红 7=深红 8=蓝 9=深蓝 A=金 B=绿 C=深绿 D=棕 E=深棕
const SPRITE_DATA = {
  // 主角(蓝衣战士)
  hero: [
    '......5555......',
    '.....577775.....',
    '....57777775....',
    '....57777775....',
    '.....577775.....',
    '......8888......',
    '.....888888.....',
    '....88....88....',
    '....88....88....',
    '....88888888....',
    '.....88..88.....',
    '.....88..88.....',
    '.....88..88.....',
    '....88....88....',
    '....88....88....',
    '....88....88....',
  ],
  // 艾拉(红衣双马尾)
  ela: [
    '....66..66.....',
    '....666666.....',
    '....666666.....',
    '.....5775......',
    '....577775.....',
    '....577775.....',
    '.....6666......',
    '....666666.....',
    '...66....66....',
    '...66....66....',
    '...66666666....',
    '....66..66.....',
    '....66..66.....',
    '...66....66....',
    '...66....66....',
    '...66....66....',
  ],
  // 塞拉菲娜(金发白裙)
  seraphina: [
    '.....AAAA......',
    '....AAAAAA.....',
    '....AAAAAA.....',
    '.....5775......',
    '....577775.....',
    '....577775.....',
    '......44.......',
    '.....4444......',
    '....44..44.....',
    '....44..44.....',
    '....444444.....',
    '.....44.44.....',
    '.....44.44.....',
    '....44...44....',
    '....44...44....',
    '....44...44....',
  ],
  // 史莱姆
  slime: [
    '................',
    '......BBBB......',
    '....BBBBBBBB....',
    '...BBBBBBBBBB...',
    '..BBBBBBBBBBBB..',
    '..BBBBBBBBBBBB..',
    '.BBBBBBBBBBBBBB.',
    '.BBBBBBBBBBBBBB.',
    '.BBBBBBBBBBBBBB.',
    '.BBBBBBBBBBBBBB.',
    '..BBBBBBBBBBBB..',
    '..BBBBBBBBBBBB..',
    '...BBBBBBBBBB...',
    '....BBBBBBBB....',
    '......BBBB......',
    '................',
  ],
  // 哥布林
  goblin: [
    '................',
    '......CCCC......',
    '.....CCCCCC.....',
    '....CCCCCCCC....',
    '......5555......',
    '.....555555.....',
    '.....55..55.....',
    '....CCCCCCCC....',
    '....CC..CC......',
    '....CC..CC......',
    '....CC..CC......',
    '.....CC.CC......',
    '....CC...CC.....',
    '....CC...CC.....',
    '....CC...CC.....',
    '................',
  ],
  // 野狼
  wolf: [
    '................',
    '....3....3......',
    '...333..333.....',
    '...33333333.....',
    '...33333333.....',
    '....333333......',
    '...33333333.....',
    '..3333333333....',
    '..3333..3333....',
    '..3333..3333....',
    '..3333..3333....',
    '...333..333.....',
    '...333..333.....',
    '...333..333.....',
    '...33....33.....',
    '................',
  ],
  // 哥布林战士
  goblinWarrior: [
    '......DDDD......',
    '.....DDDDDD.....',
    '....DDDDDDDD....',
    '......5555......',
    '.....555555.....',
    '.....55..55.....',
    '....DDDDDDDD....',
    '...DDD....DDD...',
    '...DDD....DDD...',
    '...DDD....DDD...',
    '...DDDDDDDDDD...',
    '....DD.DD.DD....',
    '...DD..DD..DD...',
    '...DD..DD..DD...',
    '...DD..DD..DD...',
    '................',
  ],
  // 食人魔
  ogre: [
    '......DDDD......',
    '....DDDDDDDD....',
    '...DDDDDDDDDD...',
    '......5555......',
    '.....577775.....',
    '....57777775....',
    '....55....55....',
    '...EEEEEEEEEE...',
    '..EEEEEEEEEEEE..',
    '..EEE......EEE..',
    '..EEE......EEE..',
    '..EEEEEEEEEEEE..',
    '...EEE.EE.EEE...',
    '..EEE..EE..EEE..',
    '..EEE......EEE..',
    '..EEE......EEE..',
  ],
  // 岩石傀儡
  rockGolem: [
    '......3333......',
    '....33333333....',
    '...3333333333...',
    '...33..33..33...',
    '..333..33..333..',
    '..333333333333..',
    '..333333333333..',
    '.33333333333333.',
    '.3333......3333.',
    '.3333......3333.',
    '.3333......3333.',
    '..3333....3333..',
    '...3333..3333...',
    '...3333..3333...',
    '...333....333...',
    '...333....333...',
  ],
};

// ==================== 精灵调色板 ====================
const SPRITE_PALETTE = {
  '0': null,           // 透明
  '1': '#1a1a1a',      // 黑
  '2': '#4a4a4a',      // 深灰
  '3': '#8a8a8a',      // 浅灰
  '4': '#e8e8e8',      // 白
  '5': '#e8c8a0',      // 肤色
  '6': '#c04040',      // 红
  '7': '#802020',      // 深红
  '8': '#4060c0',      // 蓝
  '9': '#202080',      // 深蓝
  'A': '#f0c040',      // 金
  'B': '#40a040',      // 绿
  'C': '#206020',      // 深绿
  'D': '#a07040',      // 棕
  'E': '#604020',      // 深棕
};
