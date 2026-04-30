const effects = {
  speedUp: {
    label: '⚡ SPEED SURGE!',
    id: 'speedUp',
    duration: 5000, // 5 seconds
    onStart(state) {
      state.ball._originalVx = state.ball.vx;
      state.ball._originalVy = state.ball.vy;
      state.ball.vx *= 1.8;
      state.ball.vy *= 1.8;
    },
    onEnd(state) {
      state.ball.vx = state.ball._originalVx;
      state.ball.vy = state.ball._originalVy;
    }
  },

  ghostBall: {
    label: '👻 GHOST BALL!',
    id: 'ghostBall',
    duration: 2000,
    onStart(state) {
      // Slow mo
      state.ball._origVx = state.ball.vx;
      state.ball._origVy = state.ball.vy;
      state.ball.vx *= 0.3;
      state.ball.vy *= 0.3;

      // 2 sec baad teleport — random position, not below paddle
      setTimeout(() => {
        state.ball.x = 100 + Math.random() * (canvas.width - 200);
        state.ball.y = 50 + Math.random() * (canvas.height * 0.6); // upar hi rahegi
        state.trail = []; // trail clear karo teleport pe
      }, 1800); // 1.8s baad, effect khatam hone se pehle
    },
    onEnd(state) {
      // Speed wapas
      state.ball.vx = state.ball._origVx;
      state.ball.vy = state.ball._origVy;
    }
  },

  flipControls: {
    label: '🔄 CONTROLS FLIPPED!',
    id: 'flipControls',
    duration: 6000,
    onStart(state) {
      state.controlsFlipped = true;
    },
    onEnd(state) {
      state.controlsFlipped = false;
    }
  },

  gravityFlip: {
    label: '🌍 GRAVITY FLIPPED!',
    id: 'gravityFlip',
    duration: 4000,
    onStart(state) {
      state.physics.gravity = 0.15;
    },
    onEnd(state) {
      state.physics.gravity = 0;
      state.ball.vy = Math.sign(state.ball.vy) * Math.abs(state.ball.vy); // clean karo
    }
  },

  paddleShrink: {
    label: '📉 PADDLE SHRUNK!',
    id: 'paddleShrink',
    duration: 5000,
    onStart(state) {
      state.paddle.originalWidth = state.paddle.width; // 👈 original store karo
      state.paddle.width = state.paddle.width / 2;
    },
    onEnd(state) {
      state.paddle.width = state.paddle.originalWidth; // 👈 exactly restore
    }
  }
};

function triggerEffect(id,timestamp) {
  const effect = effects[id];
  if (!effect) return;
  effect.onStart(state);
  state.activeEffects.push({
    id: id,
    startTime: timestamp
  });
  state.totalEvents++;
  const timeStr = new Date(Date.now() - state.startTime)
    .toISOString().substr(14, 5);
  state.eventLog.unshift({ id, time: timeStr, addedAt: Date.now() });
  if (state.eventLog.length > 3) state.eventLog.pop();
  state.shake.amount = 8; // trigger screen shake on effect start
  state.chaosMeter = Math.min(100, state.chaosMeter + 10); // chaos meter badhao
  state.announcement.text = effect.label || id;
  state.announcement.opacity = 1.0;
}

function tickActiveEffects(timestamp) {
  state.activeEffects = state.activeEffects.filter(active => {
    const effect = effects[active.id];
    if (!effect) return false;
    const elapsed = timestamp - active.startTime;
    if (elapsed >= effect.duration) {
      effect.onEnd(state);
      return false; // remove from array
    }
    return true; // rakhne do
  });
}