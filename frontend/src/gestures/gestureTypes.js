export const GESTURE_TYPES = {
  SWIPE_LEFT: 'SWIPE_LEFT',
  SWIPE_RIGHT: 'SWIPE_RIGHT',
  SWIPE_UP: 'SWIPE_UP',
  SWIPE_DOWN: 'SWIPE_DOWN'
};

export const GESTURE_DESCRIPTIONS = {
  SWIPE_LEFT: {
    id: 'SWIPE_LEFT',
    label: 'Swipe Left',
    action: 'Next Notice',
    direction: 'left',
    color: '#3b82f6'
  },
  SWIPE_RIGHT: {
    id: 'SWIPE_RIGHT',
    label: 'Swipe Right',
    action: 'Previous Notice',
    direction: 'right',
    color: '#8b5cf6'
  },
  SWIPE_UP: {
    id: 'SWIPE_UP',
    label: 'Swipe Up',
    action: 'Scroll Notice Down',
    direction: 'up',
    color: '#10b981'
  },
  SWIPE_DOWN: {
    id: 'SWIPE_DOWN',
    label: 'Swipe Down',
    action: 'Temporarily Hide Notice',
    direction: 'down',
    color: '#ef4444'
  }
};

