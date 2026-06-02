"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { disconnectCable } from "@/lib/actioncable";
import type { User } from "@/lib/types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Record<string, unknown>) => Promise<{ email: string; message: string }>;
  updateUser: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function clearStoredSession(
  setToken: (token: string | null) => void,
  setUser: (user: User | null) => void
) {
  localStorage.removeItem("gc_token");
  localStorage.removeItem("gc_user");
  setToken(null);
  setUser(null);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("gc_token");
    const storedUser = localStorage.getItem("gc_user");

    if (!storedToken || !storedUser) {
      setLoading(false);
      return;
    }

    setToken(storedToken);
    setUser(JSON.parse(storedUser));

    let cancelled = false;

    const validateSession = async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const { user: freshUser } = await api.me(storedToken);
          if (cancelled) return;

          setUser(freshUser);
          localStorage.setItem("gc_user", JSON.stringify(freshUser));
          return;
        } catch (error) {
          if (cancelled) return;

          if (error instanceof ApiError && error.status === 401) {
            clearStoredSession(setToken, setUser);
            return;
          }

          if (attempt < 2) {
            await new Promise((resolve) => setTimeout(resolve, 1000));
          }
        }
      }
    };

    validateSession().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { token: newToken, user: newUser } = await api.login(email, password);
    localStorage.setItem("gc_token", newToken);
    localStorage.setItem("gc_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const register = async (data: Record<string, unknown>) => {
    const response = await api.register(data);
    return { email: response.email, message: response.message };
  };

  const updateUser = (updatedUser: User) => {
    localStorage.setItem("gc_user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const logout = () => {
    disconnectCable();
    clearStoredSession(setToken, setUser);
    router.replace("/login");
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
