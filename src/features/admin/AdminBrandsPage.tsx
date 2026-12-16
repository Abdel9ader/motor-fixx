import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { useBrands } from '@/hooks/useContent';
import { useContentStore } from '@/store/useContentStore';
import { useToastStore } from '@/store/useToastStore';
import type { Brand } from '@/types';

export function AdminBrandsPage() {
  const storedBrands = useBrands();
  const saveBrands = useContentStore((s) => s.saveBrands);
  const showToast = useToastStore((s) => s.showToast);

  const [list, setList] = useState<Brand[]>(storedBrands);

  useEffect(() => {
    setList(storedBrands);
  }, [storedBrands]);

  const addRow = () => {
    setList((prev) => [
      ...prev,
      { id: `brand-${Date.now()}`, name: '', description: '' },
    ]);
  };

  const updateRow = (index: number, patch: Partial<Brand>) => {
    setList((prev) => prev.map((b, i) => (i === index ? { ...b, ...patch } : b)));
  };

  const moveRow = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    setList((prev) => {
      const copy = [...prev];
      const temp = copy[index]!;
      copy[index] = copy[target]!;
      copy[target] = temp;
      return copy;
    });
  };

  const removeRow = (index: number) => {
    setList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = list
      .map((b) => ({
        id: b.id.trim() || `brand-${Math.random().toString(36).slice(2, 7)}`,
        name: b.name.trim(),
        description: b.description.trim(),
      }))
      .filter((b) => b.name.length > 0);

    saveBrands(cleaned);
    showToast('تم حفظ قائمة العلامات التجارية بنجاح', 'success');
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-950">
            إدارة العلامات التجارية ({list.length})
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            الماركات المعروضة في صفحة التصنيفات مع ربطها التلقائي بالبحث في الكتالوج
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>إضافة ماركة</span>
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-crimson-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-crimson-800"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>حفظ التغييرات</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            لا توجد علامات تجارية مضافة حالياً. اضغط &ldquo;إضافة ماركة&rdquo; للبدء.
          </div>
        ) : (
          list.map((brand, idx) => (
            <div
              key={brand.id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <div className="flex-1 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    اسم العلامة التجارية *
                  </label>
                  <input
                    type="text"
                    value={brand.name}
                    onChange={(e) => updateRow(idx, { name: e.target.value })}
                    placeholder="مثال: Bosch"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-bold focus:border-crimson-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    التخصص / الوصف المختصر
                  </label>
                  <input
                    type="text"
                    value={brand.description}
                    onChange={(e) => updateRow(idx, { description: e.target.value })}
                    placeholder="مثال: فلاتر وقطع كهربائية"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-2 sm:pt-5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveRow(idx, -1)}
                  aria-label="تحريك لأعلى"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === list.length - 1}
                  onClick={() => moveRow(idx, 1)}
                  aria-label="تحريك لأسفل"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => removeRow(idx)}
                  aria-label="حذف الماركة"
                  className="rounded-lg border border-slate-200 p-2 text-red-600 hover:border-red-200 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </form>
  );
}
