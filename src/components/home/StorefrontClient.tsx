"use client";

import React, { useState } from "react";
import Link from "next/link";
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
  const [authNotice, setAuthNotice] = useState(false);

  const handleToggleFavorite = async (menuItemId: string) => {
    const res = await toggleFavorite(menuItemId);
    if (res.requiresAuth) {
      setAuthNotice(true);
      setTimeout(() => setAuthNotice(false), 4500);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:pb-12">
      {authNotice && (
        <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#FFB703]/40 bg-[#FFB703]/15 px-4 py-3 text-xs font-semibold">
          <span>
            Войдите в аккаунт, чтобы сохранять любимые блюда и копить бонусы 5%
          </span>
          <Link
            href="/login"
            className="rounded-xl bg-[#FFB703] px-3 py-1.5 font-extrabold text-[#141414]"
          >
            Войти
          </Link>
        </div>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-8">
          <ComboHeroCarousel combos={comboItems} />

          <MenuCatalog
            categories={categories}
            items={items}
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
