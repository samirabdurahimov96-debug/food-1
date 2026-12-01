import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serializeOrder } from "@/lib/serializers";
import { handleApiError } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();

    const orders = await prisma.order.findMany({
      where: {
        status: {
          in: ["RECEIVED", "PREPARING", "READY", "ON_THE_WAY"],
        },
      },
      include: { items: true },
      orderBy: { createdAt: "asc" },
    });

    const recentCompleted = await prisma.order.findMany({
      where: {
        status: { in: ["COMPLETED", "CANCELLED"] },
      },
      include: { items: true },
      orderBy: { updatedAt: "desc" },
      take: 8,
    });

    return NextResponse.json({
      activeOrders: orders.map(serializeOrder),
      recentOrders: recentCompleted.map(serializeOrder),
    });
  } catch (error) {
    return handleApiError(error, "Не удалось загрузить экран кухни");
  }
}
