import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { serializeMenuItem } from "@/lib/serializers";
import { handleApiError } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireAuth();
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
      favoriteIds: favorites.map((f) => f.menuItemId),
      items: favorites.map((f) => serializeMenuItem(f.menuItem)),
    });
  } catch (error) {
    return handleApiError(error, "Не удалось загрузить избранное");
  }
}
