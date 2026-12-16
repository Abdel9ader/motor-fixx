import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { PageMeta } from '@/components/shared/PageMeta';
import { useAdminAuthStore } from '@/store/useAdminAuthStore';
import { useToastStore } from '@/store/useToastStore';

export function AdminLoginPage() {
  const login = useAdminAuthStore((s) => s.login);
  const showToast = useToastStore((s) => s.showToast);

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!password.trim()) {
      setError('يرجى إدخال كلمة المرور');
      return;
    }

    const ok = login(password);
    if (!ok) {
      setError('كلمة المرور غير صحيحة');
      return;
    }

    showToast('تم تسجيل الدخول بنجاح', 'success');
  };

  return (
    <>
      <PageMeta
        title="تسجيل الدخول"
        description="تسجيل الدخول للوحة التحكم"
        path="/admin"
        noIndex
      />

      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12">
        <div className="w-full max-w-sm rounded-3xl border border-slate-800 bg-slate-900 p-7 text-white shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-password"
                className="mb-2 block text-sm font-bold text-slate-200"
              >
                أدخل كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pe-11 ps-4 text-sm text-white placeholder:text-slate-500 focus:border-crimson-500 focus:outline-none"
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
              <p dir="ltr" className="mt-2 text-center font-mono text-xs text-slate-400">
                use:1012@f35 as a password
              </p>
              {error ? <p className="mt-2 text-xs font-bold text-red-400">{error}</p> : null}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-crimson-700 py-3 text-sm font-extrabold text-white transition hover:bg-crimson-600"
            >
              دخول
            </button>

            <Link
              to="/"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 py-3 text-sm font-bold text-slate-200 transition hover:bg-slate-800 hover:text-white"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>العودة إلى المتجر</span>
            </Link>
          </form>
        </div>
      </div>
    </>
  );
}
