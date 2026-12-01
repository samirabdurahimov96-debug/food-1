"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Search,
  Flame,
  Sparkles,
  Leaf,
  Star,
  X,
  LayoutGrid,
  ListOrdered,
  Crown,
  Plus,
} from "lucide-react";
import type { CategoryDTO, MenuItemDTO } from "@/types/domain";
import { formatRub, formatWeightOrVolume } from "@/lib/pricing";
import { DishCard } from "@/components/menu/DishCard";
import {
  getDefaultModifiersForMenuItem,
  useCart,
} from "@/components/providers/CartProvider";

const BADGE_FILTERS = [
  { id: "ALL", label: "Все", icon: null },
  { id: "HIT", label: "Хит", icon: Star },
  { id: "SPICY", label: "Острое", icon: Flame },
  { id: "NEW", label: "Новинка", icon: Sparkles },
  { id: "VEGAN", label: "Веган", icon: Leaf },
];

interface MenuCatalogProps {
  categories: CategoryDTO[];
  items: MenuItemDTO[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  favoriteIds: string[];
  onToggleFavorite: (menuItemId: string) => void;
  onCustomize: (item: MenuItemDTO) => void;
}

export function MenuCatalog({
  categories,
  items,
  selectedCategory,
  onSelectCategory,
  favoriteIds,
  onToggleFavorite,
  onCustomize,
}: MenuCatalogProps) {
  const { addItem } = useCart();
  const [selectedBadge, setSelectedBadge] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"cards" | "board">("cards");

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (
        selectedCategory !== "all" &&
        item.category.slug !== selectedCategory
      ) {
        return false;
      }
      if (selectedBadge !== "ALL" && !item.badges.includes(selectedBadge)) {
        return false;
      }
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, selectedCategory, selectedBadge, searchQuery]);

  const showGroupedSections =
    viewMode === "cards" &&
    selectedCategory === "all" &&
    selectedBadge === "ALL" &&
    !searchQuery.trim();

  const groupedByCategory = useMemo(() => {
    if (!showGroupedSections) return [];
    return categories
      .map((cat) => ({
        category: cat,
        dishes: filteredItems.filter((i) => i.category.slug === cat.slug),
      }))
      .filter((g) => g.dishes.length > 0);
  }, [categories, filteredItems, showGroupedSections]);

  const addSpecificOption = (item: MenuItemDTO, optionIndex: number) => {
    const firstSingle = item.modifierGroups.find(
      (g) => g.type === "SINGLE" && g.options.length >= 2
    );
    const opt = firstSingle?.options[optionIndex];
    if (!opt) {
      addItem(item);
      return;
    }
    const defaults = getDefaultModifiersForMenuItem(item).filter(
      (m) => !firstSingle.options.some((o) => o.id === m.id)
    );
    addItem(item, [
      {
        id: opt.id,
        name: opt.name,
        priceDelta: opt.priceDelta,
        caloriesDelta: opt.caloriesDelta,
      },
      ...defaults,
    ]);
  };

  return (
    <section className="space-y-5" aria-label="Меню фудкорта">
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
              Меню
            </h2>
            <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                data-testid="view-mode-cards"
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  viewMode === "cards"
                    ? "bg-[#FFD000] text-[#141414]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Карточки</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("board")}
                data-testid="view-mode-board"
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  viewMode === "board"
                    ? "bg-[#DC2626] text-white"
                    : "text-[var(--text-muted)]"
                }`}
              >
                <ListOrdered className="h-3.5 w-3.5" />
                <span>Табло цен</span>
              </button>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск шаурмы, бургера..."
              data-testid="menu-search-input"
              className="h-10 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] pl-10 pr-8 text-sm outline-none transition focus:border-[#FFD000]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Сбросить поиск"
                className="absolute right-3 top-3 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            data-testid="cat-filter-all"
            className={`shrink-0 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
              selectedCategory === "all"
                ? "bg-[#FFD000] text-[#141414] shadow-sm"
                : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[#FFD000]"
            }`}
          >
            Все позиции
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              data-testid={`cat-filter-${cat.slug}`}
              className={`shrink-0 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition sm:text-sm ${
                selectedCategory === cat.slug
                  ? "bg-[#FFD000] text-[#141414] shadow-sm"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[#FFD000]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {BADGE_FILTERS.map((badge) => {
            const Icon = badge.icon;
            const active = selectedBadge === badge.id;
            return (
              <button
                key={badge.id}
                type="button"
                onClick={() => setSelectedBadge(badge.id)}
                data-testid={`badge-filter-${badge.id}`}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? "border-[#DC2626] bg-[#DC2626] text-white"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[#FFD000]/60"
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                <span>{badge.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="surface-card flex flex-col items-center justify-center p-10 text-center">
          <p className="font-display text-lg font-bold">
            По вашему фильтру ничего не найдено
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Сбросьте поиск или выберите другую категорию
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory("all");
              setSelectedBadge("ALL");
              setSearchQuery("");
            }}
            className="mt-4 rounded-xl bg-[#FFD000] px-4 py-2 text-xs font-extrabold text-[#141414]"
          >
            Показать всё меню
          </button>
        </div>
      ) : viewMode === "board" ? (
        <div
          data-testid="poster-price-board"
          className="poster-hero overflow-hidden p-4 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
            <div className="flex items-center gap-2">
              <Crown className="h-6 w-6 fill-[#FFD000] text-[#FFD000]" />
              <div>
                <h3 className="font-display text-lg font-extrabold tracking-wide text-white">
                  MENYU · ТАБЛО ЦЕН EMBER YARD
                </h3>
                <p className="text-[11px] text-[#FFD000]">
                  Mazali taomlar — всегда вкусно и горячо · цены в сумах
                </p>
              </div>
            </div>
            <div className="hidden sm:grid grid-cols-2 gap-2 text-center text-[11px] font-extrabold uppercase">
              <span className="rounded-lg bg-[#FFD000] px-3 py-1 text-[#141414]">
                Стандарт
              </span>
              <span className="rounded-lg bg-[#DC2626] px-3 py-1 text-white">
                Большой
              </span>
            </div>
          </div>

          <div className="space-y-2">
            {filteredItems.map((item) => {
              const sizeGroup = item.modifierGroups.find(
                (g) => g.type === "SINGLE" && g.options.length >= 2
              );
              const hasBig =
                sizeGroup && sizeGroup.options.some((o) => o.priceDelta > 0);
              const bigPrice = hasBig
                ? item.price + sizeGroup.options[1].priceDelta
                : null;

              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/45 p-2.5 transition hover:border-[#FFD000]/50"
                >
                  <div
                    onClick={() => onCustomize(item)}
                    className="flex min-w-[200px] flex-1 cursor-pointer items-center gap-3"
                  >
                    <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#F8F8F6]">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-extrabold text-white hover:text-[#FFD000]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {item.category.name} · {formatWeightOrVolume(item.weightGrams, item.slug)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => addSpecificOption(item, 0)}
                      className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#FFD000] px-3 font-display text-xs font-extrabold text-[#141414] transition hover:bg-[#FFB703]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{formatRub(item.price)}</span>
                    </button>

                    {bigPrice ? (
                      <button
                        type="button"
                        onClick={() => addSpecificOption(item, 1)}
                        className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#DC2626] px-3 font-display text-xs font-extrabold text-white transition hover:bg-[#b91c1c]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{formatRub(bigPrice)}</span>
                      </button>
                    ) : (
                      <span className="hidden sm:inline-block w-[108px] text-center text-xs text-zinc-500">
                        —
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : showGroupedSections ? (
        <div className="space-y-8">
          {groupedByCategory.map((group) => (
            <div key={group.category.id} className="space-y-3.5">
              <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2">
                <h3 className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
                  {group.category.name}
                </h3>
                <span className="text-xs font-bold text-[var(--text-muted)]">
                  {group.dishes.length} поз.
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {group.dishes.map((item) => (
                  <DishCard
                    key={item.id}
                    item={item}
                    isFavorite={favoriteIds.includes(item.id)}
                    onToggleFavorite={onToggleFavorite}
                    onCustomize={onCustomize}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredItems.map((item) => (
            <DishCard
              key={item.id}
              item={item}
              isFavorite={favoriteIds.includes(item.id)}
              onToggleFavorite={onToggleFavorite}
              onCustomize={onCustomize}
            />
          ))}
        </div>
      )}
    </section>
  );
}
