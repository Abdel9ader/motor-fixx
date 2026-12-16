import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
  Bus,
  Car,
  ChevronDown,
  Clock,
  ExternalLink,
  Headset,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { z } from 'zod';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageMeta } from '@/components/shared/PageMeta';
import { useBusiness, useFaq } from '@/hooks/useContent';
import { useToastStore } from '@/store/useToastStore';
import { buildWhatsAppUrl } from '@/utils/whatsapp';

const contactSchema = z.object({
  name: z.string().trim().min(3, 'الاسم الكامل يجب أن لا يقل عن 3 أحرف'),
  phone: z.string().trim().min(8, 'يرجى إدخال رقم هاتف صحيح'),
  subject: z.string().min(1, 'يرجى اختيار الموضوع'),
  message: z.string().trim().min(10, 'يرجى كتابة رسالة لا تقل عن 10 أحرف'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const business = useBusiness();
  const faqItems = useFaq();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const showToast = useToastStore((s) => s.showToast);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', phone: '', subject: '', message: '' },
  });

  const onSubmit = (data: ContactFormValues) => {
    const formatted = [
      `استفسار جديد – ${business.name}`,
      `الاسم: ${data.name}`,
      `رقم الهاتف: ${data.phone}`,
      `الموضوع: ${data.subject}`,
      '',
      `الرسالة: ${data.message}`,
    ].join('\n');

    window.open(buildWhatsAppUrl(formatted), '_blank', 'noopener,noreferrer');
    showToast('تم تجهيز رسالتك وفتح واتساب لإرسالها لفريق الدعم', 'success');
    reset();
  };

  return (
    <>
      <PageMeta
        title="اتصل بنا"
        description="تواصل مع Motor Fix في بلطيم - كفر الشيخ عبر الهاتف أو واتساب 01013706142، واطلع على مواعيد العمل والأسئلة الشائعة."
        path="/contact"
      />
      <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'اتصل بنا' }]} />

      <section className="bg-slate-950 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-black sm:text-4xl">اتصل بنا</h1>
          <p className="mt-2 text-sm text-slate-300 sm:text-base">
            نحن هنا لمساعدتك في أي استفسار فني أو طلب قطعة غيار لسيارتك.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Cards */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">عنواننا</h2>
                <p className="mt-1 text-sm text-slate-600">{business.location.full}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">هاتفنا</h2>
                <a
                  href={`tel:${business.contact.phoneDisplay}`}
                  className="tabular-nums mt-1 inline-block text-sm font-bold text-crimson-700 hover:underline"
                  dir="ltr"
                >
                  {business.contact.phoneInternational}
                </a>
                <p className="mt-1 text-xs text-slate-500">
                  {business.workingHours[0]
                    ? `${business.workingHours[0].days}: ${business.workingHours[0].hours}`
                    : ''}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">البريد الإلكتروني</h2>
                <p className="mt-1 text-sm text-slate-600">{business.contact.email}</p>
                <p className="text-sm text-slate-600">{business.contact.supportEmail}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Headset className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">الدعم الفني وواتساب</h2>
                <p className="mt-1 text-sm text-slate-600">
                  تواصل مباشر للاستشارات الفنية والتأكد من توافق قطع الغيار.
                </p>
                <a
                  href={buildWhatsAppUrl('مرحباً الدعم الفني لـ Motor Fix، لدي استفسار.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  تحدث معنا على واتساب
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form via WhatsApp */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            <h2 className="text-xl font-extrabold text-slate-950">أرسل لنا رسالة عبر واتساب</h2>
            <p className="mt-1 text-sm text-slate-600">
              املأ النموذج وسيتم تجهيز رسالتك وفتحها مباشرة في واتساب لإرسالها لفريق الدعم.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contactName" className="mb-1.5 block text-sm font-bold text-slate-800">
                    الاسم الكامل <span className="text-crimson-600">*</span>
                  </label>
                  <input
                    id="contactName"
                    type="text"
                    {...register('name')}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
                  />
                  {errors.name ? (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="contactPhone" className="mb-1.5 block text-sm font-bold text-slate-800">
                    رقم الهاتف <span className="text-crimson-600">*</span>
                  </label>
                  <input
                    id="contactPhone"
                    type="tel"
                    dir="ltr"
                    placeholder="01012345678"
                    {...register('phone')}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-end text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
                  />
                  {errors.phone ? (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.phone.message}</p>
                  ) : null}
                </div>
              </div>

              <div>
                <label htmlFor="contactSubject" className="mb-1.5 block text-sm font-bold text-slate-800">
                  الموضوع <span className="text-crimson-600">*</span>
                </label>
                <select
                  id="contactSubject"
                  {...register('subject')}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
                >
                  <option value="">اختر الموضوع</option>
                  <option value="استفسار عام">استفسار عام</option>
                  <option value="استفسار عن منتج">استفسار عن منتج</option>
                  <option value="دعم فني">دعم فني</option>
                  <option value="شكوى">شكوى</option>
                  <option value="اقتراح">اقتراح</option>
                  <option value="شراكة">شراكة</option>
                </select>
                {errors.subject ? (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.subject.message}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="contactMessage" className="mb-1.5 block text-sm font-bold text-slate-800">
                  الرسالة <span className="text-crimson-600">*</span>
                </label>
                <textarea
                  id="contactMessage"
                  rows={4}
                  {...register('message')}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
                />
                {errors.message ? (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.message.message}</p>
                ) : null}
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>إرسال عبر واتساب</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Location & Directions */}
      <section className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-extrabold text-slate-950">موقعنا وتعليمات الوصول</h2>
            <p className="mt-1 text-sm text-slate-600">{business.location.city}</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-900 p-8 text-center text-white">
              <MapPin className="mb-3 h-10 w-10 text-crimson-500" aria-hidden="true" />
              <h3 className="text-xl font-extrabold">{business.location.city}</h3>
              <p className="mt-1 text-sm text-slate-300">{business.location.full}</p>
              <a
                href={business.location.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-slate-100"
              >
                <span>فتح الموقع على خرائط جوجل</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <div className="flex items-start gap-3">
                <Car className="mt-1 h-5 w-5 shrink-0 text-crimson-700" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">بالسيارة</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {business.location.directionsByCar}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Bus className="mt-1 h-5 w-5 shrink-0 text-crimson-700" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">بالمواصلات العامة</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {business.location.directionsByTransit}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-1 h-5 w-5 shrink-0 text-crimson-700" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">أوقات العمل</h3>
                  <ul className="mt-1 space-y-0.5 text-xs text-slate-600">
                    {business.workingHours.map((slot) => (
                      <li key={slot.days}>
                        <span className="font-semibold text-slate-800">{slot.days}:</span>{' '}
                        {slot.hours}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-slate-200 bg-slate-50 py-12 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-extrabold text-slate-950">الأسئلة الشائعة</h2>
            <p className="mt-1 text-sm text-slate-600">إجابات عن أكثر الاستفسارات تكراراً</p>
          </div>

          <div className="space-y-3">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.question}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-sm font-bold text-slate-900 transition hover:bg-slate-50 sm:text-base"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                      {item.answer}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
