import React, { createContext, useContext, useState, ReactNode } from "react";

export interface CartItem {
  lineId: string;
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  customization?: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "lineId"> & { lineId?: string }) => void;
  removeFromCart: (lineId: string) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function newLineId() {
  return crypto.randomUUID();
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (item: Omit<CartItem, "lineId"> & { lineId?: string }) => {
    setCart((prev) => {
      const lineId = item.lineId ?? newLineId();
      if (!item.lineId) {
        const existing = prev.find((i) => i.id === item.id && i.customization === item.customization);
        if (existing) {
          return prev.map((i) =>
            i.lineId === existing.lineId ? { ...i, quantity: i.quantity + item.quantity } : i,
          );
        }
      }
      return [...prev, { ...item, lineId }];
    });
  };

  const removeFromCart = (lineId: string) => {
    setCart((prev) => prev.filter((i) => i.lineId !== lineId));
  };

  const updateQuantity = (lineId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(lineId);
      return;
    }
    setCart((prev) => prev.map((i) => (i.lineId === lineId ? { ...i, quantity } : i)));
  };

  const clearCart = () => setCart([]);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}