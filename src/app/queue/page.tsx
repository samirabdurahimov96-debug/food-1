import { prisma } from "@/lib/prisma";
import { QueueBoard } from "@/components/queue/QueueBoard";

export const dynamic = "force-dynamic";

export default async function QueuePage() {
  const orders = await prisma.order.findMany({
    where: {
      status: { in: ["RECEIVED", "PREPARING", "READY"] },
    },
    select: {
      id: true,
      queueCode: true,
      orderNumber: true,
      status: true,
    },
    orderBy: { createdAt: "desc" },
    take: 40,
  });

  const preparing = orders.filter(
    (o) => o.status === "RECEIVED" || o.status === "PREPARING"
  );
  const ready = orders.filter((o) => o.status === "READY");

  return (
    <QueueBoard initialPreparing={preparing} initialReady={ready} />
  );
}
