"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Crown,
  Flame,
  Heart,
  Minus,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import {
  BADGE_META,
  type MenuItemDTO,
  type SelectedModifierSnapshot,
} from "@/types/domain";
import { formatRub, formatWeightOrVolume } from "@/lib/pricing";
import {
  getDefaultModifiersForMenuItem,
  useCart,
} from "@/components/providers/CartProvider";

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
  const { addItem, getMenuItemQuantity, decrementMenuItem } = useCart();
  const count = getMenuItemQuantity(item.id);
  const hasModifiers = item.modifierGroups.length > 0;

  // Detect dual size options (like Kichik / Katta on the menu poster)
  const sizeGroup = useMemo(() => {
    const firstSingle = item.modifierGroups.find(
      (g) => g.type === "SINGLE" && g.options.length >= 2
    );
    if (!firstSingle) return null;
    const hasPaidVariant = firstSingle.options.some((o) => o.priceDelta > 0);
    return hasPaidVariant ? firstSingle : null;
  }, [item.modifierGroups]);

  const [selectedSizeOptionId, setSelectedSizeOptionId] = useState<
    string | null
  >(() => {
    if (!sizeGroup) return null;
    return (
      sizeGroup.options.find((o) => o.isDefault)?.id ??
      sizeGroup.options[0]?.id ??
      null
    );
  });

  const activeSizeOption = sizeGroup
    ? sizeGroup.options.find((o) => o.id === selectedSizeOptionId) ??
      sizeGroup.options[0]
    : null;

  const displayedPrice = item.price + (activeSizeOption?.priceDelta ?? 0);

  const handleQuickAdd = () => {
    if (!activeSizeOption) {
      addItem(item);
      return;
    }
    const defaults = getDefaultModifiersForMenuItem(item).filter(
      (m) => !sizeGroup?.options.some((opt) => opt.id === m.id)
    );
    const chosen: SelectedModifierSnapshot = {
      id: activeSizeOption.id,
      name: activeSizeOption.name,
      priceDelta: activeSizeOption.priceDelta,
      caloriesDelta: activeSizeOption.caloriesDelta,
    };
    addItem(item, [chosen, ...defaults], 1);
  };

  return (
    <article
      data-testid={`dish-card-${item.slug}`}
      className="poster-card card-lift flex flex-col overflow-hidden"
    >
      <div
        onClick={() => onCustomize(item)}
        className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#F8F8F6]"
      >
        <Image
          src={item.imageUrl}
          alt={item.name}
          fill
          loading="eager"
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#DC2626] via-[#FFD000] to-[#DC2626]" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {item.badges.map((badge) => {
            const meta = BADGE_META[badge];
            if (!meta) return null;
            if (badge === "HIT" || badge === "COMBO") {
              return (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1 rounded-full bg-[#FFD000] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#141414] shadow-md"
                >
                  <Crown className="h-3 w-3 fill-[#141414]" />
                  {meta.label}
                </span>
              );
            }
            if (badge === "SPICY") {
              return (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1 rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-md"
                >
                  <Flame className="h-3 w-3 fill-white" />
                  {meta.label}
                </span>
              );
            }
            return (
              <span
                key={badge}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide shadow-md ${meta.className}`}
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
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md transition hover:scale-110"
        >
          <Heart
            className={`h-4 w-4 ${
              isFavorite ? "fill-[#FFD000] text-[#FFD000]" : "text-white"
            }`}
          />
        </button>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[11px] font-bold text-zinc-100">
          <div className="flex items-center gap-1.5">
            <span className="rounded-lg bg-black/70 px-2 py-0.5 backdrop-blur-sm">
              {formatWeightOrVolume(item.weightGrams, item.slug)}
            </span>
            <span className="rounded-lg bg-black/70 px-2 py-0.5 backdrop-blur-sm">
              {item.calories} ккал
            </span>
          </div>
          {hasModifiers && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCustomize(item);
              }}
              data-testid={`customize-btn-${item.slug}`}
              className="inline-flex items-center gap-1 rounded-lg border border-[#FFD000]/50 bg-black/75 px-2 py-0.5 text-[10px] font-bold text-[#FFD000] backdrop-blur-sm transition hover:bg-[#FFD000] hover:text-[#141414]"
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>Настроить</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-4">
        <div>
          <h3
            onClick={() => onCustomize(item)}
            className="font-display cursor-pointer text-[15px] font-extrabold leading-snug hover:text-[#FFB703]"
          >
            {item.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
            {item.description}
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          {sizeGroup ? (
            <div className="grid grid-cols-2 gap-1.5">
              {sizeGroup.options.slice(0, 2).map((opt, idx) => {
                const active = activeSizeOption?.id === opt.id;
                const shortLabel = idx === 0 ? "Стандарт" : "Большой";
                const optPrice = item.price + opt.priceDelta;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedSizeOptionId(opt.id)}
                    data-testid={`size-pill-${item.slug}-${idx}`}
                    className={`flex flex-col items-center rounded-xl border px-2 py-1.5 text-center transition ${
                      active
                        ? idx === 0
                          ? "border-[#FFD000] bg-[#FFD000] text-[#141414] shadow-sm"
                          : "border-[#DC2626] bg-[#DC2626] text-white shadow-sm"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[#FFD000]/60"
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase opacity-85">
                      {shortLabel}
                    </span>
                    <span className="font-display text-xs font-extrabold">
                      {formatRub(optPrice)}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5">
              <span className="font-display text-base font-extrabold text-[#FFB703]">
                {formatRub(displayedPrice)}
              </span>
              {item.oldPrice && (
                <span className="text-xs font-semibold text-[var(--text-muted)] line-through">
                  {formatRub(item.oldPrice)}
                </span>
              )}
            </div>
          )}

          {count === 0 ? (
            <button
              type="button"
              onClick={handleQuickAdd}
              data-testid={`add-btn-${item.slug}`}
              className={`flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#FFD000] font-extrabold text-[#141414] shadow-md shadow-amber-500/15 transition hover:bg-[#FFB703] active:scale-[0.98] ${
                touchLarge ? "h-12 text-base" : "h-10 text-sm"
              }`}
            >
              <Plus className="h-4 w-4 stroke-[2.75]" />
              <span>{formatRub(displayedPrice)}</span>
            </button>
          ) : (
            <div
              className={`flex w-full items-center justify-between rounded-2xl border-2 border-[#FFD000] bg-[#FFD000]/15 px-2 font-extrabold ${
                touchLarge ? "h-12 text-base" : "h-10 text-sm"
              }`}
            >
              <button
                type="button"
                onClick={() => decrementMenuItem(item.id)}
                aria-label="Уменьшить количество"
                data-testid={`dec-btn-${item.slug}`}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--text-primary)] transition hover:bg-[#DC2626] hover:text-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span data-testid={`qty-val-${item.slug}`}>{count}</span>
              <button
                type="button"
                onClick={handleQuickAdd}
                aria-label="Увеличить количество"
                data-testid={`inc-btn-${item.slug}`}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFD000] text-[#141414] transition hover:bg-[#FFB703]"
              >
                <Plus className="h-4 w-4 stroke-[2.75]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
