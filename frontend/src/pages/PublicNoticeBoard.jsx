import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  RefreshCw,
  Eye,
  EyeOff,
  Clock,
  Sparkles,
  Wifi,
  WifiOff,
  LogIn,
  Sliders,
  Volume2,
  HelpCircle
} from 'lucide-react';
import { getActiveNotices } from '../services/noticeService';
import { useSocket } from '../context/SocketContext';
import { useGestureDetector } from '../hooks/useGestureDetector';
import NoticeCard from '../components/NoticeCard';
import GestureOverlay from '../components/GestureOverlay';
import LoadingSpinner from '../components/LoadingSpinner';
import { AUTO_ROTATION_INTERVAL_MS } from '../utils/constants';

export const PublicNoticeBoard = () => {
  const { socket, isConnected } = useSocket();

  // Notices state
  const [notices, setNotices] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [temporarilyHiddenIds, setTemporarilyHiddenIds] = useState(new Set());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Auto-rotation progress state (0 to 100%)
  const [rotationProgress, setRotationProgress] = useState(0);
  const progressTimerRef = useRef(null);
  const cardContentRef = useRef(null);

  // Digital clock updater
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch active notices from public API
  const fetchActiveNotices = useCallback(async () => {
    try {
      const data = await getActiveNotices();
      setNotices(data || []);
    } catch (err) {
      console.error('Failed to load active notices:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchActiveNotices();
  }, [fetchActiveNotices]);

  // Real-time socket events & reconnection listener
  useEffect(() => {
    if (!socket) return;

    const handleNoticeChanged = () => {
      fetchActiveNotices();
    };

    socket.on('notice:created', handleNoticeChanged);
    socket.on('notice:updated', handleNoticeChanged);
    socket.on('notice:deleted', handleNoticeChanged);
    socket.on('connect', handleNoticeChanged); // re-fetch on reconnect

    return () => {
      socket.off('notice:created', handleNoticeChanged);
      socket.off('notice:updated', handleNoticeChanged);
      socket.off('notice:deleted', handleNoticeChanged);
      socket.off('connect', handleNoticeChanged);
    };
  }, [socket, fetchActiveNotices]);

  // Filter out any notice temporarily hidden by Swipe Down
  const visibleNotices = notices.filter(
    (n) => !temporarilyHiddenIds.has(n._id)
  );

  // Keep currentIndex bounded
  useEffect(() => {
    if (visibleNotices.length > 0 && currentIndex >= visibleNotices.length) {
      setCurrentIndex(0);
    }
  }, [visibleNotices.length, currentIndex]);

  // Navigation handlers
  const handleNext = useCallback(() => {
    if (visibleNotices.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % visibleNotices.length);
    setRotationProgress(0);
  }, [visibleNotices.length]);

  const handlePrev = useCallback(() => {
    if (visibleNotices.length <= 1) return;
    setCurrentIndex((prev) =>
      prev === 0 ? visibleNotices.length - 1 : prev - 1
    );
    setRotationProgress(0);
  }, [visibleNotices.length]);

  // Swipe Up: Scroll content pane smoothly down
  const handleScrollDown = useCallback(() => {
    if (cardContentRef.current) {
      const pane = cardContentRef.current;
      const scrollStep = 180;
      const isAtBottom =
        pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 20;

      if (isAtBottom) {
        // Wrap back to top if reached bottom
        pane.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        pane.scrollBy({ top: scrollStep, behavior: 'smooth' });
      }
    }
  }, []);

  // Swipe Down: Temporarily hide notice from screen (Local Client State Only!)
  const handleTemporaryHide = useCallback(() => {
    if (visibleNotices.length === 0) return;
    const currentNotice = visibleNotices[currentIndex];
    if (!currentNotice) return;

    setTemporarilyHiddenIds((prev) => {
      const nextSet = new Set(prev);
      nextSet.add(currentNotice._id);
      return nextSet;
    });

    // Advance to next available notice
    setRotationProgress(0);
  }, [visibleNotices, currentIndex]);

  // Restore all temporarily hidden notices
  const handleRestoreHidden = () => {
    setTemporarilyHiddenIds(new Set());
  };

  // 10-Second Auto-Rotation Timer with progress updates
  useEffect(() => {
    if (visibleNotices.length <= 1) {
      setRotationProgress(0);
      return;
    }

    const TICK_INTERVAL = 100; // update progress bar every 100ms
    const totalTicks = AUTO_ROTATION_INTERVAL_MS / TICK_INTERVAL;
    let currentTick = 0;

    progressTimerRef.current = setInterval(() => {
      currentTick += 1;
      const pct = Math.min(100, (currentTick / totalTicks) * 100);
      setRotationProgress(pct);

      if (currentTick >= totalTicks) {
        currentTick = 0;
        setRotationProgress(0);
        setCurrentIndex((prev) => (prev + 1) % visibleNotices.length);
      }
    }, TICK_INTERVAL);

    return () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
      }
    };
  }, [visibleNotices.length, currentIndex]);

  // Gesture Dispatcher
  const handleGestureReceived = useCallback(
    (gestureType) => {
      console.log(`[PublicNoticeBoard] Executing action for gesture: ${gestureType}`);
      switch (gestureType) {
        case 'SWIPE_LEFT':
          handleNext();
          break;
        case 'SWIPE_RIGHT':
          handlePrev();
          break;
        case 'SWIPE_UP':
          handleScrollDown();
          break;
        case 'SWIPE_DOWN':
          handleTemporaryHide();
          break;
        default:
          break;
      }
    },
    [handleNext, handlePrev, handleScrollDown, handleTemporaryHide]
  );

  // Keyboard navigation fallback (Arrow keys simulate gestures)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      if (e.key === 'ArrowLeft') {
        handleNext();
      } else if (e.key === 'ArrowRight') {
        handlePrev();
      } else if (e.key === 'ArrowUp') {
        handleScrollDown();
      } else if (e.key === 'ArrowDown') {
        handleTemporaryHide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, handleScrollDown, handleTemporaryHide]);

  // Hook up MediaPipe Gesture Detector
  const {
    videoRef,
    canvasRef,
    isEnabled: isCameraEnabled,
    status: cameraStatus,
    statusMessage: cameraMessage,
    isHandDetected,
    lastDetectedGesture,
    toggleGestureControl
  } = useGestureDetector({
    onGesture: handleGestureReceived,
    autoStart: true
  });

  // Fullscreen toggle handler
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => { });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => { });
        setIsFullscreen(false);
      }
    }
  };

  const currentNotice = visibleNotices[currentIndex];

  return (
    <div className={`public-display-viewport ${isFullscreen ? 'is-fullscreen' : ''}`}>
      {/* Top Digital Signage Header */}
      <header className="display-top-header">
        <div className="header-brand-block">
          <div className="institution-logo-badge">
            <Sparkles size={22} />
          </div>
          <div className="institution-titles">
            <h2 className="institution-main-title">UNIVERSITY DIGITAL NOTICE BOARD</h2>
            <p className="institution-sub-title">Live Campus Announcements & Circulars</p>
          </div>
        </div>

        {/* Live Digital Clock & Connection Status */}
        <div className="header-status-block">
          {/* <div className="network-sync-pill">
            {isConnected ? (
              <>
                <Wifi size={14} className="text-green" />
                <span>Live Socket Sync</span>
              </>
            ) : (
              <>
                <WifiOff size={14} className="text-amber" />
                <span>Reconnecting...</span>
              </>
            )}
          </div> */}

          <div className="digital-clock-pill">
            <Clock size={16} />
            <span className="clock-time">
              {currentTime.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              })}
            </span>
            <span className="clock-date">
              {currentTime.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric'
              })}
            </span>
          </div>

          <div className="header-actions">
            {/* <button
              type="button"
              className="display-ctrl-btn"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
            </button> */}

            <a
              href="/admin/login"
              className="display-ctrl-btn admin-login-link"
              title="Admin Portal Login"
            >
              <LogIn size={18} />
              <span>Admin</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Notice Display Stage */}
      <main className="display-stage-container">
        {isLoading ? (
          <div className="display-loading-screen">
            <LoadingSpinner text="Connecting to notice board stream..." size="large" />
          </div>
        ) : visibleNotices.length === 0 ? (
          <div className="display-empty-state">
            <div className="empty-state-card">
              <EyeOff size={64} className="empty-stage-icon" />
              <h2 className="empty-stage-heading">No Active Notices Currently Available</h2>
              <p className="empty-stage-desc">
                There are no active institutional notices scheduled for display at this moment.
                New announcements published by the administration will appear here in real-time.
              </p>
              {temporarilyHiddenIds.size > 0 && (
                <button
                  type="button"
                  className="btn btn-primary mt-4"
                  onClick={handleRestoreHidden}
                >
                  <Eye size={18} />
                  <span>Restore {temporarilyHiddenIds.size} Temporarily Hidden Notice(s)</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="display-card-wrapper">
            <NoticeCard
              notice={currentNotice}
              contentRef={cardContentRef}
            />

            {/* Temporarily Hidden Notices Banner Pill */}
            {temporarilyHiddenIds.size > 0 && (
              <div className="hidden-notices-pill">
                <span>{temporarilyHiddenIds.size} notice(s) hidden temporarily</span>
                <button
                  type="button"
                  className="restore-btn"
                  onClick={handleRestoreHidden}
                >
                  Restore All
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Display Navigation Bar */}
      <footer className="display-bottom-nav">
        {/* Left: Auto-Rotation Progress Bar */}
        <div className="nav-rotation-status">
          <div className="rotation-label-row">
            <span className="rotation-caption">
              Auto-Rotate: 10s
            </span>
            <span className="notice-counter-pill">
              Notice {visibleNotices.length > 0 ? currentIndex + 1 : 0} of {visibleNotices.length}
            </span>
          </div>
          <div className="rotation-progress-track">
            <div
              className="rotation-progress-fill"
              style={{ width: `${rotationProgress}%` }}
            ></div>
          </div>
        </div>

        {/* Center: Manual Navigation Buttons */}
        <div className="nav-manual-buttons">
          <button
            type="button"
            className="manual-nav-btn prev-btn"
            onClick={handlePrev}
            disabled={visibleNotices.length <= 1}
            title="Previous Notice (Swipe Right)"
          >
            <ChevronLeft size={24} />
            <span>Previous</span>
          </button>

          {/* Dots Indicator */}
          <div className="pagination-dots">
            {visibleNotices.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`dot-pill ${idx === currentIndex ? 'active' : ''}`}
                onClick={() => {
                  setCurrentIndex(idx);
                  setRotationProgress(0);
                }}
                aria-label={`Go to notice ${idx + 1}`}
              />
            ))}
          </div>

          <button
            type="button"
            className="manual-nav-btn next-btn"
            onClick={handleNext}
            disabled={visibleNotices.length <= 1}
            title="Next Notice (Swipe Left)"
          >
            <span>Next</span>
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Right: Camera / Gesture Status Quick Toggle */}
        <div className="nav-gesture-quickinfo">
          <button
            type="button"
            className={`gesture-toggle-btn ${isCameraEnabled ? 'enabled' : 'disabled'}`}
            onClick={toggleGestureControl}
            title={isCameraEnabled ? 'Disable Gesture Recognition' : 'Enable Gesture Recognition'}
          >
            <span className={`status-dot ${isHandDetected ? 'hand-dot' : ''}`}></span>
            <span>{isCameraEnabled ? 'Gesture Control ON' : 'Gesture Control OFF'}</span>
          </button>
        </div>
      </footer>

      {/* MediaPipe Hand Gesture Overlay & Floating Camera HUD */}
      <GestureOverlay
        videoRef={videoRef}
        canvasRef={canvasRef}
        isEnabled={isCameraEnabled}
        status={cameraStatus}
        statusMessage={cameraMessage}
        isHandDetected={isHandDetected}
        lastDetectedGesture={lastDetectedGesture}
        onToggleCamera={toggleGestureControl}
      />
    </div>
  );
};

export default PublicNoticeBoard;

