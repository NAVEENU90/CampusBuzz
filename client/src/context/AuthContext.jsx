import { createContext, useContext, useState } from "react";
import axiosInstance, { setAuthToken } from "../lib/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);

  // Login
  const login = async (formData) => {
    try {
      setLoading(true);

      const { data } = await axiosInstance.post("/auth/login", formData);

      setUser(data.user);
      setToken(data.token);
      setAuthToken(data.token);

      return data;
    } finally {
      setLoading(false);
    }
  };

  // Register
  const register = async (formData) => {
    try {
      setLoading(true);

      const { data } = await axiosInstance.post("/auth/register", formData);

      setUser(data.user);
      setToken(data.token);
      setAuthToken(data.token);

      return data;
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    setUser(null);
    setToken(null);
    setAuthToken(null);
  };

  // Fetch current user
  const fetchUser = async () => {
    const { data } = await axiosInstance.get("/auth/me");

    setUser(data.user);

    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        fetchUser,
        setUser,
        isAuthenticated: !!user && !!token,
        isAdmin: user?.role === "admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
