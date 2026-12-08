export type CategoryId =
  | 'oils'
  | 'batteries'
  | 'tires'
  | 'filters'
  | 'engine'
  | 'electrical'
  | 'brakes'
  | 'cooling'
  | 'fuel'
  | 'wheels'
  | 'accessories';

export interface Category {
  id: CategoryId;
  slug: string;
  name: string;
  description: string;
  image: string;
  legacyNames: string[];
}

export interface Brand {
  id: string;
  name: string;
  description: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  categoryId: CategoryId;
  categoryName: string;
  brand: string;
  image: string;
  description: string;
  longDescription?: string;
  price: number;
  oldPrice?: number;
  stock: number;
  inStock: boolean;
  rating: number;
  reviews: number;
  sold?: number;
  isNew?: boolean;
  isPopular?: boolean;
  isFeatured?: boolean;
  specifications?: string[];
}

export interface BundleItem {
  name: string;
  qty: number;
}

export type BundleCategoryId = 'maintenance' | 'bundle' | 'electrical' | 'season';

export interface Bundle {
  id: number;
  sku: string;
  name: string;
  category: BundleCategoryId;
  type: BundleCategoryId;
  categoryName: string;
  image: string;
  description: string;
  longDescription?: string;
  items: BundleItem[];
  originalPrice: number;
  bundlePrice: number;
  savings: number;
  savingsPercent: number;
  rating: number;
  reviews: number;
  sold: number;
  stock: number;
  popular: boolean;
  limited: boolean;
}

export interface CartItem {
  id: number;
  kind: 'product' | 'bundle';
  sku: string;
  name: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  maxStock: number;
  image: string;
  categoryName: string;
  bundleItems?: BundleItem[];
}

export interface FavoriteItem {
  id: number;
  kind: 'product' | 'bundle';
}

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  address: string;
  notes?: string;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}
