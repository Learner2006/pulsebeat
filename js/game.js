function gameLoop(timestamp) {
  if (!state.isRunning) return;
  update(timestamp);
  detectBeat(performance.now() / 1000);
  state.chaos = Math.max(0, state.chaos - 0.05);
  render();
  requestAnimationFrame(gameLoop);
}

function startGame() {
  state.isRunning = true;
  state.startTime = Date.now();
  const audio = document.getElementById('bgMusic');
  audio.currentTime = 26;
  audio.play();
  beatMapIndex = 0;
  requestAnimationFrame(gameLoop);
}

function gameOver() {
  console.log('Game Over!');
  state.phase = 'gameover';
  state.isRunning = false;
  const audio = document.getElementById('bgMusic');
  audio.pause();
  state.gameOverTime = null;
}

function resetGame() {
  state.eventLog= [];
  state.ball.x = 300;
  state.ball.y = 200;
  state.ball.vx = 2;
  state.ball.vy = -2;
  state.ball.bounced = false;
  state.trail = [];
  state.paddle.x = 225;
  state.score = 0;
  state.startTime = Date.now();
  state.phase = 'playing';
  state.controlsFlipped = false;
  state.activeEffects = [];
  state.ball.visible = true;
  state.ball._originalVx = null;
  state.ball._originalVy = null;
  state.physics.gravity = 0;
  state.physics.gravityDirection = 1;
  state.physics.maxSpeed = 4;
  state.maxVelocity = 0;
  state.totalEvents = 0;
  state.lastScaleTime = 0;
  state.paddle.width = 100;
  state.paddle.originalWidth = 100;
  state.shake = { amount: 0, decay: 0.85 };
  state.announcement = { text: '', opacity: 0 };
  const audio = document.getElementById('bgMusic');
  audio.currentTime = 26;
  audio.play();
  beatMapIndex = 0; // beat map restart
  rules.forEach(rule => rule.lastTriggered = performance.now())
  state.gameOverTime = null;
  state.isRunning = true;
  requestAnimationFrame(gameLoop);
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  drawBackground();
  if (state.shake.amount > 0) {
    ctx.translate(
      (Math.random() - 0.5) * state.shake.amount * 0.3,
      (Math.random() - 0.5) * state.shake.amount * 0.3
    );
    state.shake.amount *= state.shake.decay; // decay
  }
  if (state.flashAmount > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${state.flashAmount})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }
  state.flashAmount *= 0.7;
  if (state.flashAmount < 0.01) state.flashAmount = 0;
  if (state.isBeat) {
    ctx.translate(
      (Math.random() - 0.5) * 6,
      (Math.random() - 0.5) * 6
    );
  }
  drawVisualizer(ctx);
  drawChaosHUD();
  drawEventLog();
  drawTrail();
  drawBall();
  drawPaddle();
  drawScore();
  drawAnnouncement();
  drawChaosCircle(ctx);
  drawRGBSplit(ctx);
  drawScreenOverlay(ctx);
  ctx.restore();

  if (state.phase === 'gameover') drawGameOver();
}