/* ===== 青石镇旁观者：艾瑟拉见闻录 - 简易音效系统 ===== */
const SoundFX = {
  ctx: null,
  enabled: true,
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
  playTone(800, 0.05, 'square', 0.05);
}

function sfxConfirm() {
  playTone(600, 0.08, 'square', 0.08);
  setTimeout(() => playTone(900, 0.1, 'square', 0.08), 80);
}

function sfxAttack() {
  playTone(200, 0.1, 'sawtooth', 0.08);
  playTone(150, 0.15, 'square', 0.06);
}

function sfxHit() {
  playTone(100, 0.08, 'square', 0.1);
  playTone(80, 0.12, 'triangle', 0.08);
}

function sfxCrit() {
  playTone(400, 0.06, 'square', 0.1);
  playTone(600, 0.06, 'square', 0.1);
  playTone(800, 0.1, 'square', 0.12);
}

function sfxHeal() {
  playTone(500, 0.1, 'sine', 0.06);
  setTimeout(() => playTone(700, 0.1, 'sine', 0.06), 100);
  setTimeout(() => playTone(900, 0.15, 'sine', 0.06), 200);
}

function sfxLevelUp() {
  playTone(400, 0.08, 'square', 0.08);
  setTimeout(() => playTone(500, 0.08, 'square', 0.08), 80);
  setTimeout(() => playTone(600, 0.08, 'square', 0.08), 160);
  setTimeout(() => playTone(800, 0.2, 'square', 0.1), 240);
}

function sfxBuy() {
  playTone(800, 0.06, 'square', 0.06);
  setTimeout(() => playTone(1000, 0.06, 'square', 0.06), 60);
}

function sfxError() {
  playTone(150, 0.15, 'square', 0.08);
  playTone(100, 0.2, 'triangle', 0.1);
}

function sfxVictory() {
  playTone(400, 0.1, 'square', 0.08);
  setTimeout(() => playTone(500, 0.1, 'square', 0.08), 100);
  setTimeout(() => playTone(600, 0.1, 'square', 0.08), 200);
  setTimeout(() => playTone(800, 0.3, 'square', 0.1), 300);
}

function sfxDefeat() {
  playTone(300, 0.15, 'triangle', 0.08);
  setTimeout(() => playTone(200, 0.15, 'triangle', 0.08), 150);
  setTimeout(() => playTone(100, 0.3, 'triangle', 0.1), 300);
}

function sfxQuest() {
  playTone(500, 0.08, 'square', 0.06);
  setTimeout(() => playTone(700, 0.08, 'square', 0.06), 80);
  setTimeout(() => playTone(900, 0.15, 'square', 0.08), 160);
}

function sfxWarning() {
  playTone(300, 0.15, 'sawtooth', 0.08);
  setTimeout(() => playTone(250, 0.15, 'sawtooth', 0.08), 200);
  setTimeout(() => playTone(200, 0.2, 'sawtooth', 0.1), 400);
}
