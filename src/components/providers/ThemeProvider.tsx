"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "system" | "dark" | "light";

interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedTheme: "dark" | "light";
  setThemeMode: (mode: ThemeMode) => void;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "ember-theme";

function applyThemeClass(mode: ThemeMode): "dark" | "light" {
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved: "dark" | "light" =
    mode === "system" ? (prefersDark ? "dark" : "light") : mode;

  if (typeof document !== "undefined") {
    const root = document.documentElement;
    root.classList.toggle("dark", resolved === "dark");
    root.style.colorScheme = resolved;
  }
  return resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
    const initialMode: ThemeMode =
      saved === "dark" || saved === "light" || saved === "system"
        ? saved
        : "system";
    setThemeModeState(initialMode);
    setResolvedTheme(applyThemeClass(initialMode));

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = () => {
      const current =
        (window.localStorage.getItem(STORAGE_KEY) as ThemeMode | null) ||
        "system";
      if (current === "system") {
        setResolvedTheme(applyThemeClass("system"));
      }
    };
    media.addEventListener("change", onMediaChange);
    return () => media.removeEventListener("change", onMediaChange);
  }, []);

  const setThemeMode = (mode: ThemeMode) => {
    window.localStorage.setItem(STORAGE_KEY, mode);
    setThemeModeState(mode);
    setResolvedTheme(applyThemeClass(mode));
  };

  const cycleTheme = () => {
    const next: ThemeMode =
      themeMode === "system"
        ? "dark"
        : themeMode === "dark"
        ? "light"
        : "system";
    setThemeMode(next);
  };

  return (
    <ThemeContext.Provider
      value={{ themeMode, resolvedTheme, setThemeMode, cycleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
