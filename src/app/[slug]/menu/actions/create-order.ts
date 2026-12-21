"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";

import { db } from "@/lib/prisma";

import { isValidCpf, removeCpfPunctuation } from "../helpers/cpf";

// Tudo que chega do navegador é validado aqui, no servidor.
const createOrderSchema = z.object({
  slug: z.string().min(1).max(100),
  customerName: z.string().trim().min(2).max(100),
  customerCpf: z.string().refine(isValidCpf, "CPF inválido"),
  consumptionMethod: z.enum(["DINE_IN", "TAKEAWAY"]),
  products: z
    .array(
      z.object({
        id: z.string().uuid(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(50),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const createOrder = async (input: CreateOrderInput) => {
  const data = createOrderSchema.parse(input);

  const restaurant = await db.restaurant.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (!restaurant) throw new Error("Restaurante não encontrado");

  // Preços vêm do banco, nunca do navegador.
  const productsFromDb = await db.product.findMany({
    where: {
      id: { in: data.products.map((p) => p.id) },
      restaurantId: restaurant.id,
    },
    select: { id: true, price: true },
  });
  if (productsFromDb.length !== new Set(data.products.map((p) => p.id)).size) {
    throw new Error("Produto inválido no pedido");
  }

  const items = data.products.map((p) => {
    const { price } = productsFromDb.find((dbP) => dbP.id === p.id)!;
    return { productId: p.id, quantity: p.quantity, price };
  });
  const total = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const cpf = removeCpfPunctuation(data.customerCpf);

  const order = await db.order.create({
    data: {
      status: "PENDING",
      customerName: data.customerName,
      customerCpf: cpf,
      consumptionMethod: data.consumptionMethod,
      restaurantId: restaurant.id,
      total,
      orderProducts: { createMany: { data: items } },
    },
  });

  // Guarda o CPF num cookie httpOnly para a página "Meus pedidos",
  // em vez de colocar o CPF na URL.
  (await cookies()).set("customer_cpf", cpf, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: `/${data.slug}`,
    maxAge: 60 * 60 * 24,
  });

  revalidatePath(`/${data.slug}/orders`);
  return { orderId: order.id };
};
