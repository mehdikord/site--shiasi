export type TaxonomyRow = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  count: number;
  updatedAt: string;
};

export type TaxonomyInput = {
  id?: number;
  name: string;
  slug: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
  seoTitle?: string;
  seoDescription?: string;
};

export type TaxonomyFeatures = { description?: boolean; sortOrder?: boolean; active?: boolean; seo?: boolean };
