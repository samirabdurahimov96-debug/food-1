export type RoleType = "CLIENT" | "ADMIN";
export type ModifierTypeKind = "SINGLE" | "MULTIPLE";
export type DiscountTypeKind = "PERCENT" | "FIXED";
export type FulfillmentKind = "DELIVERY" | "PICKUP" | "DINE_IN";
export type OrderStatusKind =
  | "RECEIVED"
  | "PREPARING"
  | "READY"
  | "ON_THE_WAY"
  | "COMPLETED"
  | "CANCELLED";
export type OrderSourceKind = "WEB" | "KIOSK" | "AI_BUILDER";

export interface ModifierOptionDTO {
  id: string;
  name: string;
  priceDelta: number;
  caloriesDelta: number;
  isDefault: boolean;
}

export interface ModifierGroupDTO {
  id: string;
  name: string;
  type: ModifierTypeKind;
  required: boolean;
  maxSelect: number | null;
  options: ModifierOptionDTO[];
}

export interface CategoryDTO {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
}

export interface MenuItemDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  oldPrice: number | null;
  weightGrams: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  imageUrl: string;
  badges: string[];
  allergens: string[];
  isAvailable: boolean;
  isCombo: boolean;
  isUpsell: boolean;
  sortOrder: number;
  categoryId: string;
  category: CategoryDTO;
  modifierGroups: ModifierGroupDTO[];
}

export interface UserDTO {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: RoleType;
  bonusPoints: number;
  createdAt?: string;
}

export interface SelectedModifierSnapshot {
  id: string;
  name: string;
  priceDelta: number;
  caloriesDelta?: number;
}

export interface CartItem {
  key: string;
  menuItemId: string;
  slug: string;
  name: string;
  imageUrl: string;
  basePrice: number;
  unitPrice: number;
  calories: number;
  quantity: number;
  modifiers: SelectedModifierSnapshot[];
}

export interface AppliedPromo {
  code: string;
  description: string;
  discountType: DiscountTypeKind;
  value: number;
  freeDelivery: boolean;
  discountAmount: number;
}

export interface OrderItemDTO {
  id: string;
  menuItemId: string | null;
  nameSnapshot: string;
  imageSnapshot: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  modifiersJson: SelectedModifierSnapshot[];
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  queueCode: string;
  source: OrderSourceKind;
  fulfillment: FulfillmentKind;
  status: OrderStatusKind;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string | null;
  comment: string | null;
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  bonusUsed: number;
  bonusEarned: number;
  total: number;
  promoCode: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItemDTO[];
}

export interface AiBuilderItemDTO {
  menuItemId: string;
  slug: string;
  name: string;
  imageUrl: string;
  categoryName: string;
  quantity: number;
  basePrice: number;
  unitPrice: number;
  totalPrice: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  modifiers: SelectedModifierSnapshot[];
  reason: string;
}

export interface AiComboResultDTO {
  comboTitle: string;
  chefPitch: string;
  items: AiBuilderItemDTO[];
  nutritionSummary: {
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
  };
  regularPrice: number;
  comboPrice: number;
  savings: number;
  modelUsed: string;
}

export const BADGE_META: Record<
  string,
  { label: string; className: string }
> = {
  HIT: { label: "Хит", className: "bg-amber-400 text-zinc-950" },
  SPICY: { label: "Острое", className: "bg-orange-600 text-white" },
  NEW: { label: "Новинка", className: "bg-sky-500 text-white" },
  VEGAN: { label: "Веган", className: "bg-emerald-600 text-white" },
  COMBO: { label: "Комбо", className: "bg-amber-500/20 text-amber-400 border border-amber-400/40" },
};

export const ALLERGEN_LABELS: Record<string, string> = {
  gluten: "Глютен",
  dairy: "Молочные продукты",
  mustard: "Горчица",
  sesame: "Кунжут",
  soy: "Соя",
  spicy: "Острое / Чили",
  nuts: "Орехи",
  meat: "Мясо / Бекон",
};

export const ORDER_STATUS_LABELS: Record<OrderStatusKind, string> = {
  RECEIVED: "Принят",
  PREPARING: "Готовится",
  READY: "Готов к выдаче",
  ON_THE_WAY: "В пути",
  COMPLETED: "Выдан",
  CANCELLED: "Отменён",
};

export const FULFILLMENT_LABELS: Record<FulfillmentKind, string> = {
  DELIVERY: "Доставка",
  PICKUP: "Самовывоз",
  DINE_IN: "В зале",
};
