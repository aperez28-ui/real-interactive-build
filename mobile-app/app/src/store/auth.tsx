import React, { createContext, useContext, useMemo, useState } from "react";
import { apiPost, setAuthToken } from "../services/api";

type User = { id: string; email: string; name: string };

type AuthContextValue = {
  user: User | null;
  token: string | null;
  onboardingComplete: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  completeOnboarding: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  async function login(email: string, password: string) {
    const res = await apiPost<{ token: string; user: User }>("/auth/login", { email, password });
    setUser(res.user);
    setToken(res.token);
    setAuthToken(res.token);
  }

  async function signUp(name: string, email: string, password: string) {
    const res = await apiPost<{ token: string; user: User }>("/auth/signup", { name, email, password });
    setUser(res.user);
    setToken(res.token);
    setAuthToken(res.token);
  }

  function logout() {
    setUser(null);
    setToken(null);
    setAuthToken(null);
    setOnboardingComplete(false);
  }

  function completeOnboarding() {
    setOnboardingComplete(true);
  }

  const value = useMemo(
    () => ({ user, token, onboardingComplete, login, signUp, logout, completeOnboarding }),
    [user, token, onboardingComplete]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("AuthProvider missing");
  return ctx;
}
