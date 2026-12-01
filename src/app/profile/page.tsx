import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeMenuItem, serializeOrder } from "@/lib/serializers";
import { ProfileDashboard } from "@/components/profile/ProfileDashboard";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/profile");
  }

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

  return (
    <ProfileDashboard
      initialUser={user}
      initialOrders={orders.map(serializeOrder)}
      initialFavorites={favorites.map((f) => serializeMenuItem(f.menuItem))}
    />
  );
}
