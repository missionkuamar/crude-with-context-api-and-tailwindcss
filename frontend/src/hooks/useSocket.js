import { useEffect, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';

const useSocketEvents = (events = {}) => {
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Set up event listeners
    Object.entries(events).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    // Clean up event listeners
    return () => {
      Object.entries(events).forEach(([event]) => {
        socket.off(event);
      });
    };
  }, [socket, isConnected, events]);

  const emitEvent = useCallback((event, data) => {
    if (socket && isConnected) {
      socket.emit(event, data);
    }
  }, [socket, isConnected]);

  return { emitEvent };
};

export default useSocketEvents;