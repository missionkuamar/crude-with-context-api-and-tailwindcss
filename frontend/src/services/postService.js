import api from "./api";

const POSTS_URL = "/posts";

// 🔹 Common error handler
const handleError = (error) => {
  return (
    error?.response?.data || {
      message: error.message || "Something went wrong",
    }
  );
};

const postService = {
  async getPosts() {
    try {
      const response = await api.get(POSTS_URL);
      return response.data;

    } catch (error) {
      console.error("GET POSTS ERROR:", error.response?.data || error.message);
      throw handleError(error);
    }
  },

  async getPostById(id) {
    try {
      const response = await api.get(`${POSTS_URL}/${id}`);
      return response.data;

    } catch (error) {
      console.error("GET POST ERROR:", error.response?.data || error.message);
      throw handleError(error);
    }
  },

  async createPost(postData) {
    try {
      const response = await api.post(POSTS_URL, postData);
      return response.data;

    } catch (error) {
      console.error("CREATE POST ERROR:", error.response?.data || error.message);
      throw handleError(error);
    }
  },

  async updatePost(id, postData) {
    try {
      const response = await api.put(`${POSTS_URL}/${id}`, postData);
      return response.data;

    } catch (error) {
      console.error("UPDATE POST ERROR:", error.response?.data || error.message);
      throw handleError(error);
    }
  },

  async deletePost(id) {
    try {
      const response = await api.delete(`${POSTS_URL}/${id}`);
      return response.data;

    } catch (error) {
      console.error("DELETE POST ERROR:", error.response?.data || error.message);
      throw handleError(error);
    }
  },
};

export default postService;