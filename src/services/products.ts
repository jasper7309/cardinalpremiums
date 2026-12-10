import { supabase } from '../lib/supabase';
import { Product, DatabaseProduct } from '../types/product';
import { getCachedProducts, setCachedProducts } from '../utils/cache';

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: '3 in 1 Cardinal Polo Club Boxers',
    price: '₦10,000',
    image_url: 'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762425530/ChatGPT_Image_Nov_6_2025_11_38_19_AM_gpv2pe.png',
    category: 'Boxers',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    fabric: 'Premium Quality | GSM 250'
  },
  {
    id: '2',
    name: '3 in 1 5 Star Microskin Boxer',
    price: '₦10,000',
    image_url: 'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762427339/ChatGPT_Image_Nov_6_2025_12_08_37_PM_a8ljpq.png',
    category: 'Boxers',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    fabric: 'Lycra | GSM 250'
  },
  {
    id: '3',
    name: '5 Star Microskin Boxer Black',
    price: '₦10,000',
    image_url: 'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762426574/ChatGPT_Image_Nov_6_2025_11_55_49_AM_ldfc16.png',
    category: 'Boxers',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    fabric: 'Lycra | GSM 250'
  },
  {
    id: '4',
    name: 'Cardinal Polo Club Boxers Red',
    price: '₦10,000',
    image_url: 'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762428282/Screenshot_2025-11-06_122139_hnhs4u.png',
    category: 'Boxers',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    fabric: 'Premium Quality | GSM 250'
  },
  {
    id: '5',
    name: 'Cardinal Polo Club Boxers Violet',
    price: '₦10,000',
    image_url: 'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762428825/ChatGPT_Image_Nov_6_2025_12_33_09_PM_p3g1xj.png',
    category: 'Boxers',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    fabric: 'Premium Quality | GSM 250'
  },
  {
    id: '6',
    name: 'Cardinal Polo Club Boxers Blue',
    price: '₦10,000',
    image_url: 'https://res.cloudinary.com/dgxsyq2tf/image/upload/v1762430492/ChatGPT_Image_Nov_6_2025_01_01_13_PM_gekg1h.png',
    category: 'Boxers',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    fabric: 'Premium Quality | GSM 250'
  }
];

function transformDatabaseProduct(dbProduct: DatabaseProduct): Product {
  return {
    id: dbProduct.id,
    name: dbProduct.name,
    price: dbProduct.price,
    image_url: dbProduct.image_url,
    secondary_image_url: dbProduct.secondary_image_url,
    category: dbProduct.category,
    sizes: dbProduct.sizes,
    fabric: dbProduct.fabric,
    in_stock: dbProduct.in_stock,
    created_at: dbProduct.created_at,
    updated_at: dbProduct.updated_at
  };
}

export async function getAllProducts(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('in_stock', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Database error:', error);
      const cached = getCachedProducts();
      if (cached) {
        console.log('Using cached products due to database error');
        return cached;
      }
      console.log('Using fallback products due to database error and no cache');
      return FALLBACK_PRODUCTS;
    }

    if (data && data.length > 0) {
      const products = data.map(transformDatabaseProduct);
      setCachedProducts(products);
      return products;
    }

    const cached = getCachedProducts();
    if (cached) {
      console.log('No products in database, using cache');
      return cached;
    }

    console.log('No products in database or cache, using fallback');
    return FALLBACK_PRODUCTS;
  } catch (error) {
    console.error('Failed to fetch products:', error);
    const cached = getCachedProducts();
    if (cached) {
      console.log('Using cached products due to fetch error');
      return cached;
    }
    console.log('Using fallback products due to fetch error and no cache');
    return FALLBACK_PRODUCTS;
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .eq('in_stock', true)
      .maybeSingle();

    if (error) {
      console.error('Database error fetching product:', error);
      const cached = getCachedProducts();
      if (cached) {
        const cachedProduct = cached.find(p => p.id === id);
        if (cachedProduct) return cachedProduct;
      }
      const fallbackProduct = FALLBACK_PRODUCTS.find(p => p.id === id);
      return fallbackProduct || null;
    }

    if (data) {
      return transformDatabaseProduct(data as DatabaseProduct);
    }

    const cached = getCachedProducts();
    if (cached) {
      const cachedProduct = cached.find(p => p.id === id);
      if (cachedProduct) return cachedProduct;
    }

    const fallbackProduct = FALLBACK_PRODUCTS.find(p => p.id === id);
    return fallbackProduct || null;
  } catch (error) {
    console.error('Failed to fetch product:', error);
    const cached = getCachedProducts();
    if (cached) {
      const cachedProduct = cached.find(p => p.id === id);
      if (cachedProduct) return cachedProduct;
    }
    const fallbackProduct = FALLBACK_PRODUCTS.find(p => p.id === id);
    return fallbackProduct || null;
  }
}

export async function getAllProductsForAdmin(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Database error:', error);
      throw error;
    }

    if (data) {
      return data.map(transformDatabaseProduct);
    }

    return [];
  } catch (error) {
    console.error('Failed to fetch products:', error);
    throw error;
  }
}

export async function createProduct(productData: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
  try {
    const { data, error } = await supabase
      .from('products')
      .insert([{
        name: productData.name,
        price: productData.price,
        image_url: productData.image_url,
        secondary_image_url: productData.secondary_image_url || null,
        category: productData.category,
        sizes: productData.sizes,
        fabric: productData.fabric,
        in_stock: productData.in_stock ?? true,
      }])
      .select()
      .single();

    if (error) {
      console.error('Database error creating product:', error);
      throw error;
    }

    if (!data) {
      throw new Error('No data returned from insert');
    }

    return transformDatabaseProduct(data as DatabaseProduct);
  } catch (error) {
    console.error('Failed to create product:', error);
    throw error;
  }
}

export async function updateProduct(id: string, productData: Partial<Product>): Promise<Product> {
  try {
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (productData.name !== undefined) updateData.name = productData.name;
    if (productData.price !== undefined) updateData.price = productData.price;
    if (productData.image_url !== undefined) updateData.image_url = productData.image_url;
    if (productData.secondary_image_url !== undefined) updateData.secondary_image_url = productData.secondary_image_url || null;
    if (productData.category !== undefined) updateData.category = productData.category;
    if (productData.sizes !== undefined) updateData.sizes = productData.sizes;
    if (productData.fabric !== undefined) updateData.fabric = productData.fabric;
    if (productData.in_stock !== undefined) updateData.in_stock = productData.in_stock;

    const { data, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Database error updating product:', error);
      throw error;
    }

    if (!data) {
      throw new Error('No data returned from update');
    }

    return transformDatabaseProduct(data as DatabaseProduct);
  } catch (error) {
    console.error('Failed to update product:', error);
    throw error;
  }
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Database error deleting product:', error);
      throw error;
    }
  } catch (error) {
    console.error('Failed to delete product:', error);
    throw error;
  }
}

export async function toggleProductStock(id: string, in_stock: boolean): Promise<Product> {
  return updateProduct(id, { in_stock });
}
