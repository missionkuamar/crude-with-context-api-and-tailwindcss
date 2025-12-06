import { useSocket } from '../context/SocketContext';

export const usePostSocket = () => {
  const { 
    emitPostCreated, 
    emitPostUpdated, 
    emitPostDeleted,
    joinRoom,
    leaveRoom 
  } = useSocket();

  const notifyPostCreated = (post) => {
    emitPostCreated(post);
  };

  const notifyPostUpdated = (post) => {
    emitPostUpdated(post);
  };

  const notifyPostDeleted = (postId) => {
    emitPostDeleted(postId);
  };

  const joinPostRoom = (postId) => {
    joinRoom(`post:${postId}`);
  };

  const leavePostRoom = (postId) => {
    leaveRoom(`post:${postId}`);
  };

  return {
    notifyPostCreated,
    notifyPostUpdated,
    notifyPostDeleted,
    joinPostRoom,
    leavePostRoom
  };
};

export const useCommentSocket = () => {
  const { socket, isConnected } = useSocket();

  const notifyCommentCreated = (postId, comment) => {
    if (socket && isConnected) {
      socket.emit('comment:create', { postId, comment });
    }
  };

  const subscribeToComments = (postId, callback) => {
    if (!socket || !isConnected) return () => {};

    const eventHandler = (data) => {
      if (data.postId === postId) {
        callback(data.comment);
      }
    };

    socket.on('comment:created', eventHandler);

    return () => {
      socket.off('comment:created', eventHandler);
    };
  };

  return {
    notifyCommentCreated,
    subscribeToComments
  };
};