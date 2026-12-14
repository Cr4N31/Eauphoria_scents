import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "eauphoria-cart";
const WISHLIST_STORAGE_KEY = "eauphoria-wishlist";

function readStorage(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readStorage(STORAGE_KEY));
  const [wishlist, setWishlist] = useState(() =>
    readStorage(WISHLIST_STORAGE_KEY),
  );
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(items)), [items]);
  useEffect(
    () => localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist)),
    [wishlist],
  );

  const value = useMemo(() => ({
    items,
    wishlist,
    count: items.reduce((total, item) => total + item.quantity, 0),
    toggleWishlist(product) {
      setWishlist((current) =>
        current.some((item) => item.id === product.id)
          ? current.filter((item) => item.id !== product.id)
          : [...current, product],
      );
    },
    removeFromWishlist(id) {
      setWishlist((current) => current.filter((item) => item.id !== id));
    },
    addItem(product) {
      setItems((current) => {
        const found = current.find((item) => item.id === product.id);
        return found
          ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
          : [...current, { ...product, quantity: 1 }];
      });
    },
    updateQuantity(id, quantity) {
      setItems((current) => current.flatMap((item) => item.id !== id ? [item] : quantity > 0 ? [{ ...item, quantity }] : []));
    },
    removeItem(id) {
      setItems((current) => current.filter((item) => item.id !== id));
    },
    clearCart() {
      setItems([]);
    },
  }), [items, wishlist]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
