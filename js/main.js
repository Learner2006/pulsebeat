const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

window.addEventListener('keydown', (e) => {
  state.keys[e.key] = true;
  if ((e.key === 'r' || e.key === 'R') && state.phase === 'gameover') resetGame();
});

window.addEventListener('keyup', (e) => state.keys[e.key] = false);

window.addEventListener('keydown', (e) => {
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
});
function drawBackground() {
  // Dark base
  ctx.fillStyle = '#1f0015';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  // High score — color shift
  if (state.score >= 20) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.15, (state.score - 20) * 0.005);
    ctx.fillStyle = '#ff0044';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  // Chaos mode — glitch pulse
  if (state.activeEffects.length > 0) {
    const pulse = Math.sin(Date.now() * 0.01) * 0.5 + 0.5;
    ctx.save();
    ctx.globalAlpha = pulse * 0.06;
    ctx.fillStyle = '#ff69b4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = pulse * 0.15;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 3; i++) {
      const gy = Math.random() * canvas.height;
      const gx = Math.random() * canvas.width;
      const gw = Math.random() * canvas.width * 0.4;
      ctx.fillRect(gx, gy, gw, 1);
    }
    ctx.restore();
  }

  // Subtle grid
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 0.5;
  for (let x = 0; x <= canvas.width; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 50) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStar(cx, cy, spikes, outerR, innerR) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(
      cx + Math.cos(rot) * outerR,
      cy + Math.sin(rot) * outerR
    );
    rot += step;
    ctx.lineTo(
      cx + Math.cos(rot) * innerR,
      cy + Math.sin(rot) * innerR
    );
    rot += step;
  }
  ctx.lineTo(cx, cy - outerR);
  ctx.closePath();
  ctx.fillStyle = '#f81587';
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = 12; 
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
}

function drawTrail() {
  const isChaos = state.activeEffects.length > 0;
  const trailColor = isChaos ? '#ff69b4' : '#ffb3d9';
  
  state.trail.forEach((pos, i) => {
    const opacity = (state.trail.length - i) / state.trail.length * 0.4;
    const size = 13 - i * 0.6; 
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = trailColor;
    ctx.shadowColor = trailColor;          
    ctx.shadowBlur = 8 + (isChaos ? 8 : 0);
    // Star shape
    drawStar(pos.x, pos.y, 5, size, size / 2);
    ctx.restore();
  });
}

function drawBall() {
  if (!state.ball.visible) return;

  const isChaos = state.activeEffects.length > 0;
  const pulse = Math.sin(Date.now() * 0.005) * 0.5 + 0.5;

  ctx.save();

  // Layer 1 — outer soft glow
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = isChaos ? 40 + pulse * 20 : 25;
  ctx.globalAlpha = 0.4;
  ctx.beginPath();
  ctx.arc(state.ball.x, state.ball.y, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#ff69b4';
  ctx.fill();

  // Layer 2 — mid glow
  ctx.shadowBlur = isChaos ? 20 + pulse * 15 : 12;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.arc(state.ball.x, state.ball.y, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#f81587';
  ctx.fill();

  // Layer 3 — bright core
  ctx.shadowBlur = 6;
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(state.ball.x, state.ball.y, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.restore();
}
function drawPaddle() {
  const { x, y, width, height } = state.paddle;
  ctx.save();

  // Layer 1 — outer glow
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = 30;
  ctx.globalAlpha = 0.4;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 30);
  ctx.fillStyle = '#ff69b4';
  ctx.fill();

  // Layer 2 — mid
  ctx.shadowBlur = 15;
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 30);
  ctx.fillStyle = '#f81587';
  ctx.fill();

  // Layer 3 — core
  ctx.shadowBlur = 6;
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 30);
  ctx.fillStyle = '#c512c2';
  ctx.fill();

  // Text
  const cx = x + width / 2;
  const cy = y + height / 2 + 1;
  // Pehle yeh define karo
  const isShrunk = state.activeEffects.some(e => e.id === 'paddleShrink');
  const label = isShrunk ? '❤︎' : '❤︎ love ❤︎';
  ctx.shadowColor = '#ff69b4';
  ctx.font = '11px serif';
  ctx.textAlign = 'center';      // ✅ pehle
  ctx.textBaseline = 'middle';
  ctx.shadowBlur = 20;
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = '#ff69b4';
  ctx.fillText(label, cx, cy);
  ctx.shadowBlur = 12;
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = '#f81587';
  ctx.fillText(label, cx, cy);
  ctx.shadowBlur = 4;
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, cx, cy);
  ctx.restore();

  // Glitch clone
  if (state.glitchCloneActive) {
    ctx.save();
    ctx.globalAlpha = 0.3;

    ctx.shadowColor = '#ff0044';  // red → hot pink-red
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ff0044';
    ctx.beginPath();
    ctx.roundRect(x - 8, y, width, height, 30);
    ctx.fill();

    ctx.shadowColor = '#cc00ff';  // blue → purple (theme se match)
    ctx.fillStyle = '#cc00ff';
    ctx.beginPath();
    ctx.roundRect(x + 8, y, width, height, 30);
    ctx.fill();

    ctx.restore();

    state.glitchCloneTimer--;
    if (state.glitchCloneTimer <= 0) state.glitchCloneActive = false;
  }
}

function drawScore() {
  let color = '#ff69b4';        // white → pink
  if (state.score >= 15) color = '#ff1493'; // hot pink
  if (state.score >= 25) color = '#f81587'; // deeper pink
  if (state.score >= 40) color = '#ff0044'; // neon red-pink

  const label = 'Score: ' + state.score;
  const tx = canvas.width - 21;
  const ty = 40;

  ctx.save();
  ctx.font = '18px Orbitron';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  // Layer 1 — outer glow
  ctx.shadowColor = color;
  ctx.shadowBlur = 25;
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = color;
  ctx.fillText(label, tx, ty);

  // Layer 2 — mid glow
  ctx.shadowBlur = 12;
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = color;
  ctx.fillText(label, tx, ty);

  // Layer 3 — bright core
  ctx.shadowBlur = 4;
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, tx, ty);

  ctx.shadowBlur = 0;
  ctx.restore();
}

// Effect announce — center screen, fades out
function drawAnnouncement() {
  if (state.announcement.opacity <= 0) return;

  const text = state.announcement.text;
  const tx = canvas.width / 2;
  const ty = canvas.height / 2 - 40;

  ctx.save();
  ctx.font = 'bold 28px Orbitron';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Layer 1 — outer glow
  ctx.globalAlpha = state.announcement.opacity * 0.4;
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = 40;
  ctx.fillStyle = '#ff69b4';
  ctx.fillText(text, tx, ty);

  // Layer 2 — mid glow
  ctx.globalAlpha = state.announcement.opacity * 0.7;
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#f81587';
  ctx.fillText(text, tx, ty);

  // Layer 3 — bright core
  ctx.globalAlpha = state.announcement.opacity;
  ctx.shadowBlur = 6;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, tx, ty);

  ctx.shadowBlur = 0;
  ctx.restore();

  state.announcement.opacity -= 0.015;
}

function drawChaosHUD() {
  const vel = Math.sqrt(state.ball.vx ** 2 + state.ball.vy ** 2).toFixed(1);
  const chaosPercent = Math.round(state.chaosMeter);

  let gameState = 'NOMINAL';
  if (state.activeEffects.length === 1) gameState = 'UNSTABLE';
  if (state.activeEffects.length >= 2) gameState = 'CRITICAL';
  if (state.score >= 25) gameState = gameState + '+';

  const lastEvent = state.activeEffects.length > 0
    ? state.activeEffects[state.activeEffects.length - 1].id.toUpperCase()
    : 'NONE';

  const lines = [
    { label: 'VEL',   value: vel },
    { label: 'CHAOS', value: chaosPercent + '%' },
    { label: 'STATE', value: gameState },
    { label: 'EVENT', value: lastEvent }
  ];

  ctx.save();

  // Box — Layer 1 wide glow
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = 35;
  ctx.strokeStyle = '#ff69b4';
  ctx.lineWidth = 1.2;
  ctx.fillStyle = 'rgba(30,0,20,0.75)';
  ctx.beginPath();
  ctx.roundRect(20, 20, 190, 95, 8);
  ctx.fill();
  ctx.stroke();

  // Box — Layer 2 tight glow
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.roundRect(20, 20, 190, 95, 8);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Corner accents
  const corners = [[20,20],[210,20],[20,115],[210,115]];
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ff69b4';
    ctx.shadowColor = '#ff69b4';
    ctx.shadowBlur = 10;
    ctx.fill();
  });

  const pulse = Math.sin(Date.now() * 0.004) * 0.15 + 0.85;
  ctx.font = '11px Orbitron';;
  ctx.textAlign = 'left';

  lines.forEach((line, i) => {
    const y = 42 + i * 17;

    // Label — Layer 1
    ctx.globalAlpha = 0.6;
    ctx.shadowColor = '#ff69b4';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ff69b4';
    ctx.fillText(line.label, 32, y);

    // Label — Layer 2
    ctx.globalAlpha = 0.9;
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#ffb3d9';
    ctx.fillText(line.label, 32, y);

    // Value — Layer 1
    ctx.globalAlpha = pulse * 0.4;
    ctx.shadowColor = '#ff69b4';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ff69b4';
    ctx.fillText(line.value, 100, y);

    // Value — Layer 2 bright core
    ctx.globalAlpha = pulse;
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(line.value, 100, y);

    ctx.shadowBlur = 0;
  });

  ctx.restore();
}

function drawEventLog() {
  if (state.eventLog.length === 0) return;

  const x = canvas.width - 190;
  const baseY = 49;
  const entryH = 25;
  const totalH = state.eventLog.length * entryH + 14;

  ctx.save();

  // Box — Layer 1 wide glow
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = 35;
  ctx.strokeStyle = '#ff69b4';
  ctx.lineWidth = 1.2;
  ctx.fillStyle = 'rgba(30,0,20,0.75)';
  ctx.beginPath();
  ctx.roundRect(x - 10, baseY, 199, totalH, 8);
  ctx.fill();
  ctx.stroke();

  // Box — Layer 2 tight glow
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.roundRect(x - 10, baseY, 199, totalH, 8);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Left accent bar
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#ff69b4';
  ctx.globalAlpha = 0.6;
  ctx.fillRect(x - 2, baseY + 8, 2, totalH - 16);
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  const colors = {
    flipControls: '#a78bfa',
    ghostBall:    '#f9a8d4',
    speedUp:      '#fcd34d',
    gravityFlip:  '#6ee7b7',
    paddleShrink: '#fb923c'
  };

  state.eventLog.forEach((event, i) => {
    const y = baseY + 14 + i * entryH;
    const opacity = i === 0 ? 1.0 : i === 1 ? 0.65 : 0.35;
    const color = colors[event.id] || '#ff69b4';
    const label = event.id.replace(/([A-Z])/g, '_$1').toUpperCase();

    // Glowing dot — layered
    ctx.globalAlpha = opacity * 0.4;
    ctx.beginPath();
    ctx.arc(x + 8, y + 4, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.fill();

    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(x + 8, y + 4, 4, 0, Math.PI * 2);
    ctx.shadowBlur = 8;
    ctx.fill();

    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(x + 8, y + 4, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 4;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Time — Pacifico
    ctx.globalAlpha = opacity * 0.5;
    ctx.font = '9px Pacifico';
    ctx.fillStyle = '#ffb3d9';
    ctx.shadowColor = '#ff69b4';
    ctx.shadowBlur = 6;
    ctx.textAlign = 'left';
    ctx.fillText(`[${event.time}]`, x + 18, y + 7);

    // Event name — layered glow
    ctx.font = '10px Pacifico';

    ctx.globalAlpha = opacity * 0.4;
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.fillStyle = color;
    ctx.fillText(label, x + 62, y + 7);

    ctx.globalAlpha = opacity;
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x + 62, y + 7);

    ctx.shadowBlur = 0;
  });

  ctx.restore();
}

function drawVisualizer(ctx) {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const barWidth = 5;
  const barGap = 3;
  const maxHeight = 100;
  const starGap = 48.9; // star ke liye center mein gap
  const maxWidth = (canvas.width * 2/3) / 2;
  const numBars = Math.floor((maxWidth - starGap) / (barWidth + barGap));

  ctx.save();

  for (let i = 0; i < numBars; i++) {
    const height = (state.smoothedBars[i] / 255) * maxHeight * (1 + state.beatPulse * 0.6);
    const xOffset = starGap + i * (barWidth + barGap); // starGap se shuru

    // Outer glow
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = '#ff69b4';
    ctx.shadowColor = '#ff69b4';
    ctx.shadowBlur = 18;
    ctx.fillRect(cx + xOffset, cy - height / 2, barWidth, height);
    ctx.fillRect(cx - xOffset - barWidth, cy - height / 2, barWidth, height);

    // Mid
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#f81587';
    ctx.shadowBlur = 10;
    ctx.fillRect(cx + xOffset, cy - height / 2, barWidth, height);
    ctx.fillRect(cx - xOffset - barWidth, cy - height / 2, barWidth, height);

    // Core
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 4;
    ctx.fillRect(cx + xOffset, cy - height / 2, barWidth, height);
    ctx.fillRect(cx - xOffset - barWidth, cy - height / 2, barWidth, height);

    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

function drawChaosCircle(ctx) {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const chaosColor = getChaosColor(state.chaosMeter);
  const size = 140 + state.beatPulse * 8;

  ctx.save();

  // Layer 1 — outer glow
  ctx.globalAlpha = 0.4;
  ctx.font = `${size}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = 60;
  ctx.fillStyle = '#ff69b4';
  ctx.fillText('⭐︎', cx, cy);

  // Layer 2 — mid
  ctx.globalAlpha = 0.7;
  ctx.shadowBlur = 30;
  ctx.fillStyle = chaosColor;
  ctx.fillText('⭐︎', cx, cy);

  // Layer 3 — bright core
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('⭐︎', cx, cy);

  // % text
  ctx.globalAlpha = 0.85;
  ctx.font = `bold ${12 + (state.chaosMeter / 100) * 6}px Orbitron`;
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = 15;
  ctx.fillStyle = '#ff69b4';
  ctx.fillText(`${Math.round(state.chaosMeter)}%`, cx, cy + 4);

  ctx.restore();
}

function drawScreenOverlay(ctx) {
  if (state.whiteFlash) {
    const opacity = Math.pow(state.whiteFlashTimer / 60, 2);
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${opacity})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    state.whiteFlashTimer--;
    if (state.whiteFlashTimer <= 0) state.whiteFlash = false;
    return;
  }

  const cm = state.chaosMeter;
  let overlayColor = null;

  if (cm >= 76) {
    const pulse = state.isBeat ? 0.08 : 0.03; // 0.25 → 0.08
    overlayColor = `rgba(255,0,100,${pulse})`; // red → pink
  } else if (cm >= 51) {
    overlayColor = 'rgba(255,20,147,0.04)';    // 0.1 → 0.04
  } else if (cm >= 26) {
    overlayColor = 'rgba(74,0,128,0.03)';      // 0.07 → 0.03
  }

  if (overlayColor) {
    ctx.save();
    ctx.fillStyle = overlayColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }
}

// --- RGB SPLIT ---
function drawRGBSplit(ctx) {
  if (!state.rgbSplitActive) return;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  ctx.globalAlpha = 0.25;
  ctx.fillStyle = 'rgba(255,0,0,0.2)';
  ctx.fillRect(3, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(0,0,255,0.2)';
  ctx.fillRect(-3, 0, canvas.width, canvas.height);

  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.restore();

  state.rgbSplitTimer--;
  if (state.rgbSplitTimer <= 0) state.rgbSplitActive = false;
}

function getChaosColor(cm) {
  if (cm >= 100) return '#ff00ff'; // full magenta
  if (cm >= 76)  return '#ff0066'; // hot pink-red
  if (cm >= 51)  return '#f81587'; // deep pink
  if (cm >= 26)  return '#ff69b4'; // pink
  return '#ffb3d9';                // soft pink
}

function drawGameOver() {
  ctx.fillStyle = 'rgba(10,0,20,0.92)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const grad = ctx.createRadialGradient(
    canvas.width/2, canvas.height/2, 20,
    canvas.width/2, canvas.height/2, 300
  );
  grad.addColorStop(0, 'rgba(255,20,147,0.18)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cx = canvas.width / 2;
  const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');

  let finalState = 'NOMINAL';
  if (state.score >= 10) finalState = 'UNSTABLE';
  if (state.score >= 25) finalState = 'CRITICAL';
  if (state.score >= 40) finalState = 'MELTDOWN';

  const lines = [
    { label: 'UPTIME',       value: `${mins}:${secs}`,                    color: '#ff69b4' },
    { label: 'EVENTS',       value: `${state.totalEvents} SURVIVED`,       color: '#f9a8d4' },
    { label: 'MAX VELOCITY', value: `${state.maxVelocity.toFixed(1)} u/s`, color: '#ffb3d9' },
    { label: 'FINAL STATE',  value: finalState,                            color: '#ff0066' },
    { label: 'SCORE',        value: `${state.score} PTS`,                  color: '#ff1493' },
  ];

  // Box — layered glow
  ctx.save();
  ctx.shadowColor = '#ff1493';
  ctx.shadowBlur = 60;
  ctx.strokeStyle = '#ff1493';
  ctx.lineWidth = 1.5;
  ctx.fillStyle = 'rgba(30,0,20,0.85)';
  ctx.beginPath();
  ctx.roundRect(cx - 180, canvas.height/2 - 145, 360, 320, 12);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.roundRect(cx - 180, canvas.height/2 - 145, 360, 320, 12);
  ctx.stroke();
  ctx.restore();

  // Corner dots
  [[cx-180, canvas.height/2-145],[cx+180, canvas.height/2-145],
   [cx-180, canvas.height/2+175],[cx+180, canvas.height/2+175]].forEach(([bx,by]) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(bx, by, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ff1493';
    ctx.shadowColor = '#ff1493';
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.restore();
  });

  // Title — layered glow
  ctx.save();
  ctx.font = 'bold 22px Pacifico';
  ctx.textAlign = 'center';

  ctx.globalAlpha = 0.4;
  ctx.shadowColor = '#ff69b4';
  ctx.shadowBlur = 40;
  ctx.fillStyle = '#ff69b4';
  ctx.fillText('— SESSION REPORT —', cx, canvas.height/2 - 105);

  ctx.globalAlpha = 0.8;
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#f81587';
  ctx.fillText('— SESSION REPORT —', cx, canvas.height/2 - 105);

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 6;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('— SESSION REPORT —', cx, canvas.height/2 - 105);
  ctx.restore();

  // Divider
  ctx.save();
  ctx.strokeStyle = 'rgba(255,20,147,0.4)';
  ctx.shadowColor = '#ff1493';
  ctx.shadowBlur = 8;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 140, canvas.height/2 - 85);
  ctx.lineTo(cx + 140, canvas.height/2 - 85);
  ctx.stroke();
  ctx.restore();

  const now = Date.now();
  const timeSinceOver = now - state.gameOverTime;

  lines.forEach((line, i) => {
    const delay = i * 400;
    if (timeSinceOver < delay) return;
    const progress = Math.min(1, (timeSinceOver - delay) / 300);
    const y = canvas.height/2 - 55 + i * 44;

    ctx.save();
    ctx.globalAlpha = progress;

    // Label — Pacifico soft glow
    ctx.font = '11px Pacifico';
    ctx.textAlign = 'right';
    ctx.shadowColor = '#ff69b4';
    ctx.shadowBlur = 10;
    ctx.fillStyle = 'rgba(255,180,210,0.7)';
    ctx.fillText(line.label, cx - 20, y);

    // Value — layered glow
    ctx.font = '13px Pacifico';
    ctx.textAlign = 'left';

    ctx.globalAlpha = progress * 0.4;
    ctx.shadowColor = line.color;
    ctx.shadowBlur = 20;
    ctx.fillStyle = line.color;
    ctx.fillText(line.value, cx + 20, y);

    ctx.globalAlpha = progress;
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(line.value, cx + 20, y);

    // Separator dot
    ctx.globalAlpha = progress;
    ctx.beginPath();
    ctx.arc(cx, y - 4, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#ff1493';
    ctx.shadowColor = '#ff1493';
    ctx.shadowBlur = 10;
    ctx.fill();

    ctx.restore();
  });

  // Restart hint — layered pulse
  if (timeSinceOver > lines.length * 400 + 300) {
    const pulse = Math.sin(Date.now() * 0.004) * 0.3 + 0.7;
    ctx.save();

    ctx.font = '11px Pacifico';
    ctx.textAlign = 'center';

    ctx.globalAlpha = pulse * 0.4;
    ctx.shadowColor = '#ff69b4';
    ctx.shadowBlur = 25;
    ctx.fillStyle = '#ff69b4';
    ctx.fillText('PRESS [ R ] TO RESTART SESSION', cx, canvas.height/2 + 155);

    ctx.globalAlpha = pulse;
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('PRESS [ R ] TO RESTART SESSION', cx, canvas.height/2 + 155);

    ctx.restore();
  }
}

window.onload = () => startGame();