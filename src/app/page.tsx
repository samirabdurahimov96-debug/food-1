import { prisma } from "@/lib/prisma";
import { serializeCategory, serializeMenuItem } from "@/lib/serializers";
import { StorefrontClient } from "@/components/home/StorefrontClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
  });

  const menuItems = await prisma.menuItem.findMany({
    where: { isAvailable: true },
    include: {
      category: true,
      modifierGroups: { include: { options: true } },
    },
    orderBy: { sortOrder: "asc" },
  });

  const serializedItems = menuItems.map(serializeMenuItem);
  const comboItems = serializedItems.filter((i) => i.isCombo);
  const upsellItems = serializedItems.filter((i) => i.isUpsell);

  return (
    <StorefrontClient
      categories={categories.map(serializeCategory)}
      items={serializedItems}
      comboItems={comboItems}
      upsellItems={upsellItems}
    />
  );
}
