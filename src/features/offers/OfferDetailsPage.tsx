import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  Package,
  PackageSearch,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Users,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageMeta } from '@/components/shared/PageMeta';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuantitySelector } from '@/components/ui/QuantitySelector';
import { BundleCard } from '@/features/offers/BundleCard';
import { useBundles } from '@/hooks/useContent';
import { useStoreActions } from '@/hooks/useStoreActions';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { formatCurrency, formatNumber } from '@/utils/formatters';

export function OfferDetailsPage() {
  const { id } = useParams();
  const bundleId = Number.parseInt(id ?? '', 10);
  const bundles = useBundles();
  const bundle = Number.isNaN(bundleId) ? undefined : bundles.find((b) => b.id === bundleId);

  const [quantity, setQuantity] = useState(1);
  const { handleAddBundle, handleToggleFavorite } = useStoreActions();
  const isFavorite = useFavoritesStore((s) =>
    bundle ? s.items.some((item) => item.id === bundle.id && item.kind === 'bundle') : false,
  );

  if (!bundle) {
    return (
      <>
        <PageMeta
          title="الباقة غير موجودة"
          description="لم يتم العثور على الباقة المطلوبة في Motor Fix."
          path="/offers"
        />
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <EmptyState
            icon={PackageSearch}
            title="عذراً، لم يتم العثور على الباقة"
            description="قد يكون رابط العرض غير صحيح. يمكنك تصفح جميع الباقات المخفضة الآن."
            actions={
              <Link
                to="/offers"
                className="rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white"
              >
                العودة للعروض
              </Link>
            }
          />
        </div>
      </>
    );
  }

  const relatedBundles = bundles
    .filter(
      (b) => b.id !== bundle.id && (b.category === bundle.category || b.type === bundle.type),
    )
    .slice(0, 3);

  return (
    <>
      <PageMeta
        title={bundle.name}
        description={bundle.longDescription ?? bundle.description}
        path={`/offers/${bundle.id}`}
      />
      <Breadcrumb
        items={[
          { label: 'الرئيسية', to: '/' },
          { label: 'العروض والباقات', to: '/offers' },
          { label: bundle.name },
        ]}
      />

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-900">
                <img
                  src={bundle.image}
                  alt={bundle.name}
                  className="h-full w-full object-cover opacity-90"
                />
                <div className="absolute top-4 start-4 flex flex-wrap gap-2">
                  <Badge variant="emerald">وفر {bundle.savingsPercent}%</Badge>
                  {bundle.popular ? <Badge variant="crimson">الأكثر مبيعاً</Badge> : null}
                  {bundle.limited ? <Badge variant="amber">كمية محدودة</Badge> : null}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <Package className="mx-auto mb-1 h-4 w-4 text-crimson-700" aria-hidden="true" />
                  <div className="tabular-nums font-bold text-slate-900">
                    {bundle.items.length} قطع
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <Star
                    className="mx-auto mb-1 h-4 w-4 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                  <div className="tabular-nums font-bold text-slate-900">
                    {bundle.rating} ({bundle.reviews})
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <Users className="mx-auto mb-1 h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <div className="tabular-nums font-bold text-slate-900">
                    {formatNumber(bundle.sold)}+ طلب
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:col-span-7">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-crimson-700">{bundle.categoryName}</span>
                <span className="tabular-nums font-mono text-slate-400">{bundle.sku}</span>
              </div>

              <h1 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl">
                {bundle.name}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {bundle.longDescription ?? bundle.description}
              </p>

              {/* Pricing */}
              <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-3">
                <div>
                  <div className="text-xs text-slate-500">السعر الأصلي</div>
                  <div className="tabular-nums mt-0.5 text-base font-bold text-slate-400 line-through">
                    {formatCurrency(bundle.originalPrice)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">سعر الباقة</div>
                  <div className="tabular-nums mt-0.5 text-2xl font-black text-slate-950">
                    {formatCurrency(bundle.bundlePrice)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">قيمة التوفير</div>
                  <div className="tabular-nums mt-0.5 text-base font-extrabold text-emerald-700">
                    {formatCurrency(bundle.savings)} ({bundle.savingsPercent}%)
                  </div>
                </div>
              </div>

              {/* Included items */}
              <div className="mt-6">
                <h2 className="text-base font-extrabold text-slate-900">محتويات الباقة</h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {bundle.items.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                    >
                      <span className="inline-flex items-center gap-2 font-semibold text-slate-800">
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                        {item.name}
                      </span>
                      <span className="tabular-nums rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                        الكمية: {item.qty}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <QuantitySelector
                  value={quantity}
                  max={Math.max(1, bundle.stock)}
                  onChange={setQuantity}
                  label="عدد الباقات"
                />

                <button
                  type="button"
                  disabled={bundle.stock <= 0}
                  onClick={() => handleAddBundle(bundle, quantity)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-crimson-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-crimson-800 disabled:bg-slate-200 disabled:text-slate-500"
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  <span>أضف الباقة للسلة</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleFavorite(bundle.id, 'bundle', bundle.name)}
                  aria-pressed={isFavorite}
                  className={`flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-bold transition ${
                    isFavorite
                      ? 'border-crimson-200 bg-crimson-50 text-crimson-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{isFavorite ? 'في المفضلة' : 'أضف للمفضلة'}</span>
                </button>
              </div>

              <div className="mt-6 grid gap-3 border-t border-slate-200 pt-5 text-xs text-slate-600 sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-crimson-700" aria-hidden="true" />
                  <span>توصيل منظم لكفر الشيخ والمحافظات</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-crimson-700" aria-hidden="true" />
                  <span>جميع القطع أصلية 100%</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-crimson-700" aria-hidden="true" />
                  <span>إرجاع خلال 7 أيام وفق الشروط</span>
                </div>
              </div>
            </div>
          </div>

          {relatedBundles.length > 0 ? (
            <div className="mt-14">
              <h2 className="mb-6 text-xl font-extrabold text-slate-950 sm:text-2xl">
                باقات مشابهة
              </h2>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {relatedBundles.map((rel) => (
                  <BundleCard key={rel.id} bundle={rel} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
