const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const restartButton = document.getElementById('restart');

const keys = {};
let score = 0;
let won = false;
let lost = false;

const player = { x: 60, y: 430, w: 38, h: 48, vx: 0, vy: 0, speed: 4.2, jump: 13, grounded: false };

const platforms = [
  { x: 0, y: 480, w: 960, h: 60 },
  { x: 150, y: 390, w: 170, h: 24 },
  { x: 390, y: 320, w: 170, h: 24 },
  { x: 640, y: 390, w: 170, h: 24 },
  { x: 820, y: 300, w: 140, h: 24 }
];

const gems = [
  { x: 215, y: 350, r: 12, collected: false },
  { x: 455, y: 280, r: 12, collected: false },
  { x: 705, y: 350, r: 12, collected: false },
  { x: 870, y: 260, r: 12, collected: false }
];

const enemy = { x: 500, y: 432, w: 42, h: 48, vx: 1.8, min: 330, max: 700 };
const goal = { x: 900, y: 244, w: 46, h: 56 };

function reset() {
  Object.assign(player, { x: 60, y: 430, vx: 0, vy: 0, grounded: false });
  Object.assign(enemy, { x: 500, y: 432, vx: 1.8 });
  gems.forEach(gem => gem.collected = false);
  score = 0;
  won = false;
  lost = false;
  scoreElement.textContent = score;
}

function intersects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function update() {
  if (won || lost) return;

  if (keys.ArrowLeft || keys.a || keys.A) player.vx = -player.speed;
  else if (keys.ArrowRight || keys.d || keys.D) player.vx = player.speed;
  else player.vx *= 0.75;

  if ((keys.ArrowUp || keys.w || keys.W || keys[' ']) && player.grounded) {
    player.vy = -player.jump;
    player.grounded = false;
  }

  player.vy += 0.65;
  player.x += player.vx;
  player.y += player.vy;
  player.grounded = false;

  for (const platform of platforms) {
    if (player.x + player.w > platform.x && player.x < platform.x + platform.w &&
        player.y + player.h >= platform.y && player.y + player.h <= platform.y + Math.max(platform.h, 18) && player.vy >= 0) {
      player.y = platform.y - player.h;
      player.vy = 0;
      player.grounded = true;
    }
  }

  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
  if (player.y > canvas.height + 100) lost = true;

  enemy.x += enemy.vx;
  if (enemy.x < enemy.min || enemy.x + enemy.w > enemy.max) enemy.vx *= -1;

  if (intersects(player, enemy)) lost = true;

  gems.forEach(gem => {
    if (!gem.collected) {
      const cx = player.x + player.w / 2;
      const cy = player.y + player.h / 2;
      if (Math.hypot(cx - gem.x, cy - gem.y) < gem.r + 24) {
        gem.collected = true;
        score += 25;
        scoreElement.textContent = score;
      }
    }
  });

  if (intersects(player, goal)) won = true;
}

function drawCloud(x, y) {
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, Math.PI * 2);
  ctx.arc(x + 28, y - 10, 32, 0, Math.PI * 2);
  ctx.arc(x + 58, y, 24, 0, Math.PI * 2);
  ctx.fill();
}

function draw() {
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, '#65b9ee');
  sky.addColorStop(1, '#c8ecff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawCloud(100, 95); drawCloud(480, 145); drawCloud(780, 80);

  ctx.fillStyle = '#4f8f35';
  platforms.forEach(p => {
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#77be52';
    ctx.fillRect(p.x, p.y, p.w, 8);
    ctx.fillStyle = '#4f8f35';
  });

  gems.forEach(gem => {
    if (!gem.collected) {
      ctx.fillStyle = '#ffd84d';
      ctx.beginPath();
      ctx.moveTo(gem.x, gem.y - gem.r);
      ctx.lineTo(gem.x + gem.r, gem.y);
      ctx.lineTo(gem.x, gem.y + gem.r);
      ctx.lineTo(gem.x - gem.r, gem.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fff6a8';
      ctx.stroke();
    }
  });

  ctx.fillStyle = '#6b3b24';
  ctx.fillRect(goal.x + 20, goal.y + 18, 7, goal.h - 18);
  ctx.fillStyle = '#ff4e67';
  ctx.beginPath();
  ctx.moveTo(goal.x + 27, goal.y + 18);
  ctx.lineTo(goal.x + 27, goal.y + 50);
  ctx.lineTo(goal.x + 67, goal.y + 34);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#77478f';
  ctx.fillRect(enemy.x, enemy.y + 12, enemy.w, enemy.h - 12);
  ctx.fillStyle = '#fff';
  ctx.fillRect(enemy.x + 7, enemy.y + 22, 8, 8);
  ctx.fillRect(enemy.x + 27, enemy.y + 22, 8, 8);

  ctx.fillStyle = '#ef5b47';
  ctx.fillRect(player.x, player.y + 10, player.w, player.h - 10);
  ctx.fillStyle = '#f5caa7';
  ctx.fillRect(player.x + 7, player.y, 24, 18);
  ctx.fillStyle = '#17345b';
  ctx.fillRect(player.x + 9, player.y + 5, 6, 6);
  ctx.fillRect(player.x + 23, player.y + 5, 6, 6);

  if (won || lost) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px system-ui';
    ctx.fillText(won ? 'أحسنت! وصلت إلى العلم' : 'حاول مرة أخرى', canvas.width / 2, canvas.height / 2);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', event => {
  const key = event.key.length === 1 ? event.key : event.key;
  keys[key] = true;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' '].includes(event.key)) event.preventDefault();
});
window.addEventListener('keyup', event => keys[event.key] = false);
restartButton.addEventListener('click', reset);

reset();
loop();
