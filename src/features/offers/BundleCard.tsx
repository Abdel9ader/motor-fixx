import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, Heart, Package, ShoppingCart, Star, Users } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useStoreActions } from '@/hooks/useStoreActions';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import type { Bundle } from '@/types';
import { formatCurrency, formatNumber } from '@/utils/formatters';

interface BundleCardProps {
  bundle: Bundle;
}

export function BundleCard({ bundle }: BundleCardProps) {
  const isFavorite = useFavoritesStore((s) =>
    s.items.some((item) => item.id === bundle.id && item.kind === 'bundle'),
  );
  const { handleAddBundle, handleToggleFavorite } = useStoreActions();

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
        <img
          src={bundle.image}
          alt={bundle.name}
          loading="lazy"
          className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

        <div className="absolute top-3 start-3 flex flex-wrap gap-1.5">
          <Badge variant="emerald">وفر {bundle.savingsPercent}%</Badge>
          {bundle.popular ? <Badge variant="crimson">الأكثر مبيعاً</Badge> : null}
          {bundle.limited ? <Badge variant="amber">كمية محدودة</Badge> : null}
        </div>

        <button
          type="button"
          onClick={() => handleToggleFavorite(bundle.id, 'bundle', bundle.name)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `إزالة ${bundle.name} من المفضلة` : `إضافة ${bundle.name} إلى المفضلة`}
          className={`absolute top-3 end-3 flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 ${
            isFavorite
              ? 'border-crimson-200 text-crimson-700'
              : 'border-slate-200 text-slate-600 hover:text-crimson-700'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>

        <div className="absolute bottom-3 start-3 end-3 flex items-center justify-between text-xs text-white">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/75 px-2.5 py-1 font-semibold backdrop-blur-xs">
            <Package className="h-3.5 w-3.5 text-crimson-400" aria-hidden="true" />
            {bundle.items.length} قطع بالباقة
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/75 px-2.5 py-1 tabular-nums backdrop-blur-xs">
            <Users className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            {formatNumber(bundle.sold)}+ طلب
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-crimson-700">{bundle.categoryName}</span>
          <div className="flex items-center gap-1 text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="tabular-nums font-bold text-slate-800">{bundle.rating}</span>
            <span className="tabular-nums text-slate-400">({bundle.reviews})</span>
          </div>
        </div>

        <Link
          to={`/offers/${bundle.id}`}
          className="mt-1.5 text-lg font-extrabold text-slate-900 transition hover:text-crimson-700"
        >
          {bundle.name}
        </Link>
        <p className="mt-1 text-xs text-slate-600">{bundle.description}</p>

        <ul className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
          {bundle.items.slice(0, 4).map((item) => (
            <li key={item.name} className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{item.name}</span>
              </span>
              <span className="tabular-nums font-bold text-slate-500">×{item.qty}</span>
            </li>
          ))}
          {bundle.items.length > 4 ? (
            <li className="pt-0.5 text-[11px] font-semibold text-crimson-700">
              + {bundle.items.length - 4} عناصر أخرى داخل الباقة
            </li>
          ) : null}
        </ul>

        <div className="mt-auto pt-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex items-baseline gap-2">
              <span className="tabular-nums text-xl font-extrabold text-slate-950">
                {formatCurrency(bundle.bundlePrice)}
              </span>
              <span className="tabular-nums text-xs text-slate-400 line-through">
                {formatCurrency(bundle.originalPrice)}
              </span>
            </div>
            <span className="tabular-nums rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
              وفر {formatCurrency(bundle.savings)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={bundle.stock <= 0}
              onClick={() => handleAddBundle(bundle, 1)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-crimson-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-crimson-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>أضف الباقة للسلة</span>
            </button>

            <Link
              to={`/offers/${bundle.id}`}
              className="flex h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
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
