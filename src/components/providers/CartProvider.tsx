"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  AiComboResultDTO,
  AppliedPromo,
  CartItem,
  MenuItemDTO,
  OrderDTO,
  SelectedModifierSnapshot,
} from "@/types/domain";
import { buildCartItemKey } from "@/lib/pricing";

const STORAGE_KEY = "ember-yard-cart-v1";

interface PersistedCartState {
  items: CartItem[];
  promo: AppliedPromo | null;
  useBonusPoints: number;
  isAiComboCart: boolean;
}

interface CartContextValue {
  items: CartItem[];
  promo: AppliedPromo | null;
  useBonusPoints: number;
  isAiComboCart: boolean;
  hydrated: boolean;
  totalItemsCount: number;
  subtotal: number;
  pulseTick: number;
  addItem: (
    item: MenuItemDTO,
    modifiers?: SelectedModifierSnapshot[],
    quantity?: number
  ) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  setPromo: (promo: AppliedPromo | null) => void;
  setUseBonusPoints: (points: number) => void;
  addComboFromAi: (combo: AiComboResultDTO) => void;
  replaceCartFromOrder: (order: OrderDTO) => void;
  getMenuItemQuantity: (menuItemId: string) => number;
  incrementMenuItem: (menuItem: MenuItemDTO) => void;
  decrementMenuItem: (menuItemId: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function getDefaultModifiersForMenuItem(
  menuItem: MenuItemDTO
): SelectedModifierSnapshot[] {
  const defaults: SelectedModifierSnapshot[] = [];
  for (const group of menuItem.modifierGroups) {
    if (group.type === "SINGLE") {
      const def =
        group.options.find((o) => o.isDefault) ||
        (group.required ? group.options[0] : undefined);
      if (def) {
        defaults.push({
          id: def.id,
          name: def.name,
          priceDelta: def.priceDelta,
          caloriesDelta: def.caloriesDelta,
        });
      }
    }
  }
  return defaults;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promo, setPromo] = useState<AppliedPromo | null>(null);
  const [useBonusPoints, setUseBonusPoints] = useState(0);
  const [isAiComboCart, setIsAiComboCart] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [pulseTick, setPulseTick] = useState(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedCartState;
        if (Array.isArray(parsed.items)) {
          setItems(parsed.items);
        }
        setPromo(parsed.promo ?? null);
        setUseBonusPoints(parsed.useBonusPoints ?? 0);
        setIsAiComboCart(Boolean(parsed.isAiComboCart));
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const state: PersistedCartState = {
      items,
      promo,
      useBonusPoints,
      isAiComboCart,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [items, promo, useBonusPoints, isAiComboCart, hydrated]);

  const bumpPulse = useCallback(() => {
    setPulseTick((t) => t + 1);
  }, []);

  const addItem = useCallback(
    (
      menuItem: MenuItemDTO,
      modifiers?: SelectedModifierSnapshot[],
      quantity = 1
    ) => {
      const resolvedModifiers =
        modifiers ?? getDefaultModifiersForMenuItem(menuItem);
      const modifierIds = resolvedModifiers.map((m) => m.id);
      const key = buildCartItemKey(menuItem.id, modifierIds);
      const priceDelta = resolvedModifiers.reduce(
        (sum, m) => sum + m.priceDelta,
        0
      );
      const calDelta = resolvedModifiers.reduce(
        (sum, m) => sum + (m.caloriesDelta ?? 0),
        0
      );
      const unitPrice = Math.max(0, menuItem.price + priceDelta);
      const calories = Math.max(0, menuItem.calories + calDelta);

      setItems((prev) => {
        const existingIdx = prev.findIndex((i) => i.key === key);
        if (existingIdx >= 0) {
          return prev.map((entry, idx) =>
            idx === existingIdx
              ? { ...entry, quantity: entry.quantity + quantity }
              : entry
          );
        }
        return [
          ...prev,
          {
            key,
            menuItemId: menuItem.id,
            slug: menuItem.slug,
            name: menuItem.name,
            imageUrl: menuItem.imageUrl,
            basePrice: menuItem.price,
            unitPrice,
            calories,
            quantity,
            modifiers: resolvedModifiers,
          },
        ];
      });
      bumpPulse();
    },
    [bumpPulse]
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromo(null);
    setUseBonusPoints(0);
    setIsAiComboCart(false);
  }, []);

  const addComboFromAi = useCallback(
    (combo: AiComboResultDTO) => {
      setItems((prev) => {
        const next = [...prev];
        for (const aiItem of combo.items) {
          const key = buildCartItemKey(
            aiItem.menuItemId,
            aiItem.modifiers.map((m) => m.id)
          );
          const idx = next.findIndex((x) => x.key === key);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              quantity: next[idx].quantity + aiItem.quantity,
            };
          } else {
            next.push({
              key,
              menuItemId: aiItem.menuItemId,
              slug: aiItem.slug,
              name: aiItem.name,
              imageUrl: aiItem.imageUrl,
              basePrice: aiItem.basePrice,
              unitPrice: aiItem.unitPrice,
              calories: Math.round(aiItem.calories / aiItem.quantity),
              quantity: aiItem.quantity,
              modifiers: aiItem.modifiers,
            });
          }
        }
        return next;
      });
      setIsAiComboCart(true);
      bumpPulse();
    },
    [bumpPulse]
  );

  const replaceCartFromOrder = useCallback(
    (order: OrderDTO) => {
      const rebuilt: CartItem[] = [];
      for (const line of order.items) {
        if (!line.menuItemId) continue;
        const mods = line.modifiersJson ?? [];
        const key = buildCartItemKey(
          line.menuItemId,
          mods.map((m) => m.id)
        );
        rebuilt.push({
          key,
          menuItemId: line.menuItemId,
          slug: line.menuItemId,
          name: line.nameSnapshot,
          imageUrl: line.imageSnapshot,
          basePrice: line.unitPrice,
          unitPrice: line.unitPrice,
          calories: 500,
          quantity: line.quantity,
          modifiers: mods,
        });
      }
      setItems(rebuilt);
      setPromo(null);
      setUseBonusPoints(0);
      setIsAiComboCart(false);
      bumpPulse();
    },
    [bumpPulse]
  );

  const getMenuItemQuantity = useCallback(
    (menuItemId: string) => {
      return items
        .filter((i) => i.menuItemId === menuItemId)
        .reduce((sum, i) => sum + i.quantity, 0);
    },
    [items]
  );

  const incrementMenuItem = useCallback(
    (menuItem: MenuItemDTO) => {
      addItem(menuItem);
    },
    [addItem]
  );

  const decrementMenuItem = useCallback((menuItemId: string) => {
    setItems((prev) => {
      const revIdx = [...prev]
        .reverse()
        .findIndex((i) => i.menuItemId === menuItemId);
      if (revIdx === -1) return prev;
      const targetIdx = prev.length - 1 - revIdx;
      const updated = prev
        .map((item, idx) =>
          idx === targetIdx ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0);
      return updated;
    });
  }, []);

  const totalItemsCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        promo,
        useBonusPoints,
        isAiComboCart,
        hydrated,
        totalItemsCount,
        subtotal,
        pulseTick,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        setPromo,
        setUseBonusPoints,
        addComboFromAi,
        replaceCartFromOrder,
        getMenuItemQuantity,
        incrementMenuItem,
        decrementMenuItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
