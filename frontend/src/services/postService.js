import API from './api';

export const postService = {
  getPosts: async (params = {}) => {
    const response = await API.get('/posts', { params });
    return response.data;
  },

  getPost: async (id) => {
    const response = await API.get(`/posts/${id}`);
    return response.data;
  },

  createPost: async (postData) => {
    const formData = new FormData();
    formData.append('title', postData.title);
    formData.append('content', postData.content);
    
    if (postData.image) {
      formData.append('image', postData.image);
    }

    const response = await API.post('/posts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  updatePost: async (id, postData) => {
    const formData = new FormData();
    formData.append('title', postData.title);
    formData.append('content', postData.content);
    
    if (postData.image) {
      formData.append('image', postData.image);
    }

    const response = await API.put(`/posts/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  deletePost: async (id) => {
    const response = await API.delete(`/posts/${id}`);
    return response.data;
  },

  searchPosts: async (query, params = {}) => {
    const response = await API.get('/posts', {
      params: { ...params, search: query }
    });
    return response.data;
  }
};