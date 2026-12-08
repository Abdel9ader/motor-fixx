import { useCallback } from 'react';
import { useCartStore } from '@/store/useCartStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useToastStore } from '@/store/useToastStore';
import type { Bundle, FavoriteItem, Product } from '@/types';

export function useStoreActions() {
  const addProduct = useCartStore((s) => s.addProduct);
  const addBundle = useCartStore((s) => s.addBundle);
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const showToast = useToastStore((s) => s.showToast);

  const handleAddProduct = useCallback(
    (product: Product, quantity = 1) => {
      const result = addProduct(product, quantity);
      if (!result.ok) {
        showToast(result.reason ?? 'تعذر إضافة المنتج', 'error');
        return false;
      }
      showToast(`تمت إضافة "${product.name}" إلى السلة`, 'success');
      return true;
    },
    [addProduct, showToast],
  );

  const handleAddBundle = useCallback(
    (bundle: Bundle, quantity = 1) => {
      const result = addBundle(bundle, quantity);
      if (!result.ok) {
        showToast(result.reason ?? 'تعذر إضافة الباقة', 'error');
        return false;
      }
      showToast(`تمت إضافة "${bundle.name}" إلى السلة`, 'success');
      return true;
    },
    [addBundle, showToast],
  );

  const handleToggleFavorite = useCallback(
    (id: number, kind: FavoriteItem['kind'], label?: string) => {
      const added = toggleFavorite(id, kind);
      showToast(
        added
          ? `تمت إضافة ${label ? `"${label}"` : 'العنصر'} إلى المفضلة`
          : `تمت إزالة ${label ? `"${label}"` : 'العنصر'} من المفضلة`,
        added ? 'success' : 'info',
      );
      return added;
    },
    [toggleFavorite, showToast],
  );

  return {
    handleAddProduct,
    handleAddBundle,
    handleToggleFavorite,
  };
}
