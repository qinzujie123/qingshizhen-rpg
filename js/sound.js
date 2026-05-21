/* ===== 青石镇旁观者：艾瑟拉见闻录 - 音效系统 (rFXGen wav + 振荡器回退) ===== */
const SoundFX = {
  ctx: null,
  enabled: true,
  buffers: {},       // 已解码的wav AudioBuffer
  useWav: false,     // 是否使用wav音效
};

function initSound() {
  try {
    SoundFX.ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    SoundFX.enabled = false;
  }
}

function resumeAudio() {
  if (SoundFX.ctx && SoundFX.ctx.state === 'suspended') {
    SoundFX.ctx.resume();
  }
}

// 预解码wav音效
async function loadSFXData() {
  if (!SoundFX.enabled || !SoundFX.ctx) return;

  const sfxMap = {
    click: SFX_DATA.blip,
    confirm: SFX_DATA.coin,
    attack: SFX_DATA.laser,
    hit: SFX_DATA.hit,
    crit: SFX_DATA.explosion,
    heal: SFX_DATA.powerup,
    levelUp: SFX_DATA.powerup,
    buy: SFX_DATA.coin,
    error: SFX_DATA.hit,
    victory: SFX_DATA.jump,
    defeat: SFX_DATA.explosion,
    quest: SFX_DATA.coin,
    warning: SFX_DATA.laser,
  };

  let loadedCount = 0;
  for (const [key, dataUri] of Object.entries(sfxMap)) {
    try {
      const resp = await fetch(dataUri);
      const arrayBuf = await resp.arrayBuffer();
      const audioBuf = await SoundFX.ctx.decodeAudioData(arrayBuf);
      SoundFX.buffers[key] = audioBuf;
      loadedCount++;
    } catch (e) {
      // 解码失败，此音效将用振荡器回退
    }
  }

  if (loadedCount > 0) {
    SoundFX.useWav = true;
  }
}

// 播放解码后的wav音效
function playSFX(name, vol) {
  if (!SoundFX.enabled || !SoundFX.ctx) return;
  try {
    resumeAudio();
    const buffer = SoundFX.buffers[name];
    if (buffer) {
      const source = SoundFX.ctx.createBufferSource();
      const gain = SoundFX.ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = vol || 0.3;
      gain.connect(SoundFX.ctx.destination);
      source.connect(gain);
      source.start(SoundFX.ctx.currentTime);
    }
  } catch (e) { /* silent fail */ }
}

// 振荡器回退音效
function playTone(freq, duration, type, vol) {
  if (!SoundFX.enabled || !SoundFX.ctx) return;
  try {
    resumeAudio();
    const osc = SoundFX.ctx.createOscillator();
    const gain = SoundFX.ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.value = freq;
    gain.gain.value = vol || 0.1;
    gain.gain.exponentialRampToValueAtTime(0.001, SoundFX.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(SoundFX.ctx.destination);
    osc.start(SoundFX.ctx.currentTime);
    osc.stop(SoundFX.ctx.currentTime + duration);
  } catch (e) { /* silent fail */ }
}

// ==================== 音效快捷方式 ====================
function sfxClick() {
  if (SoundFX.useWav) { playSFX('click', 0.2); return; }
  playTone(800, 0.05, 'square', 0.05);
}

function sfxConfirm() {
  if (SoundFX.useWav) { playSFX('confirm', 0.3); return; }
  playTone(600, 0.08, 'square', 0.08);
  setTimeout(() => playTone(900, 0.1, 'square', 0.08), 80);
}

function sfxAttack() {
  if (SoundFX.useWav) { playSFX('attack', 0.25); return; }
  playTone(200, 0.1, 'sawtooth', 0.08);
  playTone(150, 0.15, 'square', 0.06);
}

function sfxHit() {
  if (SoundFX.useWav) { playSFX('hit', 0.3); return; }
  playTone(100, 0.08, 'square', 0.1);
  playTone(80, 0.12, 'triangle', 0.08);
}

function sfxCrit() {
  if (SoundFX.useWav) { playSFX('crit', 0.35); return; }
  playTone(400, 0.06, 'square', 0.1);
  playTone(600, 0.06, 'square', 0.1);
  playTone(800, 0.1, 'square', 0.12);
}

function sfxHeal() {
  if (SoundFX.useWav) { playSFX('heal', 0.25); return; }
  playTone(500, 0.1, 'sine', 0.06);
  setTimeout(() => playTone(700, 0.1, 'sine', 0.06), 100);
  setTimeout(() => playTone(900, 0.15, 'sine', 0.06), 200);
}

function sfxLevelUp() {
  if (SoundFX.useWav) { playSFX('levelUp', 0.4); return; }
  playTone(400, 0.08, 'square', 0.08);
  setTimeout(() => playTone(500, 0.08, 'square', 0.08), 80);
  setTimeout(() => playTone(600, 0.08, 'square', 0.08), 160);
  setTimeout(() => playTone(800, 0.2, 'square', 0.1), 240);
}

function sfxBuy() {
  if (SoundFX.useWav) { playSFX('buy', 0.2); return; }
  playTone(800, 0.06, 'square', 0.06);
  setTimeout(() => playTone(1000, 0.06, 'square', 0.06), 60);
}

function sfxError() {
  if (SoundFX.useWav) { playSFX('error', 0.3); return; }
  playTone(150, 0.15, 'square', 0.08);
  playTone(100, 0.2, 'triangle', 0.1);
}

function sfxVictory() {
  if (SoundFX.useWav) { playSFX('victory', 0.35); return; }
  playTone(400, 0.1, 'square', 0.08);
  setTimeout(() => playTone(500, 0.1, 'square', 0.08), 100);
  setTimeout(() => playTone(600, 0.1, 'square', 0.08), 200);
  setTimeout(() => playTone(800, 0.3, 'square', 0.1), 300);
}

function sfxDefeat() {
  if (SoundFX.useWav) { playSFX('defeat', 0.35); return; }
  playTone(300, 0.15, 'triangle', 0.08);
  setTimeout(() => playTone(200, 0.15, 'triangle', 0.08), 150);
  setTimeout(() => playTone(100, 0.3, 'triangle', 0.1), 300);
}

function sfxQuest() {
  if (SoundFX.useWav) { playSFX('quest', 0.3); return; }
  playTone(500, 0.08, 'square', 0.06);
  setTimeout(() => playTone(700, 0.08, 'square', 0.06), 80);
  setTimeout(() => playTone(900, 0.15, 'square', 0.08), 160);
}

function sfxWarning() {
  if (SoundFX.useWav) { playSFX('warning', 0.3); return; }
  playTone(300, 0.15, 'sawtooth', 0.08);
  setTimeout(() => playTone(250, 0.15, 'sawtooth', 0.08), 200);
  setTimeout(() => playTone(200, 0.2, 'sawtooth', 0.1), 400);
}
