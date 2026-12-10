import { supabase } from '../lib/supabase';
import { CartItem, DatabaseCartItem, AddToCartParams } from '../types/cart';

function getUserId(): string | null {
  return supabase.auth.getUser().then(({ data }) => data.user?.id || null).catch(() => null);
}

function getSessionId(): string {
  let sessionId = localStorage.getItem('cart_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    localStorage.setItem('cart_session_id', sessionId);
  }
  return sessionId;
}

function transformDatabaseCartItem(dbItem: DatabaseCartItem): CartItem {
  return {
    id: dbItem.id,
    user_session_id: dbItem.user_session_id,
    product_id: dbItem.product_id,
    product_name: dbItem.product_name,
    product_price: dbItem.product_price,
    product_image_url: dbItem.product_image_url,
    size: dbItem.size,
    quantity: dbItem.quantity,
    created_at: dbItem.created_at,
    updated_at: dbItem.updated_at
  };
}

export async function getCartItems(): Promise<CartItem[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    const sessionId = getSessionId();

    let query = supabase
      .from('cart_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (user) {
      query = query.eq('user_id', user.id);
    } else {
      query = query.eq('user_session_id', sessionId).is('user_id', null);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching cart items:', error);
      return [];
    }

    if (data) {
      return data.map(transformDatabaseCartItem);
    }

    return [];
  } catch (error) {
    console.error('Failed to fetch cart items:', error);
    return [];
  }
}

export async function addToCart(params: AddToCartParams): Promise<CartItem | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    const sessionId = getSessionId();
    const quantity = params.quantity || 1;

    let query = supabase
      .from('cart_items')
      .select('*')
      .eq('product_id', params.product_id)
      .eq('size', params.size);

    if (user) {
      query = query.eq('user_id', user.id);
    } else {
      query = query.eq('user_session_id', sessionId).is('user_id', null);
    }

    const { data: existingItem } = await query.maybeSingle();

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      const { data, error } = await supabase
        .from('cart_items')
        .update({
          quantity: newQuantity,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingItem.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating cart item:', error);
        return null;
      }

      return data ? transformDatabaseCartItem(data as DatabaseCartItem) : null;
    }

    const insertData: any = {
      user_session_id: sessionId,
      product_id: params.product_id,
      product_name: params.product_name,
      product_price: params.product_price,
      product_image_url: params.product_image_url,
      size: params.size,
      quantity: quantity
    };

    if (user) {
      insertData.user_id = user.id;
    }

    const { data, error } = await supabase
      .from('cart_items')
      .insert([insertData])
      .select()
      .single();

    if (error) {
      console.error('Error adding to cart:', error);
      return null;
    }

    return data ? transformDatabaseCartItem(data as DatabaseCartItem) : null;
  } catch (error) {
    console.error('Failed to add to cart:', error);
    return null;
  }
}

export async function updateCartItemQuantity(itemId: string, quantity: number): Promise<CartItem | null> {
  try {
    if (quantity <= 0) {
      return null;
    }

    const { data, error } = await supabase
      .from('cart_items')
      .update({
        quantity,
        updated_at: new Date().toISOString()
      })
      .eq('id', itemId)
      .select()
      .single();

    if (error) {
      console.error('Error updating cart item quantity:', error);
      return null;
    }

    return data ? transformDatabaseCartItem(data as DatabaseCartItem) : null;
  } catch (error) {
    console.error('Failed to update cart item quantity:', error);
    return null;
  }
}

export async function removeFromCart(itemId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', itemId);

    if (error) {
      console.error('Error removing cart item:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Failed to remove cart item:', error);
    return false;
  }
}

export async function clearCart(): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    const sessionId = getSessionId();

    let query = supabase.from('cart_items').delete();

    if (user) {
      query = query.eq('user_id', user.id);
    } else {
      query = query.eq('user_session_id', sessionId).is('user_id', null);
    }

    const { error } = await query;

    if (error) {
      console.error('Error clearing cart:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Failed to clear cart:', error);
    return false;
  }
}

export async function getCartItemCount(): Promise<number> {
  try {
    const items = await getCartItems();
    return items.reduce((total, item) => total + item.quantity, 0);
  } catch (error) {
    console.error('Failed to get cart item count:', error);
    return 0;
  }
}

export async function migrateGuestCartToUser(userId: string): Promise<boolean> {
  try {
    const sessionId = getSessionId();

    const { data: guestItems, error: fetchError } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_session_id', sessionId)
      .is('user_id', null);

    if (fetchError || !guestItems || guestItems.length === 0) {
      return true;
    }

    const { data: userItems, error: userFetchError } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_id', userId);

    if (userFetchError) {
      console.error('Error fetching user cart items:', userFetchError);
      return false;
    }

    for (const guestItem of guestItems) {
      const existingUserItem = userItems?.find(
        (item) => item.product_id === guestItem.product_id && item.size === guestItem.size
      );

      if (existingUserItem) {
        await supabase
          .from('cart_items')
          .update({
            quantity: existingUserItem.quantity + guestItem.quantity,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingUserItem.id);

        await supabase
          .from('cart_items')
          .delete()
          .eq('id', guestItem.id);
      } else {
        await supabase
          .from('cart_items')
          .update({ user_id: userId })
          .eq('id', guestItem.id);
      }
    }

    return true;
  } catch (error) {
    console.error('Failed to migrate guest cart:', error);
    return false;
  }
}
