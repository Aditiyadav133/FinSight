"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { http } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clear = () => {
    window.sessionStorage.removeItem("finsight_token");
    setUser(null);
  };

  useEffect(() => {
    const token = window.sessionStorage.getItem("finsight_token");
    if (!token) {
      const timer = window.setTimeout(() => setLoading(false), 0);
      return () => window.clearTimeout(timer);
    }
    http
      .get("/auth/me")
      .then(setUser)
      .catch(clear)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onExpired = () => clear();
    window.addEventListener("finsight:session-expired", onExpired);
    return () =>
      window.removeEventListener("finsight:session-expired", onExpired);
  }, []);

  const authenticate = async (path, values) => {
    const result = await http.post(path, values);
    window.sessionStorage.setItem("finsight_token", result.accessToken);
    setUser(result.user);
    window.location.hash = "overview";
    return result.user;
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      login: (values) => authenticate("/auth/login", values),
      register: (values) => authenticate("/auth/register", values),
      logout: clear,
      setUser,
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
