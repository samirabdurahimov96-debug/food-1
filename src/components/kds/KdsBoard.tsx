"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChefHat,
  RefreshCw,
  CheckCircle2,
  Flame,
  Truck,
  PackageCheck,
  Tv,
  SlidersHorizontal,
} from "lucide-react";
import {
  FULFILLMENT_LABELS,
  ORDER_STATUS_LABELS,
  type OrderDTO,
  type OrderStatusKind,
} from "@/types/domain";
import { formatRub } from "@/lib/pricing";

interface KdsBoardProps {
  initialActive: OrderDTO[];
  initialRecent: OrderDTO[];
}

export function KdsBoard({ initialActive, initialRecent }: KdsBoardProps) {
  const [activeOrders, setActiveOrders] = useState<OrderDTO[]>(initialActive);
  const [recentOrders, setRecentOrders] = useState<OrderDTO[]>(initialRecent);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/kds/orders", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          activeOrders: OrderDTO[];
          recentOrders: OrderDTO[];
        };
        setActiveOrders(data.activeOrders);
        setRecentOrders(data.recentOrders);
      }
    } catch {
      // Ignore transient network errors
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      void fetchOrders();
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const updateStatus = async (orderId: string, status: OrderStatusKind) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/kds/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await fetchOrders();
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFB703] text-[#141414]">
            <ChefHat className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
              Кухонный экран (KDS)
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Активных заказов на линии: {activeOrders.length} · автообновление
              каждые 4 сек
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/queue"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 text-xs font-bold hover:border-[#FFB703]"
          >
            <Tv className="h-4 w-4 text-[#FFB703]" />
            <span>Табло зала</span>
          </Link>
          <Link
            href="/admin"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 text-xs font-bold hover:border-[#FFB703]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#FFB703]" />
            <span>Админ-меню</span>
          </Link>
          <button
            type="button"
            onClick={() => void fetchOrders()}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FFB703] px-4 text-xs font-extrabold text-[#141414]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Обновить</span>
          </button>
        </div>
      </div>

      {activeOrders.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <p className="font-display text-lg font-bold">
            Активных заказов сейчас нет
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Как только гость оформит заказ на сайте или в киоске, тикет появится
            здесь
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {activeOrders.map((order) => (
            <article
              key={order.id}
              data-testid={`kds-order-${order.queueCode}`}
              className="surface-card flex flex-col justify-between gap-4 p-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-xl bg-[#FFB703] px-3 py-1 font-display text-xl font-extrabold text-[#141414]">
                        {order.queueCode}
                      </span>
                      <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-[11px] font-bold">
                        {FULFILLMENT_LABELS[order.fulfillment]}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                      {order.orderNumber} · {order.customerName}
                    </p>
                  </div>

                  <span
                    data-testid={`kds-status-${order.queueCode}`}
                    className="rounded-full bg-[#FFB703]/15 px-3 py-1 text-xs font-extrabold text-[#FFB703]"
                  >
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>

                {order.comment && (
                  <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-400">
                    Комментарий: {order.comment}
                  </p>
                )}

                <ul className="space-y-2">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl bg-[var(--bg-elevated)] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>{item.nameSnapshot}</span>
                        <span className="rounded-lg bg-[#FFB703]/20 px-2 py-0.5 text-[#FFB703]">
                          × {item.quantity}
                        </span>
                      </div>
                      {item.modifiersJson.length > 0 && (
                        <p className="mt-1 font-semibold text-[#FFB703]">
                          + {item.modifiersJson.map((m) => m.name).join(", ")}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                {order.status === "RECEIVED" && (
                  <button
                    type="button"
                    disabled={updatingId === order.id}
                    data-testid={`kds-action-${order.queueCode}-PREPARING`}
                    onClick={() => void updateStatus(order.id, "PREPARING")}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FFB703] text-xs font-extrabold text-[#141414] hover:bg-[#FCA311]"
                  >
                    <Flame className="h-4 w-4" />
                    <span>Принять в готовку</span>
                  </button>
                )}

                {order.status === "PREPARING" && (
                  <button
                    type="button"
                    disabled={updatingId === order.id}
                    data-testid={`kds-action-${order.queueCode}-READY`}
                    onClick={() => void updateStatus(order.id, "READY")}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-xs font-extrabold text-white hover:bg-emerald-400"
                  >
                    <PackageCheck className="h-4 w-4" />
                    <span>Готово к выдаче</span>
                  </button>
                )}

                {order.status === "READY" && (
                  <div className="grid grid-cols-1 gap-2">
                    {order.fulfillment === "DELIVERY" && (
                      <button
                        type="button"
                        disabled={updatingId === order.id}
                        data-testid={`kds-action-${order.queueCode}-ON_THE_WAY`}
                        onClick={() =>
                          void updateStatus(order.id, "ON_THE_WAY")
                        }
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky-500 text-xs font-extrabold text-white"
                      >
                        <Truck className="h-4 w-4" />
                        <span>Передано курьеру</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      data-testid={`kds-action-${order.queueCode}-COMPLETED`}
                      onClick={() => void updateStatus(order.id, "COMPLETED")}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FFB703] text-xs font-extrabold text-[#141414]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Заказ выдан</span>
                    </button>
                  </div>
                )}

                {order.status === "ON_THE_WAY" && (
                  <button
                    type="button"
                    disabled={updatingId === order.id}
                    data-testid={`kds-action-${order.queueCode}-COMPLETED`}
                    onClick={() => void updateStatus(order.id, "COMPLETED")}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-xs font-extrabold text-white"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Доставлен и завершён</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {recentOrders.length > 0 && (
        <section className="mt-10 space-y-3">
          <h2 className="font-display text-lg font-extrabold text-[var(--text-muted)]">
            Недавно выданные
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentOrders.map((o) => (
              <div
                key={o.id}
                className="surface-card flex items-center justify-between p-3.5 text-xs"
              >
                <div>
                  <span className="font-display font-extrabold">
                    {o.queueCode}
                  </span>
                  <p className="text-[var(--text-muted)]">{o.customerName}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-emerald-500">
                    {ORDER_STATUS_LABELS[o.status]}
                  </span>
                  <p className="text-[var(--text-muted)]">
                    {formatRub(o.total)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
