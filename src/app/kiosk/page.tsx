import { prisma } from "@/lib/prisma";
import { serializeCategory, serializeMenuItem } from "@/lib/serializers";
import { KioskTerminal } from "@/components/kiosk/KioskTerminal";

export const dynamic = "force-dynamic";

export default async function KioskPage() {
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

  const serialized = menuItems.map(serializeMenuItem);
  const upsellItems = serialized.filter((i) => i.isUpsell);

  return (
    <KioskTerminal
      categories={categories.map(serializeCategory)}
      items={serialized}
      upsellItems={upsellItems}
    />
  );
}
