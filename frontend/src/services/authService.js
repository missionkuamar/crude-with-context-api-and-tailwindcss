import api from "./api";

const AUTH_URL = "/auth";

// 🔹 Centralized error handler
const handleError = (error) => {
  return (
    error?.response?.data || {
      message: error.message || "Something went wrong",
    }
  );
};

const authService = {
  async register(userData) {
    try {
      const response = await api.post(`${AUTH_URL}/register`, userData);

      if (response.data.token) {
        this.setAuthData(response.data);
      }

      return response.data;

    } catch (error) {
      console.error("REGISTER ERROR:", error.response?.data || error.message);
      throw handleError(error);
    }
  },

  async login(email, password) {
    try {
      const response = await api.post(`${AUTH_URL}/login`, { email, password });

      if (response.data.token) {
        this.setAuthData(response.data);
      }

      return response.data;

    } catch (error) {
      console.error("LOGIN ERROR:", error.response?.data || error.message);
      throw handleError(error);
    }
  },

  logout() {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } catch (error) {
      console.error("LOGOUT ERROR:", error.message);
    }
  },

  setAuthData(userData) {
    try {
      localStorage.setItem("token", userData.token);
      localStorage.setItem("user", JSON.stringify(userData));
    } catch (error) {
      console.error("SET AUTH DATA ERROR:", error.message);
    }
  },

  getCurrentUser() {
    try {
      const user = localStorage.getItem("user");
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error("GET USER ERROR:", error.message);
      return null;
    }
  },

  getToken() {
    try {
      return localStorage.getItem("token");
    } catch (error) {
      console.error("GET TOKEN ERROR:", error.message);
      return null;
    }
  },

  async getProfile() {
    try {
      const response = await api.get(`${AUTH_URL}/profile`);
      return response.data;

    } catch (error) {
      console.error("GET PROFILE ERROR:", error.response?.data || error.message);
      throw handleError(error);
    }
  },
};

export default authService;