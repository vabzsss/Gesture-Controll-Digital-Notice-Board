import { useState, useEffect, useRef, useCallback } from 'react';
import { GestureEngine } from '../gestures/gestureEngine';
import { GESTURE_DESCRIPTIONS } from '../gestures/gestureTypes';

export const useGestureDetector = ({ onGesture, autoStart = true } = {}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [isEnabled, setIsEnabled] = useState(autoStart);
  const [status, setStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('Initializing camera...');
  const [isHandDetected, setIsHandDetected] = useState(false);
  const [lastDetectedGesture, setLastDetectedGesture] = useState(null);

  // Keep latest onGesture callback updated in ref
  const onGestureRef = useRef(onGesture);
  useEffect(() => {
    onGestureRef.current = onGesture;
  }, [onGesture]);

  const handleGesture = useCallback((gestureType) => {
    const meta = GESTURE_DESCRIPTIONS[gestureType] || { label: gestureType, action: gestureType };
    setLastDetectedGesture({
      type: gestureType,
      label: meta.label,
      action: meta.action,
      timestamp: Date.now()
    });

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setLastDetectedGesture(null);
    }, 2200);

    if (onGestureRef.current) {
      onGestureRef.current(gestureType);
    }
  }, []);

  const handleStatusChange = useCallback((newStatus, message) => {
    setStatus(newStatus);
    setStatusMessage(message);
  }, []);

  const handleHandDetected = useCallback((detected) => {
    setIsHandDetected(detected);
  }, []);

  const startEngine = useCallback(async () => {
    if (!videoRef.current) return;

    try {
      if (engineRef.current) {
        engineRef.current.stop();
      }

      engineRef.current = new GestureEngine({
        videoElement: videoRef.current,
        canvasElement: canvasRef.current,
        onGesture: handleGesture,
        onStatusChange: handleStatusChange,
        onHandDetected: handleHandDetected
      });

      await engineRef.current.initialize();
      await engineRef.current.startCamera();
    } catch (err) {
      console.error('[useGestureDetector] Start error:', err);
      setStatus('error');
      setStatusMessage(err.message || 'Failed to initialize gesture engine');
    }
  }, [handleGesture, handleStatusChange, handleHandDetected]);

  const stopEngine = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.stop();
      engineRef.current = null;
    }
  }, []);

  const toggleGestureControl = useCallback(() => {
    setIsEnabled((prev) => !prev);
  }, []);

  useEffect(() => {
    if (isEnabled) {
      // Small timeout ensures video and canvas DOM elements are mounted
      const timer = setTimeout(() => {
        startEngine();
      }, 100);
      return () => clearTimeout(timer);
    } else {
      stopEngine();
    }

    return () => {
      stopEngine();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [isEnabled, startEngine, stopEngine]);

  return {
    videoRef,
    canvasRef,
    isEnabled,
    status,
    statusMessage,
    isHandDetected,
    lastDetectedGesture,
    toggleGestureControl,
    start: startEngine,
    stop: stopEngine
  };
};
