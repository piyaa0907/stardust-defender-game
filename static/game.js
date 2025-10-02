// --- Basic Setup ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const highScoresListEl = document.getElementById('high-scores-list');

let score = 0;
let lives = 3;
let gameOver = false;
let gamePaused = false;

// --- Player Setup ---
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 50,
    speed: 7,
    color: '#00ffaa'
};

let keys = {}; // To keep track of pressed keys

// --- Arrays to hold game objects ---
let bullets = [];
let debris = [];
let stardust = [];

// --- Event Listeners for Player Control ---
document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    // Shoot on 'Space' key up (prevents holding down space)
    if (e.code === 'Space' && !gameOver && !gamePaused) {
        shoot();
    }
});

function shoot() {
    const bullet = {
        x: player.x + player.width / 2 - 2.5,
        y: player.y,
        width: 5,
        height: 15,
        speed: 10,
        color: '#ff00de'
    };
    bullets.push(bullet);
}

// --- Spawning Game Objects ---
function spawnDebris() {
    const newDebris = {
        x: Math.random() * (canvas.width - 30),
        y: -30,
        size: Math.random() * 20 + 20, // size between 20 and 40
        speed: Math.random() * 2 + 1, // speed between 1 and 3
        color: '#ff4444'
    };
    debris.push(newDebris);
}

function spawnStardust() {
    const newStardust = {
        x: Math.random() * (canvas.width - 20),
        y: -20,
        size: 15,
        speed: Math.random() * 1.5 + 2, // slightly faster
        color: '#ffff00'
    };
    stardust.push(newStardust);
}

// Set intervals to spawn objects
setInterval(spawnDebris, 1200); // Spawn debris every 1.2 seconds
setInterval(spawnStardust, 3000); // Spawn stardust every 3 seconds

// --- Collision Detection ---
function checkCollisions() {
    // Player vs Debris
    debris.forEach((d, dIndex) => {
        if (player.x < d.x + d.size &&
            player.x + player.width > d.x &&
            player.y < d.y + d.size &&
            player.y + player.height > d.y) {
            lives--;
            livesEl.textContent = `Lives: ${lives}`;
            debris.splice(dIndex, 1); // Remove debris
            if (lives <= 0) {
                endGame();
            }
        }
    });

    // Player vs Stardust (Collect)
    stardust.forEach((s, sIndex) => {
        if (player.x < s.x + s.size &&
            player.x + player.width > s.x &&
            player.y < s.y + s.size &&
            player.y + player.height > s.y) {
            score += 50; // Bonus points!
            scoreEl.textContent = `Score: ${score}`;
            stardust.splice(sIndex, 1);
        }
    });

    // Bullets vs Debris
    bullets.forEach((b, bIndex) => {
        debris.forEach((d, dIndex) => {
            if (b.x < d.x + d.size &&
                b.x + b.width > d.x &&
                b.y < d.y + d.size &&
                b.y + b.height > d.y) {
                // Collision!
                score += 10;
                scoreEl.textContent = `Score: ${score}`;
                bullets.splice(bIndex, 1);
                debris.splice(dIndex, 1);
            }
        });
    });
    
    // Bullets vs Stardust (Destroyed)
    bullets.forEach((b, bIndex) => {
        stardust.forEach((s, sIndex) => {
            if (b.x < s.x + s.size &&
                b.x + b.width > s.x &&
                b.y < s.y + s.size &&
                b.y + b.height > s.y) {
                // Accidentally shot the stardust!
                bullets.splice(bIndex, 1);
                stardust.splice(sIndex, 1);
            }
        });
    });
}

// --- Game Loop ---
function update() {
    if (gameOver) return;

    // Move Player
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }

    // Clear canvas for new frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Update and Draw Bullets
    bullets.forEach((bullet, index) => {
        bullet.y -= bullet.speed;
        ctx.fillStyle = bullet.color;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        // Remove bullets that go off-screen
        if (bullet.y < 0) {
            bullets.splice(index, 1);
        }
    });
    
    // Update and Draw Debris
    debris.forEach((d, index) => {
        d.y += d.speed;
        ctx.fillStyle = d.color;
        ctx.fillRect(d.x, d.y, d.size, d.size);
        if (d.y > canvas.height) {
            debris.splice(index, 1);
        }
    });
    
    // Update and Draw Stardust
    stardust.forEach((s, index) => {
        s.y += s.speed;
        ctx.fillStyle = s.color;
        // Simple triangle for stardust shape
        ctx.beginPath();
        ctx.moveTo(s.x + s.size / 2, s.y);
        ctx.lineTo(s.x, s.y + s.size);
        ctx.lineTo(s.x + s.size, s.y + s.size);
        ctx.closePath();
        ctx.fill();

        if (s.y > canvas.height) {
            stardust.splice(index, 1);
        }
    });

    checkCollisions();

    // Request the next frame
    requestAnimationFrame(update);
}

function endGame() {
    gameOver = true;
    gamePaused = true;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'white';
    ctx.font = '50px "Courier New"';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 50);
    ctx.font = '30px "Courier New"';
    ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2);

    setTimeout(() => {
        const playerName = prompt("Game Over! Enter your name for the high scores:", "Player");
        if (playerName) {
            submitScore(playerName, score);
        }
    }, 500);
}

// --- High Score Functions ---
async function fetchHighScores() {
    const response = await fetch('/api/scores');
    const scores = await response.json();
    highScoresListEl.innerHTML = ''; // Clear previous list
    scores.forEach(s => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${s.name}</span><span>${s.score}</span>`;
        highScoresListEl.appendChild(li);
    });
}

async function submitScore(name, score) {
    await fetch('/api/scores', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, score }),
    });
    // Refresh the high scores list after submitting
    fetchHighScores();
}

// --- Start the game ---
fetchHighScores(); // Fetch scores on page load
update(); // Start the game loop