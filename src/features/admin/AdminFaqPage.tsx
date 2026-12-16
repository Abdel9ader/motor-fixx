import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { useFaq } from '@/hooks/useContent';
import { useContentStore } from '@/store/useContentStore';
import { useToastStore } from '@/store/useToastStore';
import type { FaqItem } from '@/types';

export function AdminFaqPage() {
  const storedFaq = useFaq();
  const saveFaq = useContentStore((s) => s.saveFaq);
  const showToast = useToastStore((s) => s.showToast);

  const [items, setItems] = useState<FaqItem[]>(storedFaq);

  useEffect(() => {
    setItems(storedFaq);
  }, [storedFaq]);

  const addQuestion = () => {
    setItems((prev) => [...prev, { question: '', answer: '' }]);
  };

  const updateItem = (idx: number, patch: Partial<FaqItem>) => {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const temp = copy[idx]!;
      copy[idx] = copy[target]!;
      copy[target] = temp;
      return copy;
    });
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = items
      .map((i) => ({ question: i.question.trim(), answer: i.answer.trim() }))
      .filter((i) => i.question && i.answer);

    saveFaq(cleaned);
    showToast('تم حفظ الأسئلة الشائعة بنجاح', 'success');
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-950">
            إدارة الأسئلة الشائعة ({items.length})
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            تحرير وترتيب الأسئلة والإجابات المعروضة في صفحة &ldquo;اتصل بنا&rdquo;
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={addQuestion}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>سؤال جديد</span>
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-crimson-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-crimson-800"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>حفظ الأسئلة</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-slate-700">
                سؤال #{idx + 1}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  aria-label="تحريك لأعلى"
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  aria-label="تحريك لأسفل"
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  aria-label="حذف السؤال"
                  className="rounded-lg border border-slate-200 p-1.5 text-red-600 hover:border-red-200 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">نص السؤال *</label>
              <input
                type="text"
                value={item.question}
                onChange={(e) => updateItem(idx, { question: e.target.value })}
                placeholder="مثال: ما هي مدة التوصيل؟"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">الإجابة *</label>
              <textarea
                rows={2}
                value={item.answer}
                onChange={(e) => updateItem(idx, { answer: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>
    </form>
  );
}
