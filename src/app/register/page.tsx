"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Flame, UserPlus, Loader2 } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

function RegisterFormContent() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Ошибка регистрации");
        return;
      }
      await refreshUser();
      router.push("/profile");
      router.refresh();
    } catch {
      setError("Ошибка соединения с сервером");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="surface-card space-y-6 p-6 sm:p-8">
        <div className="text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFB703] text-[#141414]">
            <Flame className="h-6 w-6 fill-[#141414]" />
          </span>
          <h1 className="font-display text-2xl font-extrabold">
            Регистрация в EMBER YARD
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Дарим 10 000 приветственных бонусов и 5% кэшбэк с каждого заказа
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
              Имя
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Дмитрий Соколов"
              className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm outline-none focus:border-[#FFB703]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="guest@example.com"
              className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm outline-none focus:border-[#FFB703]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
              Телефон
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+7 (999) 123-45-67"
              className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm outline-none focus:border-[#FFB703]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
              Пароль (от 6 символов)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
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
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#FFB703] text-sm font-extrabold text-[#141414] transition hover:bg-[#FCA311] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                <span>Создать аккаунт</span>
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--text-muted)]">
          Уже есть аккаунт?{" "}
          <Link
            href="/login"
            className="font-bold text-[#FFB703] hover:underline"
          >
            Войти
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-12 text-center text-sm text-[var(--text-muted)]">
          Загрузка формы регистрации...
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
