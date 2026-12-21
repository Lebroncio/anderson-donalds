"use client";

import { createContext, type ReactNode, useState } from "react";

export interface CartProduct {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

interface ICartContext {
  isOpen: boolean;
  products: CartProduct[];
  total: number;
  totalQuantity: number;
  toggleCart: () => void;
  addProduct: (product: CartProduct) => void;
  decreaseProductQuantity: (productId: string) => void;
  increaseProductQuantity: (productId: string) => void;
  removeProduct: (productId: string) => void;
  clearCart: () => void;
}

const MAX_QUANTITY = 20;

export const CartContext = createContext<ICartContext>({
  isOpen: false,
  products: [],
  total: 0,
  totalQuantity: 0,
  toggleCart: () => {},
  addProduct: () => {},
  decreaseProductQuantity: () => {},
  increaseProductQuantity: () => {},
  removeProduct: () => {},
  clearCart: () => {},
});

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<CartProduct[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  // O total aqui é só para exibir. O valor cobrado é recalculado no servidor.
  const total = products.reduce((acc, p) => acc + p.price * p.quantity, 0);
  const totalQuantity = products.reduce((acc, p) => acc + p.quantity, 0);

  const toggleCart = () => setIsOpen((prev) => !prev);

  const addProduct = (product: CartProduct) => {
    setProducts((prev) => {
      const existing = prev.find((p) => p.id === product.id);
      if (!existing) return [...prev, product];
      return prev.map((p) =>
        p.id === product.id
          ? { ...p, quantity: Math.min(p.quantity + product.quantity, MAX_QUANTITY) }
          : p,
      );
    });
  };

  const decreaseProductQuantity = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId && p.quantity > 1
          ? { ...p, quantity: p.quantity - 1 }
          : p,
      ),
    );
  };

  const increaseProductQuantity = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, quantity: Math.min(p.quantity + 1, MAX_QUANTITY) }
          : p,
      ),
    );
  };

  const removeProduct = (productId: string) =>
    setProducts((prev) => prev.filter((p) => p.id !== productId));

  const clearCart = () => setProducts([]);

  return (
    <CartContext.Provider
      value={{
        isOpen,
        products,
        total,
        totalQuantity,
        toggleCart,
        addProduct,
        decreaseProductQuantity,
        increaseProductQuantity,
        removeProduct,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
