/* ===== 青石镇旁观者：艾瑟拉见闻录 - 简易BGM系统 ===== */

const BGM = {
  ctx: null,
  enabled: true,
  currentType: null,
  timer: null,
  nextNoteTime: 0,
  schedulerInterval: null,
  gainNode: null,
  melodyGain: null,
  bassGain: null,
};

// 音符频率表 (C4-B4 + C5-B5)
const NOTE = {
  C3: 131, D3: 147, E3: 165, F3: 175, G3: 196, A3: 220, B3: 247,
  C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494,
  C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, B5: 988,
  REST: 0,
};

// 城镇BGM - 宁静平和的旋律
const TOWN_MELODY = [
  [NOTE.E4, 0.25], [NOTE.G4, 0.25], [NOTE.A4, 0.5],
  [NOTE.G4, 0.25], [NOTE.E4, 0.25], [NOTE.D4, 0.5],
  [NOTE.E4, 0.25], [NOTE.G4, 0.25], [NOTE.C5, 0.5],
  [NOTE.D5, 0.25], [NOTE.C5, 0.25], [NOTE.A4, 0.5],
  [NOTE.E4, 0.25], [NOTE.D4, 0.25], [NOTE.C4, 0.25], [NOTE.D4, 0.25],
  [NOTE.E4, 0.5], [NOTE.G4, 0.25], [NOTE.E4, 0.25],
  [NOTE.D4, 0.25], [NOTE.C4, 0.25], [NOTE.D4, 0.25], [NOTE.E4, 0.25],
  [NOTE.C4, 0.5], [NOTE.REST, 0.25], [NOTE.G3, 0.25],
  [NOTE.A3, 0.25], [NOTE.C4, 0.25], [NOTE.E4, 0.25], [NOTE.D4, 0.25],
  [NOTE.C4, 0.75], [NOTE.REST, 0.25],
];

const TOWN_BASS = [
  [NOTE.C3, 0.5], [NOTE.G3, 0.5], [NOTE.A3, 0.5], [NOTE.E3, 0.5],
  [NOTE.F3, 0.5], [NOTE.C3, 0.5], [NOTE.G3, 0.5], [NOTE.C3, 0.5],
  [NOTE.C3, 0.5], [NOTE.G3, 0.5], [NOTE.A3, 0.5], [NOTE.E3, 0.5],
  [NOTE.F3, 0.5], [NOTE.G3, 0.5], [NOTE.C3, 1.0],
];

// 探索BGM - 冒险感节奏
const EXPLORE_MELODY = [
  [NOTE.E4, 0.125], [NOTE.G4, 0.125], [NOTE.A4, 0.125], [NOTE.B4, 0.125],
  [NOTE.C5, 0.25], [NOTE.B4, 0.125], [NOTE.A4, 0.125],
  [NOTE.G4, 0.25], [NOTE.E4, 0.25], [NOTE.D4, 0.25],
  [NOTE.E4, 0.125], [NOTE.G4, 0.125], [NOTE.C5, 0.125], [NOTE.B4, 0.125],
  [NOTE.A4, 0.25], [NOTE.G4, 0.125], [NOTE.A4, 0.125],
  [NOTE.B4, 0.5], [NOTE.REST, 0.125], [NOTE.A4, 0.125],
  [NOTE.G4, 0.125], [NOTE.E4, 0.125], [NOTE.D4, 0.125], [NOTE.E4, 0.125],
  [NOTE.F4, 0.25], [NOTE.G4, 0.25], [NOTE.A4, 0.25],
  [NOTE.E4, 0.5], [NOTE.REST, 0.25],
];

const EXPLORE_BASS = [
  [NOTE.A3, 0.25], [NOTE.A3, 0.25], [NOTE.C3, 0.25], [NOTE.C3, 0.25],
  [NOTE.E3, 0.25], [NOTE.E3, 0.25], [NOTE.G3, 0.25], [NOTE.G3, 0.25],
  [NOTE.F3, 0.25], [NOTE.F3, 0.25], [NOTE.C3, 0.25], [NOTE.C3, 0.25],
  [NOTE.E3, 0.25], [NOTE.E3, 0.25], [NOTE.A3, 0.25], [NOTE.A3, 0.25],
];

// 战斗BGM - 紧张激烈的节奏
const COMBAT_MELODY = [
  [NOTE.E4, 0.125], [NOTE.E4, 0.125], [NOTE.F4, 0.125], [NOTE.G4, 0.125],
  [NOTE.G4, 0.125], [NOTE.F4, 0.125], [NOTE.E4, 0.125], [NOTE.D4, 0.125],
  [NOTE.C4, 0.125], [NOTE.D4, 0.125], [NOTE.E4, 0.125], [NOTE.F4, 0.125],
  [NOTE.E4, 0.25], [NOTE.D4, 0.25],
  [NOTE.E4, 0.125], [NOTE.E4, 0.125], [NOTE.F4, 0.125], [NOTE.G4, 0.125],
  [NOTE.A4, 0.125], [NOTE.G4, 0.125], [NOTE.F4, 0.125], [NOTE.E4, 0.125],
  [NOTE.D4, 0.125], [NOTE.E4, 0.125], [NOTE.F4, 0.125], [NOTE.G4, 0.125],
  [NOTE.A4, 0.25], [NOTE.REST, 0.125], [NOTE.G4, 0.125],
  [NOTE.A4, 0.125], [NOTE.G4, 0.125], [NOTE.F4, 0.125], [NOTE.E4, 0.125],
  [NOTE.D4, 0.125], [NOTE.C4, 0.125], [NOTE.D4, 0.125], [NOTE.E4, 0.125],
  [NOTE.E4, 0.5], [NOTE.REST, 0.25],
];

const COMBAT_BASS = [
  [NOTE.A3, 0.125], [NOTE.A3, 0.125], [NOTE.A3, 0.125], [NOTE.A3, 0.125],
  [NOTE.G3, 0.125], [NOTE.G3, 0.125], [NOTE.G3, 0.125], [NOTE.G3, 0.125],
  [NOTE.F3, 0.125], [NOTE.F3, 0.125], [NOTE.E3, 0.125], [NOTE.E3, 0.125],
  [NOTE.A3, 0.125], [NOTE.A3, 0.125], [NOTE.A3, 0.125], [NOTE.A3, 0.125],
  [NOTE.C3, 0.125], [NOTE.C3, 0.125], [NOTE.E3, 0.125], [NOTE.E3, 0.125],
  [NOTE.F3, 0.125], [NOTE.F3, 0.125], [NOTE.E3, 0.125], [NOTE.E3, 0.125],
  [NOTE.A3, 0.25], [NOTE.G3, 0.25], [NOTE.A3, 0.25], [NOTE.A3, 0.25],
];

function initBGM() {
  BGM.ctx = SoundFX.ctx; // 共享AudioContext
  BGM.enabled = SoundFX.enabled;
  if (!BGM.enabled || !BGM.ctx) return;

  // 主音量
  BGM.gainNode = BGM.ctx.createGain();
  BGM.gainNode.gain.value = 0;
  BGM.gainNode.connect(BGM.ctx.destination);

  // 旋律和低音独立音量
  BGM.melodyGain = BGM.ctx.createGain();
  BGM.melodyGain.gain.value = 0.06;
  BGM.melodyGain.connect(BGM.gainNode);

  BGM.bassGain = BGM.ctx.createGain();
  BGM.bassGain.gain.value = 0.04;
  BGM.bassGain.connect(BGM.gainNode);
}

function playNote(freq, startTime, duration, type, gainNode) {
  if (!BGM.enabled || !BGM.ctx || freq === 0) return;
  try {
    const osc = BGM.ctx.createOscillator();
    const noteGain = BGM.ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.value = freq;
    noteGain.gain.value = 0;
    noteGain.gain.setValueAtTime(0, startTime);
    noteGain.gain.linearRampToValueAtTime(1, startTime + 0.02);
    noteGain.gain.setValueAtTime(1, startTime + duration * 0.7);
    noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(noteGain);
    noteGain.connect(gainNode);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  } catch (e) { /* silent fail */ }
}

function scheduleBGMNotes() {
  if (!BGM.enabled || !BGM.ctx || !BGM.currentType) return;

  const now = BGM.ctx.currentTime;
  const lookAhead = 4; // 提前调度4秒

  while (BGM.nextNoteTime < now + lookAhead) {
    let melody, bass, tempo;
    switch (BGM.currentType) {
      case 'town':
        melody = TOWN_MELODY;
        bass = TOWN_BASS;
        tempo = 0.9;
        break;
      case 'explore':
        melody = EXPLORE_MELODY;
        bass = EXPLORE_BASS;
        tempo = 0.8;
        break;
      case 'combat':
        melody = COMBAT_MELODY;
        bass = COMBAT_BASS;
        tempo = 0.6;
        break;
      default:
        return;
    }

    const melodyIdx = Math.floor(BGM.nextNoteTime / tempo) % melody.length;
    const bassIdx = Math.floor(BGM.nextNoteTime / tempo) % bass.length;

    const [melNote, melDur] = melody[melodyIdx];
    const [bassNote, bassDur] = bass[bassIdx];

    playNote(melNote, BGM.nextNoteTime, melDur * tempo, 'square', BGM.melodyGain);
    playNote(bassNote, BGM.nextNoteTime, bassDur * tempo, 'triangle', BGM.bassGain);

    BGM.nextNoteTime += Math.min(melDur, bassDur) * tempo;
  }
}

function startBGM(type) {
  if (!BGM.enabled || !BGM.ctx) return;
  if (BGM.currentType === type) return;

  stopBGM();

  BGM.currentType = type;
  BGM.nextNoteTime = BGM.ctx.currentTime + 0.1;

  // 淡入
  if (BGM.gainNode) {
    BGM.gainNode.gain.setValueAtTime(0, BGM.ctx.currentTime);
    BGM.gainNode.gain.linearRampToValueAtTime(0.7, BGM.ctx.currentTime + 1);
  }

  // 立即调度一些音符
  scheduleBGMNotes();

  // 定期调度更多音符
  BGM.schedulerInterval = setInterval(() => {
    scheduleBGMNotes();
  }, 1000);
}

function stopBGM() {
  if (BGM.schedulerInterval) {
    clearInterval(BGM.schedulerInterval);
    BGM.schedulerInterval = null;
  }

  // 淡出
  if (BGM.gainNode && BGM.ctx) {
    BGM.gainNode.gain.setValueAtTime(BGM.gainNode.gain.value, BGM.ctx.currentTime);
    BGM.gainNode.gain.linearRampToValueAtTime(0, BGM.ctx.currentTime + 0.5);
  }

  BGM.currentType = null;
  BGM.nextNoteTime = 0;
}

function updateBGMForScene() {
  if (!BGM.enabled) return;

  let bgmType = null;
  if (GameState.scene === 'town') {
    bgmType = 'town';
  } else if (GameState.scene === 'explore') {
    bgmType = 'explore';
  } else if (GameState.scene === 'combat' && GameState.combat) {
    bgmType = 'combat';
  }

  if (bgmType && bgmType !== BGM.currentType) {
    startBGM(bgmType);
  } else if (!bgmType && BGM.currentType) {
    stopBGM();
  }
}
