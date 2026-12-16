# Motor Fix — Architecture & Plan

Automotive spare parts e-commerce storefront & admin dashboard (Arabic, RTL). No customer login, no payment gateway: customer orders are completed through WhatsApp (`https://wa.me/201013706142`).

## 1. Tech Stack

| Concern | Choice |
|---|---|
| UI | React 19 + TypeScript (strict) |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 (`@theme` tokens in `src/styles/index.css`, `crimson` brand palette, Cairo font) |
| Routing | React Router 7 (lazy-loaded routes for storefront & admin) |
| State | Zustand + `persist` (`localStorage` for content/cart/favorites, `sessionStorage` for admin session) |
| Forms / validation | React Hook Form + Zod |
| Icons | Lucide React |
| SEO | Custom `PageMeta` component (`noindex` on `/admin`, JSON-LD on storefront) |
| Lint | ESLint 9 + typescript-eslint + react-hooks |

Path alias: `@/` → `src/`.

## 2. Folder Structure

```
motor-main/
├─ index.html                 # Vite entry (lang=ar, dir=rtl, Cairo font)
├─ .env.example               # VITE_ADMIN_PASSWORD configuration template
├─ vite.config.ts · tsconfig*.json · eslint.config.js
├─ public/
│  ├─ favIcon/                # favicons + site.webmanifest
│  ├─ robots.txt              # Disallows /admin
│  └─ sitemap.xml
└─ src/
   ├─ main.tsx · App.tsx      # bootstrap + error boundary
   ├─ app/router/AppRouter.tsx
   ├─ assets/images/
   │  ├─ products/ (30)  categories/ (8)  bundles/ (10)
   │  └─ logo.png · hero-bg.png
   ├─ components/
   │  ├─ layout/    Navbar, Footer, MainLayout
   │  ├─ shared/    PageMeta, Breadcrumb, ToastViewport, WhyChooseUsSection
   │  └─ ui/        Badge, EmptyState, QuantitySelector
   ├─ data/         business.ts, categories.ts, products.ts, bundles.ts (seed defaults)
   ├─ features/
   │  ├─ admin/     AdminLayout, AdminLoginPage, AdminOverviewPage,
   │  │             AdminProductsPage, AdminBundlesPage, AdminCategoriesPage,
   │  │             AdminBrandsPage, AdminBusinessPage, AdminFaqPage, AdminBackupPage,
   │  │             components/{AdminModal, ImageField}
   │  ├─ home/  categories/  products/ (list, details, card)
   │  ├─ offers/ (list, details, BundleCard)
   │  ├─ cart/  checkout/  favorites/  about/  contact/  not-found/
   ├─ hooks/        useContent.ts, useStoreActions.ts
   ├─ services/     catalogService.ts
   ├─ store/        useContentStore, useAdminAuthStore, useCartStore, useFavoritesStore, useToastStore
   ├─ styles/       index.css
   ├─ types/        index.ts
   └─ utils/        formatters.ts, whatsapp.ts, image.ts, placeholder.ts
```

## 3. Layered Design

```
Public & Admin Pages (features/*)  →  hooks / stores  →  services  →  seed data
               │                            │                │
          presentation                  app state        query/filter logic
```

- **data/**: initial seed data for business info, categories, products, bundles, brands, and FAQs.
- **store/useContentStore.ts**: single reactive persisted store (`motorfix-content-v1`) read by every public page and mutated by `/admin`. Includes schema sanitization, image restoration across Vite hashed builds, SKU uniqueness checks, category-delete protection, and cart/favorites cleanup on item deletion.
- **store/useAdminAuthStore.ts**: client-side session gate (`sessionStorage`) checked against `VITE_ADMIN_PASSWORD`.
- **services/catalogService.ts**: search (name/SKU/brand/description), category + price + stock filters, sorting, related items over `useContentStore`. Swap internals for API calls when adding a backend.
- **utils/image.ts**: client-side Canvas downscaling (max 800px) & WebP compression so uploaded admin images fit comfortably inside browser `localStorage`.

## 4. Routes

### Public Storefront

| Path | Page |
|---|---|
| `/` | Home (hero, categories, featured, best sellers, new, bundles, why-us, contact) |
| `/categories` | Categories + brands |
| `/products` | Catalog (URL-synced: `search`, `category`, `price`, `sort`, `stock`, `page`) |
| `/products/:id` | Product details + related |
| `/offers`, `/offers/:id` | Bundles list / details |
| `/cart` | Cart |
| `/checkout` | WhatsApp checkout |
| `/favorites` | Saved items |
| `/about`, `/contact` | Info pages (+ FAQ) |
| `/html/*.html`, `/index.html` | Redirects from legacy URLs |

### Admin Dashboard (`/admin`)

| Path | Page |
|---|---|
| `/admin` | Overview KPIs, inventory value, low/out-of-stock alerts, category distribution |
| `/admin/products` | Full product CRUD, image upload/URL, specs editor, quick badge & stock toggles |
| `/admin/bundles` | Bundle CRUD, dynamic included items editor, automatic savings calculation |
| `/admin/categories` | Category CRUD with product-count protection & automatic product categoryName sync |
| `/admin/brands` | Add, edit, reorder, and delete brands |
| `/admin/business` | Store name, hero text, WhatsApp number, phones, emails, address/map, working hours, stats |
| `/admin/faq` | Add, edit, reorder, and delete FAQ items |
| `/admin/backup` | Export all store data as JSON, import JSON backup, or reset to factory seed defaults |

## 5. Remaining Plan / Open Items

1. **Backend Integration (When Needed)**: Because there is currently no backend server, `/admin` saves changes to the browser's `localStorage` (with JSON export/import for portability) and uses a client-side `VITE_ADMIN_PASSWORD` UI gate. Connect `useContentStore` and `useAdminAuthStore` to a real API/database (e.g., Supabase, Node/Express, or Firebase) for multi-device publishing and server-enforced authentication.
2. **Replace Seed Images**: Swap placeholder images in `src/assets/images/{products,categories,bundles}/` or upload photos directly via `/admin`.
3. **Production Domain**: Update `siteUrl` in `/admin/business` (or `src/data/business.ts`), `public/sitemap.xml`, and `public/robots.txt`, and configure SPA fallback rewrites on your host.
