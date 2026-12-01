import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePromoSchema } from "@/lib/validation";
import { calculatePromoDiscount, formatRub } from "@/lib/pricing";
import { handleApiError } from "@/lib/api-utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = validatePromoSchema.parse(body);
    const code = parsed.code.toUpperCase();

    const promo = await prisma.promoCode.findUnique({
      where: { code },
    });

    if (!promo || !promo.isActive) {
      return NextResponse.json(
        { error: "Промокод не найден или больше не активен" },
        { status: 404 }
      );
    }

    const result = calculatePromoDiscount(parsed.subtotal, promo);
    if (!result.eligible) {
      return NextResponse.json(
        {
          error: `Промокод ${promo.code} действует при заказе от ${formatRub(promo.minOrderAmount)}`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      promo: {
        code: promo.code,
        description: promo.description,
        discountType: promo.discountType,
        value: promo.value,
        freeDelivery: result.freeDelivery,
        discountAmount: result.discountAmount,
      },
    });
  } catch (error) {
    return handleApiError(error, "Не удалось проверить промокод");
  }
}
