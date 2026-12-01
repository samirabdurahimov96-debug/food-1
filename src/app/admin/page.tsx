import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeCategory, serializeMenuItem } from "@/lib/serializers";
import { AdminForbidden } from "@/components/auth/AdminForbidden";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/admin");
  }
  if (user.role !== "ADMIN") {
    return <AdminForbidden />;
  }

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

  return (
    <AdminDashboard
      categories={categories.map(serializeCategory)}
      initialItems={items.map(serializeMenuItem)}
      initialStats={{
        totalRevenue,
        totalOrders: orders.length,
        activeOrdersCount,
        stopListCount,
      }}
    />
  );
}
