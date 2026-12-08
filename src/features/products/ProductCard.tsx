import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, Heart, ShoppingCart, Star, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useStoreActions } from '@/hooks/useStoreActions';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import type { Product } from '@/types';
import { calculateDiscountPercent, formatCurrency } from '@/utils/formatters';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const isFavorite = useFavoritesStore((s) =>
    s.items.some((item) => item.id === product.id && item.kind === 'product'),
  );
  const { handleAddProduct, handleToggleFavorite } = useStoreActions();

  const discount = product.oldPrice
    ? calculateDiscountPercent(product.oldPrice, product.price)
    : 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
      {/* Image area */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 p-4">
        <div className="absolute top-3 start-3 z-10 flex flex-wrap gap-1.5">
          {product.isPopular ? <Badge variant="crimson">الأكثر مبيعاً</Badge> : null}
          {product.isNew ? <Badge variant="dark">جديد</Badge> : null}
          {discount > 0 ? <Badge variant="emerald">وفر {discount}%</Badge> : null}
        </div>

        <button
          type="button"
          onClick={() => handleToggleFavorite(product.id, 'product', product.name)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} إلى المفضلة`}
          className={`absolute top-3 end-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 ${
            isFavorite
              ? 'border-crimson-200 text-crimson-700'
              : 'border-slate-200 text-slate-500 hover:text-crimson-700'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>

        <Link
          to={`/products/${product.id}`}
          className="flex h-full w-full items-center justify-center"
        >
          <img
            src={product.image}
            alt={`${product.name} - ${product.brand}`}
            loading="lazy"
            className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
          />
        </Link>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-semibold text-crimson-700">{product.categoryName}</span>
          <span className="tabular-nums font-mono text-[11px] text-slate-400">
            {product.sku}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-1.5 text-base font-bold text-slate-900 transition hover:text-crimson-700 line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
          {product.description}
        </p>

        {/* Rating & stock */}
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1 text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="tabular-nums font-bold text-slate-800">{product.rating}</span>
            <span className="tabular-nums text-slate-400">({product.reviews})</span>
          </div>

          {product.inStock && product.stock > 0 ? (
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {product.stock <= 5 ? `متبقي ${product.stock}` : 'متوفر'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-semibold text-red-600">
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              غير متوفر
            </span>
          )}
        </div>

        {/* Price & actions */}
        <div className="mt-auto border-t border-slate-100 pt-4">
          <div className="mb-3 flex items-baseline gap-2">
            <span className="tabular-nums text-lg font-extrabold text-slate-950">
              {formatCurrency(product.price)}
            </span>
            {product.oldPrice ? (
              <span className="tabular-nums text-xs text-slate-400 line-through">
                {formatCurrency(product.oldPrice)}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!product.inStock || product.stock <= 0}
              onClick={() => handleAddProduct(product, 1)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-crimson-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>{product.stock > 0 ? 'أضف للسلة' : 'نفذت الكمية'}</span>
            </button>

            <Link
              to={`/products/${product.id}`}
              aria-label={`عرض تفاصيل ${product.name}`}
              className="flex h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>التفاصيل</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
