import type { DiscountTypeKind, FulfillmentKind } from "@/types/domain";

export const FREE_DELIVERY_THRESHOLD = 100000;
export const STANDARD_DELIVERY_FEE = 15000;
export const BONUS_MAX_SHARE = 0.3;
export const BONUS_CASHBACK_RATE = 0.05;

export function calculatePromoDiscount(
  subtotal: number,
  promo: {
    discountType: DiscountTypeKind;
    value: number;
    minOrderAmount: number;
    freeDelivery: boolean;
  } | null
): { discountAmount: number; freeDelivery: boolean; eligible: boolean } {
  if (!promo) {
    return { discountAmount: 0, freeDelivery: false, eligible: true };
  }
  if (subtotal < promo.minOrderAmount) {
    return { discountAmount: 0, freeDelivery: false, eligible: false };
  }

  let discountAmount = 0;
  if (promo.discountType === "PERCENT") {
    discountAmount = Math.round((subtotal * promo.value) / 100);
  } else {
    discountAmount = Math.min(subtotal, promo.value);
  }

  return {
    discountAmount: Math.max(0, Math.min(subtotal, discountAmount)),
    freeDelivery: promo.freeDelivery,
    eligible: true,
  };
}

export function calculateOrderTotals(input: {
  subtotal: number;
  fulfillment: FulfillmentKind;
  discountAmount: number;
  freeDeliveryByPromo: boolean;
  requestedBonus: number;
  availableUserBonus: number;
  isAuthenticated: boolean;
}) {
  const afterPromo = Math.max(0, input.subtotal - input.discountAmount);

  let deliveryFee = 0;
  if (input.fulfillment === "DELIVERY") {
    const isFree =
      input.freeDeliveryByPromo || afterPromo >= FREE_DELIVERY_THRESHOLD;
    deliveryFee = isFree ? 0 : STANDARD_DELIVERY_FEE;
  }

  const maxBonusByOrder = Math.floor(afterPromo * BONUS_MAX_SHARE);
  const bonusUsed = input.isAuthenticated
    ? Math.max(
        0,
        Math.min(
          input.requestedBonus,
          input.availableUserBonus,
          maxBonusByOrder
        )
      )
    : 0;

  const total = Math.max(0, afterPromo + deliveryFee - bonusUsed);
  const bonusEarned = input.isAuthenticated
    ? Math.max(0, Math.round(total * BONUS_CASHBACK_RATE))
    : 0;

  return {
    subtotal: input.subtotal,
    discountAmount: input.discountAmount,
    deliveryFee,
    bonusUsed,
    bonusEarned,
    total,
  };
}

export function formatRub(amount: number): string {
  return `${new Intl.NumberFormat("ru-RU").format(Math.round(amount))} сум`;
}

export const formatSum = formatRub;

export function formatWeightOrVolume(weightGrams: number, slug?: string): string {
  if (slug?.startsWith("drink-")) {
    return weightGrams >= 1000
      ? `${weightGrams / 1000} л`
      : `${weightGrams} мл`;
  }
  return `${weightGrams} г`;
}

export function buildCartItemKey(
  menuItemId: string,
  modifierIds: string[]
): string {
  const sorted = [...modifierIds].sort().join(",");
  return `${menuItemId}::${sorted}`;
}
