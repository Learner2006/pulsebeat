const state = {
  
  ball: {
    x: 300, y: 200,
    vx: 3, vy: 3,
    radius: 10,
    visible: true
  },

  paddle: {
    x: 225, y: 560,
    width: 100, height: 20,
    speed: 6,
    originalWidth: 100
  },

  physics: {
    gravity: 0,
    gravityDirection: 1,
    maxSpeed: 8
  },

  shake: { amount: 0, decay: 0.85 },
  announcement: { text: '', opacity: 0 },
  activeEffects: [],
  eventLog: [],
  trail: [],
  keys: {},
  score: 0,
  maxVelocity: 0,
  totalEvents: 0,
  isRunning: false,
  startTime: null,
  phase: 'playing',
  controlsFlipped: false,
  flashAmount: 0,
  lastScaleTime: 0,

  // Audio / Beat
  chaosMeter: 0,
  whiteFlash: false,
  whiteFlashTimer: 0,
  beatPulse: 0,
  isBeat: false,
  beatCount: 0,
  lastBeatTime: 0,
  prevBass: 0,
  smoothedBars: new Array(40).fill(0),

  // Signature Chaos
  signatureChaosActive: false,
  signatureChaosTimer: 0,
  glitchCloneActive: false,
  glitchCloneTimer: 0,
  rgbSplitActive: false,
  rgbSplitTimer: 0,
};