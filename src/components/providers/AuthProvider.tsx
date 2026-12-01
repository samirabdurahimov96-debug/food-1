"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { UserDTO } from "@/types/domain";

interface AuthContextValue {
  user: UserDTO | null;
  loading: boolean;
  favoriteIds: string[];
  refreshUser: () => Promise<UserDTO | null>;
  setUser: (user: UserDTO | null) => void;
  toggleFavorite: (menuItemId: string) => Promise<{ ok: boolean; isFavorite?: boolean; requiresAuth?: boolean }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: UserDTO | null;
}) {
  const [user, setUser] = useState<UserDTO | null>(initialUser);
  const [loading, setLoading] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  const loadFavorites = useCallback(async (hasUser: boolean) => {
    if (!hasUser) {
      setFavoriteIds([]);
      return;
    }
    try {
      const res = await fetch("/api/favorites", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { favoriteIds?: string[] };
        setFavoriteIds(data.favoriteIds ?? []);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  useEffect(() => {
    void loadFavorites(Boolean(user));
  }, [user, loadFavorites]);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = (await res.json()) as { user: UserDTO | null };
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleFavorite = useCallback(
    async (menuItemId: string) => {
      if (!user) {
        return { ok: false, requiresAuth: true };
      }
      const res = await fetch("/api/favorites/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ menuItemId }),
      });
      if (!res.ok) {
        return { ok: false };
      }
      const data = (await res.json()) as { isFavorite: boolean };
      setFavoriteIds((prev) =>
        data.isFavorite
          ? Array.from(new Set([...prev, menuItemId]))
          : prev.filter((id) => id !== menuItemId)
      );
      return { ok: true, isFavorite: data.isFavorite };
    },
    [user]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setFavoriteIds([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        favoriteIds,
        refreshUser,
        setUser,
        toggleFavorite,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
