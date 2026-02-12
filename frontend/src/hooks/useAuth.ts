import { useState, useEffect, useCallback } from "react";

const TOKEN_KEY = "ue_token";

export function useAuth() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, [token]);

  const logout = useCallback(() => {
    setToken(null);
  }, []);

  return { token, setToken, logout, isAuthenticated: Boolean(token) };
}


