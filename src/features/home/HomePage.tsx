import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Flame,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import heroBgImg from '@/assets/images/hero-bg.png';
import { PageMeta } from '@/components/shared/PageMeta';
import { WhyChooseUsSection } from '@/components/shared/WhyChooseUsSection';
import { BundleCard } from '@/features/offers/BundleCard';
import { ProductCard } from '@/features/products/ProductCard';
import { useBundles, useBusiness, useCategories, useProducts } from '@/hooks/useContent';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

export function HomePage() {
  const [heroSearch, setHeroSearch] = useState('');
  const navigate = useNavigate();
  const business = useBusiness();
  const categories = useCategories();
  const products = useProducts();
  const bundles = useBundles();

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeatured).slice(0, 6),
    [products],
  );
  const bestSellingProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.isPopular)
        .sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0))
        .slice(0, 4),
    [products],
  );
  const newArrivalProducts = useMemo(
    () => products.filter((p) => p.isNew).slice(0, 6),
    [products],
  );
  const featuredBundles = useMemo(() => bundles.slice(0, 3), [bundles]);
  const countByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      map.set(p.categoryId, (map.get(p.categoryId) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = heroSearch.trim();
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
  };

  return (
    <>
      <PageMeta
        title={`${business.name} - ${business.tagline}`}
        description={business.description}
        path="/"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'AutoPartsStore',
          name: business.name,
          description: business.description,
          telephone: business.contact.phoneInternational,
          address: {
            '@type': 'PostalAddress',
            addressLocality: business.location.city,
            addressCountry: 'EG',
          },
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <img
          src={heroBgImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-slate-950 via-slate-950/85 to-slate-950/70" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-crimson-200 backdrop-blur-xs">
                <ShieldCheck className="h-4 w-4 text-crimson-400" aria-hidden="true" />
                <span>قطع غيار أصلية 100% — منذ {business.foundedYear}</span>
              </div>

              <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                {business.name} — {business.tagline}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {business.heroDescription}. تصفح الزيوت، الفلاتر، البطاريات، قطع المحرك،
                وباقتنا التوفيرية واطلب مباشرة عبر واتساب دون الحاجة لتسجيل حساب.
              </p>

              {/* Quick search inside hero */}
              <form
                onSubmit={handleHeroSearch}
                role="search"
                className="mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="ابحث عن فلتر زيت، بطارية، بواجي أو كود القطعة..."
                    aria-label="ابحث في قطع الغيار"
                    className="w-full rounded-xl border border-white/15 bg-white/95 py-3.5 pe-4 ps-10 text-sm font-medium text-slate-900 placeholder:text-slate-500 focus:border-crimson-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-crimson-700 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-crimson-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>ابحث الآن</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-slate-100"
                >
                  تصفح جميع المنتجات
                </Link>
                <Link
                  to="/offers"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  <Tag className="h-4 w-4 text-crimson-400" aria-hidden="true" />
                  عروض الباقات المخفضة
                </Link>
              </div>
            </div>

            {/* Stats panel */}
            <div className="lg:col-span-5">
              <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xs sm:gap-4 sm:p-6">
                <div className="rounded-xl bg-slate-900/80 p-4 text-center">
                  <div className="tabular-nums text-2xl font-black text-white sm:text-3xl">
                    {business.stats.partsCount}
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-300">قطعة غيار</div>
                </div>
                <div className="rounded-xl bg-slate-900/80 p-4 text-center">
                  <div className="tabular-nums text-2xl font-black text-white sm:text-3xl">
                    {business.stats.brandsCount}
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-300">ماركة</div>
                </div>
                <div className="rounded-xl bg-slate-900/80 p-4 text-center">
                  <div className="tabular-nums text-2xl font-black text-white sm:text-3xl">
                    {business.stats.customersCount}
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-300">عميل</div>
                </div>
                <div className="col-span-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-950/50 px-4 py-3 text-xs sm:text-sm">
                  <span className="font-semibold text-emerald-200">
                    طلب سريع ومباشر عبر واتساب بدون تسجيل دخول
                  </span>
                  <a
                    href={buildWhatsAppInquiryUrl('مرحباً Motor Fix، أحتاج مساعدة في اختيار قطعة غيار.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white transition hover:bg-emerald-500"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    واتساب
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950 sm:text-2xl">
                تسوق حسب التصنيف
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                اختر القسم المناسب لسيارتك للوصول السريع للقطع
              </p>
            </div>
            <Link
              to="/categories"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-crimson-700 hover:text-crimson-800"
            >
              <span>كل التصنيفات</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-center transition hover:border-crimson-300 hover:bg-white hover:shadow-sm"
              >
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-white p-2 shadow-xs">
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-contain transition group-hover:scale-110"
                  />
                </div>
                <span className="text-xs font-bold text-slate-900 group-hover:text-crimson-700">
                  {category.name}
                </span>
                <span className="tabular-nums mt-0.5 text-[11px] text-slate-500">
                  {countByCategory.get(category.id) ?? 0} منتج
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                منتجات مميزة
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                أحدث وأفضل قطع الغيار الأصلية المتوفرة لدينا
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-800 transition hover:bg-slate-100"
            >
              <span>عرض جميع المنتجات</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Best-selling products */}
      <section className="border-y border-slate-200 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-crimson-700">
                <Flame className="h-4 w-4" aria-hidden="true" />
                <span>اختيارات العملاء</span>
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                الأكثر مبيعاً
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                القطع الأكثر طلباً من عملاء Motor Fix
              </p>
            </div>
            <Link
              to="/products?sort=rating"
              className="inline-flex items-center gap-1 text-sm font-bold text-crimson-700 hover:text-crimson-800"
            >
              <span>تصفح الأعلى تقييماً</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellingProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-crimson-700">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>وصل حديثاً</span>
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
                منتجات حديثة
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                أحدث الواصلات من قطع الغيار والميكانيكا والتبريد
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {newArrivalProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Promotional Bundles */}
      <section className="border-t border-slate-200 bg-slate-100/80 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
                عروض مميزة وباقات التوفير
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                باقات مخفضة تجمع أكثر من قطعة صيانة بسعر أوفر
              </p>
            </div>
            <Link
              to="/offers"
              className="inline-flex items-center gap-1.5 rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-crimson-800"
            >
              <span>مزيد من العروض</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredBundles.map((bundle) => (
              <BundleCard key={bundle.id} bundle={bundle} />
            ))}
          </div>
        </div>
      </section>

      <WhyChooseUsSection />

      {/* Contact strip */}
      <section className="bg-slate-900 py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">
              هل تحتاج مساعدة في تحديد القطعة المناسبة لسيارتك؟
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-crimson-400" aria-hidden="true" />
                {business.location.full}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums" dir="ltr">
                <Phone className="h-4 w-4 text-crimson-400" aria-hidden="true" />
                {business.contact.phoneDisplay}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={buildWhatsAppInquiryUrl('مرحباً Motor Fix، أرغب في الاستفسار عن قطعة غيار.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              تواصل على واتساب
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              بيانات التواصل والموقع
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
