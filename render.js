let ctx;
let canvas;

const GRID_SIZE = 20;
const TILE_SIZE = 32;

export async function initRender(canvasElement) {
    canvas = canvasElement;
    ctx = canvas.getContext('2d');
    console.log("[Render Module] Initialized with canvas");
}

export function render(gameState) {
    if (!ctx || !gameState.map) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Draw Maze Walls
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (gameState.map[y][x] === 1) {
                // Render wall blocks
                ctx.fillStyle = 'rgba(70, 70, 200, 0.7)'; // Transparent blue walls
                ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
                ctx.strokeStyle = 'rgba(255,255,255,0.2)';
                ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
            } 
        }
    }

    // 2. Draw the EGG component
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🥚', gameState.targetX * TILE_SIZE + TILE_SIZE/2, gameState.targetY * TILE_SIZE + TILE_SIZE/2);

    // 3. Draw Player Avatar position based on Game State
    ctx.fillText('😎', gameState.avatarX * TILE_SIZE + TILE_SIZE/2, gameState.avatarY * TILE_SIZE + TILE_SIZE/2);

    // 4. Draw HUD
    if (gameState.isColliding) {
        // Red flash around canvas
        ctx.strokeStyle = 'red';
        ctx.lineWidth = 10;
        ctx.strokeRect(0, 0, canvas.width, canvas.height);
        ctx.lineWidth = 1; // reset
    }
}
