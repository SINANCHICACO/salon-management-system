
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  registerOwner,
  loginUser,
  logoutUser,
  getCurrentUser,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore existing session
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await getCurrentUser();
        setUser(response.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Register Salon Owner
  const register = async (userData) => {
    const response = await registerOwner(userData);
    setUser(response.user);
    return response;
  };

  // Login
  const login = async (email, password) => {
    const response = await loginUser({ email, password });
    setUser(response.user);
    return response.user;
  };

  // Refresh current logged-in user
  const refreshUser = async () => {
    const response = await getCurrentUser();
    setUser(response.user);
    return response.user;
  };

  // Logout
  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    register,
    login,
    logout,
    refreshUser,
    isAuthenticated: Boolean(user),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
