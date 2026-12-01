"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Heart,
  History,
  LogOut,
  RotateCcw,
  Plus,
  ExternalLink,
  ChefHat,
  SlidersHorizontal,
} from "lucide-react";
import {
  ORDER_STATUS_LABELS,
  type MenuItemDTO,
  type OrderDTO,
  type UserDTO,
} from "@/types/domain";
import { formatRub } from "@/lib/pricing";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";

interface ProfileDashboardProps {
  initialUser: UserDTO;
  initialOrders: OrderDTO[];
  initialFavorites: MenuItemDTO[];
}

export function ProfileDashboard({
  initialUser,
  initialOrders,
  initialFavorites,
}: ProfileDashboardProps) {
  const router = useRouter();
  const { logout, toggleFavorite } = useAuth();
  const { replaceCartFromOrder, addItem } = useCart();

  const [tab, setTab] = useState<"orders" | "favorites">("orders");
  const [favorites, setFavorites] = useState<MenuItemDTO[]>(initialFavorites);

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  const handleRepeatOrder = (order: OrderDTO) => {
    replaceCartFromOrder(order);
    router.push("/checkout");
  };

  const handleRemoveFav = async (menuItemId: string) => {
    const res = await toggleFavorite(menuItemId);
    if (res.ok && !res.isFavorite) {
      setFavorites((prev) => prev.filter((item) => item.id !== menuItemId));
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="surface-card mb-8 flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FFB703]/15 px-3 py-1 text-xs font-extrabold text-[#FFB703]">
            <span>{initialUser.role === "ADMIN" ? "Администратор" : "Клуб EMBER YARD"}</span>
          </div>
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
            {initialUser.name}
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            {initialUser.email}
            {initialUser.phone ? ` · ${initialUser.phone}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            data-testid="profile-bonus-card"
            className="flex items-center gap-3 rounded-2xl border border-[#FFB703]/50 bg-[#FFB703]/15 px-5 py-3"
          >
            <Award className="h-7 w-7 text-[#FFB703]" />
            <div>
              <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                Бонусный счёт
              </p>
              <p className="font-display text-2xl font-extrabold text-[#FFB703]">
                {initialUser.bonusPoints} Б
              </p>
            </div>
          </div>

          {initialUser.role === "ADMIN" && (
            <div className="flex gap-2">
              <Link
                href="/kds"
                className="inline-flex h-11 items-center gap-1.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-4 text-xs font-bold hover:border-[#FFB703]"
              >
                <ChefHat className="h-4 w-4 text-[#FFB703]" />
                <span>Кухня KDS</span>
              </Link>
              <Link
                href="/admin"
                className="inline-flex h-11 items-center gap-1.5 rounded-2xl bg-[#FFB703] px-4 text-xs font-extrabold text-[#141414]"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Админ-панель</span>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            data-testid="logout-btn"
            className="inline-flex h-11 items-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-xs font-bold text-[var(--text-muted)] hover:border-red-400 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
            <span>Выйти</span>
          </button>
        </div>
      </div>

      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setTab("orders")}
          data-testid="profile-tab-orders"
          className={`inline-flex h-11 items-center gap-2 rounded-2xl px-5 text-sm font-extrabold transition ${
            tab === "orders"
              ? "bg-[#FFB703] text-[#141414]"
              : "surface-card text-[var(--text-muted)] hover:border-[#FFB703]"
          }`}
        >
          <History className="h-4 w-4" />
          <span>История заказов ({initialOrders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("favorites")}
          data-testid="profile-tab-favorites"
          className={`inline-flex h-11 items-center gap-2 rounded-2xl px-5 text-sm font-extrabold transition ${
            tab === "favorites"
              ? "bg-[#FFB703] text-[#141414]"
              : "surface-card text-[var(--text-muted)] hover:border-[#FFB703]"
          }`}
        >
          <Heart className="h-4 w-4" />
          <span>Избранное ({favorites.length})</span>
        </button>
      </div>

      {tab === "orders" && (
        <div className="space-y-4">
          {initialOrders.length === 0 ? (
            <div className="surface-card p-8 text-center text-sm text-[var(--text-muted)]">
              У вас пока нет заказов. Самое время попробовать хиты гриля!
            </div>
          ) : (
            initialOrders.map((order) => (
              <div
                key={order.id}
                data-testid={`profile-order-${order.orderNumber}`}
                className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-xl bg-[#FFB703] px-2.5 py-0.5 font-display text-xs font-extrabold text-[#141414]">
                      {order.queueCode}
                    </span>
                    <span className="font-display text-sm font-extrabold">
                      {order.orderNumber}
                    </span>
                    <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-bold">
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {order.items
                      .map((i) => `${i.nameSnapshot} × ${i.quantity}`)
                      .join(", ")}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Итого:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {formatRub(order.total)}
                    </strong>
                    {order.bonusEarned > 0 && (
                      <span className="ml-2 text-emerald-500">
                        +{order.bonusEarned} Б
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-xs font-bold hover:border-[#FFB703]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Трекер</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRepeatOrder(order)}
                    data-testid={`repeat-order-${order.orderNumber}`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FFB703] px-4 text-xs font-extrabold text-[#141414] hover:bg-[#FCA311]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Повторить в 1 клик</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "favorites" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.length === 0 ? (
            <div className="surface-card col-span-full p-8 text-center text-sm text-[var(--text-muted)]">
              В избранном пока пусто — нажмите сердечко на карточке любого блюда
            </div>
          ) : (
            favorites.map((item) => (
              <div
                key={item.id}
                data-testid={`favorite-item-${item.slug}`}
                className="surface-card flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[4/3] w-full bg-zinc-900">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div>
                    <h3 className="font-display text-base font-bold">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {formatRub(item.price)} · {item.calories} ккал
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => addItem(item)}
                      className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FFB703] text-xs font-extrabold text-[#141414]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>В корзину</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRemoveFav(item.id)}
                      aria-label="Удалить из избранного"
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[#FFB703]"
                    >
                      <Heart className="h-4 w-4 fill-[#FFB703]" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
