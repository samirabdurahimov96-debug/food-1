"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Tag,
  Sparkles,
  ArrowRight,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  BONUS_MAX_SHARE,
  FREE_DELIVERY_THRESHOLD,
  calculatePromoDiscount,
  formatRub,
} from "@/lib/pricing";
import type { AppliedPromo, MenuItemDTO } from "@/types/domain";

export function CartContent({
  upsellItems,
  onCheckoutClick,
  hasCloseButton = false,
}: {
  upsellItems: MenuItemDTO[];
  onCheckoutClick?: () => void;
  hasCloseButton?: boolean;
}) {
  const {
    items,
    promo,
    useBonusPoints,
    isAiComboCart,
    subtotal,
    totalItemsCount,
    pulseTick,
    updateQuantity,
    removeItem,
    clearCart,
    addItem,
    setPromo,
    setUseBonusPoints,
  } = useCart();
  const { user } = useAuth();

  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const deliveryProgress = Math.min(
    100,
    Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );
  const remainingForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - subtotal
  );

  const effectivePromoDiscount = promo
    ? calculatePromoDiscount(subtotal, {
        discountType: promo.discountType,
        value: promo.value,
        minOrderAmount: 0,
        freeDelivery: promo.freeDelivery,
      }).discountAmount
    : isAiComboCart && totalItemsCount >= 2
    ? Math.round(subtotal * 0.1)
    : 0;

  const afterPromo = Math.max(0, subtotal - effectivePromoDiscount);
  const maxBonusUsable = user
    ? Math.min(user.bonusPoints, Math.floor(afterPromo * BONUS_MAX_SHARE))
    : 0;
  const activeBonusDeduction = Math.min(useBonusPoints, maxBonusUsable);
  const estimatedTotal = Math.max(0, afterPromo - activeBonusDeduction);

  const upsellCandidates = upsellItems.filter(
    (u) => !items.some((c) => c.menuItemId === u.id)
  );

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoCodeInput.trim().toUpperCase();
    if (!code) return;
    setPromoError(null);
    setPromoLoading(true);
    try {
      const res = await fetch("/api/promos/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = (await res.json()) as {
        promo?: AppliedPromo;
        error?: string;
      };
      if (!res.ok || !data.promo) {
        setPromoError(data.error || "Промокод не подходит");
        return;
      }
      setPromo(data.promo);
      setPromoCodeInput("");
    } catch {
      setPromoError("Не удалось проверить промокод");
    } finally {
      setPromoLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col gap-3">
      <div
        className={`flex items-center justify-between ${
          hasCloseButton ? "pr-10" : ""
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFB703]/15 text-[#FFB703]">
            <ShoppingBag className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-extrabold">Корзина</h2>
              <span className="rounded-full bg-[#FFD000]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#FFB703]">
                ⚡ 25–35 мин
              </span>
            </div>
            <p
              key={pulseTick}
              className="animate-badge-pop text-xs text-[var(--text-muted)]"
              data-testid="cart-items-count"
            >
              {totalItemsCount > 0
                ? `${totalItemsCount} поз. · ${formatRub(subtotal)}`
                : "Пока пусто"}
            </p>
          </div>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            data-testid="clear-cart-btn"
            className="text-xs font-semibold text-[var(--text-muted)] hover:text-red-400"
          >
            Очистить
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
          <span className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-[#FFB703]" />
            {remainingForFreeDelivery === 0 ? (
              <span className="text-emerald-500">Бесплатная доставка!</span>
            ) : (
              <span>
                До бесплатной доставки:{" "}
                <strong className="text-[#FFB703]">
                  {formatRub(remainingForFreeDelivery)}
                </strong>
              </span>
            )}
          </span>
          <span className="text-[11px] text-[var(--text-muted)]">
            {deliveryProgress}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
          <div
            className="h-full rounded-full bg-[#FFB703] transition-all duration-300"
            style={{ width: `${deliveryProgress}%` }}
          />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] p-6 text-center">
          <ShoppingBag className="mb-2 h-8 w-8 text-[var(--text-muted)] opacity-60" />
          <p className="font-display text-sm font-bold">
            Выберите блюда с гриля
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Добавляйте хиты из меню или соберите персональный набор в
            AI-Конструкторе
          </p>
          <Link
            href="/ai-builder"
            onClick={onCheckoutClick}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#FFB703]/15 px-3.5 py-2 text-xs font-bold text-[#FFB703] hover:bg-[#FFB703]/25"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Подобрать с Gemini AI</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="max-h-[190px] space-y-2 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={item.key}
                data-testid={`cart-item-${item.slug}`}
                className="flex gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-zinc-900">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-1">
                    <p className="truncate text-xs font-bold">{item.name}</p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label="Удалить позицию"
                      className="text-[var(--text-muted)] hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {item.modifiers.length > 0 && (
                    <p className="mt-0.5 line-clamp-2 text-[10px] text-[var(--text-muted)]">
                      {item.modifiers.map((m) => m.name).join(" · ")}
                    </p>
                  )}
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 rounded-lg bg-[var(--bg-card)] px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, -1)}
                        aria-label="Уменьшить"
                        className="p-0.5 hover:text-[#FFB703]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[16px] text-center text-xs font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, 1)}
                        aria-label="Увеличить"
                        className="p-0.5 hover:text-[#FFB703]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="font-display text-xs font-extrabold">
                      {formatRub(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {upsellCandidates.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Быстрый апселл к заказу
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {upsellCandidates.slice(0, 3).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => addItem(u)}
                    data-testid={`upsell-add-${u.slug}`}
                    className="flex shrink-0 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-left transition hover:border-[#FFB703]"
                  >
                    <div className="relative h-9 w-9 overflow-hidden rounded-lg">
                      <Image
                        src={u.imageUrl}
                        alt={u.name}
                        fill
                        loading="eager"
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="max-w-[110px] truncate text-[11px] font-bold">
                        {u.name}
                      </p>
                      <p className="text-[11px] font-extrabold text-[#FFB703]">
                        +{formatRub(u.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
            {promo ? (
              <div
                className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs"
                data-testid="applied-promo-badge"
              >
                <span className="font-bold text-emerald-400">
                  Промокод {promo.code} (−{formatRub(effectivePromoDiscount)})
                </span>
                <button
                  type="button"
                  onClick={() => setPromo(null)}
                  aria-label="Убрать промокод"
                  className="text-[var(--text-muted)] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="flex gap-1.5">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    placeholder="Промокод (GRILL15)"
                    data-testid="promo-input"
                    className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-8 pr-2 text-xs font-semibold uppercase outline-none focus:border-[#FFB703]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={promoLoading}
                  data-testid="promo-apply-btn"
                  className="h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 text-xs font-bold transition hover:border-[#FFB703] hover:text-[#FFB703] disabled:opacity-50"
                >
                  ОК
                </button>
              </form>
            )}
            {promoError && (
              <p className="text-[11px] font-medium text-red-400">
                {promoError}
              </p>
            )}

            {isAiComboCart && !promo && totalItemsCount >= 2 && (
              <div className="rounded-xl border border-[#FFB703]/40 bg-[#FFB703]/10 px-3 py-1.5 text-[11px] font-bold text-[#FFB703]">
                AI-Комбо скидка 10%: −{formatRub(effectivePromoDiscount)}
              </div>
            )}

            {user && maxBonusUsable > 0 && (
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs">
                <span className="font-semibold">
                  Списать {maxBonusUsable} бонусов
                </span>
                <input
                  type="checkbox"
                  checked={useBonusPoints > 0}
                  onChange={(e) =>
                    setUseBonusPoints(e.target.checked ? maxBonusUsable : 0)
                  }
                  className="h-4 w-4 accent-[#FFB703]"
                />
              </label>
            )}
          </div>

          <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Подытог</span>
              <span>{formatRub(subtotal)}</span>
            </div>
            {effectivePromoDiscount > 0 && (
              <div className="flex items-center justify-between text-xs text-emerald-500">
                <span>Скидка</span>
                <span>−{formatRub(effectivePromoDiscount)}</span>
              </div>
            )}
            {activeBonusDeduction > 0 && (
              <div className="flex items-center justify-between text-xs text-[#FFB703]">
                <span>Бонусы</span>
                <span>−{formatRub(activeBonusDeduction)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-1">
              <span className="font-display text-sm font-bold">К оплате</span>
              <span
                className="font-display text-xl font-extrabold text-[#FFB703]"
                data-testid="cart-total"
              >
                {formatRub(estimatedTotal)}
              </span>
            </div>

            <Link
              href="/checkout"
              onClick={onCheckoutClick}
              data-testid="go-to-checkout-btn"
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#FFB703] text-sm font-extrabold text-[#141414] shadow-lg shadow-amber-500/20 transition hover:bg-[#FCA311]"
            >
              <span>Оформить заказ</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
