const GRID_SIZE = 20;

// Internal Game State
let avatarX = 1;
let avatarY = 1;
let targetX = 18;
let targetY = 18;
let direction = 0; // 0=up, 1=right, 2=down, 3=left
let isWon = false;
let isLost = false;
let isColliding = false;

// Time
const MAX_TIME = 60;
let startTime = 0;
let timeLeft = MAX_TIME;
let timerStarted = false; // Start timer on first move

let MAP = [];

function generateMaze() {
    // Recursive backtracker
    MAP = Array.from({length: GRID_SIZE}, () => Array(GRID_SIZE).fill(1));
    
    // Valid path carving
    function carve(x, y) {
        let dirs = [[0, -2], [0, 2], [-2, 0], [2, 0]];
        dirs.sort(() => Math.random() - 0.5);
        
        for (let [dx, dy] of dirs) {
            let nx = x + dx;
            let ny = y + dy;
            if (nx > 0 && nx < GRID_SIZE - 1 && ny > 0 && ny < GRID_SIZE - 1 && MAP[ny][nx] === 1) {
                MAP[y + dy/2][x + dx/2] = 0;
                MAP[ny][nx] = 0;
                carve(nx, ny);
            }
        }
    }
    
    MAP[1][1] = 0;
    carve(1, 1);
    
    // Guarantee start is open
    MAP[1][1] = 0;
    
    // Find furthest target dynamically
    let maxDist = 0;
    for(let y=1; y<GRID_SIZE-1; y++) {
        for(let x=1; x<GRID_SIZE-1; x++) {
            if (MAP[y][x] === 0) {
                let dist = Math.abs(x - 1) + Math.abs(y - 1);
                if (dist > maxDist) {
                    maxDist = dist;
                    targetX = x;
                    targetY = y;
                }
            }
        }
    }
}

export function resetGame() {
    isWon = false;
    isLost = false;
    isColliding = false;
    avatarX = 1;
    avatarY = 1;
    direction = 0;
    timeLeft = MAX_TIME;
    timerStarted = false;
    generateMaze();
}

// Initial Generation
resetGame();

// Anti-spam timer so player doesn't fly through corridors
let lastMoveTime = 0;
const MOVE_COOLDOWN = 300; // ms

export function updateLogic(gestureState) {
    if (isWon || isLost) return getGameState();

    const now = Date.now();
    
    if (timerStarted) {
        let elapsed = Math.floor((now - startTime) / 1000);
        timeLeft = Math.max(0, MAX_TIME - elapsed);
        if (timeLeft === 0) {
            isLost = true;
        }
    }

    isColliding = false; // Reset collision state

    // Only process input if cooldown has passed and gesture is active
    if (now - lastMoveTime > MOVE_COOLDOWN && gestureState && gestureState.currentGesture !== "NONE" && gestureState.currentGesture !== "STOP") {
        
        if (!timerStarted) {
            timerStarted = true;
            startTime = now;
        }

        let newX = avatarX;
        let newY = avatarY;

        if (gestureState.currentGesture === "LEFT") {
            newX -= 1;
            direction = 3;
        } else if (gestureState.currentGesture === "RIGHT") {
            newX += 1;
            direction = 1;
        } else if (gestureState.currentGesture === "MOVE") {
            newY -= 1;
            direction = 0;
        } else if (gestureState.currentGesture === "DOWN") {
            newY += 1;
            direction = 2;
        }
        
        // Boundaries and walls
        if (newX >= 0 && newX < GRID_SIZE && newY >= 0 && newY < GRID_SIZE) {
            if (MAP[newY][newX] === 0) {
                avatarX = newX;
                avatarY = newY;
                lastMoveTime = now;
            } else {
                isColliding = true; 
            }
        } else {
            isColliding = true;
        }

        // Win condition
        if (avatarX === targetX && avatarY === targetY) {
            isWon = true;
        }
    }

    return getGameState();
}

function getGameState() {
    return {
        map: MAP,
        targetX,
        targetY,
        avatarX,
        avatarY,
        direction,
        isWon,
        isLost,
        isColliding,
        timeLeft
    };
}
