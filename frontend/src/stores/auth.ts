import { create } from "zustand";
import type { User } from "../types/auth";

const TOKEN_KEY = "financy:token";
const USER_KEY = "financy:user";

type AuthStore = {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  signIn: (token: string, user: User) => void;
  signOut: () => void;
  updateStoredUser: (user: User) => void;
};

function getStoredUser() {
  const storedUser = localStorage.getItem(USER_KEY);

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as User;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export const useAuthStore = create<AuthStore>((set) => {
  const token = localStorage.getItem(TOKEN_KEY);
  const user = getStoredUser();

  return {
    token,
    user,
    isAuthenticated: !!token,

    signIn: (token, user) => {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));

      set({
        token,
        user,
        isAuthenticated: true,
      });
    },

    signOut: () => {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);

      set({
        token: null,
        user: null,
        isAuthenticated: false,
      });
    },

    updateStoredUser: (user) => {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      set({ user });
    },
  };
});
