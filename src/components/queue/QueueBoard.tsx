"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChefHat, PackageCheck, RefreshCw, Flame } from "lucide-react";

interface QueueEntry {
  id: string;
  queueCode: string;
  orderNumber: string;
  status: string;
}

export function QueueBoard({
  initialPreparing,
  initialReady,
}: {
  initialPreparing: QueueEntry[];
  initialReady: QueueEntry[];
}) {
  const [preparing, setPreparing] = useState<QueueEntry[]>(initialPreparing);
  const [ready, setReady] = useState<QueueEntry[]>(initialReady);
  const [lastUpdated, setLastUpdated] = useState<string>("");

  const refreshQueue = async () => {
    try {
      const res = await fetch("/api/queue", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          preparing: QueueEntry[];
          ready: QueueEntry[];
          updatedAt: string;
        };
        setPreparing(data.preparing);
        setReady(data.ready);
        setLastUpdated(new Date(data.updatedAt).toLocaleTimeString("ru-RU"));
      }
    } catch {
      // Ignore network hiccup
    }
  };

  useEffect(() => {
    setLastUpdated(new Date().toLocaleTimeString("ru-RU"));
    const timer = setInterval(() => {
      void refreshQueue();
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFB703] text-[#141414]">
            <Flame className="h-6 w-6 fill-[#141414]" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
              Табло электронной очереди
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Автообновление каждые 4 сек{" "}
              {lastUpdated ? `· обновлено в ${lastUpdated}` : ""}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void refreshQueue()}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 text-xs font-bold hover:border-[#FFB703]"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#FFB703]" />
          <span>Обновить</span>
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section
          className="surface-card space-y-4 p-6"
          data-testid="queue-preparing-column"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-display flex items-center gap-2 text-xl font-extrabold">
              <ChefHat className="h-5 w-5 text-[#FFB703]" />
              <span>Готовятся</span>
            </h2>
            <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1 text-xs font-bold">
              {preparing.length}
            </span>
          </div>

          {preparing.length === 0 ? (
            <p className="py-12 text-center text-sm text-[var(--text-muted)]">
              Сейчас на гриле нет ожидающих заказов
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {preparing.map((item) => (
                <Link
                  key={item.id}
                  href={`/orders/${item.id}`}
                  data-testid={`queue-code-${item.queueCode}`}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-5 text-center font-display text-3xl font-extrabold transition hover:border-[#FFB703]"
                >
                  {item.queueCode}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section
          className="surface-card space-y-4 border-2 border-[#FFB703]/60 p-6 shadow-xl shadow-amber-500/10"
          data-testid="queue-ready-column"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-display flex items-center gap-2 text-xl font-extrabold text-[#FFB703]">
              <PackageCheck className="h-5 w-5" />
              <span>Готовы к выдаче</span>
            </h2>
            <span className="rounded-full bg-[#FFB703] px-3 py-1 text-xs font-extrabold text-[#141414]">
              {ready.length}
            </span>
          </div>

          {ready.length === 0 ? (
            <p className="py-12 text-center text-sm text-[var(--text-muted)]">
              Пока нет заказов, ожидающих выдачи
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ready.map((item) => (
                <Link
                  key={item.id}
                  href={`/orders/${item.id}`}
                  data-testid={`queue-code-${item.queueCode}`}
                  className="animate-pulse-ember rounded-2xl bg-[#FFB703] py-5 text-center font-display text-3xl font-extrabold text-[#141414] transition hover:bg-[#FCA311]"
                >
                  {item.queueCode}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
