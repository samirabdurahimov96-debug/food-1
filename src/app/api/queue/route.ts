import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      where: {
        status: {
          in: ["RECEIVED", "PREPARING", "READY"],
        },
      },
      select: {
        id: true,
        queueCode: true,
        orderNumber: true,
        status: true,
        fulfillment: true,
        source: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 40,
    });

    const preparing = orders.filter(
      (o) => o.status === "RECEIVED" || o.status === "PREPARING"
    );
    const ready = orders.filter((o) => o.status === "READY");

    return NextResponse.json({
      preparing,
      ready,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    return handleApiError(error, "Не удалось получить электронную очередь");
  }
}
