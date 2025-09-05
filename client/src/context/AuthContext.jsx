// client/src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as api from "../api/login";

const AuthContext = createContext(null);
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
};

// Normalize flags and compute a role we can trust
const toAppUser = (u = {}) => {
  const is_superuser = !!u.is_superuser; // coerce to boolean if missing
  const is_staff = !!u.is_staff;
  const role = is_superuser ? "super-admin" : is_staff ? "admin" : "user";
  return { ...u, is_superuser, is_staff, role };
};

// Decide where to go after login
const routeFor = (u) => {
  if (u.is_superuser) return "/super-admin/index";
  if (u.is_staff) return "/admin/index";
  return "/";
};

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: set CSRF + check current session
  useEffect(() => {
    (async () => {
      try {
        await api.fetchCsrf();
        const me = await api.me();
        if (me?.authenticated) setUser(toAppUser(me.user));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // identifier = email OR username (email preferred)
  const login = async (identifier, password) => {
    setError(null);
    try {
      await api.fetchCsrf();
      const res = await api.login(identifier, password);

      if (!res.ok) {
        setError(res.error || "Login failed");
        return false;
      }

      // normalize the user we got back
      let u = toAppUser(res.user);

      // If backend didn’t include all flags, ask /me for the canonical record
      if (typeof res.user?.is_superuser === "undefined") {
        try {
          const me = await api.me();
          if (me?.authenticated) u = toAppUser(me.user);
        } catch {
          /* non-fatal */
        }
      }

      setUser(u);
      navigate(routeFor(u), { replace: true });
      return true;
    } catch (e) {
      setError(e?.message || "Network error");
      return false;
    }
  };

  const logout = async () => {
    try {
      await api.fetchCsrf();
      await api.logout();
    } finally {
      setUser(null);
      navigate("/signin", { replace: true });
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, error, loading, login, logout, setError }}
    >
      {children}
    </AuthContext.Provider>
  );
}
