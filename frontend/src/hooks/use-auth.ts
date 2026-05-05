import { useState } from "react";
import type { User } from "../types/auth";

const TOKEN_KEY = "financy:token";
const USER_KEY = "financy:user";

function getInitialToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function getInitialUser(): User | null {
  const storedUser = localStorage.getItem(USER_KEY);

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as User;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export function useAuth() {
  const [token, setToken] = useState<string | null>(getInitialToken);
  const [user, setUser] = useState<User | null>(getInitialUser);

  function signIn(newToken: string, newUser: User) {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function signOut() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }

  return {
    token,
    user,
    signIn,
    signOut,
    isAuthenticated: !!token,
  };
}
