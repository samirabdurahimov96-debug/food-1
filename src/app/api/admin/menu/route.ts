import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { adminMenuCreateSchema } from "@/lib/validation";
import { serializeCategory, serializeMenuItem } from "@/lib/serializers";
import { handleApiError } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

function makeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "dish"}-${Date.now().toString(36)}`;
}

export async function GET() {
  try {
    await requireAdmin();

    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    });

    const items = await prisma.menuItem.findMany({
      include: {
        category: true,
        modifierGroups: { include: { options: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    const orders = await prisma.order.findMany({
      select: {
        id: true,
        status: true,
        total: true,
      },
    });

    const totalRevenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((acc, o) => acc + o.total, 0);

    const activeOrdersCount = orders.filter((o) =>
      ["RECEIVED", "PREPARING", "READY", "ON_THE_WAY"].includes(o.status)
    ).length;

    const stopListCount = items.filter((i) => !i.isAvailable).length;

    return NextResponse.json({
      categories: categories.map(serializeCategory),
      items: items.map(serializeMenuItem),
      stats: {
        totalRevenue,
        totalOrders: orders.length,
        activeOrdersCount,
        stopListCount,
      },
    });
  } catch (error) {
    return handleApiError(error, "Не удалось загрузить админ-панель");
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = adminMenuCreateSchema.parse(body);

    const slug = parsed.slug ? parsed.slug : makeSlug(parsed.name);

    const created = await prisma.menuItem.create({
      data: {
        slug,
        name: parsed.name,
        description: parsed.description,
        price: parsed.price,
        oldPrice: parsed.oldPrice ?? null,
        weightGrams: parsed.weightGrams,
        calories: parsed.calories,
        protein: parsed.protein,
        fat: parsed.fat,
        carbs: parsed.carbs,
        imageUrl: parsed.imageUrl,
        badges: parsed.badges,
        allergens: parsed.allergens,
        categoryId: parsed.categoryId,
        isAvailable: parsed.isAvailable,
        isCombo: parsed.isCombo,
        isUpsell: parsed.isUpsell,
        sortOrder: 99,
      },
      include: {
        category: true,
        modifierGroups: { include: { options: true } },
      },
    });

    return NextResponse.json(
      { item: serializeMenuItem(created) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Не удалось создать блюдо");
  }
}
