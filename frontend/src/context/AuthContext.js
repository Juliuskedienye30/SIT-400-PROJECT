import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(null);
  const [lastActivityTime, setLastActivityTime] = useState(Date.now());
  const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

  // Restore session from localStorage on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (storedToken && storedUser) {
          try {
            const userData = JSON.parse(storedUser);
            // Validate token is still valid by attempting to fetch profile
            try {
              await authService.getProfile();
              setUser(userData);
              setIsAuthenticated(true);
              setError(null);
            } catch (err) {
              // Token is invalid or expired
              clearSession();
            }
          } catch (parseErr) {
            console.error("Error parsing stored user:", parseErr);
            clearSession();
          }
        }
      } catch (err) {
        console.error("Error restoring session:", err);
        clearSession();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Monitor user activity for session timeout
  useEffect(() => {
    const handleActivity = () => {
      setLastActivityTime(Date.now());
    };

    const eventTypes = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    eventTypes.forEach(eventType => {
      window.addEventListener(eventType, handleActivity);
    });

    return () => {
      eventTypes.forEach(eventType => {
        window.removeEventListener(eventType, handleActivity);
      });
    };
  }, []);

  // Check for session timeout
  useEffect(() => {
    const timeoutCheck = setInterval(() => {
      if (isAuthenticated && Date.now() - lastActivityTime > SESSION_TIMEOUT) {
        clearSession();
        setError('Session expired. Please log in again.');
      }
    }, 60000); // Check every minute

    return () => clearInterval(timeoutCheck);
  }, [isAuthenticated, lastActivityTime]);

  const clearSession = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("rememberedEmail");
    setUser(null);
    setIsAuthenticated(false);
  };

  const login = async (email, password) => {
    setError(null);
    try {
      const response = await authService.login(email, password);
      const { user: userData, token } = response;

      if (!userData || !token) {
        throw new Error("Invalid response from server");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userData));

      setUser(userData);
      setIsAuthenticated(true);
      setLastActivityTime(Date.now());

      return response;
    } catch (error) {
      setIsAuthenticated(false);
      const errorMessage = error.response?.data?.message || error.message || "Login failed";
      setError(errorMessage);
      throw error;
    }
  };

  const register = async (formData) => {
    setError(null);
    try {
      const response = await authService.register(formData);
      const { user: userData, token } = response;

      if (!userData || !token) {
        throw new Error("Invalid response from server");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userData));

      setUser(userData);
      setIsAuthenticated(true);
      setLastActivityTime(Date.now());

      return response;
    } catch (error) {
      setIsAuthenticated(false);
      const errorMessage = error.response?.data?.message || error.message || "Registration failed";
      setError(errorMessage);
      throw error;
    }
  };

  const logout = useCallback(() => {
    clearSession();
    setError(null);
  }, []);

  const isTraveler = useCallback(() => user?.role === "traveler", [user]);
  const isAdmin = useCallback(() => user?.role === "admin", [user]);
  const isGuide = useCallback(() => user?.role === "guide", [user]);
  const canBook = useCallback(() => ["traveler", "admin"].includes(user?.role), [user]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAdmin,
        isGuide,
        isTraveler,
        canBook,
        isAuthenticated,
        loading,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};