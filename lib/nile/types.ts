export type NileProduct = {
  id: string;
  slug: string;
  name: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  image?: string;
  images: string[];
  category?: string;
  available?: boolean;
};

export type NileCategory = { id: string; slug: string; name: string; image?: string };
