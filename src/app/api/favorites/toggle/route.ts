import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { toggleFavoriteSchema } from "@/lib/validation";
import { handleApiError } from "@/lib/api-utils";

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { menuItemId } = toggleFavoriteSchema.parse(body);

    const existing = await prisma.favorite.findUnique({
      where: {
        userId_menuItemId: {
          userId: user.id,
          menuItemId,
        },
      },
    });

    if (existing) {
      await prisma.favorite.delete({
        where: { id: existing.id },
      });
      return NextResponse.json({ isFavorite: false, menuItemId });
    }

    const menuItem = await prisma.menuItem.findUnique({
      where: { id: menuItemId },
      select: { id: true },
    });
    if (!menuItem) {
      return NextResponse.json({ error: "Блюдо не найдено" }, { status: 404 });
    }

    await prisma.favorite.create({
      data: {
        userId: user.id,
        menuItemId,
      },
    });

    return NextResponse.json({ isFavorite: true, menuItemId });
  } catch (error) {
    return handleApiError(error, "Не удалось обновить избранное");
  }
}
