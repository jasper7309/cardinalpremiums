export interface CartItem {
  id: string;
  user_session_id: string;
  user_id?: string | null;
  product_id: string;
  product_name: string;
  product_price: string;
  product_image_url: string;
  size: string;
  quantity: number;
  created_at?: string;
  updated_at?: string;
}

export interface DatabaseCartItem {
  id: string;
  user_session_id: string;
  user_id?: string | null;
  product_id: string;
  product_name: string;
  product_price: string;
  product_image_url: string;
  size: string;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export interface AddToCartParams {
  product_id: string;
  product_name: string;
  product_price: string;
  product_image_url: string;
  size: string;
  quantity?: number;
}
