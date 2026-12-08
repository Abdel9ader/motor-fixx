import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { PageMeta } from '@/components/shared/PageMeta';
import { EmptyState } from '@/components/ui/EmptyState';

export function NotFoundPage() {
  return (
    <>
      <PageMeta
        title="الصفحة غير موجودة"
        description="لم يتم العثور على الصفحة المطلوبة في Motor Fix."
        path="/"
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={Compass}
          title="الصفحة غير موجودة (404)"
          description="الرابط الذي تحاول الوصول إليه غير متاح. يمكنك العودة للرئيسية أو تصفح قطع الغيار."
          actions={
            <>
              <Link
                to="/"
                className="rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white"
              >
                العودة للرئيسية
              </Link>
              <Link
                to="/products"
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-800"
              >
                تصفح المنتجات
              </Link>
            </>
          }
        />
      </div>
    </>
  );
}
