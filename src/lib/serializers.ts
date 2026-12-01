import type {
  Category,
  MenuItem,
  ModifierGroup,
  ModifierOption,
  Order,
  OrderItem,
} from "@prisma/client";
import type {
  CategoryDTO,
  MenuItemDTO,
  OrderDTO,
  SelectedModifierSnapshot,
} from "@/types/domain";

export type MenuItemWithRelations = MenuItem & {
  category: Category;
  modifierGroups: (ModifierGroup & {
    options: ModifierOption[];
  })[];
};

export type OrderWithItems = Order & {
  items: OrderItem[];
};

export const DISH_IMAGE_VERSION = "uzum-v3";

export function versionedImageUrl(url: string): string {
  if (url.startsWith("/images/dishes/") && !url.includes("?v=")) {
    return `${url}?v=${DISH_IMAGE_VERSION}`;
  }
  return url;
}

export function serializeCategory(cat: Category): CategoryDTO {
  return {
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    description: cat.description,
    sortOrder: cat.sortOrder,
  };
}

export function serializeMenuItem(item: MenuItemWithRelations): MenuItemDTO {
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    description: item.description,
    price: item.price,
    oldPrice: item.oldPrice,
    weightGrams: item.weightGrams,
    calories: item.calories,
    protein: item.protein,
    fat: item.fat,
    carbs: item.carbs,
    imageUrl: versionedImageUrl(item.imageUrl),
    badges: item.badges,
    allergens: item.allergens,
    isAvailable: item.isAvailable,
    isCombo: item.isCombo,
    isUpsell: item.isUpsell,
    sortOrder: item.sortOrder,
    categoryId: item.categoryId,
    category: serializeCategory(item.category),
    modifierGroups: item.modifierGroups.map((g) => ({
      id: g.id,
      name: g.name,
      type: g.type,
      required: g.required,
      maxSelect: g.maxSelect,
      options: g.options.map((o) => ({
        id: o.id,
        name: o.name,
        priceDelta: o.priceDelta,
        caloriesDelta: o.caloriesDelta,
        isDefault: o.isDefault,
      })),
    })),
  };
}

export function serializeOrder(order: OrderWithItems): OrderDTO {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    queueCode: order.queueCode,
    source: order.source,
    fulfillment: order.fulfillment,
    status: order.status,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    deliveryAddress: order.deliveryAddress,
    comment: order.comment,
    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    deliveryFee: order.deliveryFee,
    bonusUsed: order.bonusUsed,
    bonusEarned: order.bonusEarned,
    total: order.total,
    promoCode: order.promoCode,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      menuItemId: item.menuItemId,
      nameSnapshot: item.nameSnapshot,
      imageSnapshot: versionedImageUrl(item.imageSnapshot),
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      totalPrice: item.totalPrice,
      modifiersJson: Array.isArray(item.modifiersJson)
        ? (item.modifiersJson as unknown as SelectedModifierSnapshot[])
        : [],
    })),
  };
}
