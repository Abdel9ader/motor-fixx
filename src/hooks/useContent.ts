import { useContentStore } from '@/store/useContentStore';

export const useBusiness = () => useContentStore((s) => s.business);
export const useCategories = () => useContentStore((s) => s.categories);
export const useProducts = () => useContentStore((s) => s.products);
export const useBundles = () => useContentStore((s) => s.bundles);
export const useFaq = () => useContentStore((s) => s.faq);
export const useBrands = () => useContentStore((s) => s.brands);
