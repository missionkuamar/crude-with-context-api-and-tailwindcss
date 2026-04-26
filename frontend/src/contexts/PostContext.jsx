import { createContext, useState, useContext, useCallback } from 'react';
import postService from '../services/postService';

const PostContext = createContext();

export const usePosts = () => {
  const context = useContext(PostContext);
  if (!context) {
    throw new Error('usePosts must be used within a PostProvider');
  }
  return context;
};

export const PostProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🔹 FETCH ALL POSTS
  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await postService.getPosts();
      setPosts(data);

      return data;
    } catch (err) {
      console.error("FETCH POSTS ERROR:", err.response?.data || err.message);

      const message =
        err.response?.data?.message || "Failed to fetch posts";

      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🔹 GET SINGLE POST
  const getPost = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);

      const data = await postService.getPostById(id);
      return data;
    } catch (err) {
      console.error("GET POST ERROR:", err.response?.data || err.message);

      const message =
        err.response?.data?.message || "Failed to fetch post";

      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🔹 CREATE POST
  const createPost = useCallback(async (postData) => {
    try {
      setLoading(true);
      setError(null);

      const newPost = await postService.createPost(postData);

      setPosts(prev => [newPost, ...prev]);

      return newPost;
    } catch (err) {
      console.error("CREATE POST ERROR:", err.response?.data || err.message);

      const message =
        err.response?.data?.message || "Failed to create post";

      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🔹 UPDATE POST
  const updatePost = useCallback(async (id, postData) => {
    try {
      setLoading(true);
      setError(null);

      const updatedPost = await postService.updatePost(id, postData);

      setPosts(prev =>
        prev.map(post => (post._id === id ? updatedPost : post))
      );

      return updatedPost;
    } catch (err) {
      console.error("UPDATE POST ERROR:", err.response?.data || err.message);

      const message =
        err.response?.data?.message || "Failed to update post";

      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  // 🔹 DELETE POST
  const deletePost = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);

      await postService.deletePost(id);

      setPosts(prev => prev.filter(post => post._id !== id));
    } catch (err) {
      console.error("DELETE POST ERROR:", err.response?.data || err.message);

      const message =
        err.response?.data?.message || "Failed to delete post";

      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const value = {
    posts,
    loading,
    error,
    fetchPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
  };

  return (
    <PostContext.Provider value={value}>
      {children}
    </PostContext.Provider>
  );
};