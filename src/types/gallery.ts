export type GalleryCategory = 'Clean Product Grid' | 'On-model Shots' | 'Flat Lays' | 'Fabric Close-ups';

export interface GalleryImage {
  id: string;
  image_url: string;
  hover_text: string;
  category: GalleryCategory;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface DatabaseGalleryImage {
  id: string;
  image_url: string;
  hover_text: string;
  category: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}
