import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { db } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

// Recebe a confirmação de pagamento do Stripe.
// A assinatura é verificada: sem ela, qualquer pessoa poderia chamar esta
// rota e marcar um pedido como pago.
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Stripe desativado" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Assinatura ausente" }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      await request.text(),
      signature,
      secret,
    );
  } catch {
    return NextResponse.json({ error: "Assinatura inválida" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = Number(session.metadata?.orderId);
    if (Number.isInteger(orderId) && session.payment_status === "paid") {
      const order = await db.order.update({
        where: { id: orderId, status: "PENDING" },
        data: { status: "PAYMENT_CONFIRMED" },
        include: { restaurant: { select: { slug: true } } },
      }).catch(() => null);
      if (order) revalidatePath(`/${order.restaurant.slug}/orders`);
    }
  }

  if (event.type === "checkout.session.expired") {
    const orderId = Number(event.data.object.metadata?.orderId);
    if (Number.isInteger(orderId)) {
      await db.order
        .update({
          where: { id: orderId, status: "PENDING" },
          data: { status: "PAYMENT_FAILED" },
        })
        .catch(() => null);
    }
  }

  return NextResponse.json({ received: true });
}
