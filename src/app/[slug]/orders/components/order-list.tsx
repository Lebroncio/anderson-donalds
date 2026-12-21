"use client";

import type { OrderStatus, Prisma } from "@prisma/client";
import { ChevronLeftIcon, ScrollTextIcon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/helpers/format-currency";

import { maskCpf } from "../../menu/helpers/cpf";
import { forgetCustomer } from "../actions/identify-customer";

interface OrderListProps {
  slug: string;
  cpf: string;
  orders: Prisma.OrderGetPayload<{
    include: {
      restaurant: { select: { name: true; avatarImageUrl: true } };
      orderProducts: { include: { product: { select: { name: true } } } };
    };
  }>[];
}

const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Pendente",
  PAYMENT_CONFIRMED: "Pagamento confirmado",
  PAYMENT_FAILED: "Pagamento não concluído",
  IN_PREPARATION: "Em preparo",
  FINISHED: "Finalizado",
};

const STATUS_CLASS: Record<OrderStatus, string> = {
  PENDING: "bg-gray-200 text-gray-500",
  PAYMENT_CONFIRMED: "bg-green-100 text-green-700",
  PAYMENT_FAILED: "bg-red-100 text-red-700",
  IN_PREPARATION: "bg-yellow-100 text-yellow-700",
  FINISHED: "bg-green-500 text-white",
};

const OrderList = ({ orders, slug, cpf }: OrderListProps) => {
  const router = useRouter();

  return (
    <div className="space-y-6 p-6">
      <Button
        size="icon"
        variant="secondary"
        className="rounded-full"
        onClick={() => router.back()}
        aria-label="Voltar"
      >
        <ChevronLeftIcon />
      </Button>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ScrollTextIcon />
          <h2 className="text-lg font-semibold">Meus pedidos</h2>
        </div>
        <button
          className="text-xs text-muted-foreground underline"
          onClick={() => forgetCustomer(slug)}
        >
          Não é {maskCpf(cpf)}?
        </button>
      </div>

      {orders.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nenhum pedido encontrado.
        </p>
      )}

      {orders.map((order) => (
        <Card key={order.id}>
          <CardContent className="space-y-4 p-5">
            <div
              className={`w-fit rounded-full px-2 py-1 text-xs font-semibold ${STATUS_CLASS[order.status]}`}
            >
              {STATUS_LABEL[order.status]}
            </div>
            <div className="flex items-center gap-2">
              <div className="relative h-5 w-5">
                <Image
                  src={order.restaurant.avatarImageUrl}
                  alt={order.restaurant.name}
                  className="rounded-sm"
                  fill
                />
              </div>
              <p className="text-sm font-semibold">{order.restaurant.name}</p>
            </div>
            <Separator />
            <div className="space-y-2">
              {order.orderProducts.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-400 text-xs font-semibold text-white">
                    {item.quantity}
                  </div>
                  <p className="text-sm">{item.product.name}</p>
                </div>
              ))}
            </div>
            <Separator />
            <p className="text-sm font-medium">{formatCurrency(order.total)}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default OrderList;
