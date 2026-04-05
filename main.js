// Integration Lead Module
// This module ONLY handles connecting the pipeline and running the loop.

import { initGesture, getGesture } from './gesture.js?v=2';
import { updateLogic, resetGame } from './logic.js?v=2';
import { initRender, render } from './render.js?v=2';

let isRunning = false;
let video, canvas, ctx;

// UI Elements
let timeDisplay, overlay, overlayMsg, retryBtn;

async function setup() {
    try {
        video = document.getElementById('webcam');
        canvas = document.getElementById('gameCanvas');
        ctx = canvas.getContext('2d');
        
        timeDisplay = document.getElementById('time-display');
        overlay = document.getElementById('overlay');
        overlayMsg = document.getElementById('overlay-msg');
        retryBtn = document.getElementById('retry-btn');

        retryBtn.addEventListener('click', () => {
            overlay.classList.add('hidden');
            resetGame();
        });

        // 1. Setup webcam (layout)
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        video.srcObject = stream;
        
        await new Promise((resolve) => {
            video.onloadedmetadata = () => {
                resolve();
            };
        });

        // 2. Initialize modules
        console.log("Initializing modules...");
        await initGesture(video);
        await initRender(canvas);

        // 3. Start loop
        isRunning = true;
        requestAnimationFrame(gameLoop);
        
        console.log("System Pipeline Running: gesture -> logic -> render");
    } catch (error) {
        console.error("Integration Error during setup:", error);
    }
}

function gameLoop() {
    if (!isRunning) return;
    
    try {
        // --- 1. Gesture ---
        const gestureState = getGesture();
        
        // --- 2. Logic ---
        const gameState = updateLogic(gestureState);
        
        // --- 3. UI Updates ---
        if (gameState.timeLeft !== undefined) {
            timeDisplay.innerText = "Time: " + gameState.timeLeft + "s";
        }

        if ((gameState.isWon || gameState.isLost) && overlay.classList.contains('hidden')) {
            overlay.classList.remove('hidden');
            if (gameState.isWon) {
                overlayMsg.innerText = "YOU WON!";
                overlayMsg.className = "won-text";
            } else {
                overlayMsg.innerText = "YOU LOST!";
                overlayMsg.className = "lost-text";
            }
        }

        // --- 4. Render ---
        render(gameState);

        requestAnimationFrame(gameLoop);
    } catch (error) {
        console.error("Integration Error in game loop:", error);
        isRunning = false; // Stop loop on crash for stability
    }
}

// Start system
setup();
