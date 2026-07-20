import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { clearStoredSession, getApiError } from "../services/api";
import { useToast } from "./ToastContext";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("tl_user");
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      clearStoredSession();
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("tl_access_token")));
  const { showToast } = useToast();

  const saveSession = (payload) => {
    localStorage.setItem("tl_access_token", payload.access);
    localStorage.setItem("tl_refresh_token", payload.refresh);
    localStorage.setItem("tl_user", JSON.stringify(payload.user));
    setUser(payload.user);
  };

  const login = async (payload) => {
    setLoading(true);
    try {
      const { data } = await authService.login(payload);
      saveSession(data);
      showToast("Welcome back to TasteLocal.");
      return data.user;
    } catch (error) {
      showToast(getApiError(error), "error");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await authService.register(payload);
      saveSession(data);
      showToast("Your TasteLocal account is ready.");
      return data.user;
    } catch (error) {
      showToast(getApiError(error), "error");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async (idToken) => {
    const { data } = await authService.googleLogin(idToken);
    saveSession(data);
    showToast("Google login complete.");
  };

  const logout = async () => {
    const refresh = localStorage.getItem("tl_refresh_token");
    try {
      if (refresh) await authService.logout(refresh);
    } catch {
      /* Token may already be expired; local cleanup still completes logout. */
    }
    clearStoredSession();
    setUser(null);
    showToast("You have been logged out.");
  };

  const refreshProfile = async () => {
    if (!localStorage.getItem("tl_access_token")) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data } = await authService.profile();
      localStorage.setItem("tl_user", JSON.stringify(data));
      setUser(data);
    } catch {
      clearStoredSession();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
    const clear = () => setUser(null);
    window.addEventListener("tl-session-cleared", clear);
    return () => window.removeEventListener("tl-session-cleared", clear);
  }, []);

  const value = useMemo(
    () => ({
      user,
      role: user?.role,
      isAuthenticated: Boolean(user),
      loading,
      login,
      register,
      googleLogin,
      logout,
      refreshProfile
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
