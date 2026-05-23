const cfg = {
  width: 420,
  height: 700,
  playerSpeed: 320,
  spawnEvery: 0.85,
  maxLives: 3,
  difficultyRamp: 0.02,
  meteorMinSpeed: 160,
  meteorMaxSpeed: 260,
  meteorMinSize: 34,
  meteorMaxSize: 62,
};

const imgShip = new Image();
imgShip.src = "astronave.png";

const imgMeteorA = new Image();
imgMeteorA.src = "meteorito.png";

const imgMeteorB = new Image();
imgMeteorB.src = "meteorito2.png";

function pickMeteorImage() {
  return Math.random() < 0.5 ? imgMeteorA : imgMeteorB;
}

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const state = {
  startScreen: true,
  paused: false,
  gameOver: false,
  score: 0,
  lives: cfg.maxLives,
  time: 0,
  lastSpawn: 0,
  difficulty: 0,
};

const player = {
  x: cfg.width / 2 - 20,
  y: cfg.height - 95,
  w: 48,
  h: 48,
  vx: 0,
};

const meteors = [];

const rand = (min, max) => Math.random() * (max - min) + min;

function aabbCollide(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

const keys = new Set();

window.addEventListener("keydown", (e) => {
  keys.add(e.key);

  if (state.startScreen && e.key === "Enter") startGame();
});

window.addEventListener("keyup", (e) => keys.delete(e.key));

function handleStart() {
  if (state.startScreen) {
    startGame();
  }
}

canvas.addEventListener("touchstart", handleStart);
canvas.addEventListener("click", handleStart);

canvas.addEventListener("touchmove", (e) => {
  const touch = e.touches[0];
  const rect = canvas.getBoundingClientRect();

  const touchX = touch.clientX - rect.left;

  player.x = touchX - player.w / 2;

  player.x = Math.max(0, Math.min(cfg.width - player.w, player.x));

  e.preventDefault();
}, { passive: false });

document.getElementById("restartBtn").addEventListener("click", () => {
  if (state.gameOver) restart();
});

function startGame() {
  state.startScreen = false;
  state.gameOver = false;
  state.score = 0;
  state.lives = cfg.maxLives;
  meteors.length = 0;
}

function restart() {
  state.startScreen = true;
  state.gameOver = false;
  state.score = 0;
  state.lives = cfg.maxLives;
  meteors.length = 0;
}

let lastTime = performance.now();

function loop(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;

  if (!state.startScreen && !state.gameOver) {
    update(dt);
  }

  draw();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

function update(dt) {
  state.time += dt;
  if (keys.has("ArrowLeft") || keys.has("a")) {
    player.x -= cfg.playerSpeed * dt;
  }

  if (keys.has("ArrowRight") || keys.has("d")) {
    player.x += cfg.playerSpeed * dt;
  }

  player.x = Math.max(0, Math.min(cfg.width - player.w, player.x));

  state.lastSpawn += dt;

  if (state.lastSpawn >= cfg.spawnEvery) {
    state.lastSpawn = 0;

    const size = rand(cfg.meteorMinSize, cfg.meteorMaxSize);

    meteors.push({
      x: rand(0, cfg.width - size),
      y: -size,
      w: size,
      h: size,
      vy: rand(cfg.meteorMinSpeed, cfg.meteorMaxSpeed),
      img: pickMeteorImage(),
    });
  }

  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];

    m.y += m.vy * dt;

    if (aabbCollide(player, m)) {

      meteors.splice(i, 1);

      state.lives--;

      if (state.lives <= 0) {
      state.gameOver = true;
    }

    continue;
    }  

    if (m.y > cfg.height + 60) {
      meteors.splice(i, 1);
      state.score++;
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, cfg.width, cfg.height);

  ctx.globalAlpha = 0.25;

  for (let i = 0; i < 30; i++) {

  const sx = (i * 137 + state.time * 60) % cfg.width;
  const sy = (i * 89 + state.time * 35) % cfg.height;

  ctx.fillStyle = i % 5 === 0 ? "#9dd1ff" : "#cfe8ff";

  ctx.fillRect(sx, sy, 2, 2);
  }

  ctx.globalAlpha = 1;

  if (state.startScreen) {
    ctx.fillStyle = "white";
    ctx.font = "24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Toca para empezar", cfg.width / 2, cfg.height / 2);
    return;
  }
  ctx.fillStyle = "#ff5a7a";
  ctx.font = "24px Arial";

  for (let i = 0; i < state.lives; i++) {
  ctx.fillText("♥", 20 + i * 28, 60);
  }
  for (const m of meteors) {
    if (m.img.complete) {
      ctx.drawImage(m.img, m.x, m.y, m.w, m.h);
    }
  }

  if (imgShip.complete) {
    ctx.drawImage(imgShip, player.x - 12, player.y - 12, 72, 72);
  }

  ctx.fillStyle = "white";
  ctx.font = "18px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Puntos: ${state.score}`, 20, 30);

  if (state.gameOver) {
    ctx.textAlign = "center";
    ctx.font = "32px sans-serif";
    ctx.fillText("GAME OVER", cfg.width / 2, cfg.height / 2);
  }
}
