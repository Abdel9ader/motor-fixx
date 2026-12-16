import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Building2,
  Database,
  FolderTree,
  HelpCircle,
  Package,
  PackageX,
  Plus,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import {
  useBrands,
  useBundles,
  useBusiness,
  useCategories,
  useFaq,
  useProducts,
} from '@/hooks/useContent';
import { formatCurrency, formatNumber } from '@/utils/formatters';

export function AdminOverviewPage() {
  const products = useProducts();
  const bundles = useBundles();
  const categories = useCategories();
  const brands = useBrands();
  const faq = useFaq();
  const business = useBusiness();

  const outOfStockProducts = products.filter((p) => !p.inStock || p.stock <= 0);
  const lowStockProducts = products.filter((p) => p.inStock && p.stock > 0 && p.stock <= 10);
  const lowStockBundles = bundles.filter((b) => b.stock <= 8);
  const totalInventoryUnits = products.reduce((sum, p) => sum + Math.max(0, p.stock), 0);
  const totalInventoryValue = products.reduce(
    (sum, p) => sum + Math.max(0, p.stock) * p.price,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:p-7">
        <div>
          <h1 className="text-2xl font-black">مرحباً بك في لوحة تحكم {business.name}</h1>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            رقم واتساب الطلبات الحالي:{' '}
            <span className="tabular-nums font-bold text-emerald-400" dir="ltr">
              +{business.contact.whatsappNumber}
            </span>{' '}
            — الموقع: {business.location.short}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/products?action=new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-crimson-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-crimson-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>إضافة منتج جديد</span>
          </Link>
          <Link
            to="/admin/backup"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/15"
          >
            <Database className="h-4 w-4" aria-hidden="true" />
            <span>نسخة احتياطية</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          to="/admin/products"
          className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-crimson-300 hover:shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">إجمالي المنتجات</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700">
              <Package className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="tabular-nums mt-3 text-3xl font-black text-slate-950">
            {products.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            إجمالي المخزون:{' '}
            <span className="tabular-nums font-bold text-slate-800">
              {formatNumber(totalInventoryUnits)}
            </span>{' '}
            قطعة
          </div>
        </Link>

        <Link
          to="/admin/bundles"
          className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-crimson-300 hover:shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">العروض والباقات</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="tabular-nums mt-3 text-3xl font-black text-slate-950">
            {bundles.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            باقات نشطة منها{' '}
            <span className="tabular-nums font-bold text-slate-800">
              {bundles.filter((b) => b.popular).length}
            </span>{' '}
            أكثر مبيعاً
          </div>
        </Link>

        <Link
          to="/admin/categories"
          className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-crimson-300 hover:shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">التصنيفات والماركات</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <FolderTree className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="tabular-nums mt-3 text-3xl font-black text-slate-950">
            {categories.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            بالإضافة إلى <span className="tabular-nums font-bold">{brands.length}</span> علامات
            تجارية
          </div>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">قيمة المخزون التقديرية</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="tabular-nums mt-3 text-2xl font-black text-slate-950">
            {formatCurrency(totalInventoryValue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            بناءً على الأسعار والكميات الحالية
          </div>
        </div>
      </div>

      {/* Alerts & Category distribution */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inventory Alerts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
              <h2 className="text-base font-extrabold text-slate-950">تنبيهات المخزون</h2>
            </div>
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-bold text-crimson-700 hover:underline"
            >
              <span>إدارة المخزون</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {outOfStockProducts.length === 0 &&
          lowStockProducts.length === 0 &&
          lowStockBundles.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              جميع المنتجات والباقات تتمتع بمستوى مخزون جيد.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {outOfStockProducts.map((p) => (
                <div key={`out-${p.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PackageX className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                    <span className="truncate font-bold text-slate-900">{p.name}</span>
                    <span className="font-mono text-xs text-slate-400">{p.sku}</span>
                  </div>
                  <Badge variant="crimson">نفذت الكمية (0)</Badge>
                </div>
              ))}

              {lowStockProducts.slice(0, 6).map((p) => (
                <div key={`low-${p.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900">{p.name}</span>{' '}
                    <span className="font-mono text-xs text-slate-400">({p.sku})</span>
                  </div>
                  <Badge variant="amber">متبقي {p.stock} قطعة</Badge>
                </div>
              ))}

              {lowStockBundles.slice(0, 4).map((b) => (
                <div key={`bnd-${b.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900">{b.name}</span>{' '}
                    <span className="text-xs text-slate-500">(باقة)</span>
                  </div>
                  <Badge variant="amber">متبقي {b.stock} باقة</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Management Sections */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="border-b border-slate-100 pb-3 text-base font-extrabold text-slate-950">
              توزيع المنتجات حسب التصنيف
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs">
              {categories.map((cat) => {
                const count = products.filter((p) => p.categoryId === cat.id).length;
                const pct = products.length > 0 ? Math.round((count / products.length) * 100) : 0;
                return (
                  <li key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-700">
                      <span>{cat.name}</span>
                      <span className="tabular-nums text-slate-500">{count} منتج</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-crimson-600"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/admin/business"
              className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-crimson-300"
            >
              <Building2 className="h-5 w-5 text-crimson-700" aria-hidden="true" />
              <span className="text-sm font-extrabold text-slate-900">بيانات الشركة</span>
              <span className="text-xs text-slate-500">الهاتف، واتساب، العنوان، الإحصائيات</span>
            </Link>

            <Link
              to="/admin/faq"
              className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-crimson-300"
            >
              <HelpCircle className="h-5 w-5 text-crimson-700" aria-hidden="true" />
              <span className="text-sm font-extrabold text-slate-900">
                الأسئلة الشائعة ({faq.length})
              </span>
              <span className="text-xs text-slate-500">تعديل سياسات التوصيل والإرجاع</span>
            </Link>

            <Link
              to="/admin/brands"
              className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-crimson-300"
            >
              <Award className="h-5 w-5 text-crimson-700" aria-hidden="true" />
              <span className="text-sm font-extrabold text-slate-900">
                العلامات التجارية ({brands.length})
              </span>
              <span className="text-xs text-slate-500">إضافة أو تعديل الماركات المعروضة</span>
            </Link>

            <Link
              to="/admin/backup"
              className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-crimson-300"
            >
              <Database className="h-5 w-5 text-crimson-700" aria-hidden="true" />
              <span className="text-sm font-extrabold text-slate-900">النسخ الاحتياطي</span>
              <span className="text-xs text-slate-500">تصدير واستيراد JSON أو استعادة الضبط</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
