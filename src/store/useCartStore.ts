import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Bundle, CartItem, Product } from '@/types';

interface CartState {
  items: CartItem[];
  addProduct: (product: Product, quantity?: number) => { ok: boolean; reason?: string };
  addBundle: (bundle: Bundle, quantity?: number) => { ok: boolean; reason?: string };
  updateQuantity: (id: number, kind: CartItem['kind'], quantity: number) => { ok: boolean; reason?: string };
  removeItem: (id: number, kind: CartItem['kind']) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addProduct: (product, quantity = 1) => {
        if (!product.inStock || product.stock <= 0) {
          return { ok: false, reason: 'المنتج غير متوفر حالياً' };
        }
        const safeQty = Math.max(1, Math.floor(quantity));
        const existing = get().items.find(
          (i) => i.id === product.id && i.kind === 'product',
        );
        const currentQty = existing ? existing.quantity : 0;
        if (currentQty + safeQty > product.stock) {
          return {
            ok: false,
            reason: `الكمية المتاحة فقط ${product.stock} قطعة`,
          };
        }

        if (existing) {
          set({
            items: get().items.map((item) =>
              item.id === product.id && item.kind === 'product'
                ? { ...item, quantity: item.quantity + safeQty }
                : item,
            ),
          });
          return { ok: true };
        }

        const newItem: CartItem = {
          id: product.id,
          kind: 'product',
          sku: product.sku,
          name: product.name,
          price: product.price,
          originalPrice: product.oldPrice,
          quantity: safeQty,
          maxStock: product.stock,
          image: product.image,
          categoryName: product.categoryName,
        };
        set({ items: [...get().items, newItem] });
        return { ok: true };
      },

      addBundle: (bundle, quantity = 1) => {
        if (bundle.stock <= 0) {
          return { ok: false, reason: 'الباقة غير متوفرة حالياً' };
        }
        const safeQty = Math.max(1, Math.floor(quantity));
        const existing = get().items.find(
          (i) => i.id === bundle.id && i.kind === 'bundle',
        );
        const currentQty = existing ? existing.quantity : 0;
        if (currentQty + safeQty > bundle.stock) {
          return {
            ok: false,
            reason: `الكمية المتاحة فقط ${bundle.stock} باقة`,
          };
        }

        if (existing) {
          set({
            items: get().items.map((item) =>
              item.id === bundle.id && item.kind === 'bundle'
                ? { ...item, quantity: item.quantity + safeQty }
                : item,
            ),
          });
          return { ok: true };
        }

        const newItem: CartItem = {
          id: bundle.id,
          kind: 'bundle',
          sku: bundle.sku,
          name: bundle.name,
          price: bundle.bundlePrice,
          originalPrice: bundle.originalPrice,
          quantity: safeQty,
          maxStock: bundle.stock,
          image: bundle.image,
          categoryName: bundle.categoryName,
          bundleItems: bundle.items,
        };
        set({ items: [...get().items, newItem] });
        return { ok: true };
      },

      updateQuantity: (id, kind, quantity) => {
        const target = get().items.find((i) => i.id === id && i.kind === kind);
        if (!target) return { ok: false };

        if (!Number.isFinite(quantity) || quantity < 1) {
          return { ok: false, reason: 'الحد الأدنى للكمية هو 1' };
        }

        const clampedMax = Math.min(target.maxStock, 99);
        if (quantity > clampedMax) {
          return {
            ok: false,
            reason: `الكمية القصوى المتاحة هي ${clampedMax}`,
          };
        }

        set({
          items: get().items.map((item) =>
            item.id === id && item.kind === kind
              ? { ...item, quantity: Math.floor(quantity) }
              : item,
          ),
        });
        return { ok: true };
      },

      removeItem: (id, kind) => {
        set({
          items: get().items.filter((item) => !(item.id === id && item.kind === kind)),
        });
      },

      clearCart: () => {
        set({ items: [] });
      },
    }),
    {
      name: 'motorfix-cart-v2',
    },
  ),
);

export function selectCartTotals(items: CartItem[]) {
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return {
    totalCount,
    subtotal,
    total: subtotal,
  };
}
