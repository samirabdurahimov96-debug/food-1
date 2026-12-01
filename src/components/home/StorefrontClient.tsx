"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Clock,
  Crown,
  Flame,
  Phone,
  Sparkles,
  Star,
  TabletSmartphone,
  Truck,
  Tv,
  Zap,
} from "lucide-react";
import type { CategoryDTO, MenuItemDTO } from "@/types/domain";
import { ComboHeroCarousel } from "@/components/home/ComboHeroCarousel";
import { MenuCatalog } from "@/components/menu/MenuCatalog";
import { DishCustomizeModal } from "@/components/menu/DishCustomizeModal";
import { CartSidebar } from "@/components/cart/CartSidebar";
import { MobileCartBar } from "@/components/cart/MobileCartBar";
import { useAuth } from "@/components/providers/AuthProvider";

interface StorefrontClientProps {
  categories: CategoryDTO[];
  items: MenuItemDTO[];
  comboItems: MenuItemDTO[];
  upsellItems: MenuItemDTO[];
}

export function StorefrontClient({
  categories,
  items,
  comboItems,
  upsellItems,
}: StorefrontClientProps) {
  const { favoriteIds, toggleFavorite } = useAuth();
  const [activeDish, setActiveDish] = useState<MenuItemDTO | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [authNotice, setAuthNotice] = useState(false);

  const handleToggleFavorite = async (menuItemId: string) => {
    const res = await toggleFavorite(menuItemId);
    if (res.requiresAuth) {
      setAuthNotice(true);
      setTimeout(() => setAuthNotice(false), 4500);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-5 sm:px-6 lg:pb-12">
      {authNotice && (
        <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#FFD000]/40 bg-[#FFD000]/15 px-4 py-3 text-xs font-semibold">
          <span>
            Войдите в аккаунт, чтобы сохранять любимые блюда и копить бонусы 5%
          </span>
          <Link
            href="/login"
            className="rounded-xl bg-[#FFD000] px-3 py-1.5 font-extrabold text-[#141414]"
          >
            Войти
          </Link>
        </div>
      )}

      {/* Uzum Tezkor style store header + fiery poster badges */}
      <section className="poster-hero mb-5 overflow-hidden p-4 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD000] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#141414]">
                <Crown className="h-3.5 w-3.5 fill-[#141414]" />
                EMBER YARD · ТАШКЕНТ
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-400 border border-emerald-500/30">
                <Clock className="h-3 w-3" />
                Открыто · 25–35 мин
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-[#FFD000]">
                <Star className="h-3 w-3 fill-[#FFD000]" />
                4.9 (1 240+)
              </span>
            </div>

            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Быстрая доставка гриля и стрит-фуда в Ташкенте
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-[#FFD000]" />
                Доставка 15 000 сум · от{" "}
                <strong className="text-[#FFD000]">100 000 сум</strong> бесплатно
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#DC2626]" />
                +998 94 674-47-41
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/ai-builder"
              className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-[#FFD000] px-4 text-xs font-extrabold text-[#141414] transition hover:bg-[#FFB703]"
            >
              <Sparkles className="h-4 w-4" />
              <span>AI-Конструктор (−10%)</span>
            </Link>
            <Link
              href="/kiosk"
              className="inline-flex h-10 items-center gap-1.5 rounded-2xl bg-[#DC2626] px-4 text-xs font-extrabold text-white transition hover:bg-[#b91c1c]"
            >
              <TabletSmartphone className="h-4 w-4" />
              <span>Киоск в зале</span>
            </Link>
            <Link
              href="/queue"
              className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-4 text-xs font-bold text-white transition hover:border-[#FFD000]"
            >
              <Tv className="h-4 w-4 text-[#FFD000]" />
              <span>Очередь</span>
            </Link>
          </div>
        </div>

        {/* Uzum Tezkor style promo ribbon */}
        <div className="mt-4 flex gap-2.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("combos")}
            className="flex shrink-0 items-center gap-2 rounded-2xl border border-[#FFD000]/40 bg-[#FFD000]/15 px-3.5 py-2 text-xs font-bold text-[#FFD000] transition hover:bg-[#FFD000]/25"
          >
            <Flame className="h-3.5 w-3.5 text-[#DC2626]" />
            <span>BONUSLAR · Комбо от 54 000 сум</span>
          </button>
          <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-[#DC2626]/50 bg-[#DC2626]/20 px-3.5 py-2 text-xs font-bold text-white">
            <Crown className="h-3.5 w-3.5 text-[#FFD000]" />
            <span>Промокод GRILL15 (−15% от 50 000)</span>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-zinc-200">
            <Zap className="h-3.5 w-3.5 text-[#FFD000]" />
            <span>Доставка 0 сум от 100 000 сум</span>
          </div>
          <Link
            href="/ai-builder"
            className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-zinc-200 hover:border-[#FFD000]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FFD000]" />
            <span>Собери свой сет с Gemini AI</span>
          </Link>
        </div>
      </section>

      {/* Uzum Tezkor 3-column desktop grid: Left Categories (xl+) | Center Feed | Right Sticky Cart (lg+) */}
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px] xl:grid-cols-[210px_1fr_360px]">
        <aside className="hidden xl:block">
          <div className="surface-card sticky top-20 space-y-1.5 p-3">
            <p className="px-3 pb-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Разделы меню
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              data-testid="sidebar-cat-all"
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                selectedCategory === "all"
                  ? "bg-[#FFD000] text-[#141414]"
                  : "text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span>Все блюда</span>
              <span className="opacity-75">{items.length}</span>
            </button>
            {categories.map((cat) => {
              const count = items.filter(
                (i) => i.category.slug === cat.slug
              ).length;
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  data-testid={`sidebar-cat-${cat.slug}`}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                    active
                      ? "bg-[#FFD000] text-[#141414]"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="opacity-75">{count}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="min-w-0 space-y-7">
          <ComboHeroCarousel combos={comboItems} />

          <MenuCatalog
            categories={categories}
            items={items}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onCustomize={(item) => setActiveDish(item)}
          />
        </div>

        <CartSidebar upsellItems={upsellItems} />
      </div>

      <MobileCartBar upsellItems={upsellItems} />

      <DishCustomizeModal
        item={activeDish}
        onClose={() => setActiveDish(null)}
      />
    </div>
  );
}
