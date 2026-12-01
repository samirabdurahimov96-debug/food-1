import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireAuth } from "@/lib/auth";
import { createOrderSchema } from "@/lib/validation";
import {
  calculateOrderTotals,
  calculatePromoDiscount,
  formatRub,
} from "@/lib/pricing";
import { serializeOrder } from "@/lib/serializers";
import { handleApiError } from "@/lib/api-utils";
import type { SelectedModifierSnapshot } from "@/types/domain";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireAuth();
    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      orders: orders.map(serializeOrder),
    });
  } catch (error) {
    return handleApiError(error, "Не удалось загрузить заказы");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.parse(body);
    const currentUser = await getCurrentUser();

    const uniqueMenuItemIds = Array.from(
      new Set(parsed.items.map((item) => item.menuItemId))
    );

    const dbMenuItems = await prisma.menuItem.findMany({
      where: { id: { in: uniqueMenuItemIds } },
      include: {
        modifierGroups: {
          include: { options: true },
        },
      },
    });

    const menuMap = new Map(dbMenuItems.map((item) => [item.id, item]));

    let subtotal = 0;
    const preparedItems: {
      menuItemId: string;
      nameSnapshot: string;
      imageSnapshot: string;
      unitPrice: number;
      quantity: number;
      totalPrice: number;
      modifiersJson: SelectedModifierSnapshot[];
    }[] = [];

    for (const line of parsed.items) {
      const dbItem = menuMap.get(line.menuItemId);
      if (!dbItem) {
        return NextResponse.json(
          { error: "Одна из позиций в корзине больше не существует" },
          { status: 400 }
        );
      }
      if (!dbItem.isAvailable) {
        return NextResponse.json(
          {
            error: `Блюдо «${dbItem.name}» временно находится в стоп-листе`,
          },
          { status: 400 }
        );
      }

      const optionMap = new Map<
        string,
        { id: string; name: string; priceDelta: number; caloriesDelta: number }
      >();
      for (const group of dbItem.modifierGroups) {
        for (const opt of group.options) {
          optionMap.set(opt.id, opt);
        }
      }

      const selectedModifiers: SelectedModifierSnapshot[] = [];
      let modifiersDelta = 0;
      const seenOptionIds = new Set<string>();

      for (const optId of line.modifierOptionIds) {
        if (seenOptionIds.has(optId)) continue;
        const opt = optionMap.get(optId);
        if (opt) {
          seenOptionIds.add(optId);
          modifiersDelta += opt.priceDelta;
          selectedModifiers.push({
            id: opt.id,
            name: opt.name,
            priceDelta: opt.priceDelta,
            caloriesDelta: opt.caloriesDelta,
          });
        }
      }

      const unitPrice = Math.max(0, dbItem.price + modifiersDelta);
      const totalPrice = unitPrice * line.quantity;
      subtotal += totalPrice;

      preparedItems.push({
        menuItemId: dbItem.id,
        nameSnapshot: dbItem.name,
        imageSnapshot: dbItem.imageUrl,
        unitPrice,
        quantity: line.quantity,
        totalPrice,
        modifiersJson: selectedModifiers,
      });
    }

    let promoDiscountAmount = 0;
    let freeDeliveryByPromo = false;
    let appliedPromoCode: string | null = null;

    if (parsed.promoCode && parsed.promoCode.trim()) {
      const promo = await prisma.promoCode.findUnique({
        where: { code: parsed.promoCode.trim().toUpperCase() },
      });
      if (!promo || !promo.isActive) {
        return NextResponse.json(
          { error: "Указанный промокод не найден или неактивен" },
          { status: 400 }
        );
      }
      const promoCalc = calculatePromoDiscount(subtotal, promo);
      if (!promoCalc.eligible) {
        return NextResponse.json(
          {
            error: `Промокод ${promo.code} действует от ${formatRub(promo.minOrderAmount)}`,
          },
          { status: 400 }
        );
      }
      promoDiscountAmount = promoCalc.discountAmount;
      freeDeliveryByPromo = promoCalc.freeDelivery;
      appliedPromoCode = promo.code;
    } else if (
      parsed.source === "AI_BUILDER" &&
      parsed.isAiComboDiscount &&
      preparedItems.length >= 2
    ) {
      promoDiscountAmount = Math.round(subtotal * 0.1);
      appliedPromoCode = "AI-COMBO-10";
    }

    const createdOrder = await prisma.$transaction(async (tx) => {
      let availableBonus = 0;
      if (currentUser) {
        const freshUser = await tx.user.findUnique({
          where: { id: currentUser.id },
          select: { bonusPoints: true },
        });
        availableBonus = freshUser?.bonusPoints ?? 0;
      }

      const totals = calculateOrderTotals({
        subtotal,
        fulfillment: parsed.fulfillment,
        discountAmount: promoDiscountAmount,
        freeDeliveryByPromo,
        requestedBonus: parsed.useBonusPoints,
        availableUserBonus: availableBonus,
        isAuthenticated: Boolean(currentUser),
      });

      const existingCounter = await tx.queueCounter.findUnique({
        where: { id: "daily" },
      });

      let counterNumber = 104;
      let prefix = "A";
      if (!existingCounter) {
        const createdCounter = await tx.queueCounter.create({
          data: { id: "daily", prefix: "A", currentNumber: 104 },
        });
        counterNumber = createdCounter.currentNumber;
        prefix = createdCounter.prefix;
      } else {
        const updatedCounter = await tx.queueCounter.update({
          where: { id: "daily" },
          data: { currentNumber: { increment: 1 } },
        });
        counterNumber = updatedCounter.currentNumber;
        prefix = updatedCounter.prefix;
      }

      const queueCode = `${prefix}-${counterNumber}`;
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const randSuffix = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `EY-${dateStr}-${counterNumber}-${randSuffix}`;

      const order = await tx.order.create({
        data: {
          orderNumber,
          queueCode,
          source: parsed.source,
          fulfillment: parsed.fulfillment,
          status: "RECEIVED",
          customerName: parsed.customerName,
          customerPhone: parsed.customerPhone,
          deliveryAddress:
            parsed.fulfillment === "DELIVERY"
              ? parsed.deliveryAddress || null
              : null,
          comment: parsed.comment || null,
          subtotal: totals.subtotal,
          discountAmount: totals.discountAmount,
          deliveryFee: totals.deliveryFee,
          bonusUsed: totals.bonusUsed,
          bonusEarned: totals.bonusEarned,
          total: totals.total,
          promoCode: appliedPromoCode,
          userId: currentUser?.id ?? null,
          items: {
            create: preparedItems.map((pi) => ({
              menuItemId: pi.menuItemId,
              nameSnapshot: pi.nameSnapshot,
              imageSnapshot: pi.imageSnapshot,
              unitPrice: pi.unitPrice,
              quantity: pi.quantity,
              totalPrice: pi.totalPrice,
              modifiersJson: pi.modifiersJson as unknown as object[],
            })),
          },
        },
        include: { items: true },
      });

      if (currentUser) {
        const bonusDelta = totals.bonusEarned - totals.bonusUsed;
        if (bonusDelta !== 0) {
          await tx.user.update({
            where: { id: currentUser.id },
            data: {
              bonusPoints: Math.max(0, availableBonus + bonusDelta),
            },
          });
        }
      }

      return order;
    });

    return NextResponse.json(
      { order: serializeOrder(createdOrder) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Не удалось оформить заказ");
  }
}
