"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { isValidCpf, removeCpfPunctuation } from "../../menu/helpers/cpf";

const schema = z.object({
  slug: z.string().min(1).max(100),
  cpf: z.string().refine(isValidCpf),
});

// Recebe o CPF por POST (fora da URL) e guarda num cookie httpOnly.
export const identifyCustomer = async (slug: string, cpf: string) => {
  const data = schema.safeParse({ slug, cpf });
  if (!data.success) return { error: "CPF inválido." };

  (await cookies()).set("customer_cpf", removeCpfPunctuation(data.data.cpf), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: `/${data.data.slug}`,
    maxAge: 60 * 60 * 24,
  });
  redirect(`/${data.data.slug}/orders`);
};

export const forgetCustomer = async (slug: string) => {
  (await cookies()).set("customer_cpf", "", { path: `/${slug}`, maxAge: 0 });
  redirect(`/${slug}/orders`);
};
