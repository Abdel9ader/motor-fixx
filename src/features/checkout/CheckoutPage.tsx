import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Phone,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { z } from 'zod';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageMeta } from '@/components/shared/PageMeta';
import { EmptyState } from '@/components/ui/EmptyState';
import { useBusiness } from '@/hooks/useContent';
import { selectCartTotals, useCartStore } from '@/store/useCartStore';
import { useToastStore } from '@/store/useToastStore';
import { formatCurrency } from '@/utils/formatters';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '@/utils/whatsapp';

const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'الاسم الكامل يجب أن لا يقل عن 3 أحرف'),
  phone: z
    .string()
    .trim()
    .regex(
      /^(?:\+?20)?(010|011|012|015)\d{8}$/,
      'يرجى إدخال رقم هاتف مصري صحيح (مثل 01012345678)',
    ),
  address: z
    .string()
    .trim()
    .min(8, 'يرجى كتابة عنوان التوصيل التفصيلي (المحافظة، المدينة، الشارع)'),
  notes: z.string().trim().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

interface PreparedOrder {
  message: string;
  whatsappUrl: string;
  popupBlocked: boolean;
}

export function CheckoutPage() {
  const business = useBusiness();
  const { items, clearCart } = useCartStore();
  const showToast = useToastStore((s) => s.showToast);
  const { totalCount, subtotal, total } = selectCartTotals(items);

  const [preparedOrder, setPreparedOrder] = useState<PreparedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      address: '',
      notes: '',
    },
  });

  const watchedValues = watch();

  const livePreviewMessage = useMemo(() => {
    if (items.length === 0) return '';
    return buildWhatsAppOrderMessage(
      {
        fullName: watchedValues.fullName || '—',
        phone: watchedValues.phone || '—',
        address: watchedValues.address || '—',
        notes: watchedValues.notes,
      },
      items,
      total,
    );
  }, [items, total, watchedValues]);

  const onSubmit = (data: CheckoutFormValues) => {
    const message = buildWhatsAppOrderMessage(data, items, total);
    const whatsappUrl = buildWhatsAppUrl(message);

    // Never clear cart automatically: keep cart intact until user sends on WhatsApp.
    const openedWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    const popupBlocked = !openedWindow;

    setPreparedOrder({
      message,
      whatsappUrl,
      popupBlocked,
    });

    if (popupBlocked) {
      showToast('تم تجهيز رسالة الطلب. استخدم الرابط المباشر أو انسخ الرسالة لإرسالها عبر واتساب.', 'info');
    } else {
      showToast('تم فتح واتساب برسالة طلبك. يرجى إرسال الرسالة داخل واتساب لإتمام الطلب.', 'success');
    }
  };

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast('تم نسخ نص الطلب إلى الحافظة', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('تعذر النسخ التلقائي، يمكنك تحديد النص ونسخه يدوياً', 'error');
    }
  };

  return (
    <>
      <PageMeta
        title="إتمام الطلب عبر واتساب"
        description="أدخل بيانات التوصيل وأرسل طلب قطع غيار السيارات مباشرة عبر واتساب إلى Motor Fix بدون تسجيل حساب."
        path="/checkout"
      />
      <Breadcrumb
        items={[
          { label: 'الرئيسية', to: '/' },
          { label: 'السلة', to: '/cart' },
          { label: 'إتمام الطلب عبر واتساب' },
        ]}
      />

      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-2xl font-black text-slate-950 sm:text-3xl">
              إتمام الطلب عبر واتساب
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              أدخل بياناتك ليتم تجهيز رسالة طلب منسقة وإرسالها مباشرة إلى رقم خدمة العملاء{' '}
              <span className="tabular-nums font-bold text-slate-900" dir="ltr">
                {business.contact.phoneDisplay}
              </span>
              .
            </p>
          </div>

          {items.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="سلة التسوق فارغة"
              description="لا يمكن إتمام الطلب لأن السلة لا تحتوي على منتجات حالياً. أضف قطع الغيار أو الباقات أولاً."
              actions={
                <>
                  <Link
                    to="/products"
                    className="rounded-xl bg-crimson-700 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    تصفح المنتجات
                  </Link>
                  <Link
                    to="/offers"
                    className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-800"
                  >
                    تصفح العروض
                  </Link>
                </>
              }
            />
          ) : (
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Checkout Form + Post-action Fallback */}
              <div className="space-y-6 lg:col-span-7">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                  <h2 className="text-lg font-extrabold text-slate-950">بيانات العميل والتوصيل</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    لا يلزم إنشاء حساب أو كلمة مرور — جميع البيانات تُستخدم فقط لتجهيز رسالة طلبك.
                  </p>

                  <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
                    <div>
                      <label htmlFor="fullName" className="mb-1.5 block text-sm font-bold text-slate-800">
                        الاسم الكامل <span className="text-crimson-600">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        autoComplete="name"
                        placeholder="مثال: أحمد محمد"
                        {...register('fullName')}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-crimson-600 focus:bg-white focus:outline-none"
                      />
                      {errors.fullName ? (
                        <p className="mt-1.5 text-xs font-semibold text-red-600">
                          {errors.fullName.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="phone" className="mb-1.5 block text-sm font-bold text-slate-800">
                        رقم الهاتف <span className="text-crimson-600">*</span>
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        dir="ltr"
                        autoComplete="tel"
                        placeholder="01012345678"
                        {...register('phone')}
                        className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-end text-sm text-slate-900 focus:border-crimson-600 focus:bg-white focus:outline-none"
                      />
                      {errors.phone ? (
                        <p className="mt-1.5 text-xs font-semibold text-red-600">
                          {errors.phone.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="address" className="mb-1.5 block text-sm font-bold text-slate-800">
                        عنوان التوصيل <span className="text-crimson-600">*</span>
                      </label>
                      <textarea
                        id="address"
                        rows={3}
                        autoComplete="street-address"
                        placeholder="المحافظة، المدينة، اسم الشارع وأقرب معلم بارز"
                        {...register('address')}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-crimson-600 focus:bg-white focus:outline-none"
                      />
                      {errors.address ? (
                        <p className="mt-1.5 text-xs font-semibold text-red-600">
                          {errors.address.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="notes" className="mb-1.5 block text-sm font-bold text-slate-800">
                        ملاحظات إضافية (اختياري)
                      </label>
                      <textarea
                        id="notes"
                        rows={2}
                        placeholder="مثال: يرجى التواصل قبل التوصيل، أو ذكر موديل السيارة وسنة الصنع"
                        {...register('notes')}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-crimson-600 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                    >
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      <span>متابعة وإرسال الطلب عبر واتساب</span>
                    </button>
                  </form>
                </div>

                {/* WhatsApp Handoff & Fallback Panel */}
                {preparedOrder ? (
                  <div
                    role="region"
                    aria-label="حالة تجهيز رسالة واتساب"
                    className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-base font-extrabold text-slate-950">
                          {preparedOrder.popupBlocked
                            ? 'تم تجهيز رسالة الطلب — افتح واتساب يدوياً لإرسالها'
                            : 'تم فتح نافذة واتساب برسالة طلبك'}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                          ملاحظة هامة: فتح واتساب لا يعني تأكيد الطلب تلقائياً. يرجى مراجعة الرسالة
                          داخل واتساب والضغط على <strong>إرسال</strong> ليقوم فريقنا بمراجعة الطلب
                          وتأكيده معك. سلتك ما زالت محفوظة حتى لا تفقد بياناتك.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <a
                        href={preparedOrder.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        <span>فتح رابط واتساب المباشر</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopyMessage(preparedOrder.message)}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
                      >
                        {copied ? (
                          <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{copied ? 'تم النسخ' : 'نسخ نص الطلب'}</span>
                      </button>

                      <a
                        href={`tel:${business.contact.phoneDisplay}`}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
                      >
                        <Phone className="h-4 w-4 text-crimson-700" aria-hidden="true" />
                        <span className="tabular-nums" dir="ltr">
                          {business.contact.phoneDisplay}
                        </span>
                      </a>
                    </div>

                    <div className="mt-4 border-t border-emerald-200 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          clearCart();
                          showToast('تم تفريغ السلة بعد إرسال طلبك', 'info');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 underline hover:text-crimson-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>أرسلت الرسالة بالفعل — تفريغ سلة التسوق</span>
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Order Summary + Live Message Preview */}
              <aside className="space-y-6 lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <h2 className="text-lg font-extrabold text-slate-950">
                      ملخص الطلب (<span className="tabular-nums">{totalCount}</span>)
                    </h2>
                    <Link to="/cart" className="text-xs font-bold text-crimson-700 hover:underline">
                      تعديل السلة
                    </Link>
                  </div>

                  <ul className="mt-4 divide-y divide-slate-100">
                    {items.map((item) => (
                      <li
                        key={`${item.kind}-${item.id}`}
                        className="flex items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-bold text-slate-900">{item.name}</div>
                          <div className="tabular-nums text-xs text-slate-500">
                            {formatCurrency(item.price)} × {item.quantity}
                          </div>
                        </div>
                        <div className="tabular-nums shrink-0 font-extrabold text-slate-900">
                          {formatCurrency(item.price * item.quantity)}
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>المجموع الفرعي</span>
                      <span className="tabular-nums font-bold">{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-base font-black text-slate-950">
                      <span>الإجمالي الكلي</span>
                      <span className="tabular-nums text-crimson-700">{formatCurrency(total)}</span>
                    </div>
                  </div>
                </div>

                {/* Live WhatsApp Message Preview */}
                <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-slate-100">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-emerald-400">
                      معاينة رسالة واتساب المرسلة
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleCopyMessage(livePreviewMessage)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>نسخ</span>
                    </button>
                  </div>
                  <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl bg-slate-950/80 p-3.5 font-sans text-xs leading-relaxed text-slate-200">
                    {livePreviewMessage}
                  </pre>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
