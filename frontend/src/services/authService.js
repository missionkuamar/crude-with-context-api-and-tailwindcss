import API from './api';

export const authService = {
  register: async (userData) => {
    try {
      const response = await API.post('/auth/register', userData);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },

  login: async (credentials) => {
    try {
      const response = await API.post('/auth/login', credentials);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },


  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

   forgotPassword: async (email) => {
    const response = await API.post('/email/forgot-password', { email });
    return response.data;
  },

  verifyResetToken: async (token) => {
    const response = await API.get(`/email/verify-reset-token/${token}`);
    return response.data;
  },

  resetPassword: async (token, password) => {
    const response = await API.post(`/email/reset-password/${token}`, { password });
    return response.data;
  },

  verifyEmail: async (token) => {
    const response = await API.post(`/email/verify/${token}`);
    return response.data;
  },
  resendVerification: async () => {
    const response = await API.post('/email/send-verification');
    return response.data;
  },

  refreshToken: async () => {
    const response = await API.post('/auth/refresh-token');
    return response.data;
  },

  logout: async () => {
    try {
      await API.post('/auth/logout');
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

};