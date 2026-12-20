const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const progress = document.querySelector("#game-progress");

const GROUND_Y = 340;
const GRAVITY = 2500;
const JUMP_SPEED = -850;
const TOTAL_JUMPS = 20;
const START_SPEED = 600;
const SPEED_STEP = 30; // how much faster it gets after each jump
const STEP_TIME = 0.12; // seconds each running picture shows

function loadImage(fileName) {
    const image = new Image();
    image.src = "../gameArtwork/" + fileName;
    return image;
}

const standImg = loadImage("red_lens.png");
const run1Img = loadImage("red_lens_run1.png");
const run2Img = loadImage("red_lens_run2.png");

// The game takes turns between these two
const obstacleTypes = [
    { image: loadImage("barbed_wire.png"), width: 104, height: 72 },
    { image: loadImage("toxic_barrel.png"), width: 56, height: 72 },
];

const soldier = { x: 80, y: GROUND_Y - 112, width: 80, height: 112, velocityY: 0 };
const obstacle = { x: canvas.width, y: 0, width: 0, height: 0, image: null, passed: false };

let state = "ready"; // "ready", "running", "won" or "lost"
let score = 0;
let speed = START_SPEED;
let nextType = 0;
let runTime = 0;
let endedAt = 0;

function isOnGround() {
    return soldier.y >= GROUND_Y - soldier.height;
}

function resetObstacle() {
    const type = obstacleTypes[nextType];
    nextType = (nextType + 1) % obstacleTypes.length;

    obstacle.image = type.image;
    obstacle.width = type.width;
    obstacle.height = type.height;
    obstacle.y = GROUND_Y - type.height;
    obstacle.x = canvas.width + Math.random() * 300;
    obstacle.passed = false;
}

function startGame() {
    state = "running";
    score = 0;
    speed = START_SPEED;
    nextType = 0;
    runTime = 0;
    progress.value = 0;
    soldier.y = GROUND_Y - soldier.height;
    soldier.velocityY = 0;
    resetObstacle();
}

function endGame(result) {
    state = result;
    endedAt = performance.now();
}

function press() {
    if (state === "running") {
        if (isOnGround()) soldier.velocityY = JUMP_SPEED;
    } else if (state === "ready" || performance.now() - endedAt > 500) {
        startGame(); // the half second wait stops accidental restarts
    }
}

document.addEventListener("keydown", (event) => {
    if (event.code !== "Space" && event.code !== "ArrowUp") return;
    event.preventDefault(); // stops the page from scrolling
    if (!event.repeat) press();
});
canvas.addEventListener("pointerdown", press); // click or tap

function moveSoldier(dt) {
    runTime += dt;
    soldier.velocityY += GRAVITY * dt;
    soldier.y += soldier.velocityY * dt;

    if (soldier.y > GROUND_Y - soldier.height) {
        soldier.y = GROUND_Y - soldier.height;
        soldier.velocityY = 0;
    }
}

function moveObstacle(dt) {
    obstacle.x -= speed * dt;

    if (hitObstacle()) {
        endGame("lost");
        return;
    }

    // Made it over
    if (!obstacle.passed && obstacle.x + obstacle.width < soldier.x) {
        obstacle.passed = true;
        score++;
        speed += SPEED_STEP;
        progress.value = score;
        if (score === TOTAL_JUMPS) endGame("won");
    }

    if (obstacle.x + obstacle.width < 0) resetObstacle();
}

// The numbers shrink the hit areas so arms and edges don't count
function hitObstacle() {
    return (
        soldier.x + 20 < obstacle.x + obstacle.width - 10 &&
        soldier.x + soldier.width - 20 > obstacle.x + 10 &&
        soldier.y + soldier.height > obstacle.y + 10
    );
}

function update(dt) {
    if (state === "running" || state === "won") moveSoldier(dt);
    if (state === "running") moveObstacle(dt);
}

function drawBackground() {
    ctx.fillStyle = "#43524a"; // sky
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#3b2a22"; // ground
    ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);
}

function drawSprite(image, sprite) {
    if (image.naturalWidth === 0) return; // not loaded yet, or wrong file name
    ctx.drawImage(image, Math.round(sprite.x), Math.round(sprite.y), sprite.width, sprite.height);
}

function getSoldierImage() {
    if (!isOnGround()) return run1Img; // legs spread while jumping
    if (state !== "running") return standImg;
    return Math.floor(runTime / STEP_TIME) % 2 === 0 ? run1Img : run2Img;
}

function drawMessage(title, subtitle) {
    ctx.textAlign = "center";
    ctx.font = '32px "Press Start 2P"';
    ctx.fillStyle = "#000000"; // shadow
    ctx.fillText(title, canvas.width / 2 + 4, 134);
    ctx.fillStyle = "#e02b2b";
    ctx.fillText(title, canvas.width / 2, 130);
    ctx.font = '16px "Press Start 2P"';
    ctx.fillStyle = "#e8e8d8";
    ctx.fillText(subtitle, canvas.width / 2, 170);
}

function draw() {
    ctx.imageSmoothingEnabled = false; // keeps pixel art sharp
    drawBackground();

    if (state !== "ready") drawSprite(obstacle.image, obstacle);
    drawSprite(getSoldierImage(), soldier);

    if (state === "ready") drawMessage("SOLDIER RUN", "Press Space or tap to start");
    if (state === "lost") drawMessage("YOU DIED", "Press Space or tap to retry");
    if (state === "won") drawMessage("YOU SURVIVED", "Press Space or tap to replay");
}

let lastTime = performance.now(); // Game loop

function loop(time) {
    const dt = Math.min(Math.max((time - lastTime) / 1000, 0), 0.05);
    lastTime = time;
    update(dt);
    draw();
    requestAnimationFrame(loop);
}

requestAnimationFrame(loop);