import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({
    restaurantId: null,
    items: [],
  });

  const addToCart = (restaurantId, item, quantity = 1) => {
    setCart((prev) => {
      // Clear cart if from a different restaurant
      let newItems = prev.restaurantId === restaurantId ? [...prev.items] : [];
      
      const existingItemIndex = newItems.findIndex(i => i.menuItemId === item._id);
      if (existingItemIndex >= 0) {
        newItems[existingItemIndex].quantity += quantity;
      } else {
        newItems.push({
          menuItemId: item._id,
          name: item.name,
          price: item.price,
          quantity: quantity,
          dietType: item.dietType
        });
      }

      return {
        restaurantId,
        items: newItems
      };
    });
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => ({
      ...prev,
      items: prev.items.filter(i => i.menuItemId !== itemId)
    }));
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart((prev) => ({
      ...prev,
      items: prev.items.map(i => i.menuItemId === itemId ? { ...i, quantity } : i)
    }));
  };

  const clearCart = () => {
    setCart({ restaurantId: null, items: [] });
  };

  const cartTotal = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
