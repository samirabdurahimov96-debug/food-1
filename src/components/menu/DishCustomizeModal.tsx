"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { X, Plus, Minus, AlertTriangle, Check } from "lucide-react";
import {
  ALLERGEN_LABELS,
  BADGE_META,
  type MenuItemDTO,
  type SelectedModifierSnapshot,
} from "@/types/domain";
import { formatRub, formatWeightOrVolume } from "@/lib/pricing";
import { useCart } from "@/components/providers/CartProvider";

interface DishCustomizeModalProps {
  item: MenuItemDTO | null;
  onClose: () => void;
}

export function DishCustomizeModal({ item, onClose }: DishCustomizeModalProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [singleSelection, setSingleSelection] = useState<
    Record<string, string>
  >({});
  const [multiSelection, setMultiSelection] = useState<
    Record<string, string[]>
  >({});

  useEffect(() => {
    if (!item) return;
    setQuantity(1);
    const singles: Record<string, string> = {};
    for (const group of item.modifierGroups) {
      if (group.type === "SINGLE") {
        const def =
          group.options.find((o) => o.isDefault) ||
          (group.required ? group.options[0] : undefined);
        if (def) {
          singles[group.id] = def.id;
        }
      }
    }
    setSingleSelection(singles);
    setMultiSelection({});
  }, [item]);

  const selectedModifiers = useMemo<SelectedModifierSnapshot[]>(() => {
    if (!item) return [];
    const list: SelectedModifierSnapshot[] = [];
    for (const group of item.modifierGroups) {
      if (group.type === "SINGLE") {
        const optId = singleSelection[group.id];
        const opt = group.options.find((o) => o.id === optId);
        if (opt) {
          list.push({
            id: opt.id,
            name: opt.name,
            priceDelta: opt.priceDelta,
            caloriesDelta: opt.caloriesDelta,
          });
        }
      } else {
        const optIds = multiSelection[group.id] ?? [];
        for (const optId of optIds) {
          const opt = group.options.find((o) => o.id === optId);
          if (opt) {
            list.push({
              id: opt.id,
              name: opt.name,
              priceDelta: opt.priceDelta,
              caloriesDelta: opt.caloriesDelta,
            });
          }
        }
      }
    }
    return list;
  }, [item, singleSelection, multiSelection]);

  if (!item) return null;

  const priceDelta = selectedModifiers.reduce((s, m) => s + m.priceDelta, 0);
  const caloriesDelta = selectedModifiers.reduce(
    (s, m) => s + (m.caloriesDelta ?? 0),
    0
  );
  const unitPrice = Math.max(0, item.price + priceDelta);
  const unitCalories = Math.max(0, item.calories + caloriesDelta);
  const totalPrice = unitPrice * quantity;

  const toggleMultiOption = (
    groupId: string,
    optionId: string,
    maxSelect: number | null
  ) => {
    setMultiSelection((prev) => {
      const current = prev[groupId] ?? [];
      if (current.includes(optionId)) {
        return {
          ...prev,
          [groupId]: current.filter((id) => id !== optionId),
        };
      }
      if (maxSelect && current.length >= maxSelect) {
        return {
          ...prev,
          [groupId]: [...current.slice(1), optionId],
        };
      }
      return {
        ...prev,
        [groupId]: [...current, optionId],
      };
    });
  };

  const handleConfirm = () => {
    addItem(item, selectedModifiers, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      data-testid="dish-customize-modal"
      onClick={onClose}
    >
      <div
        className="surface-card relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно"
          data-testid="modal-close-btn"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md transition hover:bg-[#FFB703] hover:text-[#141414]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="overflow-y-auto">
          <div className="relative aspect-[16/9] w-full bg-[#F8F8F6]">
            <Image
              src={item.imageUrl}
              alt={item.name}
              fill
              sizes="(max-width: 768px) 100vw, 672px"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {item.badges.map((badge) => {
                  const meta = BADGE_META[badge];
                  if (!meta) return null;
                  return (
                    <span
                      key={badge}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${meta.className}`}
                    >
                      {meta.label}
                    </span>
                  );
                })}
              </div>
              <span className="rounded-xl bg-black/70 px-3 py-1 text-xs font-semibold text-zinc-100">
                {formatWeightOrVolume(item.weightGrams, item.slug)} · {unitCalories} ккал
              </span>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div>
              <h2 className="font-display text-xl font-extrabold sm:text-2xl">
                {item.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                {item.description}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-center">
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Ккал</p>
                <p className="font-display text-sm font-bold">{unitCalories}</p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Белки</p>
                <p className="font-display text-sm font-bold">
                  {item.protein} г
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Жиры</p>
                <p className="font-display text-sm font-bold">{item.fat} г</p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Углеводы</p>
                <p className="font-display text-sm font-bold">{item.carbs} г</p>
              </div>
            </div>

            {item.allergens.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-muted)]">
                  <AlertTriangle className="h-3.5 w-3.5 text-[#FFB703]" />
                  Аллергены:
                </span>
                {item.allergens.map((a) => (
                  <span
                    key={a}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-medium"
                  >
                    {ALLERGEN_LABELS[a] ?? a}
                  </span>
                ))}
              </div>
            )}

            {item.modifierGroups.map((group) => (
              <div key={group.id} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold">
                    {group.name}
                  </h3>
                  <span className="text-xs text-[var(--text-muted)]">
                    {group.type === "SINGLE"
                      ? "Выберите 1 вариант"
                      : group.maxSelect
                      ? `До ${group.maxSelect} вариантов`
                      : "Можно несколько"}
                  </span>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {group.options.map((opt) => {
                    const active =
                      group.type === "SINGLE"
                        ? singleSelection[group.id] === opt.id
                        : (multiSelection[group.id] ?? []).includes(opt.id);

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`mod-opt-${opt.name}`}
                        onClick={() => {
                          if (group.type === "SINGLE") {
                            setSingleSelection((prev) => ({
                              ...prev,
                              [group.id]: opt.id,
                            }));
                          } else {
                            toggleMultiOption(
                              group.id,
                              opt.id,
                              group.maxSelect
                            );
                          }
                        }}
                        className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                          active
                            ? "border-[#FFB703] bg-[#FFB703]/15 text-[var(--text-primary)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[#FFB703]/60"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                              active
                                ? "border-[#FFB703] bg-[#FFB703] text-[#141414]"
                                : "border-[var(--text-muted)]"
                            }`}
                          >
                            {active && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                          <span>{opt.name}</span>
                        </span>
                        <span className="ml-2 shrink-0 font-bold text-[#FFB703]">
                          {opt.priceDelta > 0
                            ? `+${formatRub(opt.priceDelta)}`
                            : opt.priceDelta < 0
                            ? `${formatRub(opt.priceDelta)}`
                            : "0 сум"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-3 border-t p-4 sm:px-6"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-card)",
          }}
        >
          <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Уменьшить"
              className="flex h-9 w-9 items-center justify-center rounded-xl transition hover:bg-[var(--bg-card)]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-7 text-center font-display text-sm font-bold">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Увеличить"
              className="flex h-9 w-9 items-center justify-center rounded-xl transition hover:bg-[var(--bg-card)]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            data-testid="modal-add-to-cart-btn"
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#FFB703] px-6 text-sm font-extrabold text-[#141414] transition hover:bg-[#FCA311]"
          >
            <span>Добавить в корзину · {formatRub(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
