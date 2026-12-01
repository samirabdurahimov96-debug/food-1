"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flame,
  Sparkles,
  TabletSmartphone,
  Tv,
  User,
  ChefHat,
  SlidersHorizontal,
  Sun,
  Moon,
  Monitor,
  Menu,
  X,
  ShoppingBag,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";

export function Navbar() {
  const pathname = usePathname();
  const { themeMode, cycleTheme } = useTheme();
  const { user } = useAuth();
  const { totalItemsCount, pulseTick } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: "/", label: "Меню", icon: Flame },
    { href: "/ai-builder", label: "AI-Конструктор", icon: Sparkles },
    { href: "/kiosk", label: "Киоск", icon: TabletSmartphone },
    { href: "/queue", label: "Табло", icon: Tv },
  ];

  const adminLinks =
    user?.role === "ADMIN"
      ? [
          { href: "/kds", label: "Кухня", icon: ChefHat },
          { href: "/admin", label: "Админ", icon: SlidersHorizontal },
        ]
      : [];

  const themeLabel =
    themeMode === "system"
      ? "Тема: Авто"
      : themeMode === "dark"
      ? "Тема: Тёмная"
      : "Тема: Светлая";

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-xl transition-colors"
      style={{
        backgroundColor: "var(--bg-header)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFB703] text-[#141414] shadow-md shadow-amber-500/20 transition-transform group-hover:scale-105">
            <Flame className="h-5 w-5 fill-[#141414]" />
          </span>
          <div className="leading-tight">
            <span className="font-display block text-base font-extrabold tracking-tight">
              EMBER YARD
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-amber-500">
              Craft Grill Court
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {[...links, ...adminLinks].map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#FFB703] text-[#141414] shadow-sm"
                    : "text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={cycleTheme}
            data-testid="theme-toggle"
            title={themeLabel}
            aria-label={themeLabel}
            className="flex h-10 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors hover:border-[#FFB703]"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {themeMode === "system" ? (
              <Monitor className="h-4 w-4 text-[#FFB703]" />
            ) : themeMode === "dark" ? (
              <Moon className="h-4 w-4 text-[#FFB703]" />
            ) : (
              <Sun className="h-4 w-4 text-[#FFB703]" />
            )}
            <span className="hidden xl:inline">
              {themeMode === "system"
                ? "Авто"
                : themeMode === "dark"
                ? "Тёмная"
                : "Светлая"}
            </span>
          </button>

          <Link
            href="/checkout"
            className="hidden sm:flex lg:hidden relative h-10 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <ShoppingBag className="h-4 w-4 text-[#FFB703]" />
            <span key={pulseTick} className="animate-badge-pop">
              {totalItemsCount}
            </span>
          </Link>

          {user ? (
            <Link
              href="/profile"
              data-testid="nav-profile-link"
              className={`flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors ${
                pathname === "/profile"
                  ? "border-[#FFB703] bg-[#FFB703]/15 text-[#FFB703]"
                  : "hover:border-[#FFB703]"
              }`}
              style={{
                backgroundColor:
                  pathname === "/profile" ? undefined : "var(--bg-elevated)",
                borderColor:
                  pathname === "/profile" ? "#FFB703" : "var(--border-subtle)",
              }}
            >
              <User className="h-4 w-4 text-[#FFB703]" />
              <span className="hidden sm:inline max-w-[110px] truncate">
                {user.name.split(" ")[0]}
              </span>
              <span className="rounded-lg bg-[#FFB703] px-1.5 py-0.5 text-[11px] font-bold text-[#141414]">
                {user.bonusPoints} Б
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              data-testid="nav-login-link"
              className="flex h-10 items-center gap-1.5 rounded-xl bg-[#FFB703] px-4 text-sm font-bold text-[#141414] transition hover:bg-[#FCA311]"
            >
              <User className="h-4 w-4" />
              <span>Войти</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Открыть меню"
            className="flex h-10 w-10 items-center justify-center rounded-xl border lg:hidden"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="border-t px-4 py-3 lg:hidden"
          style={{
            backgroundColor: "var(--bg-card)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            {[...links, ...adminLinks].map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    active
                      ? "bg-[#FFB703] text-[#141414]"
                      : "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
