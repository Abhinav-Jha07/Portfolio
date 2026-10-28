/**
 * Reaction Arena Mini-Game
 * Dual-Mode: Valorant Aim Lab & Penalty Striker
 * Tuned with balanced Aim Lab speed and a challenging, acrobatic 2D AI Goalkeeper
 */

let currentGameMode = 'aim';
let gameActive = false;
let gameTimer = 25; // 25s round
let gameTimerInterval = null;
let gameScore = 0;
let reactionTimes = [];
let targetSpawnTime = 0;
let currentTarget = null;
let particles = [];
let gameFloatingTexts = [];

// Advanced 2D Goalkeeper State
let keeper = {
  x: 400,
  y: 210,
  baseX: 400,
  baseY: 210,
  targetX: 400,
  targetY: 210,
  vx: 0,
  vy: 0,
  radius: 26,
  armSpan: 50,
  state: 'patrol', // 'patrol', 'dive', 'recover'
  diveTimer: 0,
  gloveL: { x: 375, y: 210 },
  gloveR: { x: 425, y: 210 },
  diveDirection: 0, // -1 left, 1 right
  reactionSpeed: 0.16 // scales with score
};

const canvas = document.getElementById('minigame-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;

function switchGameMode(mode) {
  if (gameActive) endGame();
  currentGameMode = mode;

  const aimBtn = document.getElementById('mode-aim-btn');
  const penaltyBtn = document.getElementById('mode-penalty-btn');
  if (aimBtn) aimBtn.classList.toggle('active', mode === 'aim');
  if (penaltyBtn) penaltyBtn.classList.toggle('active', mode === 'penalty');

  const overlayTitle = document.getElementById('overlay-title');
  const overlayDesc = document.getElementById('overlay-desc');

  if (mode === 'aim') {
    if (overlayTitle) overlayTitle.textContent = 'TACTICAL AIM DRILL';
    if (overlayDesc) overlayDesc.textContent = "Click glowing Radianite targets. Speed balanced for precision flicks and reaction consistency against Abhinav's Top 2500 benchmark!";
  } else {
    if (overlayTitle) overlayTitle.textContent = 'PENALTY STRIKER PRO';
    if (overlayDesc) overlayDesc.textContent = "The goalkeeper now dives 2D across top and bottom corners, anticipates angles, and parries shots! Time your shot into the open corner.";
  }

  const overlay = document.getElementById('game-overlay');
  if (overlay) overlay.style.display = 'flex';
  renderInitialCanvas();

  if (window.tacticalAudio) {
    window.tacticalAudio.playBlip(600, 0.08);
  }
}

function startGame() {
  const overlay = document.getElementById('game-overlay');
  if (overlay) overlay.style.display = 'none';

  gameActive = true;
  gameScore = 0;
  gameTimer = 25;
  reactionTimes = [];
  particles = [];
  gameFloatingTexts = [];

  // Reset Goalkeeper
  keeper.x = 400;
  keeper.y = 210;
  keeper.baseX = 400;
  keeper.baseY = 210;
  keeper.targetX = 400;
  keeper.targetY = 210;
  keeper.vx = 0;
  keeper.vy = 0;
  keeper.state = 'patrol';
  keeper.diveTimer = 0;
  keeper.reactionSpeed = 0.16;

  updateHUD();

  if (window.tacticalAudio) {
    if (currentGameMode === 'aim') {
      window.tacticalAudio.playHeadshot();
    } else {
      window.tacticalAudio.playWhistle();
    }
  }

  spawnTarget();

  clearInterval(gameTimerInterval);
  gameTimerInterval = setInterval(() => {
    gameTimer--;
    updateHUD();

    if (gameTimer <= 0) {
      endGame();
    }
  }, 1000);

  requestAnimationFrame(gameLoop);
}

function endGame() {
  gameActive = false;
  clearInterval(gameTimerInterval);

  const avgReaction = reactionTimes.length > 0 
    ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
    : 0;

  const overlay = document.getElementById('game-overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayDesc = document.getElementById('overlay-desc');

  let rankTitle = 'GOLD TIER';
  if (gameScore >= 1800) rankTitle = 'RADIANT / NATIONAL PRO TIER';
  else if (gameScore >= 1100) rankTitle = 'IMMORTAL / STATE TIER';
  else if (gameScore >= 600) rankTitle = 'DIAMOND / DISTRICT TIER';

  if (overlayTitle) overlayTitle.innerHTML = `<span style="color:var(--accent-primary);">${rankTitle}</span>`;
  if (overlayDesc) {
    overlayDesc.innerHTML = `
      <strong>Session Complete!</strong><br>
      Final Score: <strong>${gameScore}</strong> PTS<br>
      Average Reaction: <strong>${avgReaction || '--'} ms</strong><br><br>
      Think you can rival Abhinav's Top 2500 & National Trials composure? Hit engage to retry!
    `;
  }
  if (overlay) overlay.style.display = 'flex';
}

function updateHUD() {
  const scoreEl = document.getElementById('game-score');
  const timerEl = document.getElementById('game-timer');
  const reactionEl = document.getElementById('game-reaction');

  if (scoreEl) scoreEl.textContent = gameScore;
  if (timerEl) timerEl.textContent = `${gameTimer}s`;

  if (reactionEl) {
    if (reactionTimes.length > 0) {
      const avg = Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length);
      reactionEl.textContent = `${avg} ms`;
    } else {
      reactionEl.textContent = '-- ms';
    }
  }
}

function spawnTarget() {
  if (!canvas) return;
  targetSpawnTime = performance.now();

  if (currentGameMode === 'aim') {
    const padding = 65;
    // Balanced speed: decay was 0.016 (~1s), now 0.0065 (~2.5s) giving a smooth, pleasant human flick speed!
    currentTarget = {
      x: padding + Math.random() * (canvas.width - padding * 2),
      y: padding + Math.random() * (canvas.height - padding * 2),
      radius: 25,
      maxRadius: 25,
      life: 1.0,
      decay: 0.0065, // Comfortable pacing
      pulse: 0
    };
  } else {
    // Penalty mode: 4 strategic goal corners
    const corners = [
      { x: 190, y: 130, label: 'TOP-LEFT 90' },
      { x: 610, y: 130, label: 'TOP-RIGHT 90' },
      { x: 190, y: 280, label: 'BOTTOM-LEFT' },
      { x: 610, y: 280, label: 'BOTTOM-RIGHT' }
    ];

    // Pick a corner that makes the player think
    const pick = corners[Math.floor(Math.random() * corners.length)];
    currentTarget = {
      x: pick.x,
      y: pick.y,
      radius: 34,
      maxRadius: 34,
      life: 1.0,
      decay: 0.0075,
      label: pick.label
    };

    // Goalkeeper anticipates with slight pre-shift
    if (keeper.state === 'patrol') {
      keeper.targetX = 400 + (pick.x - 400) * 0.28;
      keeper.targetY = 210 + (pick.y - 210) * 0.2;
    }
  }
}

function addHitParticles(x, y, color) {
  for (let i = 0; i < 18; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 9,
      vy: (Math.random() - 0.5) * 9,
      size: Math.random() * 4.5 + 2,
      life: 1.0,
      color: color || '#ff4655'
    });
  }
}

function addFloatingText(x, y, text, color) {
  gameFloatingTexts.push({
    x, y,
    text,
    color,
    life: 1.0,
    vy: -1.2
  });
}

// Canvas Click Handler
if (canvas) {
  canvas.addEventListener('mousedown', (e) => {
    if (!gameActive || !currentTarget) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    if (currentGameMode === 'aim') {
      const dx = clickX - currentTarget.x;
      const dy = clickY - currentTarget.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= currentTarget.radius * 1.1) {
        // Target Hit!
        const reaction = Math.round(performance.now() - targetSpawnTime);
        reactionTimes.push(reaction);

        const points = Math.max(70, 160 - Math.floor(reaction / 12));
        gameScore += points;
        addHitParticles(currentTarget.x, currentTarget.y, '#00f5d4');
        addFloatingText(currentTarget.x, currentTarget.y - 15, `+${points}`, '#00f5d4');

        if (window.tacticalAudio) window.tacticalAudio.playHeadshot();
        updateHUD();
        spawnTarget();
      }
    } else {
      // PENALTY STRIKER LOGIC: Acrobatic Goalkeeper Defense
      const targetDist = Math.sqrt((clickX - currentTarget.x)**2 + (clickY - currentTarget.y)**2);

      // Trigger instantaneous Goalkeeper Dive towards clicked spot!
      keeper.state = 'dive';
      keeper.diveTimer = 28;
      keeper.diveDirection = clickX > keeper.x ? 1 : -1;
      keeper.targetX = clickX;
      keeper.targetY = clickY;

      // Calculate if keeper successfully intercepts the shot
      // The keeper's body + extended gloves cover a dynamic radius
      // If the player clicked inside the target corner:
      if (targetDist <= currentTarget.radius * 1.2) {
        const reaction = Math.round(performance.now() - targetSpawnTime);
        reactionTimes.push(reaction);

        // Check keeper's current position relative to target before dive completes
        // If keeper was already leaning or if the strike was too slow (>900ms), keeper parries!
        const initialDistance = Math.sqrt((keeper.x - currentTarget.x)**2 + (keeper.y - currentTarget.y)**2);
        const keeperSaveProbability = Math.min(0.85, (initialDistance < 180 ? 0.65 : 0.25) + (reaction > 850 ? 0.35 : 0.0));

        if (Math.random() < keeperSaveProbability) {
          // KEEPER SAVES THE BALL!
          keeper.x = currentTarget.x + (keeper.diveDirection * -15);
          keeper.y = currentTarget.y;
          addHitParticles(keeper.x, keeper.y, '#ff4655');
          addFloatingText(currentTarget.x, currentTarget.y - 20, 'PARRIED BY KEEPER!', '#ff4655');

          if (window.tacticalAudio) {
            window.tacticalAudio.playBlip(280, 0.2, 'sawtooth');
          }
        } else {
          // GOAL! Clean top or bottom corner placement!
          gameScore += 250;
          addHitParticles(currentTarget.x, currentTarget.y, '#00ff87');
          addFloatingText(currentTarget.x, currentTarget.y - 20, '⚽ GOAAAL! CLINICAL STRIKE!', '#00ff87');

          if (window.tacticalAudio) {
            window.tacticalAudio.playWhistle();
          }
        }

        updateHUD();
        setTimeout(spawnTarget, 250);
      } else {
        // Shot missed the corner target completely!
        addHitParticles(clickX, clickY, '#888888');
        addFloatingText(clickX, clickY - 15, 'OFF TARGET!', '#ffbd2e');
        if (window.tacticalAudio) window.tacticalAudio.playBlip(200, 0.1, 'sine');
      }
    }
  });
}

function updateGoalkeeper() {
  if (currentGameMode !== 'penalty') return;

  if (keeper.state === 'patrol') {
    // Realistic 2D patrol: Swaying horizontally & slightly vertically in anticipation
    const time = performance.now() * 0.003;
    const patrolX = keeper.baseX + Math.sin(time) * 110 + Math.cos(time * 0.7) * 40;
    const patrolY = keeper.baseY + Math.sin(time * 1.5) * 18;

    keeper.x += (patrolX - keeper.x) * 0.08;
    keeper.y += (patrolY - keeper.y) * 0.08;

    // Normal gloves position
    keeper.gloveL.x = keeper.x - 30;
    keeper.gloveL.y = keeper.y + 6;
    keeper.gloveR.x = keeper.x + 30;
    keeper.gloveR.y = keeper.y + 6;

  } else if (keeper.state === 'dive') {
    // High-speed acrobatic lunge towards target
    keeper.diveTimer--;
    const speed = 0.22 + (gameScore / 8000); // gets faster as score rises!
    keeper.x += (keeper.targetX - keeper.x) * speed;
    keeper.y += (keeper.targetY - keeper.y) * speed;

    // Extended gloves stretched toward the dive direction!
    const lungeDist = 42;
    keeper.gloveL.x = keeper.x - (keeper.diveDirection > 0 ? 15 : lungeDist);
    keeper.gloveL.y = keeper.y - 12;
    keeper.gloveR.x = keeper.x + (keeper.diveDirection > 0 ? lungeDist : 15);
    keeper.gloveR.y = keeper.y - 12;

    if (keeper.diveTimer <= 0) {
      keeper.state = 'recover';
    }
  } else if (keeper.state === 'recover') {
    // Smoothly return to center goal
    keeper.x += (keeper.baseX - keeper.x) * 0.07;
    keeper.y += (keeper.baseY - keeper.y) * 0.07;

    keeper.gloveL.x += ((keeper.x - 30) - keeper.gloveL.x) * 0.1;
    keeper.gloveL.y += ((keeper.y + 6) - keeper.gloveL.y) * 0.1;
    keeper.gloveR.x += ((keeper.x + 30) - keeper.gloveR.x) * 0.1;
    keeper.gloveR.y += ((keeper.y + 6) - keeper.gloveR.y) * 0.1;

    if (Math.abs(keeper.x - keeper.baseX) < 15) {
      keeper.state = 'patrol';
    }
  }

  // Keep keeper inside goal bounds
  keeper.x = Math.max(170, Math.min(630, keeper.x));
  keeper.y = Math.max(120, Math.min(300, keeper.y));
}

function gameLoop() {
  if (!gameActive) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background Grid / Radar
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  if (currentGameMode === 'aim') {
    // VALORANT AIM LAB DRILL
    if (currentTarget) {
      currentTarget.life -= currentTarget.decay;
      currentTarget.pulse += 0.08;

      if (currentTarget.life <= 0) {
        // Target expired before being clicked
        addFloatingText(currentTarget.x, currentTarget.y - 15, 'MISSED', '#ff4655');
        spawnTarget();
      } else {
        const currentR = currentTarget.radius;
        const remainingRing = currentTarget.radius * currentTarget.life;

        ctx.save();

        // Outer Tactical Aim Ring (Countdown gauge)
        ctx.beginPath();
        ctx.arc(currentTarget.x, currentTarget.y, currentR + 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(currentTarget.x, currentTarget.y, currentR + 4, -Math.PI / 2, (-Math.PI / 2) + (Math.PI * 2 * currentTarget.life));
        ctx.strokeStyle = '#ff4655';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ff4655';
        ctx.shadowBlur = 12;
        ctx.stroke();

        // Main Radianite Orb
        ctx.beginPath();
        ctx.arc(currentTarget.x, currentTarget.y, currentR, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 70, 85, 0.28)';
        ctx.fill();

        // Inner glowing headshot pip
        ctx.beginPath();
        ctx.arc(currentTarget.x, currentTarget.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#00f5d4';
        ctx.shadowColor = '#00f5d4';
        ctx.shadowBlur = 14;
        ctx.fill();

        // Tactical Crosshair Lines over target
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(currentTarget.x - 14, currentTarget.y);
        ctx.lineTo(currentTarget.x - 6, currentTarget.y);
        ctx.moveTo(currentTarget.x + 6, currentTarget.y);
        ctx.lineTo(currentTarget.x + 14, currentTarget.y);
        ctx.moveTo(currentTarget.x, currentTarget.y - 14);
        ctx.lineTo(currentTarget.x, currentTarget.y - 6);
        ctx.moveTo(currentTarget.x, currentTarget.y + 6);
        ctx.lineTo(currentTarget.x, currentTarget.y + 14);
        ctx.stroke();

        ctx.restore();
      }
    }
  } else {
    // PENALTY STRIKER PRO
    updateGoalkeeper();

    ctx.save();
    // Goalpost Structure
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.strokeRect(140, 80, 520, 260); // Crossbar and posts

    // Net Pattern
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 140; x <= 660; x += 25) {
      ctx.beginPath();
      ctx.moveTo(x, 80);
      ctx.lineTo(x, 340);
      ctx.stroke();
    }
    for (let y = 80; y <= 340; y += 25) {
      ctx.beginPath();
      ctx.moveTo(140, y);
      ctx.lineTo(660, y);
      ctx.stroke();
    }

    // Pitch Ground Line
    ctx.strokeStyle = 'rgba(0, 255, 135, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(80, 340);
    ctx.lineTo(720, 340);
    ctx.stroke();

    // Corner Target Zone with countdown timer
    if (currentTarget) {
      currentTarget.life -= currentTarget.decay;
      if (currentTarget.life <= 0) {
        addFloatingText(currentTarget.x, currentTarget.y - 15, 'TIME EXPIRED', '#ff4655');
        spawnTarget();
      } else {
        // Target ring
        ctx.beginPath();
        ctx.arc(currentTarget.x, currentTarget.y, currentTarget.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 255, 135, 0.22)';
        ctx.fill();
        ctx.strokeStyle = '#00ff87';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#00ff87';
        ctx.shadowBlur = 15;
        ctx.stroke();

        // Shrinking countdown indicator
        ctx.beginPath();
        ctx.arc(currentTarget.x, currentTarget.y, currentTarget.radius * currentTarget.life, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Target Label (e.g. TOP-LEFT 90)
        ctx.font = 'bold 12px Rajdhani';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(currentTarget.label || 'AIM HERE', currentTarget.x, currentTarget.y + 4);
      }
    }

    // DRAW DYNAMIC 2D GOALKEEPER WITH GLOVES & JERSEY
    // 1. Goalkeeper Shadow
    ctx.beginPath();
    ctx.ellipse(keeper.x, 335, 34, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fill();

    // 2. Goalkeeper Torso / Jersey (Team Colors)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(keeper.x, keeper.y + 10, 22, 26, keeper.diveDirection * (keeper.state === 'dive' ? 0.45 : 0), 0, Math.PI * 2);
    ctx.fillStyle = '#f4b41a'; // Goalkeeper Gold Jersey
    ctx.shadowColor = '#f4b41a';
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 3. Goalkeeper Head
    ctx.beginPath();
    ctx.arc(keeper.x, keeper.y - 18, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#f8d2b2';
    ctx.fill();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 4. Goalkeeper Gloves (Large Neon Green Shot-Stopping Gloves)
    // Left Glove
    ctx.beginPath();
    ctx.arc(keeper.gloveL.x, keeper.gloveL.y, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#00ff87';
    ctx.shadowColor = '#00ff87';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Right Glove
    ctx.beginPath();
    ctx.arc(keeper.gloveR.x, keeper.gloveR.y, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#00ff87';
    ctx.shadowColor = '#00ff87';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  // Draw Hit & Explosion Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 0.035;

    if (p.life <= 0) {
      particles.splice(i, 1);
    } else {
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Draw Floating Score / Callout Texts
  for (let i = gameFloatingTexts.length - 1; i >= 0; i--) {
    const ft = gameFloatingTexts[i];
    ft.y += ft.vy;
    ft.life -= 0.025;

    if (ft.life <= 0) {
      gameFloatingTexts.splice(i, 1);
    } else {
      ctx.save();
      ctx.font = 'bold 16px Rajdhani';
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.globalAlpha = ft.life;
      ctx.shadowColor = ft.color;
      ctx.shadowBlur = 8;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  requestAnimationFrame(gameLoop);
}

function renderInitialCanvas() {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.font = '22px Rajdhani';
  ctx.textAlign = 'center';
  ctx.fillText('CLICK "ENGAGE DRILL" TO TEST REACTION', canvas.width / 2, canvas.height / 2);
}

window.switchGameMode = switchGameMode;
window.startGame = startGame;
renderInitialCanvas();
