import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { kdsUpdateStatusSchema } from "@/lib/validation";
import { serializeOrder } from "@/lib/serializers";
import { handleApiError } from "@/lib/api-utils";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const { status } = kdsUpdateStatusSchema.parse(body);

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Заказ не найден" }, { status: 404 });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status },
      include: { items: true },
    });

    return NextResponse.json({ order: serializeOrder(updated) });
  } catch (error) {
    return handleApiError(error, "Не удалось обновить статус заказа");
  }
}
