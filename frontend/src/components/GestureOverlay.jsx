import React, { useState } from 'react';
import {
  Camera,
  CameraOff,
  Hand,
  Maximize2,
  Minimize2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  EyeOff,
  Sparkles
} from 'lucide-react';

export const GestureOverlay = ({
  videoRef,
  canvasRef,
  isEnabled,
  status,
  statusMessage,
  isHandDetected,
  lastDetectedGesture,
  onToggleCamera
}) => {
  const [isMinimized, setIsMinimized] = useState(false);

  const getStatusBadge = () => {
    switch (status) {
      case 'active':
        return {
          label: isHandDetected ? 'Hand Tracked' : 'Watching for Hand',
          color: isHandDetected ? 'badge-hand' : 'badge-active',
          dot: true
        };
      case 'loading':
      case 'requesting_permission':
        return { label: 'Initializing Vision...', color: 'badge-loading', dot: true };
      case 'permission_denied':
        return { label: 'Camera Blocked', color: 'badge-denied', dot: false };
      case 'disabled':
        return { label: 'Camera Off', color: 'badge-disabled', dot: false };
      default:
        return { label: 'Camera Ready', color: 'badge-idle', dot: false };
    }
  };

  const badge = getStatusBadge();

  return (
    <div className={`gesture-hud-container ${isMinimized ? 'minimized' : ''}`}>
      {/* Gesture Notification Popup Banner */}
      {lastDetectedGesture && (
        <div
          key={lastDetectedGesture.timestamp}
          className="gesture-trigger-banner animate-slide-up"
        >
          <div className="gesture-trigger-icon">
            {lastDetectedGesture.type === 'SWIPE_LEFT' && <ArrowLeft size={24} />}
            {lastDetectedGesture.type === 'SWIPE_RIGHT' && <ArrowRight size={24} />}
            {lastDetectedGesture.type === 'SWIPE_UP' && <ArrowDown size={24} />}
            {lastDetectedGesture.type === 'SWIPE_DOWN' && <EyeOff size={24} />}
          </div>
          <div className="gesture-trigger-text">
            <span className="gesture-name">{lastDetectedGesture.label}</span>
            <span className="gesture-action">{lastDetectedGesture.action}</span>
          </div>
        </div>
      )}

      {/* Main HUD Camera Card */}
      <div className="gesture-hud-card">
        <div className="hud-card-header">
          <div className="hud-title-wrap">
            <div className={`hud-status-badge ${badge.color}`}>
              {badge.dot && <span className="status-ping"></span>}
              <Hand size={14} />
              <span>{badge.label}</span>
            </div>
          </div>

          <div className="hud-controls">
            <button
              type="button"
              className="hud-icon-btn"
              onClick={onToggleCamera}
              title={isEnabled ? 'Turn camera off' : 'Turn camera on'}
            >
              {isEnabled ? <Camera size={16} /> : <CameraOff size={16} />}
            </button>
            <button
              type="button"
              className="hud-icon-btn"
              onClick={() => setIsMinimized(!isMinimized)}
              title={isMinimized ? 'Expand preview' : 'Minimize preview'}
            >
              {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
            </button>
          </div>
        </div>

        {/* Video & Canvas Frame (Kept mounted even when minimized to prevent stream disconnects) */}
        <div className="hud-body" style={{ display: isMinimized ? 'none' : 'block' }}>
          <div className="hud-preview-wrapper">
            <video
              ref={videoRef}
              className="hud-video"
              playsInline
              muted
              autoPlay
            />
            <canvas
              ref={canvasRef}
              className="hud-canvas"
              width={320}
              height={240}
            />

            {!isEnabled && (
              <div className="hud-overlay-msg">
                <CameraOff size={28} />
                <span>Gesture Control Off</span>
                <button
                  type="button"
                  className="btn btn-sm btn-primary mt-2"
                  onClick={onToggleCamera}
                >
                  Enable Camera
                </button>
              </div>
            )}

            {status === 'permission_denied' && (
              <div className="hud-overlay-msg error">
                <AlertCircle size={28} />
                <span>Camera Blocked</span>
                <small>Please allow camera permissions in browser settings.</small>
              </div>
            )}

            {status === 'loading' && (
              <div className="hud-overlay-msg">
                <Sparkles size={28} className="animate-pulse" />
                <span>Loading Hand Tracker...</span>
              </div>
            )}
          </div>

          {/* Gesture Quick Reference Pills */}
          {/* <div className="hud-guide-pills">
            <span
              className={`guide-pill ${
                lastDetectedGesture?.type === 'SWIPE_LEFT' ? 'active-pill' : ''
              }`}
            >
              👈 Swipe Left (Next)
            </span>
            <span
              className={`guide-pill ${
                lastDetectedGesture?.type === 'SWIPE_RIGHT' ? 'active-pill' : ''
              }`}
            >
              Swipe Right 👉 (Prev)
            </span>
            <span
              className={`guide-pill ${
                lastDetectedGesture?.type === 'SWIPE_UP' ? 'active-pill' : ''
              }`}
            >
              👆 Swipe Up (Scroll)
            </span>
            <span
              className={`guide-pill ${
                lastDetectedGesture?.type === 'SWIPE_DOWN' ? 'active-pill' : ''
              }`}
            >
              👇 Swipe Down (Hide)
            </span>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default GestureOverlay;
