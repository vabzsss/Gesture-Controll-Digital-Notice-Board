import { SwipeDetector } from './swipeDetector';

export class GestureEngine {
  constructor(options = {}) {
    this.videoElement = options.videoElement;
    this.canvasElement = options.canvasElement;
    this.onGesture = options.onGesture || (() => {});
    this.onStatusChange = options.onStatusChange || (() => {});
    this.onHandDetected = options.onHandDetected || (() => {});

    this.handsInstance = null;
    this.cameraInstance = null;
    this.stream = null;
    this.animationFrameId = null;
    this.isRunning = false;
    this.isProcessingFrame = false;
    this.swipeDetector = new SwipeDetector();
  }

  async initialize() {
    this.onStatusChange('loading', 'Initializing MediaPipe Hands model...');

    // Wait for window.Hands from CDN or dynamic import
    let HandsClass = window.Hands;
    if (!HandsClass) {
      try {
        const mpHands = await import('@mediapipe/hands');
        HandsClass = mpHands.Hands || window.Hands;
      } catch (err) {
        console.warn('Dynamic import of @mediapipe/hands failed; waiting for CDN...', err);
      }
    }

    if (!HandsClass && window.Hands) {
      HandsClass = window.Hands;
    }

    if (!HandsClass) {
      throw new Error(
        'MediaPipe Hands library could not be loaded. Please ensure internet access is available.'
      );
    }

    this.handsInstance = new HandsClass({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });

    // Model complexity 0 (Lite) ensures ultra-responsive 30-60fps inference on any device
    this.handsInstance.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    this.handsInstance.onResults(this.handleResults.bind(this));
    console.log('[GestureEngine] MediaPipe Hands initialized successfully.');
  }

  async startCamera() {
    try {
      this.onStatusChange('requesting_permission', 'Requesting webcam access...');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Webcam API is not supported in this browser context.');
      }

      if (!this.videoElement) {
        throw new Error('Video element reference is missing.');
      }

      this.videoElement.muted = true;
      this.videoElement.playsInline = true;

      // Prefer MediaPipe CameraUtils if available on window
      if (typeof window.Camera === 'function') {
        console.log('[GestureEngine] Starting webcam using MediaPipe CameraUtils...');
        this.cameraInstance = new window.Camera(this.videoElement, {
          onFrame: async () => {
            if (this.isRunning && this.handsInstance && !this.isProcessingFrame) {
              this.isProcessingFrame = true;
              try {
                await this.handsInstance.send({ image: this.videoElement });
              } catch (err) {
                console.warn('[GestureEngine] Frame processing warning:', err.message);
              } finally {
                this.isProcessingFrame = false;
              }
            }
          },
          width: 640,
          height: 480
        });

        await this.cameraInstance.start();
        this.isRunning = true;
        this.onStatusChange('active', 'Gesture control active. Wave hand to control.');
      } else {
        // Fallback: standard getUserMedia with synchronized requestAnimationFrame loop
        console.log('[GestureEngine] Starting webcam using standard getUserMedia...');
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          },
          audio: false
        });

        this.videoElement.srcObject = this.stream;
        await this.videoElement.play();

        this.isRunning = true;
        this.onStatusChange('active', 'Gesture control active. Wave hand to control.');
        this.processVideoFrames();
      }
    } catch (err) {
      this.isRunning = false;
      console.error('[GestureEngine] Camera start error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        this.onStatusChange(
          'permission_denied',
          'Camera permission was denied. Please allow camera access in browser settings to enable hand gestures.'
        );
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        this.onStatusChange(
          'device_not_found',
          'No camera device detected. Manual navigation remains fully available.'
        );
      } else {
        this.onStatusChange(
          'error',
          `Camera error: ${err.message || 'Unable to access camera'}`
        );
      }
    }
  }

  async processVideoFrames() {
    if (!this.isRunning || !this.videoElement) return;

    if (
      !this.isProcessingFrame &&
      this.videoElement.readyState >= 2 &&
      this.handsInstance
    ) {
      this.isProcessingFrame = true;
      try {
        await this.handsInstance.send({ image: this.videoElement });
      } catch (err) {
        console.warn('[GestureEngine] Frame processing warning:', err.message);
      } finally {
        this.isProcessingFrame = false;
      }
    }

    this.animationFrameId = requestAnimationFrame(this.processVideoFrames.bind(this));
  }

  handleResults(results) {
    const hasHand = Boolean(
      results.multiHandLandmarks && results.multiHandLandmarks.length > 0
    );
    this.onHandDetected(hasHand);

    // Draw visual skeleton on preview canvas
    this.drawLandmarks(results);

    if (hasHand) {
      const landmarks = results.multiHandLandmarks[0];
      // Landmark 9 is the middle finger MCP (palm center area); landmark 0 is wrist
      const palm = landmarks[9] || landmarks[0];

      // Mirror the X coordinate so it aligns with screen space and user's physical motion
      // Screen space: x = 0 is screen left, x = 1 is screen right
      const screenPoint = {
        x: 1.0 - palm.x,
        y: palm.y
      };

      const detected = this.swipeDetector.processFrame(screenPoint);
      if (detected) {
        this.onGesture(detected);
      }
    }
  }

  drawLandmarks(results) {
    if (!this.canvasElement) return;
    const ctx = this.canvasElement.getContext('2d');
    if (!ctx) return;

    const width = this.canvasElement.width;
    const height = this.canvasElement.height;

    ctx.save();
    ctx.clearRect(0, 0, width, height);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];

      // Connections between landmark points
      const connections = [
        [0, 1], [1, 2], [2, 3], [3, 4], // thumb
        [0, 5], [5, 6], [6, 7], [7, 8], // index
        [5, 9], [9, 10], [10, 11], [11, 12], // middle
        [9, 13], [13, 14], [14, 15], [15, 16], // ring
        [13, 17], [17, 18], [18, 19], [19, 20], // pinky
        [0, 17] // base
      ];

      // Draw skeleton connecting lines
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';

      for (const [startIdx, endIdx] of connections) {
        const p1 = landmarks[startIdx];
        const p2 = landmarks[endIdx];
        if (p1 && p2) {
          ctx.beginPath();
          ctx.moveTo(p1.x * width, p1.y * height);
          ctx.lineTo(p2.x * width, p2.y * height);
          ctx.stroke();
        }
      }

      // Draw joint points
      for (let i = 0; i < landmarks.length; i++) {
        const p = landmarks[i];
        ctx.beginPath();
        const isPalmCenter = i === 9 || i === 0;
        ctx.arc(p.x * width, p.y * height, isPalmCenter ? 6 : 3.5, 0, 2 * Math.PI);
        ctx.fillStyle = isPalmCenter ? '#f43f5e' : '#38bdf8';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  stop() {
    this.isRunning = false;
    this.isProcessingFrame = false;

    if (this.cameraInstance) {
      try {
        this.cameraInstance.stop();
      } catch (e) {}
      this.cameraInstance = null;
    }

    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.stream) {
      try {
        this.stream.getTracks().forEach((track) => track.stop());
      } catch (e) {}
      this.stream = null;
    }

    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }

    if (this.swipeDetector) {
      this.swipeDetector.reset();
    }

    this.onStatusChange('disabled', 'Gesture control is disabled.');
  }
}
