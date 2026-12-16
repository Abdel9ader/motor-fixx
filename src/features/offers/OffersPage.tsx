import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, PackageX } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageMeta } from '@/components/shared/PageMeta';
import { WhyChooseUsSection } from '@/components/shared/WhyChooseUsSection';
import { EmptyState } from '@/components/ui/EmptyState';
import { BUNDLE_CATEGORIES } from '@/data/bundles';
import { BundleCard } from '@/features/offers/BundleCard';
import { useBundles, useBusiness } from '@/hooks/useContent';
import { catalogService, type BundleSortOption } from '@/services/catalogService';
import type { BundleCategoryId } from '@/types';

const BUNDLES_PER_PAGE = 6;

export function OffersPage() {
  const business = useBusiness();
  const bundles = useBundles();
  const [activeFilter, setActiveFilter] = useState<'all' | BundleCategoryId>('all');
  const [sortBy, setSortBy] = useState<BundleSortOption>('default');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredBundles = useMemo(
    () => catalogService.filterBundles(activeFilter, sortBy, bundles),
    [activeFilter, sortBy, bundles],
  );

  const totalPages = Math.max(1, Math.ceil(filteredBundles.length / BUNDLES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedBundles = filteredBundles.slice(
    (safePage - 1) * BUNDLES_PER_PAGE,
    safePage * BUNDLES_PER_PAGE,
  );

  const handleFilterChange = (filter: 'all' | BundleCategoryId) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  return (
    <>
      <PageMeta
        title="باقات وعروض حصرية"
        description="اكتشف باقات الصيانة الشاملة وعروض قطع غيار السيارات التوفيرية من Motor Fix بخصومات تصل إلى 32%."
        path="/offers"
      />
      <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'العروض والباقات' }]} />

      <section className="bg-slate-950 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-3xl font-black sm:text-4xl">باقات وعروض حصرية</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
                اكتشف مجموعتنا المميزة من الباقات التوفيرية التي تجمع أكثر من قطعة صيانة بسعر أوفر.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <div className="tabular-nums text-xl font-black text-white">
                  {business.stats.bundlesCount}
                </div>
                <div className="text-xs text-slate-300">باقة متنوعة</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <div className="tabular-nums text-xl font-black text-emerald-400">
                  {business.stats.maxSavingsPercent}
                </div>
                <div className="text-xs text-slate-300">توفير يصل إلى</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <div className="tabular-nums text-xl font-black text-white">1000+</div>
                <div className="text-xs text-slate-300">عميل وثق بنا</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filter controls */}
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="تصنيفات الباقات">
              {BUNDLE_CATEGORIES.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === tab.id}
                  onClick={() => handleFilterChange(tab.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    activeFilter === tab.id
                      ? 'bg-crimson-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as BundleSortOption);
                setCurrentPage(1);
              }}
              aria-label="ترتيب الباقات"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800 focus:border-crimson-600 focus:bg-white focus:outline-none"
            >
              <option value="default">الترتيب الافتراضي</option>
              <option value="saving-high">الأعلى توفيراً</option>
              <option value="price-low">الأقل سعراً</option>
              <option value="price-high">الأعلى سعراً</option>
              <option value="popular">الأكثر مبيعاً</option>
            </select>
          </div>

          {/* Grid */}
          <div className="mt-8">
            {paginatedBundles.length === 0 ? (
              <EmptyState
                icon={PackageX}
                title="لا توجد باقات متاحة"
                description="لا توجد باقات تطابق معايير التصفية الحالية."
                actions={
                  <button
                    type="button"
                    onClick={() => handleFilterChange('all')}
                    className="rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    عرض جميع الباقات
                  </button>
                }
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {paginatedBundles.map((bundle) => (
                  <BundleCard key={bundle.id} bundle={bundle} />
                ))}
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 ? (
            <nav
              aria-label="تصفح صفحات العروض"
              className="mt-10 flex items-center justify-center gap-2"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="الصفحة السابقة"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`tabular-nums flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-bold ${
                    page === safePage
                      ? 'bg-crimson-700 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                aria-label="الصفحة التالية"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          ) : null}
        </div>
      </section>

      <WhyChooseUsSection />
    </>
  );
}
