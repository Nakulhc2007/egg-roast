let currentGesture = "NONE";

export async function initGesture(videoElement) {
    console.log("[Gesture Module] Initializing MediaPipe Hands...");
    
    // Check if Hands from MediaPipe is available
    if (typeof Hands === 'undefined') {
        throw new Error("MediaPipe Hands library not loaded. Check index.html CDN links.");
    }

    const hands = new Hands({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
    });

    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6
    });

    hands.onResults(onResults);

    // Use MediaPipe's Camera utility to pipe frames from the <video> to Hands AI
    const camera = new Camera(videoElement, {
        onFrame: async () => {
            await hands.send({image: videoElement});
        },
        width: 640,
        height: 640
    });
    
    camera.start();
    console.log("[Gesture Module] MediaPipe listening to camera feed.");
}

function onResults(results) {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        // Landmark 5 is index finger base (knuckle), 8 is the tip
        const mcp = landmarks[5];
        const tip = landmarks[8];
        
        const vx = tip.x - mcp.x;
        const vy = tip.y - mcp.y;
        
        const fingerLength = Math.sqrt(vx*vx + vy*vy);
        
        // If finger is curled into a fist, or hand is far away
        if (fingerLength < 0.03) {
            currentGesture = "STOP";
            return;
        }

        // Determine dominant pointing axis
        // Raw Camera X: 0 is left edge, 1 is right edge
        // Raw Camera Y: 0 is top edge, 1 is bottom edge
        if (Math.abs(vx) > Math.abs(vy)) {
            // Pointing horizontally
            if (vx > 0) currentGesture = "LEFT";
            else currentGesture = "RIGHT";
        } else {
            // Pointing vertically
            if (vy < 0) currentGesture = "MOVE"; // Pointing UP
            else currentGesture = "DOWN"; // Pointing DOWN
        }
    } else {
        // No hand found
        currentGesture = "NONE";
    }
}

export function getGesture() {
    return { currentGesture };
}
