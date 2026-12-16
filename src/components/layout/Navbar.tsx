import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Phone, Search, ShoppingCart, X } from 'lucide-react';
import logoImg from '@/assets/images/logo.png';
import { useBusiness } from '@/hooks/useContent';
import { selectCartTotals, useCartStore } from '@/store/useCartStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';

const NAV_ITEMS = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/categories', label: 'التصنيفات' },
  { to: '/products', label: 'المنتجات' },
  { to: '/offers', label: 'العروض' },
  { to: '/about', label: 'عن الشركة' },
  { to: '/contact', label: 'اتصل بنا' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const business = useBusiness();
  const cartItems = useCartStore((s) => s.items);
  const { totalCount: cartCount } = selectCartTotals(cartItems);
  const favoriteCount = useFavoritesStore((s) => s.items.length);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* Top utility bar */}
      <div className="bg-slate-950 text-xs text-slate-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <span className="truncate">{business.location.full}</span>
          <a
            href={`tel:${business.contact.phoneDisplay}`}
            className="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-crimson-200"
          >
            <Phone className="h-3.5 w-3.5 text-crimson-500" aria-hidden="true" />
            <span className="tabular-nums" dir="ltr">
              {business.contact.phoneDisplay}
            </span>
          </a>
        </div>
      </div>

      {/* Main navbar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
          aria-label="Motor Fix - الصفحة الرئيسية"
        >
          <img
            src={logoImg}
            alt="Motor Fix"
            className="h-11 w-auto rounded-md object-contain"
          />
        </Link>

        {/* Desktop search */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="hidden max-w-sm flex-1 lg:flex"
        >
          <div className="relative flex w-full items-center">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم القطعة أو الكود (SKU)..."
              aria-label="البحث عن قطع الغيار"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pe-11 ps-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="تنفيذ البحث"
              className="absolute end-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-crimson-700 text-white transition hover:bg-crimson-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Desktop nav links */}
        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 ${
                  isActive
                    ? 'bg-crimson-50 text-crimson-700'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            to="/favorites"
            aria-label={`المفضلة (${favoriteCount})`}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-crimson-200 hover:bg-crimson-50 hover:text-crimson-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
            {favoriteCount > 0 ? (
              <span className="tabular-nums absolute -top-1.5 -end-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900 px-1 text-[11px] font-bold text-white">
                {favoriteCount}
              </span>
            ) : null}
          </Link>

          <Link
            to="/cart"
            aria-label={`سلة التسوق (${cartCount})`}
            className="relative flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-3.5 text-sm font-semibold text-white transition hover:bg-crimson-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">السلة</span>
            <span className="tabular-nums flex h-5 min-w-5 items-center justify-center rounded-full bg-crimson-600 px-1.5 text-xs font-bold text-white">
              {cartCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100 md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div
          id="mobile-navigation"
          className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden"
        >
          <form onSubmit={handleSearch} role="search" className="mb-3">
            <div className="relative flex items-center">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم القطعة أو الكود..."
                aria-label="البحث عن قطع الغيار"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-11 ps-4 text-sm text-slate-900 focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                aria-label="تنفيذ البحث"
                className="absolute end-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-crimson-700 text-white"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          <nav aria-label="قائمة الجوال" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-crimson-50 text-crimson-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
