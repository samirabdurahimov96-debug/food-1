"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  TabletSmartphone,
  Plus,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  Tv,
  ArrowRight,
  Loader2,
  Trash2,
  Crown,
} from "lucide-react";
import type { CategoryDTO, MenuItemDTO, OrderDTO } from "@/types/domain";
import { formatRub } from "@/lib/pricing";
import { DishCard } from "@/components/menu/DishCard";
import { DishCustomizeModal } from "@/components/menu/DishCustomizeModal";
import { useCart } from "@/components/providers/CartProvider";
import { useAuth } from "@/components/providers/AuthProvider";

interface KioskTerminalProps {
  categories: CategoryDTO[];
  items: MenuItemDTO[];
  upsellItems: MenuItemDTO[];
}

export function KioskTerminal({
  categories,
  items,
  upsellItems,
}: KioskTerminalProps) {
  const {
    items: cartItems,
    totalItemsCount,
    subtotal,
    addItem,
    clearCart,
    removeItem,
  } = useCart();
  const { favoriteIds, toggleFavorite } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeDish, setActiveDish] = useState<MenuItemDTO | null>(null);
  const [fulfillment, setFulfillment] = useState<"DINE_IN" | "PICKUP">(
    "DINE_IN"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketOrder, setTicketOrder] = useState<OrderDTO | null>(null);

  const visibleItems =
    selectedCategory === "all"
      ? items
      : items.filter((i) => i.category.slug === selectedCategory);

  const upsellSuggestions = upsellItems.filter(
    (u) => !cartItems.some((c) => c.menuItemId === u.id)
  );

  const handleKioskCheckout = async () => {
    if (cartItems.length === 0) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "KIOSK",
          fulfillment,
          customerName: "Гость киоска",
          customerPhone: "Терминал #1",
          items: cartItems.map((ci) => ({
            menuItemId: ci.menuItemId,
            quantity: ci.quantity,
            modifierOptionIds: ci.modifiers.map((m) => m.id),
          })),
        }),
      });
      const data = (await res.json()) as { order?: OrderDTO; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || "Ошибка оформления в киоске");
        return;
      }
      setTicketOrder(data.order);
      clearCart();
    } catch {
      setError("Сбой связи с кухней");
    } finally {
      setSubmitting(false);
    }
  };

  if (ticketOrder) {
    return (
      <div
        className="mx-auto max-w-2xl px-4 py-12 text-center"
        data-testid="kiosk-ticket-screen"
      >
        <div className="surface-card space-y-6 p-8 sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--text-muted)]">
              Заказ отправлен на кухню
            </p>
            <h1 className="font-display mt-2 text-2xl font-extrabold">
              Ваш номер электронной очереди
            </h1>
          </div>

          <div
            className="animate-pulse-ember mx-auto inline-flex flex-col items-center rounded-3xl border-2 border-[#FFB703] bg-[#FFB703] px-10 py-6 text-[#141414]"
            data-testid="kiosk-queue-code"
          >
            <span className="text-xs font-extrabold uppercase tracking-widest">
              Талон
            </span>
            <span className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
              {ticketOrder.queueCode}
            </span>
          </div>

          <p className="text-sm text-[var(--text-muted)]">
            Заказ {ticketOrder.orderNumber} ·{" "}
            {ticketOrder.fulfillment === "DINE_IN"
              ? "Подача в зале"
              : "С собой"}{" "}
            · Оплачено {formatRub(ticketOrder.total)}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={`/orders/${ticketOrder.id}`}
              data-testid="kiosk-to-tracker-link"
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[#FFB703] px-6 text-sm font-extrabold text-[#141414]"
            >
              <span>Отследить статус</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/queue"
              className="inline-flex h-12 items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 text-sm font-bold"
            >
              <Tv className="h-4 w-4 text-[#FFB703]" />
              <span>Табло очереди</span>
            </Link>
            <button
              type="button"
              onClick={() => setTicketOrder(null)}
              className="inline-flex h-12 items-center rounded-2xl border border-[var(--border-subtle)] px-5 text-sm font-bold"
            >
              Новый заказ
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="poster-hero mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFD000] text-[#141414]">
            <Crown className="h-6 w-6 fill-[#141414]" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                MENYU · KIOSK
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FFD000]">
                <TabletSmartphone className="h-3.5 w-3.5" />
                Самообслуживание
              </span>
            </div>
            <h1 className="font-display mt-0.5 text-xl font-extrabold text-white sm:text-2xl">
              Киоск EMBER YARD — цены в сумах
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-black/50 p-1.5">
          <button
            type="button"
            onClick={() => setFulfillment("DINE_IN")}
            data-testid="kiosk-dinein-btn"
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              fulfillment === "DINE_IN"
                ? "bg-[#FFB703] text-[#141414]"
                : "text-[var(--text-muted)]"
            }`}
          >
            В зале
          </button>
          <button
            type="button"
            onClick={() => setFulfillment("PICKUP")}
            data-testid="kiosk-pickup-btn"
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              fulfillment === "PICKUP"
                ? "bg-[#FFB703] text-[#141414]"
                : "text-[var(--text-muted)]"
            }`}
          >
            С собой
          </button>
        </div>
      </div>

      <div className="mb-6 flex gap-2.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={`shrink-0 rounded-2xl px-5 py-3 text-sm font-extrabold transition ${
            selectedCategory === "all"
              ? "bg-[#FFB703] text-[#141414]"
              : "surface-card text-[var(--text-primary)] hover:border-[#FFB703]"
          }`}
        >
          Всё меню
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={`shrink-0 rounded-2xl px-5 py-3 text-sm font-extrabold transition ${
              selectedCategory === cat.slug
                ? "bg-[#FFB703] text-[#141414]"
                : "surface-card text-[var(--text-primary)] hover:border-[#FFB703]"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-5 sm:grid-cols-2">
          {visibleItems.map((item) => (
            <DishCard
              key={item.id}
              item={item}
              touchLarge
              isFavorite={favoriteIds.includes(item.id)}
              onToggleFavorite={(id) => void toggleFavorite(id)}
              onCustomize={(dish) => setActiveDish(dish)}
            />
          ))}
        </div>

        <aside className="surface-card sticky top-20 space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display flex items-center gap-2 text-lg font-extrabold">
              <ShoppingBag className="h-5 w-5 text-[#FFB703]" />
              <span>Ваш заказ ({totalItemsCount})</span>
            </h2>
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold text-[var(--text-muted)] hover:text-red-400"
              >
                Сброс
              </button>
            )}
          </div>

          {cartItems.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--text-muted)]">
              Нажмите «Добавить» на любой карточке, чтобы начать заказ в киоске
            </p>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {cartItems.map((ci) => (
                <div
                  key={ci.key}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-elevated)] p-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">
                      {ci.name} × {ci.quantity}
                    </p>
                    <p className="font-extrabold text-[#FFB703]">
                      {formatRub(ci.unitPrice * ci.quantity)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(ci.key)}
                    aria-label="Удалить"
                    className="p-1 text-[var(--text-muted)] hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {upsellSuggestions.length > 0 && (
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-[#FFB703]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Добавить в 1 тап?</span>
              </p>
              <div className="space-y-2">
                {upsellSuggestions.slice(0, 2).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => addItem(u)}
                    data-testid={`kiosk-upsell-${u.slug}`}
                    className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-left transition hover:border-[#FFB703]"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-[#F8F8F6]">
                        <Image
                          src={u.imageUrl}
                          alt={u.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold">{u.name}</p>
                        <p className="text-xs font-extrabold text-[#FFB703]">
                          +{formatRub(u.price)}
                        </p>
                      </div>
                    </div>
                    <Plus className="h-5 w-5 text-[#FFB703]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs font-semibold text-red-400">{error}</p>
          )}

          <button
            type="button"
            disabled={cartItems.length === 0 || submitting}
            onClick={handleKioskCheckout}
            data-testid="kiosk-submit-btn"
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#FFB703] text-base font-extrabold text-[#141414] shadow-lg shadow-amber-500/20 transition hover:bg-[#FCA311] disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <span>Получить талон · {formatRub(subtotal)}</span>
            )}
          </button>
        </aside>
      </div>

      <DishCustomizeModal
        item={activeDish}
        onClose={() => setActiveDish(null)}
      />
    </div>
  );
}
