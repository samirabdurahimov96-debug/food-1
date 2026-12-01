import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { serializeOrder } from "@/lib/serializers";
import { AdminForbidden } from "@/components/auth/AdminForbidden";
import { KdsBoard } from "@/components/kds/KdsBoard";

export const dynamic = "force-dynamic";

export default async function KdsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/kds");
  }
  if (user.role !== "ADMIN") {
    return <AdminForbidden />;
  }

  const active = await prisma.order.findMany({
    where: {
      status: { in: ["RECEIVED", "PREPARING", "READY", "ON_THE_WAY"] },
    },
    include: { items: true },
    orderBy: { createdAt: "asc" },
  });

  const recent = await prisma.order.findMany({
    where: {
      status: { in: ["COMPLETED", "CANCELLED"] },
    },
    include: { items: true },
    orderBy: { updatedAt: "desc" },
    take: 8,
  });

  return (
    <KdsBoard
      initialActive={active.map(serializeOrder)}
      initialRecent={recent.map(serializeOrder)}
    />
  );
}
