import api from "./api";

export const register = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

export const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

export const forgotPassword = async (email) => {
  // FIXED: Changed from "/auth/reset-password" to "/auth/forgot-password"
  const response = await api.post("/auth/forgot-password", { email });
  return response.data;
};

export const resetPassword = async (token, password, confirmPassword) => {
  console.log("resetPassword called with:", {
    token,
    password,
    confirmPassword,
  });
  const response = await api.post("/auth/reset-password", {
    token,
    password,
    confirmPassword,
  });
  return response.data;
};

export const updateProfile = async (userData) => {
  const response = await api.patch("/auth/update-profile", userData);
  return response.data;
};

export const logout = async () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
