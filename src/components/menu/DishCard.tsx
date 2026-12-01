"use client";

import React from "react";
import Image from "next/image";
import { Heart, Minus, Plus, SlidersHorizontal } from "lucide-react";
import { BADGE_META, type MenuItemDTO } from "@/types/domain";
import { formatRub } from "@/lib/pricing";
import { useCart } from "@/components/providers/CartProvider";

interface DishCardProps {
  item: MenuItemDTO;
  isFavorite: boolean;
  onToggleFavorite: (menuItemId: string) => void;
  onCustomize: (item: MenuItemDTO) => void;
  touchLarge?: boolean;
}

export function DishCard({
  item,
  isFavorite,
  onToggleFavorite,
  onCustomize,
  touchLarge = false,
}: DishCardProps) {
  const { getMenuItemQuantity, incrementMenuItem, decrementMenuItem } =
    useCart();
  const count = getMenuItemQuantity(item.id);
  const hasModifiers = item.modifierGroups.length > 0;

  return (
    <article
      data-testid={`dish-card-${item.slug}`}
      className="surface-card card-lift flex flex-col overflow-hidden"
    >
      <div
        onClick={() => onCustomize(item)}
        className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-zinc-900"
      >
        <Image
          src={item.imageUrl}
          alt={item.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {item.badges.map((badge) => {
            const meta = BADGE_META[badge];
            if (!meta) return null;
            return (
              <span
                key={badge}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide shadow-sm ${meta.className}`}
              >
                {meta.label}
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(item.id);
          }}
          aria-label={
            isFavorite ? "Убрать из избранного" : "Добавить в избранное"
          }
          data-testid={`fav-btn-${item.slug}`}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:scale-110"
        >
          <Heart
            className={`h-4 w-4 ${
              isFavorite ? "fill-[#FFB703] text-[#FFB703]" : "text-white"
            }`}
          />
        </button>

        <div className="absolute bottom-3 left-3 flex items-center gap-2 text-[11px] font-semibold text-zinc-200">
          <span className="rounded-lg bg-black/60 px-2 py-0.5 backdrop-blur-sm">
            {item.weightGrams} г
          </span>
          <span className="rounded-lg bg-black/60 px-2 py-0.5 backdrop-blur-sm">
            {item.calories} ккал
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3
              onClick={() => onCustomize(item)}
              className="font-display cursor-pointer text-base font-bold leading-snug hover:text-[#FFB703]"
            >
              {item.name}
            </h3>
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
            {item.description}
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg font-extrabold">
                {formatRub(item.price)}
              </span>
              {item.oldPrice && (
                <span className="text-xs text-[var(--text-muted)] line-through">
                  {formatRub(item.oldPrice)}
                </span>
              )}
            </div>

            {hasModifiers && (
              <button
                type="button"
                onClick={() => onCustomize(item)}
                data-testid={`customize-btn-${item.slug}`}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-muted)] transition hover:border-[#FFB703] hover:text-[var(--text-primary)]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#FFB703]" />
                <span>Настроить</span>
              </button>
            )}
          </div>

          {count === 0 ? (
            <button
              type="button"
              onClick={() => incrementMenuItem(item)}
              data-testid={`add-btn-${item.slug}`}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FFB703] font-extrabold text-[#141414] transition hover:bg-[#FCA311] active:scale-[0.98] ${
                touchLarge ? "h-12 text-base" : "h-10 text-sm"
              }`}
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Добавить</span>
            </button>
          ) : (
            <div
              className={`flex w-full items-center justify-between rounded-2xl border border-[#FFB703] bg-[#FFB703]/15 px-2 font-extrabold ${
                touchLarge ? "h-12 text-base" : "h-10 text-sm"
              }`}
            >
              <button
                type="button"
                onClick={() => decrementMenuItem(item.id)}
                aria-label="Уменьшить количество"
                data-testid={`dec-btn-${item.slug}`}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--text-primary)] transition hover:bg-[#FFB703] hover:text-[#141414]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span data-testid={`qty-val-${item.slug}`}>{count}</span>
              <button
                type="button"
                onClick={() => incrementMenuItem(item)}
                aria-label="Увеличить количество"
                data-testid={`inc-btn-${item.slug}`}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFB703] text-[#141414] transition hover:bg-[#FCA311]"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
