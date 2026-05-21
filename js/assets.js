/* ===== 青石镇旁观者：艾瑟拉见闻录 - 素材加载器 ===== */
const AssetLoader = {
  images: {},      // { key: Image }
  loaded: false,
  totalCount: 0,
  loadedCount: 0,
  onProgress: null,
};

// 素材映射表
const ASSET_MAP = {
  // 角色
  hero: 'assets/characters/hero.png',
  ela: 'assets/characters/ela.png',
  seraphina: 'assets/characters/seraphina.png',
  // 怪物
  slime: 'assets/monsters/slime.png',
  goblin: 'assets/monsters/goblin.png',
  wolf: 'assets/monsters/wolf.png',
  goblinWarrior: 'assets/monsters/goblinWarrior.png',
  ogre: 'assets/monsters/ogre.png',
  rockGolem: 'assets/monsters/rockGolem.png',
  poisonToad: 'assets/monsters/poisonToad.png',
  swampWorm: 'assets/monsters/swampWorm.png',
  mineBat: 'assets/monsters/mineBat.png',
  stoneGiant: 'assets/monsters/stoneGiant.png',
  // NPC
  marcus: 'assets/npcs/marcus.png',
  lily: 'assets/npcs/lily.png',
  grul: 'assets/npcs/grul.png',
  elia: 'assets/npcs/elia.png',
  tom: 'assets/npcs/tom.png',
  john: 'assets/npcs/john.png',
  // 瓦片
  tile_grass: 'assets/tiles/grass.png',
  tile_path: 'assets/tiles/path.png',
  tile_tree: 'assets/tiles/tree.png',
  tile_rock: 'assets/tiles/rock.png',
  tile_building: 'assets/tiles/building.png',
  // 道具
  item_小回复药: 'assets/items/小回复药.png',
  item_中回复药: 'assets/items/中回复药.png',
  item_大回复药: 'assets/items/大回复药.png',
  item_剑: 'assets/items/剑.png',
  item_盾: 'assets/items/盾.png',
  item_金币: 'assets/items/金币.png',
  // UI图标
  skill_attack: 'assets/ui/skill_attack.png',
  skill_heal: 'assets/ui/skill_heal.png',
  skill_shield: 'assets/ui/skill_shield.png',
  skill_revive: 'assets/ui/skill_revive.png',
  skill_aoe: 'assets/ui/skill_aoe.png',
  skill_buff: 'assets/ui/skill_buff.png',
  skill_defend: 'assets/ui/skill_defend.png',
  icon_guild: 'assets/ui/icon_guild.png',
  icon_shop: 'assets/ui/icon_shop.png',
  icon_potion: 'assets/ui/icon_potion.png',
  icon_tavern: 'assets/ui/icon_tavern.png',
  icon_inn: 'assets/ui/icon_inn.png',
  icon_square: 'assets/ui/icon_square.png',
  // 天气
  rain_drop: 'assets/weather/rain_drop.png',
  snowflake: 'assets/weather/snowflake.png',
};

// 预加载所有素材
function preloadAssets(onProgress, onComplete) {
  const keys = Object.keys(ASSET_MAP);
  AssetLoader.totalCount = keys.length;
  AssetLoader.loadedCount = 0;
  AssetLoader.onProgress = onProgress;

  let pending = keys.length;

  if (pending === 0) {
    AssetLoader.loaded = true;
    if (onComplete) onComplete();
    return;
  }

  for (const key of keys) {
    const img = new Image();
    img.onload = () => {
      AssetLoader.loadedCount++;
      pending--;
      if (onProgress) onProgress(AssetLoader.loadedCount, AssetLoader.totalCount, key);
      if (pending === 0) {
        AssetLoader.loaded = true;
        if (onComplete) onComplete();
      }
    };
    img.onerror = () => {
      // 加载失败不阻塞，回退到代码绘制
      AssetLoader.loadedCount++;
      pending--;
      console.warn(`素材加载失败: ${key} (${ASSET_MAP[key]})，将使用代码绘制`);
      if (pending === 0) {
        AssetLoader.loaded = true;
        if (onComplete) onComplete();
      }
    };
    img.src = ASSET_MAP[key];
    AssetLoader.images[key] = img;
  }
}

// 获取已加载的素材图片
function getAssetImage(key) {
  const img = AssetLoader.images[key];
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}

// 检查素材是否已加载
function isAssetLoaded(key) {
  return getAssetImage(key) !== null;
}

// 绘制精灵(优先使用PNG素材)
function drawSpriteImage(key, x, y, scale) {
  scale = scale || GAME_CONST.SPRITE_SCALE;
  const img = getAssetImage(key);
  if (img) {
    const ctx = Renderer.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, x, y, img.width * scale / 4, img.height * scale / 4);
    return true;
  }
  return false;
}
