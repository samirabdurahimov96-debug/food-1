import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { serializeMenuItem, serializeOrder } from "@/lib/serializers";
import { handleApiError } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireAuth();

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.id },
      include: {
        menuItem: {
          include: {
            category: true,
            modifierGroups: { include: { options: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      user,
      orders: orders.map(serializeOrder),
      favorites: favorites.map((f) => serializeMenuItem(f.menuItem)),
    });
  } catch (error) {
    return handleApiError(error, "Не удалось загрузить профиль");
  }
}
