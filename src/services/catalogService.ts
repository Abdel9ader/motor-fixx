import { BUNDLES, getBundleById } from '@/data/bundles';
import { CATEGORIES, resolveCategoryId } from '@/data/categories';
import { PRODUCTS, getProductById } from '@/data/products';
import type { Bundle, BundleCategoryId, Category, Product } from '@/types';

export type ProductSortOption = 'default' | 'price-low' | 'price-high' | 'name' | 'rating';
export type PriceRangeOption = '' | '0-100' | '100-300' | '300-500' | '500-1000' | '1000+';
export type BundleSortOption = 'default' | 'saving-high' | 'price-low' | 'price-high' | 'popular';

export interface ProductQueryParams {
  search?: string;
  category?: string;
  priceRange?: PriceRangeOption;
  sort?: ProductSortOption;
  inStockOnly?: boolean;
}

export const catalogService = {
  getCategories(): Category[] {
    return CATEGORIES;
  },

  getCategoryProductCount(categoryId: string): number {
    return PRODUCTS.filter((p) => p.categoryId === categoryId).length;
  },

  getAllProducts(): Product[] {
    return PRODUCTS;
  },

  getProductById(id: number): Product | undefined {
    return getProductById(id);
  },

  getRelatedProducts(product: Product, limit = 4): Product[] {
    return PRODUCTS.filter(
      (p) => p.categoryId === product.categoryId && p.id !== product.id,
    ).slice(0, limit);
  },

  filterProducts(params: ProductQueryParams): Product[] {
    const searchLower = params.search?.trim().toLowerCase() ?? '';
    const resolvedCategory = resolveCategoryId(params.category);

    let list = [...PRODUCTS];

    if (searchLower) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(searchLower) ||
          p.sku.toLowerCase().includes(searchLower) ||
          p.brand.toLowerCase().includes(searchLower) ||
          p.categoryName.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower),
      );
    }

    if (resolvedCategory) {
      list = list.filter((p) => p.categoryId === resolvedCategory);
    }

    if (params.inStockOnly) {
      list = list.filter((p) => p.inStock && p.stock > 0);
    }

    if (params.priceRange) {
      if (params.priceRange === '1000+') {
        list = list.filter((p) => p.price > 1000);
      } else {
        const [min, max] = params.priceRange.split('-').map(Number);
        list = list.filter((p) => p.price >= min && p.price <= max);
      }
    }

    switch (params.sort) {
      case 'price-low':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return list;
  },

  getAllBundles(): Bundle[] {
    return BUNDLES;
  },

  getBundleById(id: number): Bundle | undefined {
    return getBundleById(id);
  },

  getRelatedBundles(bundle: Bundle, limit = 3): Bundle[] {
    return BUNDLES.filter(
      (b) => b.id !== bundle.id && (b.category === bundle.category || b.type === bundle.type),
    ).slice(0, limit);
  },

  filterBundles(
    filter: 'all' | BundleCategoryId,
    sort: BundleSortOption = 'default',
  ): Bundle[] {
    let list = [...BUNDLES];

    if (filter !== 'all') {
      list = list.filter((b) => b.category === filter || b.type === filter);
    }

    switch (sort) {
      case 'saving-high':
        list.sort((a, b) => b.savingsPercent - a.savingsPercent);
        break;
      case 'price-low':
        list.sort((a, b) => a.bundlePrice - b.bundlePrice);
        break;
      case 'price-high':
        list.sort((a, b) => b.bundlePrice - a.bundlePrice);
        break;
      case 'popular':
        list.sort((a, b) => b.sold - a.sold);
        break;
      default:
        list.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));
        break;
    }

    return list;
  },
};
