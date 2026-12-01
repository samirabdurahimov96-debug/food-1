import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export function AdminForbidden() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <div className="surface-card space-y-4 p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
          <ShieldAlert className="h-7 w-7" />
        </span>
        <h1 className="font-display text-2xl font-extrabold">
          Доступ только для администратора
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Вы вошли как клиент. Для доступа к кухне (KDS) и управлению меню
          авторизуйтесь под учётной записью администратора.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 text-xs font-bold"
          >
            На витрину
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 items-center rounded-2xl bg-[#FFB703] px-5 text-xs font-extrabold text-[#141414]"
          >
            Сменить аккаунт
          </Link>
        </div>
      </div>
    </div>
  );
}
