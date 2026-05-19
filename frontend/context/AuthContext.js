"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("taskflow-token");
    if (!stored) {
      setLoading(false);
      return;
    }

    setToken(stored);
    api("/api/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem("taskflow-token"))
      .finally(() => setLoading(false));
  }, []);

  async function authenticate(path, payload) {
    const data = await api(path, {
      method: "POST",
      body: JSON.stringify(payload)
    });
    localStorage.setItem("taskflow-token", data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem("taskflow-token");
    setUser(null);
    setToken("");
  }

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login: (payload) => authenticate("/api/auth/login", payload),
      register: (payload) => authenticate("/api/auth/register", payload),
      logout,
      setUser
    }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
