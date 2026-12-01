import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { serializeOrder } from "@/lib/serializers";
import { OrderTracker } from "@/components/orders/OrderTracker";

export const dynamic = "force-dynamic";

export default async function OrderTrackerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  return <OrderTracker initialOrder={serializeOrder(order)} />;
}
