import { useRef, useState, type ChangeEvent } from 'react';
import { AlertTriangle, Download, RotateCcw, Upload } from 'lucide-react';
import { CONTENT_STORAGE_KEY, useContentStore } from '@/store/useContentStore';
import { useToastStore } from '@/store/useToastStore';

export function AdminBackupPage() {
  const products = useContentStore((s) => s.products);
  const categories = useContentStore((s) => s.categories);
  const bundles = useContentStore((s) => s.bundles);
  const business = useContentStore((s) => s.business);
  const faq = useContentStore((s) => s.faq);
  const brands = useContentStore((s) => s.brands);
  const importContent = useContentStore((s) => s.importContent);
  const resetContent = useContentStore((s) => s.resetContent);
  const showToast = useToastStore((s) => s.showToast);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const storageBytes = (() => {
    try {
      const raw = localStorage.getItem(CONTENT_STORAGE_KEY) ?? '';
      return new Blob([raw]).size;
    } catch {
      return 0;
    }
  })();
  const storageKb = (storageBytes / 1024).toFixed(1);

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      data: {
        products,
        categories,
        bundles,
        business,
        faq,
        brands,
      },
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const datePart = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `motorfix-backup-${datePart}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تحميل ملف النسخة الاحتياطية بنجاح', 'success');
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsedJson: unknown = JSON.parse(text);
      const res = importContent(parsedJson);
      if (!res.ok) {
        showToast(res.reason, 'error');
      } else {
        showToast('تم استيراد بيانات المتجر بنجاح', 'success');
      }
    } catch {
      showToast('تعذر قراءة ملف JSON — تأكد من صحة الملف', 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-950">النسخ الاحتياطي وإدارة البيانات</h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          تصدير واستيراد جميع منتجات وإعدادات المتجر كملف JSON أو استعادة البيانات الافتراضية
        </p>
      </div>

      {/* Storage usage notice */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-950">حالة التخزين المحلي</h2>
            <p className="mt-1 text-xs text-slate-600">
              تُحفظ البيانات حالياً في مساحة التخزين المحلية للمتصفح (
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">
                {CONTENT_STORAGE_KEY}
              </code>
              ). لنقل التعديلات إلى جهاز آخر أو الاحتفاظ بنسخة آمنة، قم بتصدير ملف JSON.
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 px-4 py-2.5 text-center">
            <div className="tabular-nums text-lg font-black text-slate-900">{storageKb} KB</div>
            <div className="text-[11px] text-slate-500">الحجم المستخدم</div>
          </div>
        </div>
      </div>

      {/* Export / Import */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
          <div>
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Download className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-extrabold text-slate-950">تصدير نسخة احتياطية (JSON)</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              تنزيل ملف يحتوي على جميع المنتجات ({products.length})، الباقات ({bundles.length})،
              التصنيفات ({categories.length})، الماركات، الأسئلة الشائعة، وإعدادات الشركة.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>تحميل ملف النسخة الاحتياطية</span>
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
          <div>
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-extrabold text-slate-950">استيراد نسخة احتياطية</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              استعادة محتوى المتجر بالكامل من ملف JSON تم تصديره مسبقاً. سيتم استبدال البيانات
              الحالية بالبيانات الموجودة في الملف.
            </p>
          </div>

          <div className="mt-5">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white transition hover:bg-crimson-700"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>اختيار ملف JSON للاستيراد</span>
            </button>
          </div>
        </div>
      </div>

      {/* Factory Reset */}
      <div className="rounded-2xl border border-red-200 bg-red-50/50 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            <div>
              <h2 className="text-base font-extrabold text-red-950">
                استعادة البيانات الأصلية للمتجر
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-red-800">
                يعيد جميع المنتجات والباقات والتصنيفات وبيانات الشركة إلى الحالة الافتراضية الأولية
                ويمسح أي تعديلات محلية. ننصح بتصدير نسخة احتياطية أولاً.
              </p>
            </div>
          </div>

          {confirmReset ? (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetContent();
                  setConfirmReset(false);
                  showToast('تمت استعادة البيانات الافتراضية للمتجر', 'info');
                }}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700"
              >
                تأكيد الاستعادة
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700"
              >
                إلغاء
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-red-300 bg-white px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-600 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>استعادة الضبط الافتراضي</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
