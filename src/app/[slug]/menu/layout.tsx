import type { ReactNode } from "react";

import { CartProvider } from "./contexts/cart";

// O carrinho fica disponível no cardápio e na página de cada produto.
const MenuLayout = ({ children }: { children: ReactNode }) => (
  <CartProvider>{children}</CartProvider>
);

export default MenuLayout;
