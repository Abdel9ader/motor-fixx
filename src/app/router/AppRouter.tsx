import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { HomePage } from '@/features/home/HomePage';

const CategoriesPage = lazy(() =>
  import('@/features/categories/CategoriesPage').then((m) => ({ default: m.CategoriesPage })),
);
const ProductsPage = lazy(() =>
  import('@/features/products/ProductsPage').then((m) => ({ default: m.ProductsPage })),
);
const ProductDetailsPage = lazy(() =>
  import('@/features/products/ProductDetailsPage').then((m) => ({
    default: m.ProductDetailsPage,
  })),
);
const OffersPage = lazy(() =>
  import('@/features/offers/OffersPage').then((m) => ({ default: m.OffersPage })),
);
const OfferDetailsPage = lazy(() =>
  import('@/features/offers/OfferDetailsPage').then((m) => ({ default: m.OfferDetailsPage })),
);
const CartPage = lazy(() =>
  import('@/features/cart/CartPage').then((m) => ({ default: m.CartPage })),
);
const CheckoutPage = lazy(() =>
  import('@/features/checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);
const FavoritesPage = lazy(() =>
  import('@/features/favorites/FavoritesPage').then((m) => ({ default: m.FavoritesPage })),
);
const AboutPage = lazy(() =>
  import('@/features/about/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import('@/features/contact/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const NotFoundPage = lazy(() =>
  import('@/features/not-found/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

/* Admin Dashboard (code-split) */
const AdminLayout = lazy(() =>
  import('@/features/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const AdminOverviewPage = lazy(() =>
  import('@/features/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage })),
);
const AdminProductsPage = lazy(() =>
  import('@/features/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })),
);
const AdminBundlesPage = lazy(() =>
  import('@/features/admin/AdminBundlesPage').then((m) => ({ default: m.AdminBundlesPage })),
);
const AdminCategoriesPage = lazy(() =>
  import('@/features/admin/AdminCategoriesPage').then((m) => ({
    default: m.AdminCategoriesPage,
  })),
);
const AdminBrandsPage = lazy(() =>
  import('@/features/admin/AdminBrandsPage').then((m) => ({ default: m.AdminBrandsPage })),
);
const AdminBusinessPage = lazy(() =>
  import('@/features/admin/AdminBusinessPage').then((m) => ({ default: m.AdminBusinessPage })),
);
const AdminFaqPage = lazy(() =>
  import('@/features/admin/AdminFaqPage').then((m) => ({ default: m.AdminFaqPage })),
);
const AdminBackupPage = lazy(() =>
  import('@/features/admin/AdminBackupPage').then((m) => ({ default: m.AdminBackupPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 text-sm font-semibold text-slate-600">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-slate-200 border-t-crimson-700" />
        <span>جاري تحميل الصفحة...</span>
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Admin Dashboard */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="bundles" element={<AdminBundlesPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="brands" element={<AdminBrandsPage />} />
            <Route path="business" element={<AdminBusinessPage />} />
            <Route path="faq" element={<AdminFaqPage />} />
            <Route path="backup" element={<AdminBackupPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>

          {/* Public Storefront */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailsPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/offers/:id" element={<OfferDetailsPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Legacy HTML route redirects */}
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route path="/html/categories.html" element={<Navigate to="/categories" replace />} />
            <Route path="/html/products.html" element={<Navigate to="/products" replace />} />
            <Route path="/html/offers.html" element={<Navigate to="/offers" replace />} />
            <Route path="/html/cart.html" element={<Navigate to="/cart" replace />} />
            <Route path="/html/checkout.html" element={<Navigate to="/checkout" replace />} />
            <Route path="/html/fav.html" element={<Navigate to="/favorites" replace />} />
            <Route path="/html/about.html" element={<Navigate to="/about" replace />} />
            <Route path="/html/contact.html" element={<Navigate to="/contact" replace />} />

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
