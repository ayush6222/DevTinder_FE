import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import axiosInstance from "../utils/axios";
import { THEME_KEY, DEFAULT_THEME } from "../constants";

// Apply theme immediately (before React mounts) to avoid flash
const _initialTheme = localStorage.getItem(THEME_KEY) || DEFAULT_THEME;
document.documentElement.setAttribute("data-theme", _initialTheme);

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme]   = useState(
    () => localStorage.getItem(THEME_KEY) || DEFAULT_THEME
  );

  // Sync theme to DOM + localStorage whenever it changes
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  // Check existing session on mount
  useEffect(() => {
    axiosInstance
      .get("/profile/view")
      .then((res) => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // Stable reference — safe to pass as prop without causing child re-renders
  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  // Memoize context value to prevent unnecessary consumer re-renders
  const value = useMemo(
    () => ({ user, setUser, loading, theme, toggleTheme }),
    [user, loading, theme, toggleTheme]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
