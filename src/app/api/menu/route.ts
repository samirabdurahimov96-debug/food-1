import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeCategory, serializeMenuItem } from "@/lib/serializers";
import { handleApiError } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get("category")?.trim() || "";
    const badge = searchParams.get("badge")?.trim().toUpperCase() || "";
    const search = searchParams.get("search")?.trim().toLowerCase() || "";
    const includeUnavailableParam =
      searchParams.get("includeUnavailable") === "true";

    let includeUnavailable = false;
    if (includeUnavailableParam) {
      const user = await getCurrentUser();
      includeUnavailable = user?.role === "ADMIN";
    }

    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    });

    const items = await prisma.menuItem.findMany({
      where: {
        ...(includeUnavailable ? {} : { isAvailable: true }),
        ...(categorySlug && categorySlug !== "all"
          ? { category: { slug: categorySlug } }
          : {}),
        ...(badge ? { badges: { has: badge } } : {}),
      },
      include: {
        category: true,
        modifierGroups: {
          include: {
            options: true,
          },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    const filteredItems = search
      ? items.filter(
          (item) =>
            item.name.toLowerCase().includes(search) ||
            item.description.toLowerCase().includes(search) ||
            item.category.name.toLowerCase().includes(search)
        )
      : items;

    const serializedItems = filteredItems.map(serializeMenuItem);
    const upsellItems = serializedItems.filter(
      (i) => i.isUpsell && i.isAvailable
    );
    const comboItems = serializedItems.filter(
      (i) => i.isCombo && i.isAvailable
    );

    return NextResponse.json({
      categories: categories.map(serializeCategory),
      items: serializedItems,
      upsellItems,
      comboItems,
    });
  } catch (error) {
    return handleApiError(error, "Не удалось загрузить меню");
  }
}
