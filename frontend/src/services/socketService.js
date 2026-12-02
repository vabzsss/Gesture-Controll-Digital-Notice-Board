import { io } from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';

let socket = null;

export const initSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000
    });

    socket.on('connect', () => {
      console.log('[Socket.io Client] Connected with ID:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket.io Client] Disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.warn('[Socket.io Client] Connection error:', error.message);
    });
  }
  return socket;
};

export const getSocket = () => {
  if (!socket) return initSocket();
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

