import { useEffect, useRef, useContext, createContext } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';

// Create Socket context
const SocketContext = createContext(null);

// Provider component
export function SocketProvider({ children }) {
  const { user, isAuthenticated, token } = useSelector((state) => state.auth);
  const socketRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated && user && token) {
      if (!socketRef.current) {
        const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
        socketRef.current = io(SOCKET_URL, {
          auth: { token },
          transports: ['websocket', 'polling'],
        });

        const socket = socketRef.current;

        socket.on('connect', () => {
          const userId = user.id || user._id;
          socket.emit('user_online', userId);
          socket.emit('join_notifications', userId);
        });

        socket.on('disconnect', () => {
          console.log('Socket disconnected');
        });

        socket.on('connect_error', (error) => {
          console.error('Socket connection error:', error);
        });
      }
    } else {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    }

    return () => {
      // Keep socket alive during re-renders
    };
  }, [isAuthenticated, user, token]);

  return (
    <SocketContext.Provider value={socketRef.current}>
      {children}
    </SocketContext.Provider>
  );
}

// Hook to use socket
export function useSocket() {
  const context = useContext(SocketContext);
  return context;
}
