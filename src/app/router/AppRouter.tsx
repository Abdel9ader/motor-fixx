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
