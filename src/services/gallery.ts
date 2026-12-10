import { supabase } from '../lib/supabase';
import { GalleryImage, DatabaseGalleryImage, GalleryCategory } from '../types/gallery';

function transformDatabaseGalleryImage(dbImage: DatabaseGalleryImage): GalleryImage {
  return {
    id: dbImage.id,
    image_url: dbImage.image_url,
    hover_text: dbImage.hover_text,
    category: dbImage.category as GalleryCategory,
    sort_order: dbImage.sort_order,
    created_at: dbImage.created_at,
    updated_at: dbImage.updated_at
  };
}

export async function getAllGalleryImages(): Promise<GalleryImage[]> {
  try {
    const { data, error } = await supabase
      .from('gallery_images')
      .select('*')
      .order('category', { ascending: true })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Database error fetching gallery images:', error);
      throw error;
    }

    if (data) {
      return data.map(transformDatabaseGalleryImage);
    }

    return [];
  } catch (error) {
    console.error('Failed to fetch gallery images:', error);
    throw error;
  }
}

export async function getGalleryImagesByCategory(category: GalleryCategory): Promise<GalleryImage[]> {
  try {
    const { data, error } = await supabase
      .from('gallery_images')
      .select('*')
      .eq('category', category)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Database error fetching gallery images by category:', error);
      throw error;
    }

    if (data) {
      return data.map(transformDatabaseGalleryImage);
    }

    return [];
  } catch (error) {
    console.error('Failed to fetch gallery images by category:', error);
    throw error;
  }
}

export async function getGalleryImageById(id: string): Promise<GalleryImage | null> {
  try {
    const { data, error } = await supabase
      .from('gallery_images')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Database error fetching gallery image:', error);
      throw error;
    }

    if (data) {
      return transformDatabaseGalleryImage(data as DatabaseGalleryImage);
    }

    return null;
  } catch (error) {
    console.error('Failed to fetch gallery image:', error);
    throw error;
  }
}

export async function createGalleryImage(
  imageData: Omit<GalleryImage, 'id' | 'created_at' | 'updated_at'>
): Promise<GalleryImage> {
  try {
    const { data, error } = await supabase
      .from('gallery_images')
      .insert([{
        image_url: imageData.image_url,
        hover_text: imageData.hover_text,
        category: imageData.category,
        sort_order: imageData.sort_order || 0,
      }])
      .select()
      .single();

    if (error) {
      console.error('Database error creating gallery image:', error);
      throw error;
    }

    if (!data) {
      throw new Error('No data returned from insert');
    }

    return transformDatabaseGalleryImage(data as DatabaseGalleryImage);
  } catch (error) {
    console.error('Failed to create gallery image:', error);
    throw error;
  }
}

export async function updateGalleryImage(
  id: string,
  imageData: Partial<Omit<GalleryImage, 'id' | 'created_at' | 'updated_at'>>
): Promise<GalleryImage> {
  try {
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (imageData.image_url !== undefined) updateData.image_url = imageData.image_url;
    if (imageData.hover_text !== undefined) updateData.hover_text = imageData.hover_text;
    if (imageData.category !== undefined) updateData.category = imageData.category;
    if (imageData.sort_order !== undefined) updateData.sort_order = imageData.sort_order;

    const { data, error } = await supabase
      .from('gallery_images')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Database error updating gallery image:', error);
      throw error;
    }

    if (!data) {
      throw new Error('No data returned from update');
    }

    return transformDatabaseGalleryImage(data as DatabaseGalleryImage);
  } catch (error) {
    console.error('Failed to update gallery image:', error);
    throw error;
  }
}

export async function deleteGalleryImage(id: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('gallery_images')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Database error deleting gallery image:', error);
      throw error;
    }
  } catch (error) {
    console.error('Failed to delete gallery image:', error);
    throw error;
  }
}

export interface MigrationResult {
  success: boolean;
  migratedCount: number;
  skippedCount: number;
  errors: string[];
}

export async function migrateProductsToGallery(): Promise<MigrationResult> {
  const result: MigrationResult = {
    success: true,
    migratedCount: 0,
    skippedCount: 0,
    errors: []
  };

  try {
    const { getAllProducts } = await import('./products');
    const products = await getAllProducts();

    if (products.length === 0) {
      throw new Error('No products found to migrate');
    }

    const existingImages = await getAllGalleryImages();
    const existingUrls = new Set(existingImages.map(img => img.image_url));

    const imagesToInsert: Array<{
      image_url: string;
      hover_text: string;
      category: GalleryCategory;
      sort_order: number;
    }> = [];

    products.forEach((product, index) => {
      const baseOrder = index * 10;

      if (!existingUrls.has(product.image_url)) {
        imagesToInsert.push({
          image_url: product.image_url,
          hover_text: product.name,
          category: 'Clean Product Grid',
          sort_order: baseOrder
        });
      } else {
        result.skippedCount++;
      }

      if (product.secondary_image_url && !existingUrls.has(product.secondary_image_url)) {
        imagesToInsert.push({
          image_url: product.secondary_image_url,
          hover_text: product.name,
          category: 'On-model Shots',
          sort_order: baseOrder + 1
        });
      } else if (product.secondary_image_url) {
        result.skippedCount++;
      }

      if (!existingUrls.has(product.image_url)) {
        imagesToInsert.push({
          image_url: product.image_url,
          hover_text: `${product.name} - Flat Lay`,
          category: 'Flat Lays',
          sort_order: baseOrder + 2
        });
      } else {
        result.skippedCount++;
      }

      if (!existingUrls.has(product.image_url)) {
        imagesToInsert.push({
          image_url: product.image_url,
          hover_text: `${product.name} - Fabric Detail`,
          category: 'Fabric Close-ups',
          sort_order: baseOrder + 3
        });
      } else {
        result.skippedCount++;
      }
    });

    if (imagesToInsert.length === 0) {
      result.success = true;
      result.errors.push('All product images already exist in gallery');
      return result;
    }

    const { data, error } = await supabase
      .from('gallery_images')
      .insert(imagesToInsert)
      .select();

    if (error) {
      console.error('Database error during migration:', error);
      result.success = false;
      result.errors.push(error.message);
      return result;
    }

    result.migratedCount = data?.length || 0;
    result.success = true;

  } catch (error) {
    console.error('Failed to migrate products to gallery:', error);
    result.success = false;
    result.errors.push(error instanceof Error ? error.message : 'Unknown error');
  }

  return result;
}
