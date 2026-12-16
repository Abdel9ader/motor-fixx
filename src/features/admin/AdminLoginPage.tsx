import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Eye, EyeOff, Lock, ShieldAlert } from 'lucide-react';
import logoImg from '@/assets/images/logo.png';
import { PageMeta } from '@/components/shared/PageMeta';
import { useBusiness } from '@/hooks/useContent';
import { isAdminConfigured, useAdminAuthStore } from '@/store/useAdminAuthStore';
import { useToastStore } from '@/store/useToastStore';

export function AdminLoginPage() {
  const business = useBusiness();
  const login = useAdminAuthStore((s) => s.login);
  const showToast = useToastStore((s) => s.showToast);

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isAdminConfigured) {
      setError('لم يتم ضبط كلمة مرور الإدارة في ملف البيئة (VITE_ADMIN_PASSWORD).');
      return;
    }
    if (!password.trim()) {
      setError('يرجى إدخال كلمة المرور');
      return;
    }
    const ok = login(password);
    if (!ok) {
      setError('كلمة المرور غير صحيحة');
      return;
    }
    showToast('مرحباً بك في لوحة تحكم الإدارة', 'success');
  };

  return (
    <>
      <PageMeta
        title="تسجيل دخول الإدارة"
        description="لوحة تحكم إدارة متجر Motor Fix"
        path="/admin"
        noIndex
      />

      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-7 text-white shadow-2xl sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={logoImg}
                alt={business.name}
                className="h-10 w-auto rounded-lg bg-white p-1 object-contain"
              />
              <div>
                <h1 className="text-lg font-black text-white">لوحة تحكم {business.name}</h1>
                <p className="text-xs text-slate-400">إدارة المنتجات والمحتوى والإعدادات</p>
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-crimson-500/15 text-crimson-400">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          {!isAdminConfigured ? (
            <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-950/40 p-4 text-xs leading-relaxed text-amber-200">
              <div className="mb-1 flex items-center gap-1.5 font-bold text-amber-300">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                <span>يلزم إعداد متغير البيئة</span>
              </div>
              عيّن المتغير <code className="rounded bg-black/40 px-1.5 py-0.5">VITE_ADMIN_PASSWORD</code>{' '}
              في ملف <code className="rounded bg-black/40 px-1.5 py-0.5">.env</code> ثم أعد تشغيل خادم التطوير.
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-bold text-slate-300">
                كلمة مرور الإدارة
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور..."
                  disabled={!isAdminConfigured}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pe-11 ps-4 text-sm text-white placeholder:text-slate-500 focus:border-crimson-500 focus:outline-none disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute top-1/2 end-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {error ? <p className="mt-2 text-xs font-bold text-red-400">{error}</p> : null}
            </div>

            <button
              type="submit"
              disabled={!isAdminConfigured}
              className="w-full rounded-xl bg-crimson-700 py-3 text-sm font-extrabold text-white transition hover:bg-crimson-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              دخول لوحة التحكم
            </button>
          </form>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-[11px] leading-relaxed text-slate-400">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              تعمل لوحة التحكم محلياً بدون خادم خلفي؛ التعديلات تُحفظ في متصفحك الحالي ويمكنك تصديرها
              واستيرادها كملف JSON من قسم النسخ الاحتياطي.
            </span>
          </div>

          <div className="mt-5 border-t border-slate-800 pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 transition hover:text-white"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>العودة إلى المتجر</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
