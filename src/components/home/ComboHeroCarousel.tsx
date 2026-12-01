"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Crown,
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
      className="poster-hero relative overflow-hidden p-5 sm:p-7"
      data-testid="hero-combo-carousel"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#DC2626]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#FFD000]/20 blur-3xl" />

      <div className="relative grid items-center gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD000] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#141414]">
              <Crown className="h-3.5 w-3.5 fill-[#141414]" />
              BONUSLAR · Комбо дня
            </span>
            {savings > 0 && (
              <span className="rounded-full bg-[#DC2626] px-3 py-1 text-xs font-extrabold text-white shadow">
                Выгода {formatRub(savings)}
              </span>
            )}
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-zinc-200">
              {active.weightGrams} г · {active.calories} ккал
            </span>
          </div>

          <h2
            className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
            data-testid="hero-combo-title"
          >
            {active.name}
          </h2>

          <p className="max-w-xl text-sm leading-relaxed text-zinc-300">
            {active.description}
          </p>

          <div className="flex flex-wrap items-baseline gap-3 pt-1">
            <span className="inline-block -skew-x-6 rounded-xl bg-[#FFD000] px-3.5 py-1 font-display text-2xl font-extrabold text-[#141414] shadow-md sm:text-3xl">
              <span className="inline-block skew-x-6">
                {formatRub(active.price)}
              </span>
            </span>
            {active.oldPrice && (
              <span className="text-base font-semibold text-zinc-400 line-through">
                {formatRub(active.oldPrice)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1.5">
            <button
              type="button"
              onClick={() => handleQuickAdd(active)}
              data-testid="hero-combo-add-btn"
              className="inline-flex h-11 items-center gap-2 rounded-2xl bg-[#DC2626] px-5 text-sm font-extrabold text-white shadow-lg shadow-red-950/40 transition hover:bg-[#b91c1c] active:scale-[0.98]"
            >
              {justAddedId === active.id ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Добавлено в корзину</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span>В корзину</span>
                </>
              )}
            </button>

            <Link
              href="/ai-builder"
              className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[#FFD000]/40 bg-white/10 px-4 text-sm font-bold text-[#FFD000] transition hover:bg-[#FFD000] hover:text-[#141414]"
            >
              <Sparkles className="h-4 w-4" />
              <span>AI-Конструктор комбо</span>
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-[#FFD000]/40 bg-[#F8F8F6]">
            <Image
              src={active.imageUrl}
              alt={active.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover transition-transform duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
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
                        ? "w-8 bg-[#FFD000]"
                        : "w-2 bg-white/25 hover:bg-white/50"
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
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:border-[#FFD000] hover:text-[#FFD000]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Следующее комбо"
                  data-testid="hero-next-btn"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:border-[#FFD000] hover:text-[#FFD000]"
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
