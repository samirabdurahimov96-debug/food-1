"use client";

import React, { useMemo, useState } from "react";
import { Search, Flame, Sparkles, Leaf, Star, X } from "lucide-react";
import type { CategoryDTO, MenuItemDTO } from "@/types/domain";
import { DishCard } from "@/components/menu/DishCard";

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
  favoriteIds: string[];
  onToggleFavorite: (menuItemId: string) => void;
  onCustomize: (item: MenuItemDTO) => void;
}

export function MenuCatalog({
  categories,
  items,
  favoriteIds,
  onToggleFavorite,
  onCustomize,
}: MenuCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBadge, setSelectedBadge] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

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

  return (
    <section className="space-y-6" aria-label="Меню фудкорта">
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-2xl font-extrabold tracking-tight">
            Меню гриль-корта
          </h2>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск шаурмы, бургера, фри..."
              data-testid="menu-search-input"
              className="h-10 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] pl-10 pr-8 text-sm outline-none transition focus:border-[#FFB703]"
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
            onClick={() => setSelectedCategory("all")}
            data-testid="cat-filter-all"
            className={`shrink-0 rounded-2xl px-4 py-2 text-sm font-bold transition ${
              selectedCategory === "all"
                ? "bg-[#FFB703] text-[#141414] shadow-sm"
                : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[#FFB703]"
            }`}
          >
            Все позиции
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              data-testid={`cat-filter-${cat.slug}`}
              className={`shrink-0 rounded-2xl px-4 py-2 text-sm font-bold transition ${
                selectedCategory === cat.slug
                  ? "bg-[#FFB703] text-[#141414] shadow-sm"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[#FFB703]"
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
                    ? "border-[#FFB703] bg-[#FFB703]/15 text-[#FFB703]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[#FFB703]/60"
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
              setSelectedCategory("all");
              setSelectedBadge("ALL");
              setSearchQuery("");
            }}
            className="mt-4 rounded-xl bg-[#FFB703] px-4 py-2 text-xs font-extrabold text-[#141414]"
          >
            Показать всё меню
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
