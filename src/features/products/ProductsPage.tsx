import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  PackageX,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageMeta } from '@/components/shared/PageMeta';
import { EmptyState } from '@/components/ui/EmptyState';
import { resolveCategoryId } from '@/data/categories';
import { ProductCard } from '@/features/products/ProductCard';
import { useCategories, useProducts } from '@/hooks/useContent';
import {
  catalogService,
  type PriceRangeOption,
  type ProductSortOption,
} from '@/services/catalogService';

const PAGE_SIZE = 12;

const PRICE_OPTIONS: { value: PriceRangeOption; label: string }[] = [
  { value: '', label: 'جميع الأسعار' },
  { value: '0-100', label: 'حتى 100 جنيه' },
  { value: '100-300', label: '100 - 300 جنيه' },
  { value: '300-500', label: '300 - 500 جنيه' },
  { value: '500-1000', label: '500 - 1000 جنيه' },
  { value: '1000+', label: 'أكثر من 1000 جنيه' },
];

const SORT_OPTIONS: { value: ProductSortOption; label: string }[] = [
  { value: 'default', label: 'الترتيب الافتراضي' },
  { value: 'price-low', label: 'السعر: من الأقل للأعلى' },
  { value: 'price-high', label: 'السعر: من الأعلى للأقل' },
  { value: 'name', label: 'الاسم: أ - ي' },
  { value: 'rating', label: 'التقييم: الأعلى أولاً' },
];

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const products = useProducts();
  const categories = useCategories();

  const search = searchParams.get('search') ?? '';
  const category = resolveCategoryId(searchParams.get('category'), categories);
  const priceRange = (searchParams.get('price') as PriceRangeOption) ?? '';
  const sort = (searchParams.get('sort') as ProductSortOption) ?? 'default';
  const inStockOnly = searchParams.get('stock') === '1';
  const currentPage = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setSearchParams({});
  };

  const filteredProducts = useMemo(
    () =>
      catalogService.filterProducts(
        {
          search,
          category,
          priceRange,
          sort,
          inStockOnly,
        },
        products,
        categories,
      ),
    [search, category, priceRange, sort, inStockOnly, products, categories],
  );

  const categoryFilterOptions = useMemo(
    () => [
      { value: '', label: 'جميع التصنيفات' },
      ...categories.map((c) => ({ value: c.id, label: c.name })),
    ],
    [categories],
  );

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const activeCategoryName = categories.find((c) => c.id === category)?.name;
  const activePriceLabel = PRICE_OPTIONS.find((p) => p.value === priceRange)?.label;

  const hasActiveFilters = Boolean(search || category || priceRange || inStockOnly);

  return (
    <>
      <PageMeta
        title="جميع المنتجات"
        description="تصفح كتالوج Motor Fix الكامل لقطع غيار السيارات الأصلية مع البحث بالاسم أو الكود والتصفية حسب التصنيف والسعر."
        path="/products"
      />
      <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'المنتجات' }]} />

      <section className="bg-slate-950 py-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-black sm:text-3xl">جميع قطع الغيار والمنتجات</h1>
          <p className="mt-1.5 text-sm text-slate-300">
            ابحث باسم القطعة أو كود المنتج (SKU)، وصفّي النتائج حسب التصنيف أو السعر.
          </p>
        </div>
      </section>

      <section className="py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Search & Mobile toggle */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => updateParam('search', e.target.value)}
                  placeholder="ابحث باسم المنتج أو الكود (مثل FL-001) أو الماركة..."
                  aria-label="البحث عن منتج بالاسم أو الكود"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-crimson-600 focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                aria-expanded={mobileFiltersOpen}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-800 md:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>{mobileFiltersOpen ? 'إخفاء الفلاتر' : 'خيارات التصفية والترتيب'}</span>
              </button>

              <div
                className={`${
                  mobileFiltersOpen ? 'grid' : 'hidden'
                } grid-cols-1 gap-3 sm:grid-cols-3 md:flex md:items-center`}
              >
                <select
                  value={category}
                  onChange={(e) => updateParam('category', e.target.value)}
                  aria-label="تصفية حسب التصنيف"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-crimson-600 focus:bg-white focus:outline-none"
                >
                  {categoryFilterOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <select
                  value={priceRange}
                  onChange={(e) => updateParam('price', e.target.value)}
                  aria-label="تصفية حسب السعر"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-crimson-600 focus:bg-white focus:outline-none"
                >
                  {PRICE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <select
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  aria-label="ترتيب المنتجات"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-crimson-600 focus:bg-white focus:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => updateParam('stock', e.target.checked ? '1' : '')}
                    className="h-4 w-4 rounded border-slate-300 text-crimson-700 focus:ring-crimson-600"
                  />
                  <span>المتوفر فقط</span>
                </label>
              </div>
            </div>

            {/* Active filter tags & count */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="tabular-nums font-bold text-slate-700">
                  عدد النتائج: {filteredProducts.length} منتج
                </span>

                {search ? (
                  <button
                    type="button"
                    onClick={() => updateParam('search', '')}
                    className="inline-flex items-center gap-1 rounded-full bg-crimson-50 px-2.5 py-1 font-semibold text-crimson-800 hover:bg-crimson-100"
                  >
                    <span>بحث: &ldquo;{search}&rdquo;</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}

                {activeCategoryName ? (
                  <button
                    type="button"
                    onClick={() => updateParam('category', '')}
                    className="inline-flex items-center gap-1 rounded-full bg-crimson-50 px-2.5 py-1 font-semibold text-crimson-800 hover:bg-crimson-100"
                  >
                    <span>التصنيف: {activeCategoryName}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}

                {priceRange && activePriceLabel ? (
                  <button
                    type="button"
                    onClick={() => updateParam('price', '')}
                    className="inline-flex items-center gap-1 rounded-full bg-crimson-50 px-2.5 py-1 font-semibold text-crimson-800 hover:bg-crimson-100"
                  >
                    <span>السعر: {activePriceLabel}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}

                {inStockOnly ? (
                  <button
                    type="button"
                    onClick={() => updateParam('stock', '')}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    <span>المتوفر فقط</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 font-bold text-slate-600 transition hover:text-crimson-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>مسح الفلاتر</span>
                </button>
              ) : null}
            </div>
          </div>

          {/* Grid */}
          <div className="mt-8">
            {paginatedProducts.length === 0 ? (
              <EmptyState
                icon={PackageX}
                title="لا توجد منتجات مطابقة"
                description="لم نعثر على قطع تطابق معايير البحث أو التصفية الحالية. جرب تعديل كلمات البحث أو إعادة ضبط الفلاتر."
                actions={
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-2 rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-crimson-800"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    عرض جميع المنتجات
                  </button>
                }
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 ? (
            <nav
              aria-label="تصفح صفحات المنتجات"
              className="mt-10 flex items-center justify-center gap-2"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  updateParam('page', String(safePage - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label="الصفحة السابقة"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => {
                    updateParam('page', String(pageNum));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-current={pageNum === safePage ? 'page' : undefined}
                  className={`tabular-nums flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-bold transition ${
                    pageNum === safePage
                      ? 'bg-crimson-700 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  updateParam('page', String(safePage + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label="الصفحة التالية"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          ) : null}
        </div>
      </section>
    </>
  );
}
