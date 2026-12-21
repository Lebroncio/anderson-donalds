import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { db } from "@/lib/prisma";

import { isValidCpf } from "../menu/helpers/cpf";
import CpfForm from "./components/cpf-form";
import OrderList from "./components/order-list";

interface OrdersPageProps {
  params: Promise<{ slug: string }>;
}

const OrdersPage = async ({ params }: OrdersPageProps) => {
  const { slug } = await params;
  const restaurant = await db.restaurant.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!restaurant) return notFound();

  const cpf = (await cookies()).get("customer_cpf")?.value;
  if (!cpf || !isValidCpf(cpf)) return <CpfForm slug={slug} />;

  const orders = await db.order.findMany({
    where: { customerCpf: cpf, restaurantId: restaurant.id },
    orderBy: { createdAt: "desc" },
    include: {
      restaurant: { select: { name: true, avatarImageUrl: true } },
      orderProducts: { include: { product: { select: { name: true } } } },
    },
  });

  return <OrderList orders={orders} slug={slug} cpf={cpf} />;
};

export default OrdersPage;
