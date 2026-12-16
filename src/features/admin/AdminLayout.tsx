import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  Award,
  Building2,
  Database,
  ExternalLink,
  FolderTree,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Sparkles,
  X,
} from 'lucide-react';
import logoImg from '@/assets/images/logo.png';
import { PageMeta } from '@/components/shared/PageMeta';
import { ToastViewport } from '@/components/shared/ToastViewport';
import { useBusiness } from '@/hooks/useContent';
import { useAdminAuthStore } from '@/store/useAdminAuthStore';
import { AdminLoginPage } from './AdminLoginPage';

const ADMIN_NAV = [
  { to: '/admin', label: 'نظرة عامة', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'المنتجات', icon: Package },
  { to: '/admin/bundles', label: 'الباقات والعروض', icon: Sparkles },
  { to: '/admin/categories', label: 'التصنيفات', icon: FolderTree },
  { to: '/admin/brands', label: 'العلامات التجارية', icon: Award },
  { to: '/admin/business', label: 'بيانات الشركة والتواصل', icon: Building2 },
  { to: '/admin/faq', label: 'الأسئلة الشائعة', icon: HelpCircle },
  { to: '/admin/backup', label: 'النسخ الاحتياطي والبيانات', icon: Database },
];

export function AdminLayout() {
  const authenticated = useAdminAuthStore((s) => s.authenticated);
  const logout = useAdminAuthStore((s) => s.logout);
  const business = useBusiness();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!authenticated) {
    return (
      <>
        <AdminLoginPage />
        <ToastViewport />
      </>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <PageMeta
        title="لوحة التحكم"
        description="لوحة تحكم إدارة المتجر"
        path="/admin"
        noIndex
      />

      {/* Mobile backdrop */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      {/* Sidebar */}
      <aside
        aria-label="قائمة لوحة التحكم"
        className={`fixed inset-y-0 start-0 z-40 flex w-72 flex-col border-e border-slate-800 bg-slate-950 text-slate-200 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <Link to="/admin" className="flex items-center gap-2.5">
            <img
              src={logoImg}
              alt={business.name}
              className="h-9 w-auto rounded-md bg-white p-1 object-contain"
            />
            <div>
              <div className="text-sm font-black text-white">{business.name}</div>
              <div className="text-[11px] text-crimson-400">لوحة إدارة المتجر</div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="إغلاق القائمة"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                    isActive
                      ? 'bg-crimson-700 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-800 p-3">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-slate-200 transition hover:border-slate-700 hover:text-white"
          >
            <span>معاينة المتجر العام</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-red-400 transition hover:bg-red-950/40 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="فتح قائمة الإدارة"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div>
              <div className="text-sm font-extrabold text-slate-900">إدارة المتجر والمحتوى</div>
              <div className="text-xs text-slate-500">
                جميع التغييرات تظهر فوراً في صفحات المتجر
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              زيارة المتجر
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <ToastViewport />
    </div>
  );
}
