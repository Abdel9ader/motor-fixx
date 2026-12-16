import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Tag, Trash2 } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageMeta } from '@/components/shared/PageMeta';
import { EmptyState } from '@/components/ui/EmptyState';
import { BundleCard } from '@/features/offers/BundleCard';
import { ProductCard } from '@/features/products/ProductCard';
import { useBundles, useProducts } from '@/hooks/useContent';
import { useStoreActions } from '@/hooks/useStoreActions';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useToastStore } from '@/store/useToastStore';
import type { Bundle, Product } from '@/types';

export function FavoritesPage() {
  const products = useProducts();
  const bundles = useBundles();
  const favoriteRefs = useFavoritesStore((s) => s.items);
  const clearFavorites = useFavoritesStore((s) => s.clearFavorites);
  const { handleAddProduct, handleAddBundle } = useStoreActions();
  const showToast = useToastStore((s) => s.showToast);
  const [confirmClear, setConfirmClear] = useState(false);

  const favProducts: Product[] = favoriteRefs
    .filter((f) => f.kind === 'product')
    .map((f) => products.find((p) => p.id === f.id))
    .filter((p): p is Product => Boolean(p));

  const favBundles: Bundle[] = favoriteRefs
    .filter((f) => f.kind === 'bundle')
    .map((f) => bundles.find((b) => b.id === f.id))
    .filter((b): b is Bundle => Boolean(b));

  const totalCount = favProducts.length + favBundles.length;

  const handleAddAllToCart = () => {
    let addedCount = 0;
    favProducts.forEach((p) => {
      if (handleAddProduct(p, 1)) addedCount += 1;
    });
    favBundles.forEach((b) => {
      if (handleAddBundle(b, 1)) addedCount += 1;
    });
    if (addedCount > 0) {
      showToast(`تمت إضافة ${addedCount} عناصر من المفضلة إلى السلة`, 'success');
    }
  };

  return (
    <>
      <PageMeta
        title="المفضلة"
        description="قائمة المنتجات والباقات المفضلة لديك في Motor Fix."
        path="/favorites"
      />
      <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'المفضلة' }]} />

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700">
                <Heart className="h-5 w-5 fill-current" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-950 sm:text-2xl">
                  منتجاتك المفضلة (<span className="tabular-nums">{totalCount}</span>)
                </h1>
                <p className="text-xs text-slate-500 sm:text-sm">
                  يمكنك الاحتفاظ بالقطع هنا والعودة لإضافتها للسلة في أي وقت
                </p>
              </div>
            </div>

            {totalCount > 0 ? (
              <div className="flex flex-wrap items-center gap-2.5">
                {confirmClear ? (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs">
                    <span className="font-bold text-red-900">تأكيد مسح المفضلة؟</span>
                    <button
                      type="button"
                      onClick={() => {
                        clearFavorites();
                        setConfirmClear(false);
                        showToast('تم تفريغ قائمة المفضلة', 'info');
                      }}
                      className="rounded-lg bg-red-600 px-2.5 py-1 font-bold text-white hover:bg-red-700"
                    >
                      نعم، امسح
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-lg bg-white px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>مسح الكل</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleAddAllToCart}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-crimson-700 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-crimson-800"
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  <span>أضف الكل للسلة</span>
                </button>
              </div>
            ) : null}
          </div>

          {totalCount === 0 ? (
            <EmptyState
              icon={Heart}
              title="قائمة المفضلة فارغة"
              description="لم تقم بإضافة أي منتج أو باقة إلى المفضلة بعد. تصفح منتجاتنا واحفظ ما يهمك."
              actions={
                <>
                  <Link
                    to="/products"
                    className="rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    تصفح المنتجات
                  </Link>
                  <Link
                    to="/offers"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-800"
                  >
                    <Tag className="h-4 w-4" aria-hidden="true" />
                    العروض الحالية
                  </Link>
                </>
              }
            />
          ) : (
            <div className="space-y-10">
              {favProducts.length > 0 ? (
                <div>
                  <h2 className="mb-4 text-lg font-extrabold text-slate-900">المنتجات المحفوظة</h2>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {favProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </div>
              ) : null}

              {favBundles.length > 0 ? (
                <div>
                  <h2 className="mb-4 text-lg font-extrabold text-slate-900">الباقات المحفوظة</h2>
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {favBundles.map((bundle) => (
                      <BundleCard key={bundle.id} bundle={bundle} />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
