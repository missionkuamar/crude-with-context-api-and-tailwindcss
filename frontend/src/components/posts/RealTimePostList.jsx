import React, { useEffect, useState } from 'react';
import { usePosts } from '../../context/PostContext';
import { useSocket } from '../../context/SocketContext';
import PostItem from './PostItem';

const RealTimePostList = () => {
  const { posts, fetchPosts, loading, error } = usePosts();
  const { socket, isConnected } = useSocket();
  const [realtimePosts, setRealtimePosts] = useState(posts);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useEffect(() => {
    setRealtimePosts(posts);
  }, [posts]);

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Listen for new posts
    socket.on('post:created', (newPost) => {
      setRealtimePosts(prev => [newPost, ...prev]);
    });

    // Listen for post updates
    socket.on('post:updated', (updatedPost) => {
      setRealtimePosts(prev =>
        prev.map(post =>
          post._id === updatedPost._id ? updatedPost : post
        )
      );
    });

    // Listen for post deletions
    socket.on('post:deleted', (deletedPostId) => {
      setRealtimePosts(prev =>
        prev.filter(post => post._id !== deletedPostId)
      );
    });

    return () => {
      socket.off('post:created');
      socket.off('post:updated');
      socket.off('post:deleted');
    };
  }, [socket, isConnected]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">All Posts</h1>
        <div className="flex items-center space-x-2">
          <span className={`inline-block w-3 h-3 rounded-full ${
            isConnected ? 'bg-green-500' : 'bg-red-500'
          }`}></span>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {isConnected ? 'Realtime connected' : 'Realtime disconnected'}
          </span>
        </div>
      </div>
      
      {realtimePosts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No posts found. Create your first post!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {realtimePosts.map((post) => (
            <PostItem key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

export default RealTimePostList;