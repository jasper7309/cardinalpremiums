import { supabase } from '../lib/supabase';
import { Order, OrderItem, OrderWithItems, CreateOrderParams, UserProfile } from '../types/order';

export async function createOrder(params: CreateOrderParams): Promise<Order | null> {
  try {
    const { data: orderNumberData } = await supabase.rpc('generate_order_number');
    const orderNumber = orderNumberData || `ORD-${Date.now()}`;

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([{
        user_id: params.user_id,
        order_number: orderNumber,
        status: 'pending',
        subtotal: params.subtotal,
        tax: params.tax,
        total: params.total,
        shipping_address: params.shipping_address || null,
        customer_full_name: params.customer_full_name,
        customer_email: params.customer_email,
        customer_phone: params.customer_phone,
        customer_alternative_phone: params.customer_alternative_phone || null,
        shipping_street_address: params.shipping_street_address,
        shipping_city: params.shipping_city,
        shipping_state: params.shipping_state,
        shipping_postal_code: params.shipping_postal_code,
        shipping_country: params.shipping_country || 'Nigeria',
        special_instructions: params.special_instructions || null
      }])
      .select()
      .single();

    if (orderError || !order) {
      console.error('Error creating order:', orderError);
      return null;
    }

    const orderItems = params.items.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      product_name: item.product_name,
      product_price: item.product_price,
      product_image_url: item.product_image_url,
      size: item.size,
      quantity: item.quantity
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {
      console.error('Error creating order items:', itemsError);
      await supabase.from('orders').delete().eq('id', order.id);
      return null;
    }

    return order as Order;
  } catch (error) {
    console.error('Failed to create order:', error);
    return null;
  }
}

export async function getUserOrders(userId: string): Promise<OrderWithItems[]> {
  try {
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (ordersError || !orders) {
      console.error('Error fetching orders:', ordersError);
      return [];
    }

    const ordersWithItems: OrderWithItems[] = [];

    for (const order of orders) {
      const { data: items, error: itemsError } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', order.id)
        .order('created_at', { ascending: true });

      if (itemsError) {
        console.error('Error fetching order items:', itemsError);
        continue;
      }

      ordersWithItems.push({
        ...order,
        items: items as OrderItem[]
      });
    }

    return ordersWithItems;
  } catch (error) {
    console.error('Failed to fetch user orders:', error);
    return [];
  }
}

export async function getOrderById(orderId: string): Promise<OrderWithItems | null> {
  try {
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      console.error('Error fetching order:', orderError);
      return null;
    }

    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: true });

    if (itemsError) {
      console.error('Error fetching order items:', itemsError);
      return null;
    }

    return {
      ...order,
      items: items as OrderItem[]
    } as OrderWithItems;
  } catch (error) {
    console.error('Failed to fetch order:', error);
    return null;
  }
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }

    return data as UserProfile;
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
    return null;
  }
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>>
): Promise<UserProfile | null> {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error updating user profile:', error);
      return null;
    }

    return data as UserProfile;
  } catch (error) {
    console.error('Failed to update user profile:', error);
    return null;
  }
}
