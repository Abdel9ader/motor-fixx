import { useMemo, useState, type FormEvent } from 'react';
import { Edit3, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { getBundleCategoryName } from '@/data/bundles';
import { AdminModal } from '@/features/admin/components/AdminModal';
import { ImageField } from '@/features/admin/components/ImageField';
import { useBundles } from '@/hooks/useContent';
import { useContentStore } from '@/store/useContentStore';
import { useToastStore } from '@/store/useToastStore';
import type { Bundle, BundleCategoryId, BundleItem } from '@/types';
import { calculateDiscountPercent, formatCurrency } from '@/utils/formatters';
import { PLACEHOLDER_IMAGE } from '@/utils/placeholder';

const BUNDLE_CATEGORY_OPTIONS: { value: BundleCategoryId; label: string }[] = [
  { value: 'maintenance', label: 'باقة صيانة' },
  { value: 'bundle', label: 'باقة ميكانيكا' },
  { value: 'electrical', label: 'باقة كهرباء' },
  { value: 'season', label: 'عرض موسمي' },
];

interface BundleDraft {
  id: number | null;
  sku: string;
  name: string;
  category: BundleCategoryId;
  image: string;
  description: string;
  longDescription: string;
  originalPrice: string;
  bundlePrice: string;
  stock: string;
  rating: string;
  reviews: string;
  sold: string;
  popular: boolean;
  limited: boolean;
  items: BundleItem[];
}

function createEmptyBundleDraft(): BundleDraft {
  return {
    id: null,
    sku: '',
    name: '',
    category: 'maintenance',
    image: PLACEHOLDER_IMAGE,
    description: '',
    longDescription: '',
    originalPrice: '',
    bundlePrice: '',
    stock: '15',
    rating: '4.8',
    reviews: '0',
    sold: '0',
    popular: false,
    limited: false,
    items: [{ name: '', qty: 1 }],
  };
}

function bundleToDraft(bundle: Bundle): BundleDraft {
  return {
    id: bundle.id,
    sku: bundle.sku,
    name: bundle.name,
    category: bundle.category,
    image: bundle.image,
    description: bundle.description,
    longDescription: bundle.longDescription ?? '',
    originalPrice: String(bundle.originalPrice),
    bundlePrice: String(bundle.bundlePrice),
    stock: String(bundle.stock),
    rating: String(bundle.rating),
    reviews: String(bundle.reviews),
    sold: String(bundle.sold),
    popular: bundle.popular,
    limited: bundle.limited,
    items: bundle.items.length > 0 ? bundle.items.map((i) => ({ ...i })) : [{ name: '', qty: 1 }],
  };
}

export function AdminBundlesPage() {
  const bundles = useBundles();
  const saveBundle = useContentStore((s) => s.saveBundle);
  const deleteBundle = useContentStore((s) => s.deleteBundle);
  const showToast = useToastStore((s) => s.showToast);

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<BundleDraft>(createEmptyBundleDraft);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const filteredBundles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return bundles;
    return bundles.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.sku.toLowerCase().includes(q) ||
        b.categoryName.toLowerCase().includes(q),
    );
  }, [bundles, search]);

  const openCreate = () => {
    setDraft(createEmptyBundleDraft());
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (bundle: Bundle) => {
    setDraft(bundleToDraft(bundle));
    setFormError('');
    setModalOpen(true);
  };

  const updateBundleItem = (index: number, patch: Partial<BundleItem>) => {
    setDraft((d) => ({
      ...d,
      items: d.items.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    }));
  };

  const addBundleItemRow = () => {
    setDraft((d) => ({ ...d, items: [...d.items, { name: '', qty: 1 }] }));
  };

  const removeBundleItemRow = (index: number) => {
    setDraft((d) => ({
      ...d,
      items: d.items.length > 1 ? d.items.filter((_, idx) => idx !== index) : d.items,
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (draft.name.trim().length < 3) {
      setFormError('اسم الباقة يجب أن لا يقل عن 3 أحرف');
      return;
    }
    if (draft.sku.trim().length < 2) {
      setFormError('كود الباقة (SKU) مطلوب');
      return;
    }
    if (draft.description.trim().length < 5) {
      setFormError('وصف الباقة المختصر مطلوب');
      return;
    }

    const originalPrice = Number(draft.originalPrice);
    const bundlePrice = Number(draft.bundlePrice);
    const stock = Number(draft.stock);

    if (!Number.isFinite(bundlePrice) || bundlePrice <= 0) {
      setFormError('يرجى إدخال سعر الباقة بشكل صحيح');
      return;
    }
    if (!Number.isFinite(originalPrice) || originalPrice <= bundlePrice) {
      setFormError('السعر الأصلي يجب أن يكون أكبر من سعر الباقة لحساب التوفير');
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFormError('المخزون يجب أن يكون رقماً صحيحاً غير سالب');
      return;
    }

    const validItems = draft.items
      .map((i) => ({ name: i.name.trim(), qty: Math.max(1, Math.floor(Number(i.qty) || 1)) }))
      .filter((i) => i.name.length > 0);

    if (validItems.length === 0) {
      setFormError('يرجى إضافة قطعة واحدة على الأقل داخل محتويات الباقة');
      return;
    }

    const nextId = draft.id ?? bundles.reduce((max, b) => Math.max(max, b.id), 0) + 1;
    const savings = Math.round(originalPrice - bundlePrice);
    const savingsPercent = calculateDiscountPercent(originalPrice, bundlePrice);

    const bundleToSave: Bundle = {
      id: nextId,
      sku: draft.sku.trim(),
      name: draft.name.trim(),
      category: draft.category,
      type: draft.category === 'season' ? 'season' : 'bundle',
      categoryName: getBundleCategoryName(draft.category),
      image: draft.image || PLACEHOLDER_IMAGE,
      description: draft.description.trim(),
      longDescription: draft.longDescription.trim() || undefined,
      items: validItems,
      originalPrice,
      bundlePrice,
      savings,
      savingsPercent,
      rating: Math.min(5, Math.max(0, Number(draft.rating) || 4.8)),
      reviews: Math.max(0, Math.floor(Number(draft.reviews) || 0)),
      sold: Math.max(0, Math.floor(Number(draft.sold) || 0)),
      stock,
      popular: draft.popular,
      limited: draft.limited,
    };

    const res = saveBundle(bundleToSave);
    if (!res.ok) {
      setFormError(res.reason);
      return;
    }

    showToast(
      draft.id ? `تم تحديث "${bundleToSave.name}"` : `تمت إضافة "${bundleToSave.name}"`,
      'success',
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-950">
            إدارة الباقات والعروض ({bundles.length})
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            إنشاء وتعديل باقات الصيانة التوفيرية ومحتوياتها ونسب الخصم تلقائياً
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-crimson-800"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>إضافة باقة جديدة</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم الباقة أو الكود..."
            aria-label="بحث في الباقات"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredBundles.map((bundle) => {
          const isDeleting = confirmDeleteId === bundle.id;
          return (
            <article
              key={bundle.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="relative aspect-[16/9] bg-slate-900">
                <img
                  src={bundle.image || PLACEHOLDER_IMAGE}
                  alt={bundle.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE;
                  }}
                  className="h-full w-full object-cover opacity-90"
                />
                <div className="absolute top-3 start-3 flex flex-wrap gap-1.5">
                  <Badge variant="emerald">وفر {bundle.savingsPercent}%</Badge>
                  {bundle.popular ? <Badge variant="crimson">الأكثر مبيعاً</Badge> : null}
                  {bundle.limited ? <Badge variant="amber">كمية محدودة</Badge> : null}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-crimson-700">{bundle.categoryName}</span>
                  <span className="font-mono text-slate-400">{bundle.sku}</span>
                </div>

                <h2 className="mt-1 text-base font-extrabold text-slate-950">{bundle.name}</h2>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{bundle.description}</p>

                <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  <div className="font-bold text-slate-900">
                    المحتويات ({bundle.items.length} عناصر):
                  </div>
                  <p className="mt-1 text-slate-600 line-clamp-2">
                    {bundle.items.map((i) => `${i.name} (×${i.qty})`).join('، ')}
                  </p>
                </div>

                <div className="mt-auto flex items-baseline justify-between border-t border-slate-100 pt-4">
                  <div>
                    <span className="tabular-nums text-lg font-black text-slate-950">
                      {formatCurrency(bundle.bundlePrice)}
                    </span>{' '}
                    <span className="tabular-nums text-xs text-slate-400 line-through">
                      {formatCurrency(bundle.originalPrice)}
                    </span>
                  </div>
                  <span className="tabular-nums text-xs font-bold text-slate-600">
                    المخزون: {bundle.stock}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-end gap-2">
                  {isDeleting ? (
                    <div className="flex w-full items-center justify-between rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs">
                      <span className="font-bold text-red-900">تأكيد حذف الباقة؟</span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            deleteBundle(bundle.id);
                            setConfirmDeleteId(null);
                            showToast(`تم حذف "${bundle.name}"`, 'info');
                          }}
                          className="rounded bg-red-600 px-2.5 py-1 font-bold text-white"
                        >
                          حذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded bg-white px-2.5 py-1 font-bold text-slate-700"
                        >
                          إلغاء
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openEdit(bundle)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>تعديل الباقة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(bundle.id)}
                        aria-label={`حذف ${bundle.name}`}
                        className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-red-600 transition hover:border-red-200 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Modal */}
      <AdminModal
        open={modalOpen}
        title={draft.id ? 'تعديل الباقة التوفيرية' : 'إضافة باقة جديدة'}
        onClose={() => setModalOpen(false)}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {formError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
              {formError}
            </div>
          ) : null}

          <ImageField
            label="صورة الباقة"
            value={draft.image}
            onChange={(nextUrl) => setDraft((d) => ({ ...d, image: nextUrl }))}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label htmlFor="bnd-sku" className="mb-1 block text-xs font-bold text-slate-800">
                كود الباقة (SKU) *
              </label>
              <input
                id="bnd-sku"
                type="text"
                dir="ltr"
                value={draft.sku}
                onChange={(e) => setDraft((d) => ({ ...d, sku: e.target.value }))}
                placeholder="MF-BND-011"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="bnd-name" className="mb-1 block text-xs font-bold text-slate-800">
                اسم الباقة *
              </label>
              <input
                id="bnd-name"
                type="text"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                placeholder="باقة الصيانة الدورية"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="bnd-cat" className="mb-1 block text-xs font-bold text-slate-800">
                نوع الباقة *
              </label>
              <select
                id="bnd-cat"
                value={draft.category}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, category: e.target.value as BundleCategoryId }))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              >
                {BUNDLE_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="bnd-orig" className="mb-1 block text-xs font-bold text-slate-800">
                السعر الأصلي قبل الخصم *
              </label>
              <input
                id="bnd-orig"
                type="number"
                min="1"
                value={draft.originalPrice}
                onChange={(e) => setDraft((d) => ({ ...d, originalPrice: e.target.value }))}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bnd-price" className="mb-1 block text-xs font-bold text-slate-800">
                سعر الباقة المخفض *
              </label>
              <input
                id="bnd-price"
                type="number"
                min="1"
                value={draft.bundlePrice}
                onChange={(e) => setDraft((d) => ({ ...d, bundlePrice: e.target.value }))}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bnd-stock" className="mb-1 block text-xs font-bold text-slate-800">
                الكمية المتاحة *
              </label>
              <input
                id="bnd-stock"
                type="number"
                min="0"
                value={draft.stock}
                onChange={(e) => setDraft((d) => ({ ...d, stock: e.target.value }))}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Bundle Items Editor */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">
                محتويات الباقة (القطع والكميات) *
              </span>
              <button
                type="button"
                onClick={addBundleItemRow}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white hover:bg-crimson-700"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إضافة قطعة</span>
              </button>
            </div>

            <div className="space-y-2">
              {draft.items.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateBundleItem(index, { name: e.target.value })}
                    placeholder="اسم القطعة (مثال: فلتر زيت)"
                    aria-label={`اسم القطعة ${index + 1}`}
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-crimson-600 focus:outline-none"
                  />
                  <input
                    type="number"
                    min="1"
                    value={item.qty}
                    onChange={(e) =>
                      updateBundleItem(index, { qty: Number.parseInt(e.target.value, 10) || 1 })
                    }
                    aria-label={`كمية القطعة ${index + 1}`}
                    className="tabular-nums w-20 rounded-xl border border-slate-200 bg-white px-3 py-2 text-center text-xs font-bold focus:border-crimson-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={draft.items.length <= 1}
                    onClick={() => removeBundleItemRow(index)}
                    aria-label="حذف السطر"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="bnd-desc" className="mb-1 block text-xs font-bold text-slate-800">
              وصف مختصر *
            </label>
            <input
              id="bnd-desc"
              type="text"
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="bnd-long" className="mb-1 block text-xs font-bold text-slate-800">
              وصف تفصيلي
            </label>
            <textarea
              id="bnd-long"
              rows={2}
              value={draft.longDescription}
              onChange={(e) => setDraft((d) => ({ ...d, longDescription: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs font-bold text-slate-800">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={draft.popular}
                onChange={(e) => setDraft((d) => ({ ...d, popular: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-crimson-700"
              />
              <span>الأكثر مبيعاً</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={draft.limited}
                onChange={(e) => setDraft((d) => ({ ...d, limited: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-crimson-700"
              />
              <span>كمية محدودة</span>
            </label>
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
              {draft.id ? 'حفظ التعديلات' : 'إضافة الباقة'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
