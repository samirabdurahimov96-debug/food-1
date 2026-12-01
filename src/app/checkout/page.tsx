"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Truck,
  Store,
  UtensilsCrossed,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  BONUS_MAX_SHARE,
  calculateOrderTotals,
  calculatePromoDiscount,
  formatRub,
} from "@/lib/pricing";
import type { FulfillmentKind, OrderDTO } from "@/types/domain";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    promo,
    useBonusPoints,
    isAiComboCart,
    hydrated,
    subtotal,
    totalItemsCount,
    clearCart,
    setUseBonusPoints,
  } = useCart();
  const { user, refreshUser } = useAuth();

  const [fulfillment, setFulfillment] = useState<FulfillmentKind>("PICKUP");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerPhone((prev) => prev || user.phone || "+7 (999) 000-00-00");
    }
  }, [user]);

  const promoCalc = promo
    ? calculatePromoDiscount(subtotal, {
        discountType: promo.discountType,
        value: promo.value,
        minOrderAmount: 0,
        freeDelivery: promo.freeDelivery,
      })
    : isAiComboCart && totalItemsCount >= 2
    ? {
        discountAmount: Math.round(subtotal * 0.1),
        freeDelivery: false,
        eligible: true,
      }
    : { discountAmount: 0, freeDelivery: false, eligible: true };

  const totals = calculateOrderTotals({
    subtotal,
    fulfillment,
    discountAmount: promoCalc.discountAmount,
    freeDeliveryByPromo: promoCalc.freeDelivery,
    requestedBonus: useBonusPoints,
    availableUserBonus: user?.bonusPoints ?? 0,
    isAuthenticated: Boolean(user),
  });

  const maxBonusUsable = user
    ? Math.min(
        user.bonusPoints,
        Math.floor(
          Math.max(0, subtotal - promoCalc.discountAmount) * BONUS_MAX_SHARE
        )
      )
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: isAiComboCart ? "AI_BUILDER" : "WEB",
          fulfillment,
          customerName,
          customerPhone,
          deliveryAddress: fulfillment === "DELIVERY" ? deliveryAddress : null,
          comment: comment || null,
          promoCode: promo?.code ?? null,
          useBonusPoints: totals.bonusUsed,
          isAiComboDiscount: isAiComboCart && !promo,
          items: items.map((ci) => ({
            menuItemId: ci.menuItemId,
            quantity: ci.quantity,
            modifierOptionIds: ci.modifiers.map((m) => m.id),
          })),
        }),
      });
      const data = (await res.json()) as { order?: OrderDTO; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error || "Не удалось оформить заказ");
        return;
      }

      clearCart();
      await refreshUser();
      router.push(`/orders/${data.order.id}`);
    } catch {
      setError("Ошибка сети при оформлении заказа");
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[var(--text-muted)]">
        Загрузка корзины...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="surface-card space-y-4 p-8">
          <h1 className="font-display text-2xl font-extrabold">
            Корзина пуста
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Добавьте блюда из меню или соберите персональное комбо с помощью
            AI-Конструктора
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-2xl bg-[#FFB703] px-5 text-sm font-extrabold text-[#141414]"
            >
              Перейти в меню
            </Link>
            <Link
              href="/ai-builder"
              className="inline-flex h-11 items-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 text-sm font-bold"
            >
              <Sparkles className="h-4 w-4 text-[#FFB703]" />
              <span>AI-Конструктор</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 text-xs font-bold hover:border-[#FFB703]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Назад в меню</span>
        </Link>
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
          Оформление заказа
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]"
      >
        <div className="surface-card space-y-6 p-6">
          <div>
            <h2 className="font-display mb-3 text-base font-extrabold">
              1. Способ получения
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {[
                {
                  id: "DELIVERY" as const,
                  label: "Доставка",
                  hint: "от 30 минут",
                  icon: Truck,
                },
                {
                  id: "PICKUP" as const,
                  label: "Самовывоз",
                  hint: "без ожидания",
                  icon: Store,
                },
                {
                  id: "DINE_IN" as const,
                  label: "В зале",
                  hint: "по талону",
                  icon: UtensilsCrossed,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = fulfillment === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`fulfillment-${opt.id}`}
                    onClick={() => setFulfillment(opt.id)}
                    className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? "border-[#FFB703] bg-[#FFB703]/15"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[#FFB703]/50"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 shrink-0 ${
                        active ? "text-[#FFB703]" : "text-[var(--text-muted)]"
                      }`}
                    />
                    <div>
                      <p className="text-sm font-bold">{opt.label}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {opt.hint}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-base font-extrabold">
              2. Данные получателя
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
                  Имя
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Иван Петров"
                  data-testid="checkout-name"
                  className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm outline-none focus:border-[#FFB703]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
                  Телефон
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+7 (999) 123-45-67"
                  data-testid="checkout-phone"
                  className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm outline-none focus:border-[#FFB703]"
                />
              </div>
            </div>

            {fulfillment === "DELIVERY" && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
                  Адрес доставки
                </label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="ул. Большая Никитская, д. 12, кв. 45"
                  data-testid="checkout-address"
                  className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-sm outline-none focus:border-[#FFB703]"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
                Комментарий кухне или курьеру
              </label>
              <textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Например: побольше салфеток, код домофона 45..."
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-sm outline-none focus:border-[#FFB703]"
              />
            </div>
          </div>

          {user && maxBonusUsable > 0 && (
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#FFB703]/40 bg-[#FFB703]/10 p-4 text-sm">
              <div>
                <p className="font-bold">
                  Списать бонусные баллы (доступно {user.bonusPoints} Б)
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Можно оплатить до 30% заказа ({formatRub(maxBonusUsable)})
                </p>
              </div>
              <input
                type="checkbox"
                checked={useBonusPoints > 0}
                onChange={(e) =>
                  setUseBonusPoints(e.target.checked ? maxBonusUsable : 0)
                }
                className="h-5 w-5 accent-[#FFB703]"
              />
            </label>
          )}
        </div>

        <aside className="surface-card space-y-5 p-6">
          <h2 className="font-display text-lg font-extrabold">Ваш заказ</h2>

          <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex items-center gap-3 rounded-2xl bg-[var(--bg-elevated)] p-2.5"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold">
                    {item.name} × {item.quantity}
                  </p>
                  {item.modifiers.length > 0 && (
                    <p className="truncate text-[10px] text-[var(--text-muted)]">
                      {item.modifiers.map((m) => m.name).join(" · ")}
                    </p>
                  )}
                </div>
                <span className="font-display text-xs font-extrabold">
                  {formatRub(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4 text-sm">
            <div className="flex justify-between text-[var(--text-muted)]">
              <span>Товары ({totalItemsCount})</span>
              <span>{formatRub(totals.subtotal)}</span>
            </div>
            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-500">
                <span>
                  Скидка {promo ? `(${promo.code})` : "(AI-Комбо −10%)"}
                </span>
                <span>−{formatRub(totals.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[var(--text-muted)]">
              <span>Доставка</span>
              <span>
                {totals.deliveryFee === 0
                  ? "Бесплатно"
                  : formatRub(totals.deliveryFee)}
              </span>
            </div>
            {totals.bonusUsed > 0 && (
              <div className="flex justify-between text-[#FFB703]">
                <span>Списано бонусов</span>
                <span>−{formatRub(totals.bonusUsed)}</span>
              </div>
            )}
            {totals.bonusEarned > 0 && (
              <div className="flex justify-between text-xs text-emerald-500">
                <span>Начислим кэшбэк 5%</span>
                <span>+{totals.bonusEarned} Б</span>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
              <span className="font-display text-base font-extrabold">
                Итого к оплате
              </span>
              <span
                className="font-display text-2xl font-extrabold text-[#FFB703]"
                data-testid="checkout-total"
              >
                {formatRub(totals.total)}
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-3 text-xs font-semibold text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            data-testid="place-order-btn"
            className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#FFB703] text-base font-extrabold text-[#141414] shadow-lg shadow-amber-500/20 transition hover:bg-[#FCA311] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Отправляем на кухню...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5" />
                <span>Подтвердить заказ</span>
              </>
            )}
          </button>
        </aside>
      </form>
    </div>
  );
}
