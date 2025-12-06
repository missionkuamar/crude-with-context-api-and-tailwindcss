const socketIO = require('socket.io');

class SocketService {
  constructor(server) {
    this.io = socketIO(server, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true
      }
    });

    this.users = new Map(); // userId -> socketId
    this.setupEvents();
  }

  setupEvents() {
    this.io.on('connection', (socket) => {
      console.log('New client connected:', socket.id);

      // User authentication
      socket.on('authenticate', (userId) => {
        this.users.set(userId, socket.id);
        console.log(`User ${userId} authenticated with socket ${socket.id}`);
      });

      // Post events
      socket.on('post:create', (post) => {
        this.broadcastToAllExcept(socket.id, 'post:created', post);
      });

      socket.on('post:update', (post) => {
        this.broadcastToAllExcept(socket.id, 'post:updated', post);
      });

      socket.on('post:delete', (postId) => {
        this.broadcastToAllExcept(socket.id, 'post:deleted', postId);
      });

      // Comment events
      socket.on('comment:create', (data) => {
        this.broadcastToAllExcept(socket.id, 'comment:created', data);
      });

      // Like events
      socket.on('like:create', (data) => {
        this.broadcastToAllExcept(socket.id, 'like:created', data);
      });

      socket.on('like:remove', (data) => {
        this.broadcastToAllExcept(socket.id, 'like:removed', data);
      });

      // Typing indicator
      socket.on('typing:start', (data) => {
        socket.to(data.room).emit('typing:started', {
          userId: data.userId,
          username: data.username
        });
      });

      socket.on('typing:stop', (data) => {
        socket.to(data.room).emit('typing:stopped', {
          userId: data.userId
        });
      });

      // Join room (for post discussions)
      socket.on('join:room', (roomId) => {
        socket.join(roomId);
        console.log(`Socket ${socket.id} joined room ${roomId}`);
      });

      socket.on('leave:room', (roomId) => {
        socket.leave(roomId);
        console.log(`Socket ${socket.id} left room ${roomId}`);
      });

      // Disconnect
      socket.on('disconnect', () => {
        // Remove user from map
        for (const [userId, socketId] of this.users.entries()) {
          if (socketId === socket.id) {
            this.users.delete(userId);
            console.log(`User ${userId} disconnected`);
            break;
          }
        }
        console.log('Client disconnected:', socket.id);
      });
    });
  }

  // Helper methods
  broadcastToAll(event, data) {
    this.io.emit(event, data);
  }

  broadcastToAllExcept(socketId, event, data) {
    socketId.broadcast.emit(event, data);
  }

  emitToUser(userId, event, data) {
    const socketId = this.users.get(userId);
    if (socketId) {
      this.io.to(socketId).emit(event, data);
    }
  }

  emitToRoom(roomId, event, data) {
    this.io.to(roomId).emit(event, data);
  }
}

module.exports = SocketService;