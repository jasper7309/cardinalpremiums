export interface Product {
  id: string;
  name: string;
  price: string;
  image_url: string;
  secondary_image_url?: string;
  category: string;
  sizes: string[];
  fabric: string;
  in_stock?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface DatabaseProduct {
  id: string;
  name: string;
  price: string;
  image_url: string;
  secondary_image_url?: string;
  category: string;
  sizes: string[];
  fabric: string;
  in_stock: boolean;
  created_at: string;
  updated_at: string;
}
