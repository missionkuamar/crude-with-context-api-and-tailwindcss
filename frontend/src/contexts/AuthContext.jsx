import { createContext, useState, useContext, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔹 Initialize auth (page reload pe user persist)
  useEffect(() => {
    const initAuth = () => {
      try {
        const storedUser = authService.getCurrentUser();
        const token = authService.getToken();

        if (token && storedUser) {
          setUser(storedUser);
        }
      } catch (err) {
        console.error("INIT AUTH ERROR:", err);
        setError("Failed to restore session");
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // 🔹 LOGIN
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);

      const data = await authService.login(email, password);
      setUser(data);

      return data;
    } catch (err) {
      console.error("LOGIN ERROR:", err.response?.data || err.message);

      const message =
        err.response?.data?.message || "Login failed. Try again.";

      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 REGISTER
  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);

      const data = await authService.register(userData);
      setUser(data);

      return data;
    } catch (err) {
      console.error("REGISTER ERROR:", err.response?.data || err.message);

      const message =
        err.response?.data?.message || "Registration failed.";

      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 LOGOUT
  const logout = () => {
    try {
      authService.logout();
      setUser(null);
    } catch (err) {
      console.error("LOGOUT ERROR:", err);
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
    error,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};