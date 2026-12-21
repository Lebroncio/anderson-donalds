"use client";

import { useContext } from "react";

import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/helpers/format-currency";

import { CartContext } from "../contexts/cart";
import CartSheet from "./cart-sheet";

// Barra fixa no rodapé do cardápio, aparece quando há itens na sacola.
const CartSummary = () => {
  const { products, total, totalQuantity, toggleCart } =
    useContext(CartContext);

  return (
    <>
      {products.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 flex w-full items-center justify-between border-t bg-white px-5 py-3">
          <div>
            <p className="text-xs text-muted-foreground">Total dos pedidos</p>
            <p className="text-sm font-semibold">
              {formatCurrency(total)}
              <span className="text-xs font-normal text-muted-foreground">
                {" "}
                / {totalQuantity} {totalQuantity === 1 ? "item" : "itens"}
              </span>
            </p>
          </div>
          <Button onClick={toggleCart}>Ver sacola</Button>
        </div>
      )}
      <CartSheet />
    </>
  );
};

export default CartSummary;
