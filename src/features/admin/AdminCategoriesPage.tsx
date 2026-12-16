import { useState, type FormEvent } from 'react';
import { Edit3, FolderPlus, Trash2 } from 'lucide-react';
import { AdminModal } from '@/features/admin/components/AdminModal';
import { ImageField } from '@/features/admin/components/ImageField';
import { useCategories, useProducts } from '@/hooks/useContent';
import { useContentStore } from '@/store/useContentStore';
import { useToastStore } from '@/store/useToastStore';
import type { Category } from '@/types';
import { PLACEHOLDER_IMAGE } from '@/utils/placeholder';

interface CategoryDraft {
  isNew: boolean;
  id: string;
  name: string;
  description: string;
  image: string;
  legacyNamesText: string;
}

function emptyCategoryDraft(): CategoryDraft {
  return {
    isNew: true,
    id: '',
    name: '',
    description: '',
    image: PLACEHOLDER_IMAGE,
    legacyNamesText: '',
  };
}

export function AdminCategoriesPage() {
  const categories = useCategories();
  const products = useProducts();
  const saveCategory = useContentStore((s) => s.saveCategory);
  const deleteCategory = useContentStore((s) => s.deleteCategory);
  const showToast = useToastStore((s) => s.showToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<CategoryDraft>(emptyCategoryDraft);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreate = () => {
    setDraft(emptyCategoryDraft());
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setDraft({
      isNew: false,
      id: category.id,
      name: category.name,
      description: category.description,
      image: category.image,
      legacyNamesText: category.legacyNames.join('، '),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const slugId = draft.id
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-_]/g, '');

    if (!slugId || slugId.length < 2) {
      setFormError('يرجى إدخال معرّف إنجليزي صالح للتصنيف (مثل suspension أو lighting)');
      return;
    }
    if (draft.name.trim().length < 2) {
      setFormError('اسم التصنيف بالعربية مطلوب');
      return;
    }

    const legacyNames = draft.legacyNamesText
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const cat: Category = {
      id: slugId,
      slug: slugId,
      name: draft.name.trim(),
      description: draft.description.trim(),
      image: draft.image || PLACEHOLDER_IMAGE,
      legacyNames,
    };

    const res = saveCategory(cat, draft.isNew);
    if (!res.ok) {
      setFormError(res.reason);
      return;
    }

    showToast(
      draft.isNew ? `تم إنشاء التصنيف "${cat.name}"` : `تم تحديث التصنيف "${cat.name}"`,
      'success',
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-950">
            إدارة التصنيفات ({categories.length})
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            إضافة أو تعديل أقسام قطع الغيار المعروضة في الصفحة الرئيسية وصفحة التصنيفات
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-crimson-800"
        >
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          <span>إضافة تصنيف جديد</span>
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map((cat) => {
          const productCount = products.filter((p) => p.categoryId === cat.id).length;
          const isDeleting = confirmDeleteId === cat.id;

          return (
            <article
              key={cat.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex aspect-[4/3] items-center justify-center bg-slate-100 p-6">
                <img
                  src={cat.image || PLACEHOLDER_IMAGE}
                  alt={cat.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE;
                  }}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-slate-900">{cat.name}</h2>
                  <span className="tabular-nums rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                    {productCount} منتج
                  </span>
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-400">/{cat.id}</div>

                <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                  {cat.description || 'لا يوجد وصف'}
                </p>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  {isDeleting ? (
                    <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs">
                      <span className="font-bold text-red-900">تأكيد الحذف؟</span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const res = deleteCategory(cat.id);
                            setConfirmDeleteId(null);
                            if (!res.ok) {
                              showToast(res.reason, 'error');
                            } else {
                              showToast(`تم حذف التصنيف "${cat.name}"`, 'info');
                            }
                          }}
                          className="rounded bg-red-600 px-2 py-0.5 font-bold text-white"
                        >
                          حذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded bg-white px-2 py-0.5 font-bold text-slate-700"
                        >
                          إلغاء
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>تعديل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(cat.id)}
                        aria-label={`حذف ${cat.name}`}
                        className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-red-600 hover:border-red-200 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <AdminModal
        open={modalOpen}
        title={draft.isNew ? 'إضافة تصنيف جديد' : 'تعديل التصنيف'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
              {formError}
            </div>
          ) : null}

          <ImageField
            label="صورة التصنيف"
            value={draft.image}
            onChange={(nextUrl) => setDraft((d) => ({ ...d, image: nextUrl }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cat-name" className="mb-1 block text-xs font-bold text-slate-800">
                اسم التصنيف بالعربية *
              </label>
              <input
                id="cat-name"
                type="text"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                placeholder="مثال: الإضاءة واللمبات"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cat-id" className="mb-1 block text-xs font-bold text-slate-800">
                المعرّف في الرابط (Slug) *
              </label>
              <input
                id="cat-id"
                type="text"
                dir="ltr"
                disabled={!draft.isNew}
                value={draft.id}
                onChange={(e) => setDraft((d) => ({ ...d, id: e.target.value }))}
                placeholder="lighting"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm focus:border-crimson-600 focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cat-desc" className="mb-1 block text-xs font-bold text-slate-800">
              وصف التصنيف
            </label>
            <textarea
              id="cat-desc"
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cat-legacy" className="mb-1 block text-xs font-bold text-slate-800">
              مرادفات البحث (اختياري، مفصولة بفاصلة)
            </label>
            <input
              id="cat-legacy"
              type="text"
              value={draft.legacyNamesText}
              onChange={(e) => setDraft((d) => ({ ...d, legacyNamesText: e.target.value }))}
              placeholder="لمبات، كشافات"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-xl bg-crimson-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-crimson-800"
            >
              {draft.isNew ? 'إضافة التصنيف' : 'حفظ التعديلات'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
