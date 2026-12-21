"use server";

import { cookies, headers } from "next/headers";
import { z } from "zod";

import { db } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

const schema = z.object({
  slug: z.string().min(1).max(100),
  orderId: z.number().int().positive(),
});

// Cria a sessão de pagamento do Stripe para um pedido já gravado.
// Retorna null quando o Stripe não está configurado (pagamento no balcão).
export const createStripeCheckout = async (input: {
  slug: string;
  orderId: number;
}) => {
  if (!stripe) return null;
  const { slug, orderId } = schema.parse(input);

  // Só quem fez o pedido (cookie com o CPF) pode gerar o pagamento dele.
  const cpf = (await cookies()).get("customer_cpf")?.value;
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      restaurant: { select: { slug: true } },
      orderProducts: { include: { product: { select: { name: true } } } },
    },
  });
  if (
    !order ||
    !cpf ||
    order.customerCpf !== cpf ||
    order.restaurant.slug !== slug ||
    order.status !== "PENDING"
  ) {
    throw new Error("Pedido inválido");
  }

  const origin =
    process.env.APP_URL ?? `https://${(await headers()).get("host")}`;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    // Valores em centavos, sempre a partir do preço gravado no pedido.
    line_items: order.orderProducts.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "brl",
        unit_amount: Math.round(item.price * 100),
        product_data: { name: item.product.name },
      },
    })),
    metadata: { orderId: String(order.id) },
    success_url: `${origin}/${slug}/orders?pagamento=ok`,
    cancel_url: `${origin}/${slug}/orders?pagamento=cancelado`,
  });

  return session.url;
};
