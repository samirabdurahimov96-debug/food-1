"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  PackageCheck,
  RotateCcw,
  Truck,
  Tv,
} from "lucide-react";
import {
  FULFILLMENT_LABELS,
  ORDER_STATUS_LABELS,
  type OrderDTO,
  type OrderStatusKind,
} from "@/types/domain";
import { formatRub } from "@/lib/pricing";
import { useCart } from "@/components/providers/CartProvider";

const STATUS_STEPS: {
  key: OrderStatusKind;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "RECEIVED", label: "Принят", icon: Clock },
  { key: "PREPARING", label: "Готовится", icon: ChefHat },
  { key: "READY", label: "Готов", icon: PackageCheck },
  { key: "COMPLETED", label: "Выдан", icon: CheckCircle2 },
];

function getStepIndex(status: OrderStatusKind): number {
  switch (status) {
    case "RECEIVED":
      return 0;
    case "PREPARING":
      return 1;
    case "READY":
    case "ON_THE_WAY":
      return 2;
    case "COMPLETED":
      return 3;
    default:
      return -1;
  }
}

export function OrderTracker({ initialOrder }: { initialOrder: OrderDTO }) {
  const router = useRouter();
  const { replaceCartFromOrder } = useCart();
  const [order, setOrder] = useState<OrderDTO>(initialOrder);

  useEffect(() => {
    const isFinal =
      order.status === "COMPLETED" || order.status === "CANCELLED";
    if (isFinal) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${order.id}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = (await res.json()) as { order: OrderDTO };
          setOrder(data.order);
        }
      } catch {
        // Ignore transient polling errors
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [order.id, order.status]);

  const activeStep = getStepIndex(order.status);

  const handleRepeat = () => {
    replaceCartFromOrder(order);
    router.push("/checkout");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="surface-card overflow-hidden p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-[var(--border-subtle)] pb-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFB703]/15 px-3 py-1 text-xs font-extrabold text-[#FFB703]">
              <Flame className="h-3.5 w-3.5" />
              <span data-testid="tracker-status-badge">
                {ORDER_STATUS_LABELS[order.status]}
              </span>
            </div>
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
              Заказ {order.orderNumber}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              {FULFILLMENT_LABELS[order.fulfillment]} · {order.customerName} (
              {order.customerPhone})
            </p>
            {order.deliveryAddress && (
              <p className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <Truck className="h-3.5 w-3.5 text-[#FFB703]" />
                <span>{order.deliveryAddress}</span>
              </p>
            )}
          </div>

          <div
            data-testid="tracker-queue-code"
            className="animate-pulse-ember flex flex-col items-center rounded-3xl border-2 border-[#FFB703] bg-[#FFB703] px-8 py-4 text-[#141414]"
          >
            <span className="text-[11px] font-extrabold uppercase tracking-widest">
              Очередь
            </span>
            <span className="font-display text-4xl font-extrabold tracking-tight">
              {order.queueCode}
            </span>
          </div>
        </div>

        {order.status !== "CANCELLED" ? (
          <div className="my-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STATUS_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const done = idx <= activeStep;
              const current = idx === activeStep;
              const label =
                step.key === "READY" && order.status === "ON_THE_WAY"
                  ? "В пути"
                  : step.label;
              return (
                <div
                  key={step.key}
                  className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-center transition ${
                    current
                      ? "border-[#FFB703] bg-[#FFB703]/15 shadow-sm"
                      : done
                      ? "border-emerald-500/40 bg-emerald-500/10"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] opacity-60"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      current
                        ? "bg-[#FFB703] text-[#141414]"
                        : done
                        ? "bg-emerald-500 text-white"
                        : "bg-[var(--bg-card)] text-[var(--text-muted)]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-xs font-extrabold">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="my-6 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm font-bold text-red-400">
            Этот заказ был отменён.
          </div>
        )}

        <div className="space-y-3">
          <h2 className="font-display text-base font-extrabold">
            Состав заказа
          </h2>
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-zinc-900">
                <Image
                  src={item.imageSnapshot}
                  alt={item.nameSnapshot}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">
                  {item.nameSnapshot} × {item.quantity}
                </p>
                {item.modifiersJson.length > 0 && (
                  <p className="text-xs text-[var(--text-muted)]">
                    {item.modifiersJson.map((m) => m.name).join(" · ")}
                  </p>
                )}
              </div>
              <span className="font-display text-sm font-extrabold">
                {formatRub(item.totalPrice)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6">
          <div className="space-y-1 text-sm">
            <p className="text-[var(--text-muted)]">
              Итого:{" "}
              <strong className="font-display text-xl text-[#FFB703]">
                {formatRub(order.total)}
              </strong>
            </p>
            {order.bonusEarned > 0 && (
              <p className="text-xs font-semibold text-emerald-500">
                Начислено +{order.bonusEarned} бонусных баллов
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/queue"
              className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-xs font-bold hover:border-[#FFB703]"
            >
              <Tv className="h-4 w-4 text-[#FFB703]" />
              <span>Табло зала</span>
            </Link>
            <button
              type="button"
              onClick={handleRepeat}
              className="inline-flex h-11 items-center gap-2 rounded-2xl bg-[#FFB703] px-5 text-xs font-extrabold text-[#141414] hover:bg-[#FCA311]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Повторить заказ</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
