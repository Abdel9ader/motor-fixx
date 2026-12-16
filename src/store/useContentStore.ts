import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { BUNDLES } from '@/data/bundles';
import { BRANDS, BUSINESS_INFO, FAQ_ITEMS } from '@/data/business';
import { CATEGORIES } from '@/data/categories';
import { PRODUCTS } from '@/data/products';
import type { Brand, Bundle, BusinessInfo, Category, FaqItem, Product } from '@/types';
import { PLACEHOLDER_IMAGE } from '@/utils/placeholder';
import { useCartStore } from './useCartStore';
import { useFavoritesStore } from './useFavoritesStore';
import { useToastStore } from './useToastStore';

export const CONTENT_STORAGE_KEY = 'motorfix-content-v1';

export interface ContentData {
  products: Product[];
  categories: Category[];
  bundles: Bundle[];
  business: BusinessInfo;
  faq: FaqItem[];
  brands: Brand[];
}

export type ActionResult = { ok: true } | { ok: false; reason: string };

const OK: ActionResult = { ok: true };
const fail = (reason: string): ActionResult => ({ ok: false, reason });

export const SEED_CONTENT: ContentData = {
  products: PRODUCTS,
  categories: CATEGORIES,
  bundles: BUNDLES,
  business: BUSINESS_INFO,
  faq: FAQ_ITEMS,
  brands: BRANDS,
};

/* ------------------------------ sanitizing ------------------------------ */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasTypes(value: unknown, shape: Record<string, 'string' | 'number'>): boolean {
  return isRecord(value) && Object.entries(shape).every(([key, type]) => typeof value[key] === type);
}

const isProduct = (x: unknown) =>
  hasTypes(x, { id: 'number', sku: 'string', name: 'string', categoryId: 'string', price: 'number', stock: 'number' });
const isCategory = (x: unknown) => hasTypes(x, { id: 'string', name: 'string' });
const isBundle = (x: unknown) =>
  hasTypes(x, { id: 'number', name: 'string', bundlePrice: 'number', originalPrice: 'number' }) &&
  Array.isArray((x as Record<string, unknown>).items);
const isBrand = (x: unknown) => hasTypes(x, { id: 'string', name: 'string' });
const isFaq = (x: unknown) => hasTypes(x, { question: 'string', answer: 'string' });
const isHours = (x: unknown) => hasTypes(x, { days: 'string', hours: 'string' });

/** Uploaded (data:) and external (http) images are kept; build-time asset paths are not stable. */
const isUserImage = (src: string) => src.startsWith('data:') || /^https?:\/\//.test(src);

function restoreImages<T extends { id: string | number; image: string }>(items: T[], seed: T[]): T[] {
  const seedById = new Map(seed.map((s) => [s.id, s]));
  return items.map((item) => {
    const image = typeof item.image === 'string' ? item.image : '';
    if (image && isUserImage(image)) return { ...item, image };
    const seedItem = seedById.get(item.id);
    return { ...item, image: seedItem ? seedItem.image : PLACEHOLDER_IMAGE };
  });
}

function pickArray<T>(value: unknown, guard: (x: unknown) => boolean): T[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.filter(guard) as T[];
}

function mergeBusiness(raw: Record<string, unknown>): BusinessInfo {
  const base = BUSINESS_INFO;
  const section = <K extends keyof BusinessInfo>(key: K): Partial<BusinessInfo[K]> =>
    (isRecord(raw[key]) ? raw[key] : {}) as Partial<BusinessInfo[K]>;

  return {
    ...base,
    ...(raw as Partial<BusinessInfo>),
    location: { ...base.location, ...section('location') },
    contact: { ...base.contact, ...section('contact') },
    stats: { ...base.stats, ...section('stats') },
    developer: { ...base.developer, ...section('developer') },
    workingHours: Array.isArray(raw.workingHours)
      ? (raw.workingHours.filter(isHours) as BusinessInfo['workingHours'])
      : base.workingHours,
  };
}

/** Defensive parser used for both persisted state and imported backup files. */
export function parseContent(raw: unknown): Partial<ContentData> {
  if (!isRecord(raw)) return {};
  const out: Partial<ContentData> = {};

  const products = pickArray<Product>(raw.products, isProduct);
  if (products) out.products = restoreImages(products, PRODUCTS);

  const categories = pickArray<Category>(raw.categories, isCategory);
  if (categories) {
    out.categories = restoreImages(categories, CATEGORIES).map((c) => ({
      ...c,
      description: typeof c.description === 'string' ? c.description : '',
      slug: typeof c.slug === 'string' ? c.slug : c.id,
      legacyNames: Array.isArray(c.legacyNames) ? c.legacyNames : [],
    }));
  }

  const bundles = pickArray<Bundle>(raw.bundles, isBundle);
  if (bundles) out.bundles = restoreImages(bundles, BUNDLES);

  if (isRecord(raw.business)) out.business = mergeBusiness(raw.business);

  const faq = pickArray<FaqItem>(raw.faq, isFaq);
  if (faq) out.faq = faq;

  const brands = pickArray<Brand>(raw.brands, isBrand);
  if (brands) out.brands = brands;

  return out;
}

/* -------------------------------- storage -------------------------------- */

const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      useToastStore
        .getState()
        .showToast(
          'تعذر حفظ التغييرات: مساحة التخزين في المتصفح ممتلئة. استخدم صوراً أصغر أو روابط صور خارجية.',
          'error',
        );
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};

/* --------------------------------- store --------------------------------- */

interface ContentActions {
  saveProduct: (product: Product) => ActionResult;
  deleteProduct: (id: number) => void;
  saveCategory: (category: Category, isNew: boolean) => ActionResult;
  deleteCategory: (id: string) => ActionResult;
  saveBundle: (bundle: Bundle) => ActionResult;
  deleteBundle: (id: number) => void;
  saveBusiness: (business: BusinessInfo) => void;
  saveFaq: (items: FaqItem[]) => void;
  saveBrands: (items: Brand[]) => void;
  importContent: (raw: unknown) => ActionResult;
  resetContent: () => void;
}

type ContentState = ContentData & ContentActions;

export const useContentStore = create<ContentState>()(
  persist(
    (set, get) => ({
      ...SEED_CONTENT,

      saveProduct: (product) => {
        const { products, categories } = get();
        const skuTaken = products.some(
          (p) => p.id !== product.id && p.sku.trim().toLowerCase() === product.sku.trim().toLowerCase(),
        );
        if (skuTaken) return fail('كود المنتج (SKU) مستخدم بالفعل لمنتج آخر');

        const category = categories.find((c) => c.id === product.categoryId);
        if (!category) return fail('التصنيف المختار غير موجود');

        const next: Product = { ...product, categoryName: category.name };
        const exists = products.some((p) => p.id === product.id);
        set({
          products: exists
            ? products.map((p) => (p.id === product.id ? next : p))
            : [next, ...products],
        });
        return OK;
      },

      deleteProduct: (id) => {
        set({ products: get().products.filter((p) => p.id !== id) });
        useCartStore.getState().removeItem(id, 'product');
        useFavoritesStore.getState().removeFavorite(id, 'product');
      },

      saveCategory: (category, isNew) => {
        const { categories, products } = get();
        const exists = categories.some((c) => c.id === category.id);
        if (isNew && exists) return fail('معرّف التصنيف مستخدم بالفعل');

        set({
          categories: exists
            ? categories.map((c) => (c.id === category.id ? category : c))
            : [...categories, category],
          products: products.map((p) =>
            p.categoryId === category.id ? { ...p, categoryName: category.name } : p,
          ),
        });
        return OK;
      },

      deleteCategory: (id) => {
        const inUse = get().products.filter((p) => p.categoryId === id).length;
        if (inUse > 0) {
          return fail(`لا يمكن حذف التصنيف لأنه يحتوي على ${inUse} منتج. انقل المنتجات أو احذفها أولاً`);
        }
        set({ categories: get().categories.filter((c) => c.id !== id) });
        return OK;
      },

      saveBundle: (bundle) => {
        const { bundles } = get();
        const skuTaken = bundles.some(
          (b) => b.id !== bundle.id && b.sku.trim().toLowerCase() === bundle.sku.trim().toLowerCase(),
        );
        if (skuTaken) return fail('كود الباقة (SKU) مستخدم بالفعل لباقة أخرى');

        const exists = bundles.some((b) => b.id === bundle.id);
        set({
          bundles: exists
            ? bundles.map((b) => (b.id === bundle.id ? bundle : b))
            : [bundle, ...bundles],
        });
        return OK;
      },

      deleteBundle: (id) => {
        set({ bundles: get().bundles.filter((b) => b.id !== id) });
        useCartStore.getState().removeItem(id, 'bundle');
        useFavoritesStore.getState().removeFavorite(id, 'bundle');
      },

      saveBusiness: (business) => set({ business }),
      saveFaq: (faq) => set({ faq }),
      saveBrands: (brands) => set({ brands }),

      importContent: (raw) => {
        const source = isRecord(raw) && isRecord(raw.data) ? raw.data : raw;
        const parsed = parseContent(source);
        const keys: (keyof ContentData)[] = ['products', 'categories', 'bundles', 'business', 'faq', 'brands'];
        if (keys.some((key) => parsed[key] === undefined)) {
          return fail('ملف النسخة الاحتياطية غير صالح أو ناقص');
        }
        set(parsed as ContentData);
        return OK;
      },

      resetContent: () => set({ ...SEED_CONTENT }),
    }),
    {
      name: CONTENT_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state): ContentData => ({
        products: state.products,
        categories: state.categories,
        bundles: state.bundles,
        business: state.business,
        faq: state.faq,
        brands: state.brands,
      }),
      merge: (persisted, current) => ({ ...current, ...parseContent(persisted) }),
    },
  ),
);
