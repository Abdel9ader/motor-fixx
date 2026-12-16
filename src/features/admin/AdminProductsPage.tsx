import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Flame,
  PackagePlus,
  Search,
  Sparkles,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import { z } from 'zod';
import { Badge } from '@/components/ui/Badge';
import { AdminModal } from '@/features/admin/components/AdminModal';
import { ImageField } from '@/features/admin/components/ImageField';
import { useCategories, useProducts } from '@/hooks/useContent';
import { useContentStore } from '@/store/useContentStore';
import { useToastStore } from '@/store/useToastStore';
import type { Product } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { PLACEHOLDER_IMAGE } from '@/utils/placeholder';

const productFormSchema = z.object({
  name: z.string().trim().min(2, 'اسم المنتج يجب أن لا يقل عن حرفين'),
  sku: z.string().trim().min(2, 'كود المنتج (SKU) مطلوب'),
  categoryId: z.string().min(1, 'يرجى اختيار التصنيف'),
  brand: z.string().trim().min(1, 'اسم الماركة مطلوب'),
  price: z.number({ invalid_type_error: 'أدخل سعراً صحيحاً' }).positive('السعر يجب أن يكون أكبر من صفر'),
  oldPrice: z
    .number()
    .positive('السعر قبل الخصم يجب أن يكون أكبر من صفر')
    .optional(),
  stock: z
    .number({ invalid_type_error: 'أدخل كمية صحيحة' })
    .int('الكمية يجب أن تكون رقماً صحيحاً')
    .min(0, 'الكمية لا يمكن أن تكون سالبة'),
  rating: z.number().min(0).max(5),
  reviews: z.number().int().min(0),
  sold: z.number().int().min(0),
  description: z.string().trim().min(5, 'الوصف المختصر مطلوب (5 أحرف على الأقل)'),
  longDescription: z.string().trim().optional(),
});

interface ProductDraft {
  id: number | null;
  name: string;
  sku: string;
  categoryId: string;
  brand: string;
  image: string;
  price: string;
  oldPrice: string;
  stock: string;
  inStock: boolean;
  rating: string;
  reviews: string;
  sold: string;
  description: string;
  longDescription: string;
  specificationsText: string;
  isFeatured: boolean;
  isPopular: boolean;
  isNew: boolean;
}

function createEmptyDraft(defaultCategoryId: string): ProductDraft {
  return {
    id: null,
    name: '',
    sku: '',
    categoryId: defaultCategoryId,
    brand: 'MotorFix',
    image: PLACEHOLDER_IMAGE,
    price: '',
    oldPrice: '',
    stock: '10',
    inStock: true,
    rating: '4.7',
    reviews: '0',
    sold: '0',
    description: '',
    longDescription: '',
    specificationsText: '',
    isFeatured: false,
    isPopular: false,
    isNew: true,
  };
}

function productToDraft(product: Product): ProductDraft {
  return {
    id: product.id,
    name: product.name,
    sku: product.sku,
    categoryId: product.categoryId,
    brand: product.brand,
    image: product.image,
    price: String(product.price),
    oldPrice: product.oldPrice ? String(product.oldPrice) : '',
    stock: String(product.stock),
    inStock: product.inStock,
    rating: String(product.rating),
    reviews: String(product.reviews),
    sold: String(product.sold ?? 0),
    description: product.description,
    longDescription: product.longDescription ?? '',
    specificationsText: (product.specifications ?? []).join('\n'),
    isFeatured: Boolean(product.isFeatured),
    isPopular: Boolean(product.isPopular),
    isNew: Boolean(product.isNew),
  };
}

export function AdminProductsPage() {
  const products = useProducts();
  const categories = useCategories();
  const saveProduct = useContentStore((s) => s.saveProduct);
  const deleteProduct = useContentStore((s) => s.deleteProduct);
  const showToast = useToastStore((s) => s.showToast);
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(() =>
    createEmptyDraft(categories[0]?.id ?? ''),
  );
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      setDraft(createEmptyDraft(categories[0]?.id ?? ''));
      setFormError('');
      setModalOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, categories]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter && p.categoryId !== categoryFilter) return false;
      if (stockFilter === 'out' && p.inStock && p.stock > 0) return false;
      if (stockFilter === 'low' && !(p.inStock && p.stock > 0 && p.stock <= 10)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, stockFilter]);

  const openCreateModal = () => {
    setDraft(createEmptyDraft(categories[0]?.id ?? ''));
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setDraft(productToDraft(product));
    setFormError('');
    setModalOpen(true);
  };

  const quickToggleFlag = (
    product: Product,
    field: 'isFeatured' | 'isPopular' | 'isNew' | 'inStock',
  ) => {
    const updated: Product = { ...product, [field]: !product[field] };
    const res = saveProduct(updated);
    if (!res.ok) {
      showToast(res.reason, 'error');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const priceNum = Number(draft.price);
    const oldPriceNum = draft.oldPrice.trim() ? Number(draft.oldPrice) : undefined;
    const stockNum = Number(draft.stock);
    const ratingNum = Number(draft.rating || '4.5');
    const reviewsNum = Number(draft.reviews || '0');
    const soldNum = Number(draft.sold || '0');

    const parsed = productFormSchema.safeParse({
      name: draft.name,
      sku: draft.sku,
      categoryId: draft.categoryId,
      brand: draft.brand,
      price: priceNum,
      oldPrice: oldPriceNum,
      stock: stockNum,
      rating: ratingNum,
      reviews: reviewsNum,
      sold: soldNum,
      description: draft.description,
      longDescription: draft.longDescription || undefined,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'يرجى التحقق من الحقول المدخلة');
      return;
    }

    if (parsed.data.oldPrice !== undefined && parsed.data.oldPrice <= parsed.data.price) {
      setFormError('السعر قبل الخصم يجب أن يكون أكبر من السعر الحالي');
      return;
    }

    const nextId =
      draft.id ??
      products.reduce((max, item) => Math.max(max, item.id), 100) + 1;

    const specs = draft.specificationsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const categoryName =
      categories.find((c) => c.id === parsed.data.categoryId)?.name ?? '';

    const productToSave: Product = {
      id: nextId,
      sku: parsed.data.sku,
      name: parsed.data.name,
      categoryId: parsed.data.categoryId,
      categoryName,
      brand: parsed.data.brand,
      image: draft.image || PLACEHOLDER_IMAGE,
      description: parsed.data.description,
      longDescription: parsed.data.longDescription,
      price: parsed.data.price,
      oldPrice: parsed.data.oldPrice,
      stock: parsed.data.stock,
      inStock: draft.inStock && parsed.data.stock > 0,
      rating: parsed.data.rating,
      reviews: parsed.data.reviews,
      sold: parsed.data.sold,
      specifications: specs,
      isFeatured: draft.isFeatured,
      isPopular: draft.isPopular,
      isNew: draft.isNew,
    };

    const result = saveProduct(productToSave);
    if (!result.ok) {
      setFormError(result.reason);
      return;
    }

    showToast(
      draft.id ? `تم تحديث المنتج "${productToSave.name}"` : `تمت إضافة المنتج "${productToSave.name}"`,
      'success',
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-950">إدارة المنتجات ({products.length})</h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            إضافة وتعديل وحذف قطع الغيار وتحديث الأسعار والمخزون والشارات التسويقية
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-crimson-800"
        >
          <PackagePlus className="h-4 w-4" aria-hidden="true" />
          <span>إضافة منتج جديد</span>
        </button>
      </div>

      {/* Filters bar */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search
            className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم أو الكود (SKU) أو الماركة..."
            aria-label="بحث في المنتجات"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="تصفية حسب التصنيف"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-crimson-600 focus:bg-white focus:outline-none sm:col-span-3"
        >
          <option value="">كل التصنيفات</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as 'all' | 'low' | 'out')}
          aria-label="تصفية حسب المخزون"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-crimson-600 focus:bg-white focus:outline-none sm:col-span-3"
        >
          <option value="all">كل حالات المخزون</option>
          <option value="low">مخزون منخفض (10 أو أقل)</option>
          <option value="out">غير متوفر / نفذت الكمية</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-start text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-extrabold text-slate-600">
              <tr>
                <th className="px-4 py-3.5 text-start">المنتج</th>
                <th className="px-4 py-3.5 text-start">التصنيف / الماركة</th>
                <th className="px-4 py-3.5 text-start">السعر</th>
                <th className="px-4 py-3.5 text-start">المخزون</th>
                <th className="px-4 py-3.5 text-start">الظهور في الرئيسية</th>
                <th className="px-4 py-3.5 text-end">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500">
                    لا توجد منتجات تطابق البحث الحالي.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const isDeleting = confirmDeleteId === product.id;
                  return (
                    <tr key={product.id} className="transition hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image || PLACEHOLDER_IMAGE}
                            alt={product.name}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE;
                            }}
                            className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-1 object-contain"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900">{product.name}</div>
                            <div className="font-mono text-xs text-slate-400">{product.sku}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-xs">
                        <div className="font-bold text-crimson-700">{product.categoryName}</div>
                        <div className="text-slate-500">{product.brand}</div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="tabular-nums font-extrabold text-slate-950">
                          {formatCurrency(product.price)}
                        </div>
                        {product.oldPrice ? (
                          <div className="tabular-nums text-xs text-slate-400 line-through">
                            {formatCurrency(product.oldPrice)}
                          </div>
                        ) : null}
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => quickToggleFlag(product, 'inStock')}
                          title="انقر لتبديل حالة التوفر"
                          className="inline-flex items-center gap-1"
                        >
                          {product.inStock && product.stock > 0 ? (
                            <Badge variant={product.stock <= 5 ? 'amber' : 'emerald'}>
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              <span className="tabular-nums">{product.stock} قطعة</span>
                            </Badge>
                          ) : (
                            <Badge variant="crimson">
                              <XCircle className="h-3 w-3" aria-hidden="true" />
                              <span>غير متوفر</span>
                            </Badge>
                          )}
                        </button>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => quickToggleFlag(product, 'isFeatured')}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                              product.isFeatured
                                ? 'border-amber-300 bg-amber-50 text-amber-800'
                                : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700'
                            }`}
                          >
                            <Star className="h-3 w-3" aria-hidden="true" />
                            <span>مميز</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => quickToggleFlag(product, 'isPopular')}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                              product.isPopular
                                ? 'border-crimson-200 bg-crimson-50 text-crimson-700'
                                : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700'
                            }`}
                          >
                            <Flame className="h-3 w-3" aria-hidden="true" />
                            <span>أكثر مبيعاً</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => quickToggleFlag(product, 'isNew')}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                              product.isNew
                                ? 'border-slate-800 bg-slate-900 text-white'
                                : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700'
                            }`}
                          >
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            <span>جديد</span>
                          </button>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-end">
                        {isDeleting ? (
                          <div className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                deleteProduct(product.id);
                                setConfirmDeleteId(null);
                                showToast(`تم حذف "${product.name}"`, 'info');
                              }}
                              className="rounded bg-red-600 px-2 py-0.5 font-bold text-white hover:bg-red-700"
                            >
                              تأكيد
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded bg-white px-2 py-0.5 font-bold text-slate-700"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              aria-label={`تعديل ${product.name}`}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>تعديل</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              aria-label={`حذف ${product.name}`}
                              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 text-red-600 transition hover:border-red-200 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <AdminModal
        open={modalOpen}
        title={draft.id ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد'}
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
            label="صورة المنتج"
            value={draft.image}
            onChange={(nextUrl) => setDraft((d) => ({ ...d, image: nextUrl }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-name" className="mb-1 block text-xs font-bold text-slate-800">
                اسم المنتج *
              </label>
              <input
                id="prod-name"
                type="text"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                placeholder="مثال: فلتر زيت محرك أصلي"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-sku" className="mb-1 block text-xs font-bold text-slate-800">
                كود القطعة (SKU) *
              </label>
              <input
                id="prod-sku"
                type="text"
                dir="ltr"
                value={draft.sku}
                onChange={(e) => setDraft((d) => ({ ...d, sku: e.target.value }))}
                placeholder="MF-FL-200"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-cat" className="mb-1 block text-xs font-bold text-slate-800">
                التصنيف *
              </label>
              <select
                id="prod-cat"
                value={draft.categoryId}
                onChange={(e) => setDraft((d) => ({ ...d, categoryId: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-brand" className="mb-1 block text-xs font-bold text-slate-800">
                العلامة التجارية (الماركة) *
              </label>
              <input
                id="prod-brand"
                type="text"
                value={draft.brand}
                onChange={(e) => setDraft((d) => ({ ...d, brand: e.target.value }))}
                placeholder="Bosch / تويوتا / MotorFix"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prod-price" className="mb-1 block text-xs font-bold text-slate-800">
                السعر الحالي (جنيه) *
              </label>
              <input
                id="prod-price"
                type="number"
                min="1"
                step="1"
                value={draft.price}
                onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-old-price" className="mb-1 block text-xs font-bold text-slate-800">
                السعر قبل الخصم (اختياري)
              </label>
              <input
                id="prod-old-price"
                type="number"
                min="1"
                step="1"
                value={draft.oldPrice}
                onChange={(e) => setDraft((d) => ({ ...d, oldPrice: e.target.value }))}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-stock" className="mb-1 block text-xs font-bold text-slate-800">
                الكمية في المخزون *
              </label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                step="1"
                value={draft.stock}
                onChange={(e) => setDraft((d) => ({ ...d, stock: e.target.value }))}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prod-rating" className="mb-1 block text-xs font-bold text-slate-800">
                التقييم (0 - 5)
              </label>
              <input
                id="prod-rating"
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={draft.rating}
                onChange={(e) => setDraft((d) => ({ ...d, rating: e.target.value }))}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prod-reviews" className="mb-1 block text-xs font-bold text-slate-800">
                عدد التقييمات
              </label>
              <input
                id="prod-reviews"
                type="number"
                min="0"
                step="1"
                value={draft.reviews}
                onChange={(e) => setDraft((d) => ({ ...d, reviews: e.target.value }))}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prod-sold" className="mb-1 block text-xs font-bold text-slate-800">
                عدد المبيعات
              </label>
              <input
                id="prod-sold"
                type="number"
                min="0"
                step="1"
                value={draft.sold}
                onChange={(e) => setDraft((d) => ({ ...d, sold: e.target.value }))}
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="mb-1 block text-xs font-bold text-slate-800">
              وصف مختصر *
            </label>
            <input
              id="prod-desc"
              type="text"
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              placeholder="سطر توضيحي يظهر في بطاقة المنتج"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-long-desc" className="mb-1 block text-xs font-bold text-slate-800">
              وصف تفصيلي (يظهر في صفحة المنتج)
            </label>
            <textarea
              id="prod-long-desc"
              rows={3}
              value={draft.longDescription}
              onChange={(e) => setDraft((d) => ({ ...d, longDescription: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-specs" className="mb-1 block text-xs font-bold text-slate-800">
              المواصفات الفنية (كل مواصفة في سطر مستقل)
            </label>
            <textarea
              id="prod-specs"
              rows={3}
              value={draft.specificationsText}
              onChange={(e) => setDraft((d) => ({ ...d, specificationsText: e.target.value }))}
              placeholder={'اللزوجة: 5W-30\nالسعة: 4 لتر\nبلد المنشأ: ألمانيا'}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Checkboxes */}
          <div className="flex flex-wrap gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs font-bold text-slate-800">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={draft.inStock}
                onChange={(e) => setDraft((d) => ({ ...d, inStock: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-crimson-700"
              />
              <span>متاح للبيع</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={draft.isFeatured}
                onChange={(e) => setDraft((d) => ({ ...d, isFeatured: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-crimson-700"
              />
              <span>منتج مميز (الرئيسية)</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={draft.isPopular}
                onChange={(e) => setDraft((d) => ({ ...d, isPopular: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-crimson-700"
              />
              <span>الأكثر مبيعاً</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={draft.isNew}
                onChange={(e) => setDraft((d) => ({ ...d, isNew: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-crimson-700"
              />
              <span>وصل حديثاً (جديد)</span>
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
              {draft.id ? 'حفظ التعديلات' : 'إضافة المنتج'}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
