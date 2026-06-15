import React, { createContext, useEffect, useMemo, useState } from "react";
import type firebase from "firebase/compat/app";

import { auth } from "../config/firebase";
import { authService } from "../services/authService";

type UpdateProfileAccountParams = {
  name: string;
  email: string;
  currentPassword: string;
  newPassword: string;
};

interface AuthContextValue {
  user: firebase.User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfileAccount: (params: UpdateProfileAccountParams) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<firebase.User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((nextUser) => {
      setUser(nextUser);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      async login(email: string, password: string) {
        await authService.login(email, password);
      },
      async register(name: string, email: string, password: string) {
        await authService.register(name, email, password);
      },
      async logout() {
        await authService.logout();
      },
      async resetPassword(email: string) {
        await authService.resetPassword(email);
      },
      async updateProfileAccount(params: UpdateProfileAccountParams) {
        await authService.updateProfileAccount(params);
        setUser(auth.currentUser);
      },
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
