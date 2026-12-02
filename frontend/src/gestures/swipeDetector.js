import { GESTURE_TYPES } from './gestureTypes';

export class SwipeDetector {
  constructor(options = {}) {
    // 900ms cooldown between gesture triggers
    this.cooldownMs = options.cooldownMs || 900;
    // Normalized distance threshold (7% of screen width/height for natural, comfortable swipes)
    this.minDistance = options.minDistance || 0.07;
    // Window of history to evaluate (800ms gives ample time for a natural hand wave)
    this.bufferDurationMs = options.bufferDurationMs || 800;
    this.history = [];
    this.lastTriggeredTime = 0;
  }

  /**
   * Process a new hand frame landmark in mirrored screen coordinates (0 to 1)
   * x = 0 is left of screen, x = 1 is right of screen
   * y = 0 is top of screen, y = 1 is bottom of screen
   * @param {Object} landmark - { x, y }
   * @returns {string|null} - Detected gesture type or null
   */
  processFrame(landmark) {
    if (!landmark || typeof landmark.x !== 'number' || typeof landmark.y !== 'number') {
      return null;
    }

    const now = Date.now();

    // Check cooldown period
    if (now - this.lastTriggeredTime < this.cooldownMs) {
      return null;
    }

    // Add point to sliding history
    this.history.push({
      x: landmark.x,
      y: landmark.y,
      time: now
    });

    // Prune points outside buffer window
    this.history = this.history.filter((p) => now - p.time <= this.bufferDurationMs);

    // Need at least 3 frames in buffer
    if (this.history.length < 3) {
      return null;
    }

    const startPoint = this.history[0];
    const endPoint = this.history[this.history.length - 1];

    // Find min and max points in history to calculate peak displacement
    let minX = this.history[0];
    let maxX = this.history[0];
    let minY = this.history[0];
    let maxY = this.history[0];

    for (const p of this.history) {
      if (p.x < minX.x) minX = p;
      if (p.x > maxX.x) maxX = p;
      if (p.y < minY.y) minY = p;
      if (p.y > maxY.y) maxY = p;
    }

    // Horizontal travel: if minX happened before maxX, moving left-to-right (Swipe Right)
    // If maxX happened before minX, moving right-to-left (Swipe Left)
    const travelX = maxX.x - minX.x;
    const isLeftToRight = minX.time < maxX.time;

    // Vertical travel: if minY happened before maxY, moving top-to-bottom (Swipe Down)
    // If maxY happened before minY, moving bottom-to-top (Swipe Up)
    const travelY = maxY.y - minY.y;
    const isTopToBottom = minY.time < maxY.time;

    let detectedGesture = null;
    const DOMINANCE_RATIO = 1.15; // Natural swipe dominance

    // Evaluate Horizontal Swipes
    if (travelX >= this.minDistance && travelX > travelY * DOMINANCE_RATIO) {
      if (isLeftToRight) {
        // Hand moved to the right of the screen
        detectedGesture = GESTURE_TYPES.SWIPE_RIGHT;
      } else {
        // Hand moved to the left of the screen
        detectedGesture = GESTURE_TYPES.SWIPE_LEFT;
      }
    }
    // Evaluate Vertical Swipes
    else if (travelY >= this.minDistance && travelY > travelX * DOMINANCE_RATIO) {
      if (isTopToBottom) {
        // Hand moved downward toward bottom of screen
        detectedGesture = GESTURE_TYPES.SWIPE_DOWN;
      } else {
        // Hand moved upward toward top of screen
        detectedGesture = GESTURE_TYPES.SWIPE_UP;
      }
    }

    if (detectedGesture) {
      console.log(`[GestureEngine] Recognized gesture: ${detectedGesture}`, {
        travelX: travelX.toFixed(3),
        travelY: travelY.toFixed(3)
      });
      this.lastTriggeredTime = now;
      this.history = []; // Clear buffer to prevent trailing re-triggers
      return detectedGesture;
    }

    return null;
  }

  reset() {
    this.history = [];
    this.lastTriggeredTime = 0;
  }
}
