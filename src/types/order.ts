export interface Order {
  id: string;
  user_id: string;
  order_number: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  subtotal: number;
  tax: number;
  total: number;
  shipping_address?: string | null;
  customer_full_name?: string | null;
  customer_email?: string | null;
  customer_phone?: string | null;
  customer_alternative_phone?: string | null;
  shipping_street_address?: string | null;
  shipping_city?: string | null;
  shipping_state?: string | null;
  shipping_postal_code?: string | null;
  shipping_country?: string | null;
  special_instructions?: string | null;
  payment_reference?: string | null;
  payment_status: 'pending' | 'success' | 'failed' | 'abandoned';
  payment_method?: string | null;
  paid_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_price: string;
  product_image_url: string;
  size: string;
  quantity: number;
  created_at: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

export interface CreateOrderParams {
  user_id: string;
  subtotal: number;
  tax: number;
  total: number;
  shipping_address?: string;
  customer_full_name: string;
  customer_email: string;
  customer_phone: string;
  customer_alternative_phone?: string;
  shipping_street_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_postal_code: string;
  shipping_country?: string;
  special_instructions?: string;
  items: {
    product_id: string;
    product_name: string;
    product_price: string;
    product_image_url: string;
    size: string;
    quantity: number;
  }[];
}

export interface CheckoutFormData {
  fullName: string;
  email: string;
  phone: string;
  alternativePhone?: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  specialInstructions?: string;
}

export interface UserProfile {
  id: string;
  full_name?: string | null;
  phone?: string | null;
  shipping_address?: string | null;
  created_at: string;
  updated_at: string;
}
