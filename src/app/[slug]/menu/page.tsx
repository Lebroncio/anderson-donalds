import { notFound } from "next/navigation";

import { db } from "@/lib/prisma";

import CartSummary from "./components/cart-summary";
import RestaurantCategories from "./components/categories";
import RestaurantHeader from "./components/header";

interface RestaurantMenuPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ consumptionMethod?: string }>;
}

const VALID_METHODS = ["DINE_IN", "TAKEAWAY"];

const RestaurantMenuPage = async ({
  params,
  searchParams,
}: RestaurantMenuPageProps) => {
  const { slug } = await params;
  const { consumptionMethod } = await searchParams;

  // Valida o parâmetro vindo da URL: só aceitamos os dois valores esperados.
  if (!consumptionMethod || !VALID_METHODS.includes(consumptionMethod)) {
    return notFound();
  }

  const restaurant = await db.restaurant.findUnique({
    where: { slug },
    include: {
      menuCategories: {
        include: { products: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!restaurant) return notFound();

  return (
    <div className="pb-20">
      <RestaurantHeader restaurant={restaurant} />
      <RestaurantCategories restaurant={restaurant} />
      <CartSummary />
    </div>
  );
};

export default RestaurantMenuPage;
