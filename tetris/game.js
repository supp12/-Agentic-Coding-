// ====== Constants and Configurations ======
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

// 方塊顏色設定 (霓虹色系)
const COLORS = [
    null,
    '#00ffff', // I - Cyan (青色)
    '#0000ff', // J - Blue (藍色)
    '#ff7f00', // L - Orange (橘色)
    '#ffff00', // O - Yellow (黃色)
    '#00ff00', // S - Green (綠色)
    '#800080', // T - Purple (紫色)
    '#ff0000'  // Z - Red (紅色)
];

// 方塊形狀定義 (使用 1-7 作為顏色索引)
const SHAPES = [
    [],
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], // I
    [[2, 0, 0], [2, 2, 2], [0, 0, 0]], // J
    [[0, 0, 3], [3, 3, 3], [0, 0, 0]], // L
    [[4, 4], [4, 4]], // O
    [[0, 5, 5], [5, 5, 0], [0, 0, 0]], // S
    [[0, 6, 0], [6, 6, 6], [0, 0, 0]], // T
    [[7, 7, 0], [0, 7, 7], [0, 0, 0]]  // Z
];

// ====== DOM Elements ======
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const previewCanvas = document.getElementById('preview-canvas');
const previewCtx = previewCanvas.getContext('2d');

const scoreElement = document.getElementById('score');
const linesElement = document.getElementById('lines');
const levelElement = document.getElementById('level');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreElement = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

// ====== Scale Canvases ======
ctx.scale(BLOCK_SIZE, BLOCK_SIZE);

// ====== Audio System (Web Audio API) ======
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    const now = audioCtx.currentTime;
    
    switch (type) {
        case 'move':
            osc.type = 'sine';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
            osc.start(now);
            osc.stop(now + 0.05);
            break;
        case 'rotate':
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
            break;
        case 'drop':
            osc.type = 'square';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
            break;
        case 'clear':
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.linearRampToValueAtTime(800, now + 0.1);
            osc.frequency.linearRampToValueAtTime(1200, now + 0.2);
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.linearRampToValueAtTime(0.01, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
            break;
        case 'gameover':
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(50, now + 1);
            gainNode.gain.setValueAtTime(0.3, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 1);
            osc.start(now);
            osc.stop(now + 1);
            break;
    }
}

// ====== Game State ======
let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
let piece = null;
let nextPiece = null;
let score = 0;
let lines = 0;
let level = 1;
let gameOver = false;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let animationId = null;

// Lock delay state (延遲鎖定機制)
let lockDelayCounter = 0;
const LOCK_DELAY = 500; // 延遲鎖定時間 (ms)
let isLocking = false;

// ====== Game Logic ======

function createPiece() {
    const typeId = Math.floor(Math.random() * 7) + 1;
    const shape = SHAPES[typeId];
    return {
        shape,
        x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2),
        y: 0
    };
}

function resetGame() {
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    score = 0;
    lines = 0;
    level = 1;
    gameOver = false;
    dropInterval = 1000;
    updateScore();
    nextPiece = createPiece();
    spawnPiece();
    gameOverScreen.classList.add('hidden');
    lastTime = 0;
    dropCounter = 0;
    if (animationId) cancelAnimationFrame(animationId);
    update();
}

function spawnPiece() {
    piece = nextPiece;
    nextPiece = createPiece();
    drawPreview();
    isLocking = false;
    lockDelayCounter = 0;
    
    // 檢查是否一產生就發生碰撞 (遊戲結束)
    if (collide(grid, piece)) {
        gameOver = true;
        playSound('gameover');
        finalScoreElement.innerText = score;
        gameOverScreen.classList.remove('hidden');
    }
}

function collide(board, obj) {
    const [m, o] = [obj.shape, obj];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 &&
               (board[y + o.y] && board[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function merge(board, obj) {
    obj.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                board[y + obj.y][x + obj.x] = value;
            }
        });
    });
}

function rotate(matrix, dir) {
    // 矩陣轉置 (Transpose)
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }
    // 根據方向反轉
    if (dir > 0) {
        matrix.forEach(row => row.reverse()); // 順時針
    } else {
        matrix.reverse(); // 逆時針
    }
}

function pieceDrop() {
    piece.y++;
    if (collide(grid, piece)) {
        piece.y--;
        isLocking = true;
        return true;
    }
    dropCounter = 0;
    isLocking = false;
    lockDelayCounter = 0;
    return false;
}

function hardDrop() {
    while (!collide(grid, piece)) {
        piece.y++;
    }
    piece.y--;
    lockPiece();
    dropCounter = 0;
}

function lockPiece() {
    merge(grid, piece);
    playSound('drop');
    clearLines();
    spawnPiece();
}

function playerMove(dir) {
    piece.x += dir;
    if (collide(grid, piece)) {
        piece.x -= dir;
    } else {
        playSound('move');
        if (isLocking) {
            lockDelayCounter = 0; // 重置鎖定延遲，讓玩家可以繼續平移
        }
    }
}

function playerRotate(dir) {
    const pos = piece.x;
    let offset = 1;
    rotate(piece.shape, dir);
    // 簡單的踢牆 (Wall Kick)
    while (collide(grid, piece)) {
        piece.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > piece.shape[0].length) {
            rotate(piece.shape, -dir); // 復原旋轉
            piece.x = pos;
            return;
        }
    }
    playSound('rotate');
    if (isLocking) {
        lockDelayCounter = 0; // 重置鎖定延遲
    }
}

function clearLines() {
    let linesCleared = 0;
    outer: for (let y = ROWS - 1; y >= 0; --y) {
        for (let x = 0; x < COLS; ++x) {
            if (grid[y][x] === 0) {
                continue outer;
            }
        }

        const row = grid.splice(y, 1)[0].fill(0);
        grid.unshift(row);
        ++y; // 由於刪除了這一行，上方行掉下來了，需要再檢查一次當前行
        linesCleared++;
    }

    if (linesCleared > 0) {
        playSound('clear');
        lines += linesCleared;
        
        // 任天堂經典計分系統
        const lineScores = [0, 40, 100, 300, 1200];
        score += lineScores[linesCleared] * level;
        
        // 每 10 行提升一個等級
        level = Math.floor(lines / 10) + 1;
        // 降低下落間隔 (最快到 100ms)
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);
        
        updateScore();
    }
}

function updateScore() {
    scoreElement.innerText = score;
    linesElement.innerText = lines;
    levelElement.innerText = level;
}

// ====== Rendering ======

function drawMatrix(matrix, offset, context, scaleSize) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                context.fillStyle = COLORS[value];
                context.fillRect(x + offset.x, y + offset.y, 1, 1);
                
                // 加入方塊的光影立體感
                context.fillStyle = 'rgba(255, 255, 255, 0.3)';
                context.fillRect(x + offset.x, y + offset.y, 1, 0.1);
                context.fillRect(x + offset.x, y + offset.y, 0.1, 1);
                
                context.fillStyle = 'rgba(0, 0, 0, 0.3)';
                context.fillRect(x + offset.x, y + offset.y + 0.9, 1, 0.1);
                context.fillRect(x + offset.x + 0.9, y + offset.y, 0.1, 1);
            }
        });
    });
}

function draw() {
    // 清除主畫布
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 繪製 Ghost Piece (掉落預測點)
    if (piece) {
        let ghost = { ...piece, shape: piece.shape, x: piece.x, y: piece.y };
        while (!collide(grid, ghost)) {
            ghost.y++;
        }
        ghost.y--;
        
        ctx.globalAlpha = 0.2;
        drawMatrix(ghost.shape, ghost, ctx, BLOCK_SIZE);
        ctx.globalAlpha = 1.0;
    }
    
    // 繪製已鎖定的方塊網格
    drawMatrix(grid, {x: 0, y: 0}, ctx, BLOCK_SIZE);
    
    // 繪製正在操作的方塊
    if (piece) {
        drawMatrix(piece.shape, piece, ctx, BLOCK_SIZE);
    }
}

function drawPreview() {
    // 清除預覽畫布
    previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    
    if (nextPiece) {
        const rows = nextPiece.shape.length;
        const cols = nextPiece.shape[0].length;
        const previewBlockSize = 25;
        
        previewCtx.save();
        previewCtx.scale(previewBlockSize, previewBlockSize);
        
        // 計算置中偏移量
        const xOffset = (previewCanvas.width / previewBlockSize - cols) / 2;
        const yOffset = (previewCanvas.height / previewBlockSize - rows) / 2;
        
        drawMatrix(nextPiece.shape, {x: xOffset, y: yOffset}, previewCtx, previewBlockSize);
        previewCtx.restore();
    }
}

// ====== Game Loop ======

function update(time = 0) {
    if (gameOver) return;

    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;
    
    // 延遲鎖定邏輯處理
    if (isLocking) {
        lockDelayCounter += deltaTime;
        if (lockDelayCounter >= LOCK_DELAY) {
            lockPiece();
        }
    } else if (dropCounter > dropInterval) {
        pieceDrop();
    }

    draw();
    animationId = requestAnimationFrame(update);
}

// ====== Event Listeners ======

document.addEventListener('keydown', event => {
    if (gameOver) return;
    
    // 防止預設的捲動行為
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
        event.preventDefault();
    }

    switch (event.code) {
        case 'ArrowLeft':
            playerMove(-1);
            break;
        case 'ArrowRight':
            playerMove(1);
            break;
        case 'ArrowDown':
            pieceDrop();
            if(!isLocking) playSound('move');
            break;
        case 'ArrowUp':
        case 'KeyX':
            playerRotate(1); // 順時針
            break;
        case 'KeyZ':
            playerRotate(-1); // 逆時針
            break;
        case 'Space':
            hardDrop();
            break;
    }
});

restartBtn.addEventListener('click', () => {
    // 使用者互動後才能啟動 AudioContext
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    resetGame();
});

// 初始設定 (等待使用者點擊開始，以啟用音效)
window.onload = () => {
    gameOverScreen.classList.remove('hidden');
    gameOverScreen.querySelector('h2').innerText = 'NEON TETRIS';
    gameOverScreen.querySelector('h2').style.color = '#00f2fe';
    gameOverScreen.querySelector('h2').style.textShadow = '0 0 15px rgba(0, 242, 254, 0.8)';
    gameOverScreen.querySelector('p').innerHTML = '按 <b>開始遊戲</b> 鍵啟動';
    restartBtn.innerText = '開始遊戲';
    
    // 預先繪製一次空的背景
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
};
