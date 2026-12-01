"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Flame, LogIn, Loader2, Shield, User } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/profile";
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLogin = async (loginEmail: string, loginPass: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = (await res.json()) as {
        user?: { role: "CLIENT" | "ADMIN" };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Ошибка входа");
        return;
      }
      await refreshUser();
      const target =
        searchParams.get("next") ||
        (data.user.role === "ADMIN" ? "/admin" : nextPath);
      router.push(target);
      router.refresh();
    } catch {
      setError("Не удалось подключиться к серверу");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="surface-card space-y-6 p-6 sm:p-8">
        <div className="text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFB703] text-[#141414]">
            <Flame className="h-6 w-6 fill-[#141414]" />
          </span>
          <h1 className="font-display text-2xl font-extrabold">
            Вход в EMBER YARD
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Бонусы, история заказов, избранное и панель управления
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@emberyard.ru"
              data-testid="login-email"
              className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm outline-none focus:border-[#FFB703]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
              Пароль
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              data-testid="login-password"
              className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm outline-none focus:border-[#FFB703]"
            />
          </div>

          {error && (
            <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-3 text-xs font-semibold text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            data-testid="login-submit-btn"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#FFB703] text-sm font-extrabold text-[#141414] transition hover:bg-[#FCA311] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                <span>Войти</span>
              </>
            )}
          </button>
        </form>

        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <p className="text-center text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Быстрый демо-вход
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              data-testid="demo-client-btn"
              onClick={() => performLogin("client@emberyard.ru", "Client123!")}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-bold transition hover:border-[#FFB703]"
            >
              <User className="h-3.5 w-3.5 text-[#FFB703]" />
              <span>Клиент</span>
            </button>
            <button
              type="button"
              disabled={loading}
              data-testid="demo-admin-btn"
              onClick={() => performLogin("admin@emberyard.ru", "Admin123!")}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-bold transition hover:border-[#FFB703]"
            >
              <Shield className="h-3.5 w-3.5 text-[#FFB703]" />
              <span>Админ / Кухня</span>
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[var(--text-muted)]">
          Нет аккаунта?{" "}
          <Link
            href="/register"
            className="font-bold text-[#FFB703] hover:underline"
          >
            Зарегистрироваться (+10 000 бонусов)
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-12 text-center text-sm text-[var(--text-muted)]">
          Загрузка формы входа...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
