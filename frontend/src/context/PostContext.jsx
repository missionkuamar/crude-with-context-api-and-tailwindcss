import React, { createContext, useState, useContext, useCallback } from 'react';
import { postService } from '../services/postService';

const PostContext = createContext();

export const usePosts = () => {
  return useContext(PostContext);
};

export const PostProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await postService.getPosts();
      setPosts(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  }, []);

  const createPost = async (postData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await postService.createPost(postData);
      setPosts([response.data, ...posts]);
      return response;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updatePost = async (id, postData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await postService.updatePost(id, postData);
      setPosts(posts.map(post => 
        post._id === id ? response.data : post
      ));
      return response;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update post');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await postService.deletePost(id);
      setPosts(posts.filter(post => post._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete post');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    posts,
    loading,
    error,
    fetchPosts,
    createPost,
    updatePost,
    deletePost
  };

  return (
    <PostContext.Provider value={value}>
      {children}
    </PostContext.Provider>
  );
};