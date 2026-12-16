import { Link } from 'react-router-dom';
import { ArrowLeft, Car, Cog, Disc, Droplets, Filter, Flame, Headset, Wrench } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageMeta } from '@/components/shared/PageMeta';
import { useBrands, useBusiness, useCategories, useProducts } from '@/hooks/useContent';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

const BRAND_ICONS = [Droplets, Flame, Disc, Filter, Cog, Wrench];

export function CategoriesPage() {
  const business = useBusiness();
  const categories = useCategories();
  const products = useProducts();
  const brands = useBrands();
  return (
    <>
      <PageMeta
        title="التصنيفات والعلامات التجارية"
        description="تصفح تصنيفات قطع غيار السيارات الأصلية والزيوت والبطاريات والإطارات والفلاتر في Motor Fix."
        path="/categories"
      />
      <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'التصنيفات' }]} />

      <section className="bg-slate-950 py-12 text-white sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-black sm:text-4xl">تصفح التصنيفات</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
            اختر من بين مجموعة واسعة من أقسام قطع غيار السيارات الأصلية للوصول السريع للمنتج المطلوب.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => {
              const count = products.filter((p) => p.categoryId === category.id).length;
              return (
                <Link
                  key={category.id}
                  to={`/products?category=${category.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-crimson-300 hover:shadow-md"
                >
                  <div className="flex aspect-[4/3] items-center justify-center bg-slate-100 p-6">
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-extrabold text-slate-900 group-hover:text-crimson-700">
                        {category.name}
                      </h2>
                      <span className="tabular-nums rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                        {count} منتج
                      </span>
                    </div>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                      {category.description}
                    </p>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-crimson-700">
                      <span>تصفح المنتجات</span>
                      <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Brands */}
      <section className="border-t border-slate-200 bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-extrabold text-slate-950">العلامات التجارية</h2>
            <p className="mt-1 text-sm text-slate-600">
              أشهر العلامات التجارية العالمية المتوفرة في {business.name}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand, index) => {
              const Icon = BRAND_ICONS[index % BRAND_ICONS.length] ?? Car;
              return (
                <Link
                  key={brand.id}
                  to={`/products?search=${encodeURIComponent(brand.name)}`}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition hover:border-crimson-300 hover:bg-white"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{brand.name}</h3>
                    <p className="text-xs text-slate-600">{brand.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-slate-900 py-12 text-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:text-start">
          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">لا تجد القطعة التي تبحث عنها؟</h2>
            <p className="mt-1 text-sm text-slate-300">
              تواصل مع فريق الدعم الفني لمساعدتك في العثور على القطعة المناسبة لسيارتك.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={buildWhatsAppInquiryUrl('مرحباً، أبحث عن قطعة غيار غير ظاهرة في التصنيفات.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              تواصل عبر واتساب
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-crimson-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-crimson-600"
            >
              <Headset className="h-4 w-4" aria-hidden="true" />
              اتصل بالدعم الفني
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
