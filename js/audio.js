const audio = document.getElementById("bgMusic");

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const source = audioCtx.createMediaElementSource(audio);

const analyser = audioCtx.createAnalyser();
analyser.fftSize = 256;

source.connect(analyser);
analyser.connect(audioCtx.destination);

const dataArray = new Uint8Array(analyser.frequencyBinCount);

// STATE INIT
state.beatPulse = 0;
state.smoothedBars = new Array(40).fill(0);
state.lastBeatTime = 0;

// START AUDIO
window.addEventListener("click", () => {
  audioCtx.resume();
  audio.play();
});

// MAIN FUNCTION
function detectBeat(currentTime) {
  analyser.getByteFrequencyData(dataArray);

  // 🎧 VISUALIZER (bars wapas)
  for (let i = 0; i < 40; i++) {
    state.smoothedBars[i] =
      state.smoothedBars[i] * 0.85 +
      dataArray[i] * 0.15;
  }

  // 🥁 BEAT DETECTION
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += dataArray[i];
  let bass = sum / 12;

  if (bass > 100 && currentTime - state.lastBeatTime > 0.15) {
    state.lastBeatTime = currentTime;
    state.beatPulse = 1;

    state.chaos = Math.min(100, (state.chaos || 0) + 8);
  }

  // smooth decay
  state.beatPulse *= 0.9;
  state.chaosMeter = Math.max(0, (state.chaosMeter || 0) - 0.08);
}