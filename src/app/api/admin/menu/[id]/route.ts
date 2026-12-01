import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { adminMenuUpdateSchema } from "@/lib/validation";
import { serializeMenuItem } from "@/lib/serializers";
import { handleApiError } from "@/lib/api-utils";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = adminMenuUpdateSchema.parse(body);

    const existing = await prisma.menuItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Блюдо не найдено" }, { status: 404 });
    }

    const updated = await prisma.menuItem.update({
      where: { id },
      data: {
        ...(parsed.name !== undefined ? { name: parsed.name } : {}),
        ...(parsed.description !== undefined
          ? { description: parsed.description }
          : {}),
        ...(parsed.price !== undefined ? { price: parsed.price } : {}),
        ...(parsed.oldPrice !== undefined ? { oldPrice: parsed.oldPrice } : {}),
        ...(parsed.weightGrams !== undefined
          ? { weightGrams: parsed.weightGrams }
          : {}),
        ...(parsed.calories !== undefined ? { calories: parsed.calories } : {}),
        ...(parsed.badges !== undefined ? { badges: parsed.badges } : {}),
        ...(parsed.allergens !== undefined
          ? { allergens: parsed.allergens }
          : {}),
        ...(parsed.categoryId !== undefined
          ? { categoryId: parsed.categoryId }
          : {}),
        ...(parsed.isAvailable !== undefined
          ? { isAvailable: parsed.isAvailable }
          : {}),
        ...(parsed.isCombo !== undefined ? { isCombo: parsed.isCombo } : {}),
        ...(parsed.isUpsell !== undefined ? { isUpsell: parsed.isUpsell } : {}),
      },
      include: {
        category: true,
        modifierGroups: { include: { options: true } },
      },
    });

    return NextResponse.json({ item: serializeMenuItem(updated) });
  } catch (error) {
    return handleApiError(error, "Не удалось обновить позицию меню");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;

    const existing = await prisma.menuItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Блюдо не найдено" }, { status: 404 });
    }

    await prisma.menuItem.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return handleApiError(error, "Не удалось удалить позицию меню");
  }
}
