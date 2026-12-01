"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Plus,
  Sparkles,
  Check,
} from "lucide-react";
import type { MenuItemDTO } from "@/types/domain";
import { formatRub } from "@/lib/pricing";
import { useCart } from "@/components/providers/CartProvider";

export function ComboHeroCarousel({ combos }: { combos: MenuItemDTO[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const { addItem } = useCart();

  if (combos.length === 0) return null;

  const safeIndex = activeIndex % combos.length;
  const active = combos[safeIndex];
  const savings =
    active.oldPrice && active.oldPrice > active.price
      ? active.oldPrice - active.price
      : 0;

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + combos.length) % combos.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % combos.length);

  const handleQuickAdd = (combo: MenuItemDTO) => {
    addItem(combo);
    setJustAddedId(combo.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === combo.id ? null : curr));
    }, 1200);
  };

  return (
    <section
      aria-label="Комбо-наборы дня"
      className="surface-card relative overflow-hidden p-5 sm:p-8"
      data-testid="hero-combo-carousel"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FFB703]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#FF5A1F]/10 blur-3xl" />

      <div className="relative grid items-center gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFB703] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#141414]">
              <Flame className="h-3.5 w-3.5 fill-[#141414]" />
              Комбо с гриля
            </span>
            {savings > 0 && (
              <span className="rounded-full bg-[#FF5A1F]/15 px-3 py-1 text-xs font-bold text-[#FF5A1F] border border-[#FF5A1F]/30">
                Выгода {formatRub(savings)}
              </span>
            )}
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
              {active.weightGrams} г · {active.calories} ккал
            </span>
          </div>

          <h1
            className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl"
            data-testid="hero-combo-title"
          >
            {active.name}
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            {active.description}
          </p>

          <div className="flex flex-wrap items-baseline gap-3 pt-1">
            <span className="font-display text-3xl font-extrabold text-[#FFB703]">
              {formatRub(active.price)}
            </span>
            {active.oldPrice && (
              <span className="text-base font-semibold text-[var(--text-muted)] line-through">
                {formatRub(active.oldPrice)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleQuickAdd(active)}
              data-testid="hero-combo-add-btn"
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[#FFB703] px-6 text-sm font-extrabold text-[#141414] shadow-lg shadow-amber-500/20 transition hover:bg-[#FCA311] active:scale-[0.98]"
            >
              {justAddedId === active.id ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Добавлено в корзину</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span>Добавить комбо в корзину</span>
                </>
              )}
            </button>

            <Link
              href="/ai-builder"
              className="inline-flex h-12 items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 text-sm font-bold transition hover:border-[#FFB703] hover:text-[#FFB703]"
            >
              <Sparkles className="h-4 w-4 text-[#FFB703]" />
              <span>AI-Конструктор комбо</span>
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-zinc-900">
            <Image
              src={active.imageUrl}
              alt={active.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover transition-transform duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          </div>

          {combos.length > 1 && (
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {combos.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Показать комбо ${c.name}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === safeIndex
                        ? "w-8 bg-[#FFB703]"
                        : "w-2 bg-[var(--border-subtle)] hover:bg-[var(--text-muted)]"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Предыдущее комбо"
                  data-testid="hero-prev-btn"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition hover:border-[#FFB703]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Следующее комбо"
                  data-testid="hero-next-btn"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition hover:border-[#FFB703]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
