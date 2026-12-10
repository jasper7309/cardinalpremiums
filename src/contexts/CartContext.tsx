import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem, AddToCartParams } from '../types/cart';
import {
  getCartItems,
  addToCart as addToCartService,
  updateCartItemQuantity as updateQuantityService,
  removeFromCart as removeFromCartService,
  clearCart as clearCartService,
  migrateGuestCartToUser,
} from '../services/cart';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  loading: boolean;
  addToCart: (params: AddToCartParams) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>;
  removeItem: (itemId: string) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const refreshCart = async () => {
    setLoading(true);
    try {
      const cartItems = await getCartItems();
      setItems(cartItems);
    } catch (error) {
      console.error('Error refreshing cart:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshCart();
  }, []);

  useEffect(() => {
    if (user) {
      (async () => {
        await migrateGuestCartToUser(user.id);
        await refreshCart();
      })();
    }
  }, [user]);

  const addToCart = async (params: AddToCartParams): Promise<boolean> => {
    try {
      const result = await addToCartService(params);
      if (result) {
        await refreshCart();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error adding to cart:', error);
      return false;
    }
  };

  const updateQuantity = async (itemId: string, quantity: number): Promise<boolean> => {
    try {
      if (quantity <= 0) {
        return await removeItem(itemId);
      }
      const result = await updateQuantityService(itemId, quantity);
      if (result) {
        await refreshCart();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating quantity:', error);
      return false;
    }
  };

  const removeItem = async (itemId: string): Promise<boolean> => {
    try {
      const result = await removeFromCartService(itemId);
      if (result) {
        await refreshCart();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error removing item:', error);
      return false;
    }
  };

  const clearCart = async (): Promise<boolean> => {
    try {
      const result = await clearCartService();
      if (result) {
        await refreshCart();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error clearing cart:', error);
      return false;
    }
  };

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        loading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
