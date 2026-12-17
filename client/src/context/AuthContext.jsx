
import {
  createContext,
  useCallback,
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

const VALID_ROLES = [
  "super_admin",
  "salon_owner",
  "employee",
];

const isValidUser = (user) => {
  return Boolean(
    user &&
    (user.id || user._id) &&
    VALID_ROLES.includes(user.role)
  );
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // RESTORE / REFRESH SESSION
  // ==========================================

  const refreshUser = useCallback(async () => {
    try {
      const response = await getCurrentUser();
      const currentUser = response?.user;

      if (!isValidUser(currentUser)) {
        setUser(null);
        throw new Error("Invalid user session.");
      }

      setUser(currentUser);
      return currentUser;
    } catch (error) {
      setUser(null);
      throw error;
    }
  }, []);

  // ==========================================
  // INITIAL SESSION RESTORATION
  // ==========================================

  useEffect(() => {
    let mounted = true;

    const restoreSession = async () => {
      try {
        const response = await getCurrentUser();
        const currentUser = response?.user;

        if (mounted) {
          setUser(
            isValidUser(currentUser)
              ? currentUser
              : null
          );
        }
      } catch {
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  // ==========================================
  // HANDLE EXPIRED / INVALID SESSIONS
  // ==========================================

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener(
      "auth:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "auth:unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  // ==========================================
  // REGISTER OWNER
  // ==========================================

  const register = async (userData) => {
    const response = await registerOwner(userData);
    const registeredUser = response?.user;

    if (
      !isValidUser(registeredUser) ||
      registeredUser.role !== "salon_owner"
    ) {
      setUser(null);
      throw new Error(
        "Invalid owner registration response."
      );
    }

    setUser(registeredUser);

    return response;
  };

  // ==========================================
  // LOGIN
  // ==========================================

  const login = async (email, password) => {
    const response = await loginUser({
      email,
      password,
    });

    const loggedInUser = response?.user;

    if (!isValidUser(loggedInUser)) {
      setUser(null);

      throw new Error(
        "This account is not authorized to access the platform."
      );
    }

    setUser(loggedInUser);

    return loggedInUser;
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      // Clear frontend authentication even if
      // the logout API request fails.
      setUser(null);
    }
  };

  // ==========================================
  // CONTEXT VALUE
  // ==========================================

  const value = {
    user,
    loading,
    register,
    login,
    logout,
    refreshUser,

    isAuthenticated: Boolean(user),

    isOwner: user?.role === "salon_owner",
    isEmployee: user?.role === "employee",
    isSuperAdmin: user?.role === "super_admin",
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ==========================================
// CUSTOM AUTH HOOK
// ==========================================

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
