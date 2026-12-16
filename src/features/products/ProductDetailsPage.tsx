import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Barcode,
  CheckCircle2,
  Heart,
  MessageCircle,
  PackageSearch,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Truck,
  XCircle,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageMeta } from '@/components/shared/PageMeta';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuantitySelector } from '@/components/ui/QuantitySelector';
import { ProductCard } from '@/features/products/ProductCard';
import { useBusiness, useProducts } from '@/hooks/useContent';
import { useStoreActions } from '@/hooks/useStoreActions';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { calculateDiscountPercent, formatCurrency } from '@/utils/formatters';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

export function ProductDetailsPage() {
  const { id } = useParams();
  const productId = Number.parseInt(id ?? '', 10);
  const business = useBusiness();
  const products = useProducts();
  const product = Number.isNaN(productId) ? undefined : products.find((p) => p.id === productId);

  const [quantity, setQuantity] = useState(1);
  const { handleAddProduct, handleToggleFavorite } = useStoreActions();
  const isFavorite = useFavoritesStore((s) =>
    product ? s.items.some((item) => item.id === product.id && item.kind === 'product') : false,
  );

  if (!product) {
    return (
      <>
        <PageMeta
          title="المنتج غير موجود"
          description="لم يتم العثور على المنتج المطلوب في كتالوج Motor Fix."
          path="/products"
        />
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <EmptyState
            icon={PackageSearch}
            title="عذراً، لم يتم العثور على المنتج"
            description="قد يكون رابط المنتج غير صحيح أو تمت إزالته. يمكنك تصفح جميع المنتجات المتاحة الآن."
            actions={
              <Link
                to="/products"
                className="rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-crimson-800"
              >
                العودة للمنتجات
              </Link>
            }
          />
        </div>
      </>
    );
  }

  const relatedProducts = products
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 4);
  const discount = product.oldPrice
    ? calculateDiscountPercent(product.oldPrice, product.price)
    : 0;
  const savings = product.oldPrice ? product.oldPrice - product.price : 0;

  return (
    <>
      <PageMeta
        title={product.name}
        description={product.longDescription ?? product.description}
        path={`/products/${product.id}`}
        type="product"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          sku: product.sku,
          brand: { '@type': 'Brand', name: product.brand },
          description: product.longDescription ?? product.description,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'EGP',
            price: product.price,
            availability:
              product.inStock && product.stock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            seller: { '@type': 'Organization', name: business.name },
          },
        }}
      />

      <Breadcrumb
        items={[
          { label: 'الرئيسية', to: '/' },
          { label: 'المنتجات', to: '/products' },
          { label: product.categoryName, to: `/products?category=${product.categoryId}` },
          { label: product.name },
        ]}
      />

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8 lg:grid-cols-12">
            {/* Image */}
            <div className="lg:col-span-5">
              <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-8">
                <div className="absolute top-4 start-4 flex flex-wrap gap-2">
                  {discount > 0 ? <Badge variant="emerald">وفر {discount}%</Badge> : null}
                  {product.isPopular ? <Badge variant="crimson">الأكثر مبيعاً</Badge> : null}
                  {product.isNew ? <Badge variant="dark">جديد</Badge> : null}
                </div>
                <img
                  src={product.image}
                  alt={`${product.name} - ${product.brand}`}
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            {/* Info */}
            <div className="flex flex-col lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <Link
                  to={`/products?category=${product.categoryId}`}
                  className="font-bold text-crimson-700 hover:underline"
                >
                  {product.categoryName}
                </Link>
                <div className="flex items-center gap-1.5 text-amber-600">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                  <span className="tabular-nums font-bold text-slate-900">{product.rating}</span>
                  <span className="tabular-nums text-slate-500">({product.reviews} تقييم)</span>
                </div>
              </div>

              <h1 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl">
                {product.name}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {product.longDescription ?? product.description}
              </p>

              {/* Price box */}
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="tabular-nums text-3xl font-black text-slate-950">
                    {formatCurrency(product.price)}
                  </span>
                  {product.oldPrice ? (
                    <span className="tabular-nums text-base text-slate-400 line-through">
                      {formatCurrency(product.oldPrice)}
                    </span>
                  ) : null}
                  {savings > 0 ? (
                    <span className="tabular-nums rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                      وفر {formatCurrency(savings)} ({discount}%)
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Meta grid */}
              <div className="mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5">
                  <Tag className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <div className="text-slate-500">العلامة</div>
                    <div className="font-bold text-slate-900">{product.brand}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5">
                  <Barcode className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div>
                    <div className="text-slate-500">كود القطعة</div>
                    <div className="tabular-nums font-mono font-bold text-slate-900">
                      {product.sku}
                    </div>
                  </div>
                </div>
                <div className="col-span-2 flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 sm:col-span-1">
                  {product.inStock && product.stock > 0 ? (
                    <>
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <div>
                        <div className="text-slate-500">التوفر</div>
                        <div className="tabular-nums font-bold text-emerald-700">
                          متوفر ({product.stock} قطعة)
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                      <div>
                        <div className="text-slate-500">التوفر</div>
                        <div className="font-bold text-red-700">غير متوفر حالياً</div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <QuantitySelector
                  value={quantity}
                  max={Math.max(1, product.stock)}
                  onChange={setQuantity}
                  label="الكمية المطلوبة"
                />

                <button
                  type="button"
                  disabled={!product.inStock || product.stock <= 0}
                  onClick={() => handleAddProduct(product, quantity)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-crimson-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-crimson-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  <span>أضف للسلة</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleFavorite(product.id, 'product', product.name)}
                  aria-pressed={isFavorite}
                  aria-label={isFavorite ? 'إزالة من المفضلة' : 'أضف للمفضلة'}
                  className={`flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-bold transition ${
                    isFavorite
                      ? 'border-crimson-200 bg-crimson-50 text-crimson-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span className="hidden sm:inline">{isFavorite ? 'في المفضلة' : 'المفضلة'}</span>
                </button>
              </div>

              <a
                href={buildWhatsAppInquiryUrl(
                  `مرحباً Motor Fix، أود الاستفسار عن المنتج: ${product.name} (${product.sku})`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>اسأل عن توافق هذه القطعة مع سيارتك عبر واتساب</span>
              </a>

              {/* Specifications */}
              {product.specifications && product.specifications.length > 0 ? (
                <div className="mt-7 border-t border-slate-200 pt-6">
                  <h2 className="text-base font-extrabold text-slate-900">المواصفات الفنية</h2>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {product.specifications.map((spec) => (
                      <li
                        key={spec}
                        className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700"
                      >
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Trust strip */}
              <div className="mt-6 grid gap-3 border-t border-slate-200 pt-5 text-xs text-slate-600 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-crimson-700" aria-hidden="true" />
                  <span>قطع أصلية معتمدة بضمان الجودة</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-crimson-700" aria-hidden="true" />
                  <span>توصيل لكفر الشيخ وجميع محافظات مصر</span>
                </div>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 ? (
            <div className="mt-14">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-slate-950 sm:text-2xl">
                  منتجات ذات صلة
                </h2>
                <Link
                  to={`/products?category=${product.categoryId}`}
                  className="text-sm font-bold text-crimson-700 hover:underline"
                >
                  عرض المزيد
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {relatedProducts.map((rel) => (
                  <ProductCard key={rel.id} product={rel} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
