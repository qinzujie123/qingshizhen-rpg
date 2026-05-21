/* ===== 青石镇旁观者：艾瑟拉见闻录 - 战斗系统 ===== */

const CombatState = {
  enemies: [],           // 敌方单位列表
  turnOrder: [],         // 行动顺序
  currentTurnIndex: 0,   // 当前行动者索引
  isAutoMode: false,     // 是否全自动模式
  log: [],               // 战斗日志
  phase: 'waiting',      // waiting | playerAction | enemyAction | animating | victory | defeat
  selectedChar: null,    // 当前选中的我方角色
  selectedSkill: null,   // 当前选中的技能
  selectedTarget: null,  // 当前选中的目标
  animTimer: 0,          // 动画计时器
  turnCount: 0,          // 回合数
  totalExpGain: 0,       // 总经验
  totalGoldGain: 0,      // 总金币
  drops: [],             // 掉落物
};

// 初始化战斗
function startCombat(monsterKey, count, zone) {
  const monsterData = MONSTERS[monsterKey];
  if (!monsterData) return;

  // 重置战斗状态
  CombatState.enemies = [];
  CombatState.turnOrder = [];
  CombatState.currentTurnIndex = 0;
  CombatState.isAutoMode = false;
  CombatState.log = [];
  CombatState.phase = 'waiting';
  CombatState.selectedChar = null;
  CombatState.selectedSkill = null;
  CombatState.selectedTarget = null;
  CombatState.animTimer = 0;
  CombatState.turnCount = 0;
  CombatState.totalExpGain = 0;
  CombatState.totalGoldGain = 0;
  CombatState.drops = [];
  Renderer.particles = [];

  // 创建敌方单位
  const tideActive = GameState.currentTide === 'active';
  for (let i = 0; i < count; i++) {
    const enemy = createEnemy(monsterData, i, tideActive, monsterKey);
    CombatState.enemies.push(enemy);
  }

  // 确保我方存活角色状态正常
  for (const char of GameState.party) {
    char.alive = char.hp > 0;
    char.shield = 0;
    char.buffs = [];
    if (!char.alive) {
      char.hp = Math.floor(char.maxHp * 0.5);
      char.mp = Math.floor(char.maxMp * 0.5);
      char.alive = true;
    }
  }

  // 生成行动顺序
  buildTurnOrder();

  GameState.combat = CombatState;
  GameState.scene = 'combat';

  const enemyNames = CombatState.enemies.map(e => e.name).join('、');
  addMessage(`遭遇了 ${enemyNames}！进入战斗！`, 'combat');
  CombatState.log.push(`遭遇了${count}只${monsterData.name}！`);
}

function createEnemy(data, index, tideActive, monsterKey) {
  const mult = tideActive ? 1.5 : 1.0;
  return {
    id: index,
    name: data.name + (index > 0 ? String.fromCharCode(65 + index) : ''),
    spriteData: data.spriteData,
    monsterKey: monsterKey,
    color: data.color,
    hp: Math.floor(data.hp * mult),
    maxHp: Math.floor(data.hp * mult),
    atk: Math.floor(data.atk * mult),
    def: Math.floor(data.def * mult),
    spd: data.spd,
    exp: data.exp,
    gold: data.gold,
    dropRate: data.dropRate,
    drops: data.drops,
    alive: true,
    buffs: [],
  };
}

function buildTurnOrder() {
  CombatState.turnOrder = [];
  const allUnits = [];

  // 我方存活角色
  for (const char of GameState.party) {
    if (char.alive) {
      allUnits.push({ type: 'player', char: char, spd: getEffectiveStats(char).spd });
    }
  }

  // 敌方存活
  for (const enemy of CombatState.enemies) {
    if (enemy.alive) {
      allUnits.push({ type: 'enemy', enemy: enemy, spd: enemy.spd });
    }
  }

  // 按速度排序(高速度优先)
  allUnits.sort((a, b) => b.spd - a.spd);

  CombatState.turnOrder = allUnits;
  CombatState.currentTurnIndex = 0;
}

// ==================== 战斗渲染 ====================
function drawCombatBackground(zone) {
  const ctx = Renderer.ctx;
  const zoneKey = GameState.currentZone;

  switch (zoneKey) {
    case 'blackPineForest':
      // 黑松林：深绿背景+树木剪影
      const fGrd = ctx.createLinearGradient(0, 0, 0, 400);
      fGrd.addColorStop(0, '#1a2a18');
      fGrd.addColorStop(1, '#2a4a28');
      ctx.fillStyle = fGrd;
      ctx.fillRect(0, 0, GAME_CONST.CANVAS_W, 400);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = '#0a1a08';
        ctx.fillRect(100 + i * 90, 250 - i * 15, 12, 120 + i * 10);
        ctx.fillStyle = '#1a3a18';
        ctx.fillRect(94 + i * 90, 200 - i * 10, 24, 80);
      }
      break;
    case 'rockyValley':
      // 乱石峡谷：红褐色背景+岩石
      const rGrd = ctx.createLinearGradient(0, 0, 0, 400);
      rGrd.addColorStop(0, '#4a3030');
      rGrd.addColorStop(1, '#6a4030');
      ctx.fillStyle = rGrd;
      ctx.fillRect(0, 0, GAME_CONST.CANVAS_W, 400);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = '#5a4030';
        ctx.fillRect(80 + i * 130, 280, 50 + i * 10, 30);
        ctx.fillStyle = '#4a3020';
        ctx.fillRect(90 + i * 130, 260, 30, 40);
      }
      break;
    case 'mistySwamp':
      // 迷雾沼泽：暗绿+雾气
      ctx.fillStyle = '#1a2a1a';
      ctx.fillRect(0, 0, GAME_CONST.CANVAS_W, 400);
      for (let i = 0; i < 15; i++) {
        ctx.fillStyle = `rgba(160, 200, 160, ${0.03 + i * 0.005})`;
        ctx.fillRect(0, 50 + i * 22, GAME_CONST.CANVAS_W, 20);
      }
      // 枯树
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = '#2a3a1a';
        ctx.fillRect(60 + i * 160, 220, 8, 100);
        ctx.fillRect(40 + i * 160, 200, 50, 8);
        ctx.fillRect(45 + i * 160, 180, 15, 20);
      }
      break;
    case 'abandonedMine':
      // 废弃矿洞：黑暗+矿石
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, GAME_CONST.CANVAS_W, 400);
      for (let i = 0; i < 10; i++) {
        const ox = (i * 83 + 17) % GAME_CONST.CANVAS_W;
        const oy = (i * 67 + 31) % 350;
        ctx.fillStyle = i % 3 === 0 ? '#c0a040' : i % 3 === 1 ? '#6080a0' : '#4a4a3a';
        ctx.fillRect(ox, oy, 3 + i % 4, 3 + i % 3);
      }
      // 矿道支架
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(180 + i * 120, 100, 8, 280);
        ctx.fillRect(160 + i * 120, 100, 48, 8);
      }
      break;
    default:
      ctx.fillStyle = '#1a2a10';
      ctx.fillRect(0, 0, GAME_CONST.CANVAS_W, 400);
  }
}

function renderCombatScreen() {
  clearUIButtons();
  const ctx = Renderer.ctx;
  const zone = GameState.currentZone ? MAP_DATA[GameState.currentZone] : null;

  // 战斗背景 - 根据区域绘制不同场景
  drawCombatBackground(zone);

  // 魔力潮汐紫色光晕
  if (GameState.currentTide === 'active') {
    ctx.fillStyle = 'rgba(80, 20, 80, 0.15)';
    ctx.fillRect(0, 0, GAME_CONST.CANVAS_W, GAME_CONST.CANVAS_H);
    // 边缘脉冲光晕
    const pulse = Math.sin(Date.now() / 800) * 0.05 + 0.1;
    ctx.fillStyle = `rgba(120, 40, 160, ${pulse})`;
    ctx.fillRect(0, 0, GAME_CONST.CANVAS_W, 10);
    ctx.fillRect(0, GAME_CONST.CANVAS_H - 10, GAME_CONST.CANVAS_W, 10);
    ctx.fillRect(0, 0, 10, GAME_CONST.CANVAS_H);
    ctx.fillRect(GAME_CONST.CANVAS_W - 10, 0, 10, GAME_CONST.CANVAS_H);
  }

  // 地面 - 根据区域
  const groundColor = zone ? zone.grassColor : '#3a4a20';
  const grd = ctx.createLinearGradient(0, 370, 0, GAME_CONST.CANVAS_H);
  grd.addColorStop(0, groundColor);
  grd.addColorStop(1, '#1a1a0a');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 370, GAME_CONST.CANVAS_W, 230);

  // 左侧：我方角色(竖向排列)
  for (let i = 0; i < GameState.party.length; i++) {
    const char = GameState.party[i];
    const x = 50 + i * 90;
    const y = 280;
    drawSprite(char.key, x, y, 3);
    drawPixelText(char.name, x - 5, y + 52, '#e8d5b7', 1);
    drawPixelText(`Lv.${char.level}`, x - 5, y + 64, '#a09070', 1);
    drawHPBar(x - 10, y + 78, 70, 8, char.hp, char.maxHp);
    drawMPBar(x - 10, y + 88, 70, 6, char.mp, char.maxMp);

    if (!char.alive) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(x, y, 48, 48);
      drawPixelText('倒下', x, y + 20, '#f04040', 1);
    }

    // 选中高亮
    if (CombatState.selectedChar === char && CombatState.phase === 'playerAction') {
      ctx.strokeStyle = '#f0c040';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 2, y - 2, 52, 100);
    }
  }

  // 右侧：敌方角色
  const enemyCount = CombatState.enemies.length;
  for (let i = 0; i < enemyCount; i++) {
    const enemy = CombatState.enemies[i];
    const x = 480 + (i % 3) * 100;
    const y = 200 + Math.floor(i / 3) * 120;
    drawSprite(enemy.spriteData, x, y, 3);
    drawPixelText(enemy.name, x - 10, y + 52, '#f08080', 1);
    drawHPBar(x - 10, y + 64, 70, 8, enemy.hp, enemy.maxHp);

    if (!enemy.alive) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(x, y, 48, 48);
    }

    // 选中高亮
    if (CombatState.selectedTarget === enemy && CombatState.phase === 'targetSelect') {
      ctx.strokeStyle = '#f04040';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 2, y - 2, 52, 80);
    }
  }

  // 底部操作区
  renderCombatUI();

  // 粒子效果
  drawParticles();

  // 屏幕震动
  if (Renderer.screenShake > 0) {
    applyScreenShake();
  }
}

function renderCombatUI() {
  const ctx = Renderer.ctx;
  const y = 460;

  // 背景
  ctx.fillStyle = 'rgba(10, 8, 5, 0.92)';
  ctx.fillRect(0, y, GAME_CONST.CANVAS_W, 140);
  ctx.strokeStyle = '#4a3a2a';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, y, GAME_CONST.CANVAS_W, 140);

  clearUIButtons();

  // 战斗日志(左上)
  const recentLogs = CombatState.log.slice(-3);
  let ly = y + 5;
  for (const log of recentLogs) {
    drawPixelText(log, 10, ly, '#c0a060', 1);
    ly += 14;
  }

  const btnY = y + 55;
  const btnW = 100;
  const btnH = 28;

  if (CombatState.phase === 'victory') {
    drawPixelTextCenter('胜 利 !', y + 10, '#f0c040', 3);
    drawPixelTextCenter(`获得 ${CombatState.totalExpGain}EXP  ${CombatState.totalGoldGain}G`, y + 40, '#80c040', 2);
    let dropStr = CombatState.drops.map(d => `${d.name}x${d.count}`).join(' ');
    if (dropStr) drawPixelTextCenter(`掉落: ${dropStr}`, y + 55, '#c0a060', 1);

    drawButton(300, btnY + 20, 200, btnH, '返回探索地图', false, true);
    registerButton('victory_continue', 300, btnY + 20, 200, btnH, endCombat);
    return;
  }

  if (CombatState.phase === 'defeat') {
    drawPixelTextCenter('全 灭 ...', y + 10, '#f04040', 3);
    drawPixelTextCenter('自动返回旅馆，恢复50%HP/MP，不损失任何物品和金币', y + 40, '#a09070', 1);

    drawButton(300, btnY + 20, 200, btnH, '返回青石镇', false, true);
    registerButton('defeat_continue', 300, btnY + 20, 200, btnH, () => {
      // 恢复50%
      for (const char of GameState.party) {
        char.hp = Math.floor(char.maxHp * 0.5);
        char.mp = Math.floor(char.maxMp * 0.5);
        char.alive = true;
      }
      CombatState.phase = 'waiting';
      GameState.combat = null;
      returnToTown();
    });
    return;
  }

  // 手动模式按钮
  if (!CombatState.isAutoMode) {
    if (CombatState.phase === 'playerAction') {
      const char = CombatState.selectedChar;
      if (char) {
        drawPixelText(`${char.name} 的行动`, 10, btnY - 15, '#f0c040', 2);
        drawPixelText(`HP:${char.hp}/${char.maxHp} MP:${char.mp}/${char.maxMp}`, 200, btnY - 10, '#e8d5b7', 1);

        // 技能按钮(带图标，最多4个)
        const skillIconKeys = ['skill_attack', 'skill_aoe', 'skill_attack', 'skill_buff', 'skill_heal', 'skill_shield', 'skill_revive'];
        for (let i = 0; i < char.skills.length && i < 4; i++) {
          const skill = char.skills[i];
          const sx = 5 + i * 135;
          const disabled = char.mp < skill.mpCost;

          // 技能背景
          ctx.fillStyle = disabled ? '#1a1a1a' : '#2a1a0a';
          ctx.fillRect(sx, btnY, 128, btnH + 16);
          ctx.strokeStyle = disabled ? '#3a3a3a' : '#5a4a2a';
          ctx.lineWidth = 1;
          ctx.strokeRect(sx, btnY, 128, btnH + 16);

          // 小技能图标
          const iconKey = skillIconKeys[skill.type === 'attack' ? 0 : skill.type === 'aoe' ? 1 : skill.type === 'buff' ? 3 : skill.type === 'heal' ? 4 : skill.type === 'shield' ? 5 : skill.type === 'revive' ? 6 : 0];
          drawSpriteImage(iconKey, sx + 2, btnY + 1, 1.5);

          // 技能名
          drawPixelText(skill.name, sx + 4, btnY + 16, disabled ? '#6a6a6a' : '#e8d5b7', 1);
          drawPixelText(`${skill.mpCost}MP`, sx + 4, btnY + 26, disabled ? '#4a4a4a' : '#8a8a8a', 1);

          if (!disabled) {
            const skillIdx = i;
            registerButton('skill_' + i, sx, btnY, 128, btnH + 16, () => selectSkill(skillIdx));
          }
        }

        // 右侧：防御+道具+物品快捷栏
        const rightX = 555;
        drawButton(rightX, btnY, 72, 20, '防御', false, false);
        registerButton('defend', rightX, btnY, 72, 20, () => playerDefend());

        drawButton(rightX, btnY + 24, 72, 20, '道具', false, false);
        registerButton('item_menu', rightX, btnY + 24, 72, 20, () => openCombatItemMenu());

        // 快捷物品显示(第一个消耗品)
        const consumables = Object.entries(GameState.inventory).filter(([n, c]) => {
          const it = ITEMS[n]; return it && it.type === 'consumable' && c > 0;
        });
        if (consumables.length > 0) {
          const [itemName, itemCount] = consumables[0];
          drawPixelText(`${itemName}x${itemCount}`, rightX - 50, btnY + 24, '#c0a060', 1);
        }
      }
    }

    if (CombatState.phase === 'targetSelect') {
      drawPixelText('点击敌人选择攻击目标', 10, btnY - 15, '#f0c040', 1);
      drawButton(250, btnY, 120, btnH, '取消选择', false, false);
      registerButton('cancel_target', 250, btnY, 120, btnH, () => {
        CombatState.phase = 'playerAction';
        CombatState.selectedTarget = null;
        CombatState.selectedSkill = null;
      });
    }
  }

  // 模式切换
  const modeStr = CombatState.isAutoMode ? '切换手动' : '全自动';
  const autoColor = CombatState.isAutoMode;
  ctx.fillStyle = CombatState.isAutoMode ? '#2a4a1a' : '#2a1a1a';
  ctx.fillRect(640, btnY + 40, 130, 28);
  ctx.strokeStyle = CombatState.isAutoMode ? '#40a040' : '#4a4a4a';
  ctx.lineWidth = 2;
  ctx.strokeRect(640, btnY + 40, 130, 28);
  drawPixelText(modeStr, 648, btnY + 48, CombatState.isAutoMode ? '#80f080' : '#a0a0a0', 1);
  registerButton('toggle_auto', 640, btnY + 40, 130, 28, toggleAutoMode);

  // 回合信息 + 魔力潮汐标记
  drawPixelText(`回合:${CombatState.turnCount}`, 650, y + 5, '#8a8a8a', 1);
  if (GameState.currentTide === 'active') {
    drawPixelText('⚠魔力潮汐', 10, y + 5, '#c040c0', 1);
  }
}

// ==================== 战斗逻辑 ====================
function toggleAutoMode() {
  CombatState.isAutoMode = !CombatState.isAutoMode;
  CombatState.log.push(CombatState.isAutoMode ? '切换为全自动模式' : '切换为手动模式');

  if (CombatState.isAutoMode && CombatState.phase === 'playerAction') {
    // AI自动选择
    executeAutoAction();
  }
}

function selectSkill(skillIdx) {
  const char = CombatState.selectedChar;
  if (!char || skillIdx >= char.skills.length) return;

  const skill = char.skills[skillIdx];
  if (char.mp < skill.mpCost) {
    CombatState.log.push(`${char.name}的MP不足！`);
    return;
  }

  CombatState.selectedSkill = skill;

  // 治疗类技能不需要选目标(自动治疗HP最低的队友)
  if (skill.type === 'heal' || skill.type === 'shield') {
    executePlayerAction(findLowestHpAlly(), skill);
    return;
  }
  if (skill.type === 'revive') {
    const deadAlly = GameState.party.find(c => !c.alive);
    if (deadAlly) {
      executePlayerAction(deadAlly, skill);
    } else {
      CombatState.log.push('没有倒下的队友！');
      CombatState.phase = 'playerAction';
    }
    return;
  }
  if (skill.type === 'buff') {
    executePlayerAction(char, skill);
    return;
  }

  // 攻击类技能需要选目标
  CombatState.phase = 'targetSelect';
  // 自动选择第一个存活敌人
  const firstEnemy = CombatState.enemies.find(e => e.alive);
  if (firstEnemy) CombatState.selectedTarget = firstEnemy;
}

function playerDefend() {
  executePlayerAction(CombatState.selectedChar, { name: '防御', type: 'defend', mpCost: 0, power: 0 });
}

function executePlayerAction(target, skill) {
  const char = CombatState.selectedChar;
  if (!char || !target) return;

  char.mp -= skill.mpCost;
  CombatState.phase = 'animating';
  CombatState.animTimer = 15;

  // 执行效果
  switch (skill.type) {
    case 'attack':
      performAttack(char, target, skill);
      break;
    case 'aoe':
      for (const enemy of CombatState.enemies) {
        if (enemy.alive) performAttack(char, enemy, skill);
      }
      break;
    case 'heal':
      const healAmt = Math.floor(getEffectiveStats(char).atk * (skill.power || 2.0));
      target.hp = Math.min(target.maxHp, target.hp + healAmt);
      spawnHealNumber(150, 300, healAmt);
      sfxHeal();
      CombatState.log.push(`${char.name} 对 ${target.name} 使用了${skill.name}，恢复${healAmt}HP！`);
      break;
    case 'shield':
      target.shield = skill.shieldHp || 80;
      CombatState.log.push(`${char.name} 对 ${target.name} 使用了${skill.name}，获得${target.shield}护盾！`);
      break;
    case 'revive':
      target.hp = Math.floor(target.maxHp * (skill.revivePct || 0.5));
      target.alive = true;
      spawnHealNumber(150, 300, target.hp);
      CombatState.log.push(`${char.name} 使用了${skill.name}，${target.name}复活了！`);
      break;
    case 'buff':
      char.buffs.push({ stat: 'atk', value: skill.buffAtk || 0.5, duration: skill.duration || 3 });
      CombatState.log.push(`${char.name} 使用了${skill.name}，全属性提升！`);
      break;
    case 'defend':
      char.buffs.push({ stat: 'def', value: 0.5, duration: 1 });
      CombatState.log.push(`${char.name} 进行防御，本回合受伤减半！`);
      break;
  }

  CombatState.selectedSkill = null;
  CombatState.selectedTarget = null;
}

function performAttack(attacker, defender, skill) {
  const attackerStats = attacker.atk !== undefined ? getEffectiveStats(attacker) : { atk: attacker.atk };
  const defenderDef = defender.def !== undefined ? defender.def : (defender.def || 10);

  const baseDmg = attackerStats.atk * (skill.power || 1.0);
  const variance = 0.9 + Math.random() * 0.2; // 10%浮动
  let dmg = Math.floor(baseDmg * variance - defenderDef * 0.3);
  dmg = Math.max(1, dmg);

  // 暴击判定
  const critRate = 0.05 + (skill.critBonus || 0);
  const isCrit = Math.random() < critRate;
  if (isCrit) dmg = Math.floor(dmg * 1.8);

  // 先扣护盾
  if (defender.shield > 0) {
    if (defender.shield >= dmg) {
      defender.shield -= dmg;
      dmg = 0;
    } else {
      dmg -= defender.shield;
      defender.shield = 0;
    }
  }

  // 检查防御buff
  const defBuff = defender.buffs ? defender.buffs.find(b => b.stat === 'def') : null;
  if (defBuff) dmg = Math.floor(dmg * (1 - defBuff.value));

  defender.hp -= dmg;
  if (defender.hp <= 0) {
    defender.hp = 0;
    defender.alive = false;
  }

  const attackerName = attacker.name || '主角';
  const skillName = skill.name === '普通攻击' ? '攻击' : skill.name;
  const critStr = isCrit ? ' 暴击!' : '';
  CombatState.log.push(`${attackerName} ${skillName} → ${defender.name}，造成${dmg}点伤害${critStr}`);

  // 视觉效果
  const defX = attacker.type === 'player' ? 500 : 150;
  const defY = 250 + (defender.id || 0) * 30;
  spawnDamageNumber(defX, defY, dmg, isCrit);
  if (isCrit) { triggerScreenShake(4); sfxCrit(); }
  else sfxAttack();
}

// ==================== AI自动战斗 ====================
function executeAutoAction() {
  const char = CombatState.selectedChar;
  if (!char) return;

  // 简单AI逻辑
  const aliveEnemies = CombatState.enemies.filter(e => e.alive);
  const aliveAllies = GameState.party.filter(c => c.alive);

  // 塞拉菲娜：优先治疗
  if (char.key === 'seraphina') {
    const hurtAlly = GameState.party.find(c => c.alive && c.hp < c.maxHp * 0.5);
    if (hurtAlly && char.mp >= 15) {
      // 使用治愈之光
      const healSkill = char.skills.find(s => s.type === 'heal');
      if (healSkill && char.mp >= healSkill.mpCost) {
        CombatState.selectedSkill = healSkill;
        executePlayerAction(hurtAlly, healSkill);
        return;
      }
    }
    const deadAlly = GameState.party.find(c => !c.alive);
    if (deadAlly && char.mp >= 40) {
      const reviveSkill = char.skills.find(s => s.type === 'revive');
      if (reviveSkill && char.mp >= reviveSkill.mpCost) {
        CombatState.selectedSkill = reviveSkill;
        executePlayerAction(deadAlly, reviveSkill);
        return;
      }
    }
  }

  // 艾拉：优先用强力技能
  if (char.key === 'ela') {
    if (aliveEnemies.length >= 2 && char.mp >= 15) {
      const aoeSkill = char.skills.find(s => s.type === 'aoe');
      if (aoeSkill && char.mp >= aoeSkill.mpCost) {
        CombatState.selectedSkill = aoeSkill;
        executePlayerAction(aliveEnemies[0], aoeSkill);
        return;
      }
    }
    if (aliveEnemies.length === 1 && char.mp >= 25) {
      const strongSkill = char.skills.find(s => s.name === '煌龙偃月');
      if (strongSkill && char.mp >= strongSkill.mpCost) {
        CombatState.selectedSkill = strongSkill;
        executePlayerAction(aliveEnemies[0], strongSkill);
        return;
      }
    }
  }

  // 主角：有MP用技能，没MP普攻
  if (char.key === 'hero') {
    if (aliveEnemies.length >= 2 && char.mp >= 20) {
      const aoeSkill = char.skills.find(s => s.type === 'aoe');
      if (aoeSkill && char.mp >= aoeSkill.mpCost) {
        CombatState.selectedSkill = aoeSkill;
        executePlayerAction(aliveEnemies[0], aoeSkill);
        return;
      }
    }
    if (aliveEnemies.length === 1 && char.mp >= 10) {
      const heavySkill = char.skills.find(s => s.name === '重斩');
      if (heavySkill && char.mp >= heavySkill.mpCost) {
        CombatState.selectedSkill = heavySkill;
        executePlayerAction(aliveEnemies[0], heavySkill);
        return;
      }
    }
  }

  // 默认普通攻击
  const normalAtk = char.skills.find(s => s.mpCost === 0);
  if (normalAtk && aliveEnemies.length > 0) {
    CombatState.selectedSkill = normalAtk;
    executePlayerAction(aliveEnemies[0], normalAtk);
  }
}

function findLowestHpAlly() {
  return GameState.party.filter(c => c.alive).reduce((lowest, c) =>
    (c.hp / c.maxHp) < (lowest.hp / lowest.maxHp) ? c : lowest
  );
}

// ==================== 敌人AI ====================
function executeEnemyAction(enemy) {
  if (!enemy.alive) return;

  CombatState.phase = 'animating';
  CombatState.animTimer = 10;

  // 随机选择目标
  const aliveAllies = GameState.party.filter(c => c.alive);
  if (aliveAllies.length === 0) return;
  const target = aliveAllies[Math.floor(Math.random() * aliveAllies.length)];

  // 敌人攻击
  const dmg = Math.max(1, Math.floor(enemy.atk * (0.9 + Math.random() * 0.2) - getEffectiveStats(target).def * 0.2));

  // 护盾减免
  let actualDmg = dmg;
  if (target.shield > 0) {
    if (target.shield >= actualDmg) {
      target.shield -= actualDmg;
      actualDmg = 0;
    } else {
      actualDmg -= target.shield;
      target.shield = 0;
    }
  }

  target.hp -= actualDmg;
  if (target.hp <= 0) {
    target.hp = 0;
    target.alive = false;
  }

  CombatState.log.push(`${enemy.name} 攻击了 ${target.name}，造成${actualDmg}点伤害`);
  spawnDamageNumber(150, 280 + target.id * 30, actualDmg, false);
}

// ==================== 战斗流程控制 ====================
function advanceCombat() {
  if (CombatState.phase === 'animating') {
    CombatState.animTimer--;
    if (CombatState.animTimer > 0) return;
    CombatState.phase = 'waiting';
    CombatState.selectedChar = null;
    CombatState.selectedSkill = null;
    CombatState.selectedTarget = null;
  }

  // 检查胜利/失败
  if (checkCombatEnd()) return;

  // 当前行动结束，推进到下一个
  if (CombatState.phase === 'waiting') {
    moveToNextTurn();
  }

  // 如果是玩家回合且自动模式
  if (CombatState.phase === 'playerAction' && CombatState.isAutoMode) {
    executeAutoAction();
  }
}

function moveToNextTurn() {
  // 移除已死亡的单位
  CombatState.turnOrder = CombatState.turnOrder.filter(u => {
    if (u.type === 'player') return u.char.alive;
    return u.enemy.alive;
  });

  if (CombatState.turnOrder.length === 0) {
    checkCombatEnd();
    return;
  }

  CombatState.currentTurnIndex = CombatState.currentTurnIndex % CombatState.turnOrder.length;
  const current = CombatState.turnOrder[CombatState.currentTurnIndex];

  if (current.type === 'player') {
    CombatState.phase = 'playerAction';
    CombatState.selectedChar = current.char;
    CombatState.selectedSkill = null;
    CombatState.selectedTarget = null;

    // 减少buff持续时间
    tickBuffs(current.char);
  } else {
    CombatState.phase = 'enemyAction';
    executeEnemyAction(current.enemy);
  }

  CombatState.currentTurnIndex++;
  if (CombatState.currentTurnIndex >= CombatState.turnOrder.length) {
    CombatState.currentTurnIndex = 0;
    CombatState.turnCount++;
  }
}

function tickBuffs(char) {
  for (let i = char.buffs.length - 1; i >= 0; i--) {
    char.buffs[i].duration--;
    if (char.buffs[i].duration <= 0) {
      CombatState.log.push(`${char.name}的增益效果消失了`);
      char.buffs.splice(i, 1);
    }
  }
}

function checkCombatEnd() {
  const allEnemiesDead = CombatState.enemies.every(e => !e.alive);
  const allAlliesDead = GameState.party.every(c => !c.alive);

  if (allEnemiesDead) {
    CombatState.phase = 'victory';
    sfxVictory();
    processVictory();
    return true;
  }

  if (allAlliesDead) {
    CombatState.phase = 'defeat';
    sfxDefeat();
    return true;
  }

  return false;
}

function processVictory() {
  // 计算奖励
  let totalExp = 0;
  let totalGold = 0;
  const drops = [];

  for (const enemy of CombatState.enemies) {
    totalExp += enemy.exp || 0;
    totalGold += enemy.gold || 0;
    // 掉落判定
    if (enemy.drops) {
      for (const drop of enemy.drops) {
        if (Math.random() < drop.rate) {
          const existing = drops.find(d => d.name === drop.item);
          if (existing) existing.count++;
          else drops.push({ name: drop.item, count: 1 });
        }
      }
    }
  }

  CombatState.totalExpGain = totalExp;
  CombatState.totalGoldGain = totalGold;
  CombatState.drops = drops;

  // 发放奖励
  GameState.gold += totalGold;
  for (const char of GameState.party) {
    if (char.alive) gainExp(char, Math.floor(totalExp / GameState.party.filter(c => c.alive).length));
  }
  for (const drop of drops) {
    addItem(drop.name, drop.count);
  }

  // 更新委托进度
  updateQuestProgress();

  addMessage(`战斗胜利！获得${totalExp}EXP，${totalGold}G`, 'reward');

  // 成就追踪
  GameState.flags.totalBattlesWon = (GameState.flags.totalBattlesWon || 0) + 1;
  if (GameState.currentTide === 'active') {
    GameState.flags.tideBattlesWon = (GameState.flags.tideBattlesWon || 0) + 1;
  }
  for (const enemy of CombatState.enemies) {
    if (enemy.monsterKey === 'rockGolem') {
      GameState.flags.rockGolemsKilled = (GameState.flags.rockGolemsKilled || 0) + 1;
    }
  }
}


function updateQuestProgress() {
  for (const quest of GameState.activeQuests) {
    if (!GameState.questProgress[quest.name]) {
      GameState.questProgress[quest.name] = {};
    }
    for (const target of quest.targets) {
      const killed = CombatState.enemies.filter(
        e => !e.alive && e.monsterKey === target.monster
      ).length;
      GameState.questProgress[quest.name][target.monster] =
        (GameState.questProgress[quest.name][target.monster] || 0) + killed;
    }

    // 检查是否完成
    let completed = true;
    for (const target of quest.targets) {
      const progress = GameState.questProgress[quest.name][target.monster] || 0;
      if (progress < target.count) { completed = false; break; }
    }

    if (completed && GameState.completedQuestsToday < 5) {
      GameState.gold += quest.reward;
      for (const char of GameState.party) {
        gainExp(char, quest.expBonus);
      }
      addMessage(`委托完成: ${quest.name}！获得${quest.reward}G + ${quest.expBonus}EXP！`, 'reward');
      GameState.completedQuestsToday++;
          GameState.flags.totalQuestsCompleted = (GameState.flags.totalQuestsCompleted || 0) + 1;
      // 标记为已完成(从活跃委托中移除)
      quest._completed = true;
    }
  }

  // 清理已完成的委托
  GameState.activeQuests = GameState.activeQuests.filter(q => !q._completed);
}

function endCombat() {
  CombatState.phase = 'waiting';
  GameState.combat = null;
  if (GameState.currentZone) {
    GameState.scene = 'explore';
  } else {
    GameState.scene = 'town';
  }
}

// ==================== 战斗道具 ====================
function openCombatItemMenu() {
  // 简化：列出可用消耗品让玩家选择使用
  const consumables = Object.entries(GameState.inventory).filter(([name, count]) => {
    const item = ITEMS[name];
    return item && item.type === 'consumable' && count > 0;
  });

  if (consumables.length === 0) {
    CombatState.log.push('没有可用的道具！');
    return;
  }

  // 使用第一个可用的消耗品在当前选中的角色上
  const [itemName, count] = consumables[0];
  const item = ITEMS[itemName];
  const char = CombatState.selectedChar;
  if (!char) return;

  removeItem(itemName, 1);
  if (item.effect.hp) {
    char.hp = Math.min(char.maxHp, char.hp + item.effect.hp);
    spawnHealNumber(150, 300, item.effect.hp);
  }
  if (item.effect.mp) {
    char.mp = Math.min(char.maxMp, char.mp + item.effect.mp);
  }
  if (item.effect.atkBuff) {
    char.buffs.push({ stat: 'atk', value: item.effect.atkBuff, duration: item.effect.duration || 3 });
  }
  if (item.effect.defBuff) {
    char.buffs.push({ stat: 'def', value: item.effect.defBuff, duration: item.effect.duration || 3 });
  }
  if (item.effect.spdBuff) {
    char.buffs.push({ stat: 'spd', value: item.effect.spdBuff, duration: item.effect.duration || 3 });
  }

  CombatState.log.push(`${char.name} 使用了 ${itemName}`);
  CombatState.phase = 'waiting';
}

// ==================== 战斗中的鼠标点击 ====================
function handleCombatClick(mx, my) {
  if (CombatState.phase !== 'targetSelect') return false;

  // 检测点击了哪个敌人
  const enemyCount = CombatState.enemies.length;
  for (let i = 0; i < enemyCount; i++) {
    const enemy = CombatState.enemies[i];
    if (!enemy.alive) continue;
    const x = 480 + (i % 3) * 100;
    const y = 200 + Math.floor(i / 3) * 120;
    if (mx >= x && mx <= x + 48 && my >= y && my <= y + 80) {
      CombatState.selectedTarget = enemy;
      if (CombatState.selectedSkill) {
        executePlayerAction(enemy, CombatState.selectedSkill);
      }
      return true;
    }
  }
  return false;
}
