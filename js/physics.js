function movePaddle() {
  let dir = 0;

  if (state.keys['ArrowLeft']) dir = -1;
  if (state.keys['ArrowRight']) dir = 1;

  // Flip controls if rule engine activates it later
  if (state.controlsFlipped) dir *= -1;

  state.paddle.x += dir * state.paddle.speed;

  // Clamp — paddle screen se bahar na jaye
  state.paddle.x = Math.max(
    0,
    Math.min(canvas.width - state.paddle.width, state.paddle.x)
  );
}

function checkPaddleCollision() {
  const ball = state.ball;
  const paddle = state.paddle;

  const ballBottom = ball.y + ball.radius;
  const paddleTop = paddle.y;

  // Condition 1: ball bottom edge paddle ke paas hai
  const hitY = ball.vy > 0 && ballBottom >= paddleTop && ball.y <= paddleTop + paddle.height;

  // Condition 2: ball horizontally paddle ke upar hai
  const hitX = ball.x >= paddle.x && ball.x <= paddle.x + paddle.width;

  if (hitY && hitX) {
    ball.vy *= -1; // bounce!
    state.shake.amount = 5; // screen shake trigger
    state.flashAmount = 0.25; // flash trigger
    // Angle variation — center pe seedha, edges pe angled
    const offset = (ball.x - paddle.x) / paddle.width; // 0 to 1
    ball.vx += (offset - 0.5) * 2;

    // Glitch mode mein angle randomness
  if (state.activeEffects.length > 0) {
    ball.vx += (Math.random() - 0.5) * 1.5;
    ball.vy += (Math.random() - 0.5) * 0.8;
  }

    // Speed clamp — tunneling se bachao
    ball.vx = Math.max(-state.physics.maxSpeed, Math.min(state.physics.maxSpeed, ball.vx));
    ball.vy = Math.max(-state.physics.maxSpeed, Math.min(state.physics.maxSpeed, ball.vy));

    state.score++;
  }
}

function applyGravity() {
  state.ball.vy += state.physics.gravity * state.physics.gravityDirection;
}

function scaleDifficulty(timestamp) {
  // Har 10 sec mein speed badho
  if (timestamp - state.lastScaleTime > 10000) {
    state.lastScaleTime = timestamp;

    const speed = Math.sqrt(state.ball.vx ** 2 + state.ball.vy ** 2);
    if (speed < state.physics.maxSpeed) { // cap at maxSpeed
      const factor = (speed + 0.2) / speed;
      state.ball.vx *= factor;
      state.ball.vy *= factor;
    }
  }
}

function update(timestamp) {
  checkRules(timestamp);
  tickActiveEffects(timestamp);
  scaleDifficulty(timestamp);
  detectBeat(timestamp / 1000); // seconds mein chahiye
  
  // Chaos meter decay — har frame
  state.chaosMeter = Math.max(0, state.chaosMeter * 0.995);
  
  // 100% check
  if (state.chaosMeter >= 100 && !state.whiteFlash) {
    state.whiteFlash = true;
    state.whiteFlashTimer = 60;
    state.chaosMeter = 60;
  }
  // Trail update 
  state.trail.unshift({ x: state.ball.x, y: state.ball.y });
  if (state.trail.length > 7) state.trail.pop();
  movePaddle();
  applyGravity();
  state.ball.x += state.ball.vx;
  state.ball.y += state.ball.vy;
  const currentVel = Math.sqrt(state.ball.vx ** 2 + state.ball.vy ** 2);
  if (currentVel > state.maxVelocity) state.maxVelocity = currentVel;
  const { x, y, radius } = state.ball;

  // Wall collisions
  if (x - radius < 0 || x + radius > canvas.width){
    state.ball.vx *= -1;
    state.shake.amount = 3;
    state.flashAmount = 0.15;
  } 
  if (y - radius < 0){
    state.ball.vy *= -1;
    state.shake.amount = 3;
    state.flashAmount = 0.15;
  }

  checkPaddleCollision();

  // Bottom edge — game over
  if (y + radius > canvas.height) gameOver()
    return;
}

