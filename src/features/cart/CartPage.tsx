import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  MessageCircle,
  Package,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageMeta } from '@/components/shared/PageMeta';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuantitySelector } from '@/components/ui/QuantitySelector';
import { selectCartTotals, useCartStore } from '@/store/useCartStore';
import { useToastStore } from '@/store/useToastStore';
import type { CartItem } from '@/types';
import { formatCurrency } from '@/utils/formatters';

export function CartPage() {
  const { items, updateQuantity, removeItem, clearCart } = useCartStore();
  const showToast = useToastStore((s) => s.showToast);
  const { totalCount, subtotal, total } = selectCartTotals(items);

  const [pendingRemoveKey, setPendingRemoveKey] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const handleQuantityChange = (item: CartItem, nextQty: number) => {
    const res = updateQuantity(item.id, item.kind, nextQty);
    if (!res.ok && res.reason) {
      showToast(res.reason, 'error');
    }
  };

  const handleConfirmRemove = (item: CartItem) => {
    removeItem(item.id, item.kind);
    setPendingRemoveKey(null);
    showToast(`تم حذف "${item.name}" من السلة`, 'info');
  };

  return (
    <>
      <PageMeta
        title="سلة التسوق"
        description="راجع قطع الغيار والباقات في سلة التسوق الخاصة بك قبل إتمام الطلب عبر واتساب."
        path="/cart"
      />
      <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'سلة التسوق' }]} />

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700">
                <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-950 sm:text-3xl">سلة التسوق</h1>
                <p className="text-xs text-slate-500 sm:text-sm">
                  راجع القطع والكميات قبل إرسال طلبك مباشرة عبر واتساب
                </p>
              </div>
            </div>

            {items.length > 0 ? (
              confirmClearAll ? (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs">
                  <span className="font-bold text-red-900">هل تريد تفريغ السلة بالكامل؟</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      setConfirmClearAll(false);
                      showToast('تم تفريغ سلة التسوق', 'info');
                    }}
                    className="rounded-lg bg-red-600 px-2.5 py-1 font-bold text-white hover:bg-red-700"
                  >
                    نعم، إفراغ
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="rounded-lg bg-white px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-100"
                  >
                    تراجع
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>تفريغ السلة</span>
                </button>
              )
            ) : null}
          </div>

          {items.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="سلة التسوق فارغة"
              description="لم تقم بإضافة أي قطع غيار أو باقات صيانة بعد. تصفح المنتجات واختر ما يناسب سيارتك."
              actions={
                <>
                  <Link
                    to="/products"
                    className="rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-crimson-800"
                  >
                    تصفح المنتجات
                  </Link>
                  <Link
                    to="/offers"
                    className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
                  >
                    تصفح العروض
                  </Link>
                </>
              }
            />
          ) : (
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Items list */}
              <div className="space-y-4 lg:col-span-8">
                {items.map((item) => {
                  const key = `${item.kind}-${item.id}`;
                  const isPendingRemove = pendingRemoveKey === key;
                  const detailRoute =
                    item.kind === 'bundle' ? `/offers/${item.id}` : `/products/${item.id}`;

                  return (
                    <article
                      key={key}
                      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:p-5"
                    >
                      <Link
                        to={detailRoute}
                        className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      </Link>

                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-crimson-700">{item.categoryName}</span>
                          <span className="tabular-nums font-mono text-slate-400">{item.sku}</span>
                          {item.kind === 'bundle' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                              <Package className="h-3 w-3" aria-hidden="true" />
                              باقة توفيرية
                            </span>
                          ) : null}
                        </div>

                        <Link
                          to={detailRoute}
                          className="mt-1 block text-base font-extrabold text-slate-900 hover:text-crimson-700"
                        >
                          {item.name}
                        </Link>

                        <div className="tabular-nums mt-1 text-sm font-bold text-slate-600">
                          سعر الوحدة: {formatCurrency(item.price)}
                        </div>

                        {item.bundleItems && item.bundleItems.length > 0 ? (
                          <p className="mt-1.5 text-xs text-slate-500">
                            المحتويات: {item.bundleItems.map((b) => `${b.name} (×${b.qty})`).join('، ')}
                          </p>
                        ) : null}

                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <QuantitySelector
                            size="sm"
                            value={item.quantity}
                            max={Math.min(item.maxStock, 99)}
                            onChange={(next) => handleQuantityChange(item, next)}
                            label={`كمية ${item.name}`}
                          />

                          {isPendingRemove ? (
                            <div className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs">
                              <span className="font-bold text-red-900">تأكيد الحذف؟</span>
                              <button
                                type="button"
                                onClick={() => handleConfirmRemove(item)}
                                className="rounded bg-red-600 px-2 py-0.5 font-bold text-white"
                              >
                                حذف
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingRemoveKey(null)}
                                className="rounded bg-white px-2 py-0.5 font-bold text-slate-700"
                              >
                                إلغاء
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingRemoveKey(key)}
                              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>حذف</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-3 text-end sm:border-t-0 sm:pt-0">
                        <div className="text-xs text-slate-500">الإجمالي الفرعي</div>
                        <div className="tabular-nums text-lg font-black text-slate-950">
                          {formatCurrency(item.price * item.quantity)}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Order summary */}
              <aside className="lg:col-span-4">
                <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <h2 className="border-b border-slate-100 pb-4 text-lg font-extrabold text-slate-950">
                    ملخص الطلب
                  </h2>

                  <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex items-center justify-between text-slate-600">
                      <dt>عدد القطع</dt>
                      <dd className="tabular-nums font-bold text-slate-900">{totalCount}</dd>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <dt>المجموع الفرعي</dt>
                      <dd className="tabular-nums font-bold text-slate-900">
                        {formatCurrency(subtotal)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base font-black text-slate-950">
                      <dt>الإجمالي</dt>
                      <dd className="tabular-nums text-crimson-700">{formatCurrency(total)}</dd>
                    </div>
                  </dl>

                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                    لا يلزم إنشاء حساب أو دفع إلكتروني. يتم تأكيد التوصيل والدفع مباشرة عبر واتساب.
                  </p>

                  <div className="mt-5 space-y-2.5">
                    <Link
                      to="/checkout"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>متابعة الطلب عبر واتساب</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <Link
                      to="/products"
                      className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      متابعة التسوق
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
