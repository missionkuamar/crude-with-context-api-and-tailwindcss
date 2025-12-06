import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user && !socket) {
      const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        withCredentials: true,
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
        setIsConnected(true);
        
        // Authenticate socket with user ID
        newSocket.emit('authenticate', user.id);
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setIsConnected(false);
      });

      setSocket(newSocket);

      return () => {
        if (newSocket) {
          newSocket.disconnect();
        }
      };
    }
  }, [user]);

  // Socket event handlers
  const joinRoom = (roomId) => {
    if (socket && isConnected) {
      socket.emit('join:room', roomId);
    }
  };

  const leaveRoom = (roomId) => {
    if (socket && isConnected) {
      socket.emit('leave:room', roomId);
    }
  };

  const emitPostCreated = (post) => {
    if (socket && isConnected) {
      socket.emit('post:create', post);
    }
  };

  const emitPostUpdated = (post) => {
    if (socket && isConnected) {
      socket.emit('post:update', post);
    }
  };

  const emitPostDeleted = (postId) => {
    if (socket && isConnected) {
      socket.emit('post:delete', postId);
    }
  };

  const emitTypingStart = (roomId, username) => {
    if (socket && isConnected) {
      socket.emit('typing:start', {
        room: roomId,
        userId: user.id,
        username
      });
    }
  };

  const emitTypingStop = (roomId) => {
    if (socket && isConnected) {
      socket.emit('typing:stop', {
        room: roomId,
        userId: user.id
      });
    }
  };

  const value = {
    socket,
    isConnected,
    joinRoom,
    leaveRoom,
    emitPostCreated,
    emitPostUpdated,
    emitPostDeleted,
    emitTypingStart,
    emitTypingStop
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};