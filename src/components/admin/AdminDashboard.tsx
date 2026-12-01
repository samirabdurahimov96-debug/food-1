"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  SlidersHorizontal,
  Plus,
  Trash2,
  ChefHat,
  Tv,
  Ban,
  CheckCircle2,
  TrendingUp,
  ShoppingBag,
  Flame,
  Pencil,
  Save,
  X,
} from "lucide-react";
import type { CategoryDTO, MenuItemDTO } from "@/types/domain";
import { formatRub } from "@/lib/pricing";

const DISH_IMAGES = [
  { label: "Смэш-бургер", value: "/images/dishes/burger-mustard-smash.jpg" },
  { label: "Стейкхаус BBQ", value: "/images/dishes/burger-smoke-bbq.jpg" },
  { label: "Трюфель бургер", value: "/images/dishes/burger-truffle-melt.jpg" },
  { label: "Шаурма гриль", value: "/images/dishes/shawarma-ember.jpg" },
  { label: "Веган фалафель", value: "/images/dishes/shawarma-falafel-vegan.jpg" },
  { label: "Хот-дог Берлин", value: "/images/dishes/hotdog-berlin-grill.jpg" },
  { label: "Хот-дог Чили", value: "/images/dishes/hotdog-chili-cheese.jpg" },
  { label: "Фри трюфель", value: "/images/dishes/fries-truffle-parmesan.jpg" },
  { label: "Coca-Cola 0.5 л", value: "/images/dishes/drink-cola-smoke.jpg" },
  { label: "Coca-Cola 1 л", value: "/images/dishes/drink-cola-1l.jpg" },
];

interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  activeOrdersCount: number;
  stopListCount: number;
}

interface AdminDashboardProps {
  categories: CategoryDTO[];
  initialItems: MenuItemDTO[];
  initialStats: AdminStats;
}

export function AdminDashboard({
  categories,
  initialItems,
  initialStats,
}: AdminDashboardProps) {
  const [items, setItems] = useState<MenuItemDTO[]>(initialItems);
  const [stats, setStats] = useState<AdminStats>(initialStats);
  const [showCreate, setShowCreate] = useState(false);

  // Create form
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(28000);
  const [weightGrams, setWeightGrams] = useState(320);
  const [calories, setCalories] = useState(650);
  const [protein, setProtein] = useState(28);
  const [fat, setFat] = useState(32);
  const [carbs, setCarbs] = useState(48);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [imageUrl, setImageUrl] = useState(DISH_IMAGES[0].value);
  const [badges, setBadges] = useState<string[]>(["NEW"]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Inline edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState(0);

  const toggleStopList = async (item: MenuItemDTO) => {
    const nextAvailable = !item.isAvailable;
    const res = await fetch(`/api/admin/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: nextAvailable }),
    });
    if (res.ok) {
      const data = (await res.json()) as { item: MenuItemDTO };
      setItems((prev) => {
        const nextList = prev.map((x) => (x.id === item.id ? data.item : x));
        setStats((s) => ({
          ...s,
          stopListCount: nextList.filter((i) => !i.isAvailable).length,
        }));
        return nextList;
      });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          weightGrams: Number(weightGrams),
          calories: Number(calories),
          protein: Number(protein),
          fat: Number(fat),
          carbs: Number(carbs),
          categoryId,
          imageUrl,
          badges,
          allergens: [],
          isAvailable: true,
        }),
      });
      const data = (await res.json()) as { item?: MenuItemDTO; error?: string };
      if (!res.ok || !data.item) {
        setError(data.error || "Ошибка создания позиции");
        return;
      }
      setItems((prev) => [data.item!, ...prev]);
      setName("");
      setDescription("");
      setShowCreate(false);
    } catch {
      setError("Ошибка соединения с сервером");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: MenuItemDTO) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditPrice(item.price);
  };

  const saveEdit = async (id: string) => {
    const res = await fetch(`/api/admin/menu/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, price: Number(editPrice) }),
    });
    if (res.ok) {
      const data = (await res.json()) as { item: MenuItemDTO };
      setItems((prev) => prev.map((x) => (x.id === id ? data.item : x)));
      setEditingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/menu/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => {
        const nextList = prev.filter((x) => x.id !== id);
        setStats((s) => ({
          ...s,
          stopListCount: nextList.filter((i) => !i.isAvailable).length,
        }));
        return nextList;
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFB703] text-[#141414]">
            <SlidersHorizontal className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
              Админ-панель EMBER YARD
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Управление меню, стоп-листом и контроль заказов
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/kds"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 text-xs font-bold hover:border-[#FFB703]"
          >
            <ChefHat className="h-4 w-4 text-[#FFB703]" />
            <span>Кухня KDS</span>
          </Link>
          <Link
            href="/queue"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 text-xs font-bold hover:border-[#FFB703]"
          >
            <Tv className="h-4 w-4 text-[#FFB703]" />
            <span>Табло очереди</span>
          </Link>
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            data-testid="admin-toggle-create-btn"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FFB703] px-4 text-xs font-extrabold text-[#141414]"
          >
            <Plus className="h-4 w-4" />
            <span>Новое блюдо</span>
          </button>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Общая выручка</span>
            <TrendingUp className="h-4 w-4 text-[#FFB703]" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-[#FFB703]">
            {formatRub(stats.totalRevenue)}
          </p>
        </div>
        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Всего заказов</span>
            <ShoppingBag className="h-4 w-4 text-[#FFB703]" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold">
            {stats.totalOrders}
          </p>
        </div>
        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>В работе на кухне</span>
            <Flame className="h-4 w-4 text-[#FF5A1F]" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold">
            {stats.activeOrdersCount}
          </p>
        </div>
        <div className="surface-card p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Позиций в стоп-листе</span>
            <Ban className="h-4 w-4 text-red-400" />
          </div>
          <p
            data-testid="admin-stoplist-count"
            className="font-display mt-2 text-2xl font-extrabold"
          >
            {stats.stopListCount}
          </p>
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          data-testid="admin-create-form"
          className="surface-card mb-8 space-y-4 p-6"
        >
          <h2 className="font-display text-lg font-extrabold">
            Добавить позицию в меню
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                Название
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Двойной Чили Смэш"
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[#FFB703]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                Категория
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[#FFB703]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                Изображение
              </label>
              <select
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[#FFB703]"
              >
                {DISH_IMAGES.map((img) => (
                  <option key={img.value} value={img.value}>
                    {img.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                Цена (сум)
              </label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[#FFB703]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                Вес (г)
              </label>
              <input
                type="number"
                required
                value={weightGrams}
                onChange={(e) => setWeightGrams(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[#FFB703]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                Ккал
              </label>
              <input
                type="number"
                required
                value={calories}
                onChange={(e) => setCalories(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[#FFB703]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                Белки (г)
              </label>
              <input
                type="number"
                required
                value={protein}
                onChange={(e) => setProtein(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[#FFB703]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                Жиры (г)
              </label>
              <input
                type="number"
                required
                value={fat}
                onChange={(e) => setFat(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[#FFB703]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
                Углеводы (г)
              </label>
              <input
                type="number"
                required
                value={carbs}
                onChange={(e) => setCarbs(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm outline-none focus:border-[#FFB703]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--text-muted)]">
              Описание блюда
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Сочная говядина на углях, двойной чеддер..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm outline-none focus:border-[#FFB703]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {["HIT", "SPICY", "NEW", "VEGAN"].map((b) => {
              const active = badges.includes(b);
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() =>
                    setBadges((prev) =>
                      prev.includes(b)
                        ? prev.filter((x) => x !== b)
                        : [...prev, b]
                    )
                  }
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    active
                      ? "bg-[#FFB703] text-[#141414]"
                      : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                  }`}
                >
                  {b}
                </button>
              );
            })}
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-400">{error}</p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="h-10 rounded-xl border border-[var(--border-subtle)] px-4 text-xs font-bold"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-xl bg-[#FFB703] px-5 text-xs font-extrabold text-[#141414]"
            >
              {saving ? "Сохранение..." : "Создать позицию"}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            data-testid={`admin-item-${item.slug}`}
            className={`surface-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between ${
              !item.isAvailable ? "opacity-75" : ""
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-900">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div>
                {editingId === item.id ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 text-xs font-bold"
                    />
                    <input
                      type="number"
                      value={editPrice}
                      onChange={(e) => setEditPrice(Number(e.target.value))}
                      className="h-8 w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 text-xs font-bold"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-sm font-extrabold">
                        {item.name}
                      </h3>
                      <span className="rounded-lg bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
                        {item.category.name}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {formatRub(item.price)} · {item.weightGrams} г ·{" "}
                      {item.calories} ккал
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void toggleStopList(item)}
                data-testid={`stoplist-toggle-${item.slug}`}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold transition ${
                  item.isAvailable
                    ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25"
                    : "border border-red-500/40 bg-red-500/15 text-red-400 hover:bg-red-500/25"
                }`}
              >
                {item.isAvailable ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>В наличии</span>
                  </>
                ) : (
                  <>
                    <Ban className="h-3.5 w-3.5" />
                    <span>В стоп-листе</span>
                  </>
                )}
              </button>

              {editingId === item.id ? (
                <>
                  <button
                    type="button"
                    onClick={() => void saveEdit(item.id)}
                    aria-label="Сохранить"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFB703] text-[#141414]"
                  >
                    <Save className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    aria-label="Отменить"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  aria-label="Редактировать"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[#FFB703]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => void handleDelete(item.id)}
                aria-label="Удалить блюдо"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-red-400 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
