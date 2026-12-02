export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const PRIORITIES = {
  NORMAL: 'Normal',
  IMPORTANT: 'Important',
  URGENT: 'Urgent'
};

export const PRIORITY_CONFIG = {
  Normal: {
    color: '#2563eb',
    bgColor: '#dbeafe',
    borderColor: '#93c5fd',
    label: 'Normal Priority'
  },
  Important: {
    color: '#d97706',
    bgColor: '#fef3c7',
    borderColor: '#fcd34d',
    label: 'Important Notice'
  },
  Urgent: {
    color: '#dc2626',
    bgColor: '#fee2e2',
    borderColor: '#fca5a5',
    label: 'Urgent Announcement'
  }
};

export const GESTURES = {
  SWIPE_LEFT: 'SWIPE_LEFT',
  SWIPE_RIGHT: 'SWIPE_RIGHT',
  SWIPE_UP: 'SWIPE_UP',
  SWIPE_DOWN: 'SWIPE_DOWN'
};

export const GESTURE_LABELS = {
  SWIPE_LEFT: {
    name: 'Swipe Left',
    action: 'Next Notice →',
    icon: 'ArrowRight'
  },
  SWIPE_RIGHT: {
    name: 'Swipe Right',
    action: '← Previous Notice',
    icon: 'ArrowLeft'
  },
  SWIPE_UP: {
    name: 'Swipe Up',
    action: 'Scroll Content Down ↓',
    icon: 'ArrowDown'
  },
  SWIPE_DOWN: {
    name: 'Swipe Down',
    action: 'Temporarily Hide Notice 👁️',
    icon: 'EyeOff'
  }
};

export const AUTO_ROTATION_INTERVAL_MS = 10000; // 10 seconds per notice
export const GESTURE_COOLDOWN_MS = 1200; // 1.2s debounce between gesture triggers
export const GESTURE_MIN_SWIPE_DISTANCE = 0.12; // 12% of screen width/height

