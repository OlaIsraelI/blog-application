import React, { createContext, useState, useContext, useEffect } from "react";
import {
  login,
  register,
  getCurrentUser,
  logout as logoutService,
} from "../services/authService";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("UseAuth must be within an AuthProvider");
  }

  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const response = await getCurrentUser();
          setUser(response.data.user);
        } catch (error) {
          console.error("Failed to load user:", error);
          localStorage.removeItem("token");
          setToken(null);
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token]);

  const handleLogin = async (credentials) => {
    const response = await login(credentials);
    const { token, data } = response;
    localStorage.setItem("token", token);
    setToken(token);
    setUser(data.user);
    return response;
  };

  const handleRegister = async (userData) => {
    const response = await register(userData);
    const { token, data } = response;
    localStorage.setItem("token", token);
    setToken(token);
    setUser(data.user);
    return response;
  };

  const handleLogout = () => {
    logoutService();
    setUser(null);
    setToken(null);
  };

  const value = {
    user,
    token,
    loading,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
