"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Flame,
  Zap,
  Leaf,
  Users,
  Utensils,
  ArrowRight,
  ArrowLeft,
  Check,
  ShoppingBag,
  RotateCcw,
  Loader2,
} from "lucide-react";
import type { AiComboResultDTO } from "@/types/domain";
import { formatRub } from "@/lib/pricing";
import { useCart } from "@/components/providers/CartProvider";

type Mood = "hearty" | "quick" | "spicy" | "light" | "party";
type MacroFocus = "balanced" | "high_protein" | "max_taste";

const MOODS: {
  id: Mood;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "hearty",
    title: "Сытный ужин на гриле",
    desc: "Сочный смэш-бургер или большая шаурма с гарниром",
    icon: Utensils,
  },
  {
    id: "quick",
    title: "Быстрый перекус",
    desc: "Удобно съесть на ходу без лишней тяжести",
    icon: Zap,
  },
  {
    id: "spicy",
    title: "Острый вызов",
    desc: "Халапеньо, соус чили и дымный гриль",
    icon: Flame,
  },
  {
    id: "light",
    title: "Лёгкий баланс",
    desc: "Фалафель, свежие овощи или умеренный калораж",
    icon: Leaf,
  },
  {
    id: "party",
    title: "Для компании",
    desc: "Разные вкусы, чтобы разделить с друзьями",
    icon: Users,
  },
];

const MACRO_OPTIONS: { id: MacroFocus; label: string; hint: string }[] = [
  { id: "balanced", label: "Сбалансированно", hint: "Оптимальное БЖУ" },
  { id: "high_protein", label: "Максимум белка", hint: "Больше мяса и энергии" },
  { id: "max_taste", label: "Максимум вкуса", hint: "Соусы, сыр и хруст" },
];

const ALLERGEN_OPTIONS = [
  { id: "spicy", label: "Без острого" },
  { id: "gluten", label: "Без глютена" },
  { id: "dairy", label: "Без молочных продуктов" },
  { id: "mustard", label: "Без горчицы" },
  { id: "meat", label: "Веган / без мяса" },
];

export function AiBuilderWizard() {
  const router = useRouter();
  const { addComboFromAi } = useCart();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [mood, setMood] = useState<Mood>("hearty");
  const [targetCalories, setTargetCalories] = useState(1000);
  const [macroFocus, setMacroFocus] = useState<MacroFocus>("balanced");
  const [budget, setBudget] = useState(75000);
  const [allergens, setAllergens] = useState<string[]>([]);
  const [customPrompt, setCustomPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiComboResultDTO | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);

  const toggleAllergen = (id: string) => {
    setAllergens((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const handleGenerate = async () => {
    setError(null);
    setLoading(true);
    setAddedToCart(false);
    try {
      const res = await fetch("/api/ai/builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood,
          targetCalories,
          macroFocus,
          allergens,
          budget,
          customPrompt,
        }),
      });
      const data = (await res.json()) as {
        combo?: AiComboResultDTO;
        error?: string;
      };
      if (!res.ok || !data.combo) {
        setError(data.error || "Не удалось подобрать комбо. Попробуйте ещё раз.");
        return;
      }
      setResult(data.combo);
      setStep(4);
    } catch {
      setError("Ошибка соединения с сервером AI-Конструктора");
    } finally {
      setLoading(false);
    }
  };

  const handleAddComboToCart = () => {
    if (!result) return;
    addComboFromAi(result);
    setAddedToCart(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-8 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#FFB703]/40 bg-[#FFB703]/15 px-3.5 py-1 text-xs font-extrabold text-[#FFB703]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>AI-Конструктор на базе Gemini 3.1 Flash-Lite</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Соберите персональное комбо с AI-шефом
        </h1>
        <p className="max-w-2xl text-sm text-[var(--text-muted)]">
          Укажите настроение, целевое КБЖУ, бюджет и ограничения — мы подберём
          реальные блюда из наличия, настроим модификаторы и дадим скидку 10%.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-4 gap-2">
        {[
          { num: 1, label: "Настроение" },
          { num: 2, label: "КБЖУ и бюджет" },
          { num: 3, label: "Аллергены" },
          { num: 4, label: "AI-Комбо" },
        ].map((s) => (
          <div
            key={s.num}
            className={`rounded-2xl border px-3 py-2.5 text-center text-xs font-bold transition ${
              step === s.num
                ? "border-[#FFB703] bg-[#FFB703] text-[#141414]"
                : step > s.num
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)]"
            }`}
          >
            <span className="block text-[10px] opacity-80">Шаг {s.num}</span>
            <span className="truncate block">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="surface-card p-6 sm:p-8">
        {step === 1 && (
          <div className="space-y-6" data-testid="ai-step-1">
            <div>
              <h2 className="font-display text-xl font-extrabold">
                Какое у вас настроение сейчас?
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Выберите формат, от которого оттолкнуться нашему AI-шефу
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {MOODS.map((m) => {
                const Icon = m.icon;
                const active = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`ai-mood-${m.id}`}
                    onClick={() => setMood(m.id)}
                    className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-[#FFB703] bg-[#FFB703]/15"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[#FFB703]/60"
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        active
                          ? "bg-[#FFB703] text-[#141414]"
                          : "bg-[var(--bg-card)] text-[#FFB703]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-display text-sm font-bold">
                        {m.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {m.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                data-testid="ai-next-1"
                className="inline-flex h-11 items-center gap-2 rounded-2xl bg-[#FFB703] px-6 text-sm font-extrabold text-[#141414] transition hover:bg-[#FCA311]"
              >
                <span>Далее: КБЖУ и бюджет</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6" data-testid="ai-step-2">
            <div>
              <h2 className="font-display text-xl font-extrabold">
                Настройте КБЖУ и бюджет
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Gemini 3.1 Flash-Lite подберёт блюда в этих рамках
              </p>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                <div className="mb-2 flex items-center justify-between text-sm font-bold">
                  <span>Целевая калорийность</span>
                  <span className="font-display text-[#FFB703]">
                    ~{targetCalories} ккал
                  </span>
                </div>
                <input
                  type="range"
                  min={450}
                  max={2200}
                  step={50}
                  value={targetCalories}
                  onChange={(e) => setTargetCalories(Number(e.target.value))}
                  data-testid="ai-calories-slider"
                  className="w-full accent-[#FFB703]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[var(--text-muted)]">
                  <span>450 ккал (лёгкий)</span>
                  <span>1200 ккал (сытный)</span>
                  <span>2200 ккал (компания)</span>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                <div className="mb-2 flex items-center justify-between text-sm font-bold">
                  <span>Максимальный бюджет</span>
                  <span className="font-display text-[#FFB703]">
                    до {formatRub(budget)}
                  </span>
                </div>
                <input
                  type="range"
                  min={30000}
                  max={200000}
                  step={5000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  data-testid="ai-budget-slider"
                  className="w-full accent-[#FFB703]"
                />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3">
                {MACRO_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`ai-macro-${opt.id}`}
                    onClick={() => setMacroFocus(opt.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      macroFocus === opt.id
                        ? "border-[#FFB703] bg-[#FFB703]/15"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                    }`}
                  >
                    <p className="font-display text-sm font-bold">
                      {opt.label}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {opt.hint}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 text-sm font-bold"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Назад</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                data-testid="ai-next-2"
                className="inline-flex h-11 items-center gap-2 rounded-2xl bg-[#FFB703] px-6 text-sm font-extrabold text-[#141414] hover:bg-[#FCA311]"
              >
                <span>Далее: Аллергены</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6" data-testid="ai-step-3">
            <div>
              <h2 className="font-display text-xl font-extrabold">
                Аллергены и особые пожелания
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Отметьте всё, что нужно исключить — мы отфильтруем меню до и
                после ответа модели
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {ALLERGEN_OPTIONS.map((opt) => {
                const active = allergens.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`ai-allergen-${opt.id}`}
                    onClick={() => toggleAllergen(opt.id)}
                    className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition ${
                      active
                        ? "border-[#FFB703] bg-[#FFB703] text-[#141414]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[#FFB703]/60"
                    }`}
                  >
                    {active && <Check className="h-4 w-4 stroke-[2.5]" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)]">
                Пожелание шефу в свободной форме (необязательно)
              </label>
              <textarea
                rows={3}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Например: хочу сырный соус, хрустящий картофель и освежающий напиток..."
                data-testid="ai-custom-prompt"
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-sm outline-none focus:border-[#FFB703]"
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs font-semibold text-red-400">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={loading}
                className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 text-sm font-bold"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Назад</span>
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={loading}
                data-testid="ai-generate-btn"
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[#FFB703] px-6 text-sm font-extrabold text-[#141414] shadow-lg shadow-amber-500/20 transition hover:bg-[#FCA311] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Gemini 3.1 Flash-Lite собирает комбо...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Собрать комбо с AI</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {step === 4 && result && (
          <div className="space-y-6" data-testid="ai-result-card">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <span
                  data-testid="ai-model-badge"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFB703]/15 px-3 py-1 text-[11px] font-extrabold text-[#FFB703]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Собрано моделью: {result.modelUsed}
                </span>
                <h2
                  className="font-display mt-2 text-2xl font-extrabold"
                  data-testid="ai-combo-title"
                >
                  {result.comboTitle}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  {result.chefPitch}
                </p>
              </div>

              <div className="rounded-2xl border border-[#FFB703]/40 bg-[#FFB703]/10 px-4 py-3 text-right">
                <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">
                  Цена AI-комбо
                </p>
                <p
                  className="font-display text-2xl font-extrabold text-[#FFB703]"
                  data-testid="ai-combo-price"
                >
                  {formatRub(result.comboPrice)}
                </p>
                {result.savings > 0 && (
                  <p className="text-xs font-semibold text-emerald-500">
                    Экономия {formatRub(result.savings)} (−10%)
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-center">
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Калории</p>
                <p className="font-display text-base font-extrabold">
                  {result.nutritionSummary.calories} ккал
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Белки</p>
                <p className="font-display text-base font-extrabold">
                  {result.nutritionSummary.protein} г
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Жиры</p>
                <p className="font-display text-base font-extrabold">
                  {result.nutritionSummary.fat} г
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[var(--text-muted)]">Углеводы</p>
                <p className="font-display text-base font-extrabold">
                  {result.nutritionSummary.carbs} г
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {result.items.map((item) => (
                <div
                  key={item.menuItemId}
                  data-testid={`ai-item-${item.slug}`}
                  className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-900">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-base font-bold">
                        {item.name} × {item.quantity}
                      </p>
                      <span className="font-display text-sm font-extrabold text-[#FFB703]">
                        {formatRub(item.totalPrice)}
                      </span>
                    </div>
                    {item.modifiers.length > 0 && (
                      <p className="mt-0.5 text-xs font-medium text-[#FFB703]">
                        Модификаторы:{" "}
                        {item.modifiers.map((m) => m.name).join(" · ")}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {item.reason}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 text-sm font-bold"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Настроить заново</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                {addedToCart ? (
                  <button
                    type="button"
                    onClick={() => router.push("/checkout")}
                    data-testid="ai-go-checkout-btn"
                    className="inline-flex h-12 items-center gap-2 rounded-2xl bg-emerald-500 px-6 text-sm font-extrabold text-white transition hover:bg-emerald-400"
                  >
                    <Check className="h-4 w-4" />
                    <span>Перейти к оформлению заказа</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleAddComboToCart}
                    data-testid="ai-add-combo-btn"
                    className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[#FFB703] px-6 text-sm font-extrabold text-[#141414] shadow-lg shadow-amber-500/20 transition hover:bg-[#FCA311]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>
                      Добавить всё комбо в корзину · {formatRub(result.comboPrice)}
                    </span>
                  </button>
                )}

                <Link
                  href="/"
                  className="inline-flex h-12 items-center rounded-2xl border border-[var(--border-subtle)] px-4 text-xs font-bold hover:border-[#FFB703]"
                >
                  В меню
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
