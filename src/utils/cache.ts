import { Product } from '../types/product';

const CACHE_KEY = 'cardinal_products_cache';
const CACHE_EXPIRY_MS = 1000 * 60 * 60;

interface CacheData {
  products: Product[];
  timestamp: number;
}

export function getCachedProducts(): Product[] | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const data: CacheData = JSON.parse(cached);
    const now = Date.now();

    if (now - data.timestamp > CACHE_EXPIRY_MS) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return data.products;
  } catch (error) {
    console.error('Error reading from cache:', error);
    return null;
  }
}

export function setCachedProducts(products: Product[]): void {
  try {
    const data: CacheData = {
      products,
      timestamp: Date.now()
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error writing to cache:', error);
  }
}

export function clearProductCache(): void {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.error('Error clearing cache:', error);
  }
}
