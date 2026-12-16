import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useBusiness } from '@/hooks/useContent';
import { useContentStore } from '@/store/useContentStore';
import { useToastStore } from '@/store/useToastStore';
import type { BusinessInfo, WorkingHoursSlot } from '@/types';

export function AdminBusinessPage() {
  const storedBusiness = useBusiness();
  const saveBusiness = useContentStore((s) => s.saveBusiness);
  const showToast = useToastStore((s) => s.showToast);

  const [form, setForm] = useState<BusinessInfo>(storedBusiness);

  useEffect(() => {
    setForm(storedBusiness);
  }, [storedBusiness]);

  const updateHours = (idx: number, patch: Partial<WorkingHoursSlot>) => {
    setForm((prev) => ({
      ...prev,
      workingHours: prev.workingHours.map((slot, i) =>
        i === idx ? { ...slot, ...patch } : slot,
      ),
    }));
  };

  const addHoursSlot = () => {
    setForm((prev) => ({
      ...prev,
      workingHours: [...prev.workingHours, { days: '', hours: '' }],
    }));
  };

  const removeHoursSlot = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      workingHours: prev.workingHours.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      showToast('اسم المتجر مطلوب', 'error');
      return;
    }

    const cleanedWhatsapp = form.contact.whatsappNumber.replace(/\D/g, '');
    if (cleanedWhatsapp.length < 10) {
      showToast('يرجى إدخال رقم واتساب دولي صحيح بدون علامة + (مثل 201013706142)', 'error');
      return;
    }

    const next: BusinessInfo = {
      ...form,
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      heroDescription: form.heroDescription.trim(),
      description: form.description.trim(),
      foundedYear: Number(form.foundedYear) || 2010,
      siteUrl: form.siteUrl.trim().replace(/\/+$/, ''),
      contact: {
        ...form.contact,
        whatsappNumber: cleanedWhatsapp,
        phoneDisplay: form.contact.phoneDisplay.trim(),
        phoneInternational: form.contact.phoneInternational.trim(),
        email: form.contact.email.trim(),
        supportEmail: form.contact.supportEmail.trim(),
      },
      workingHours: form.workingHours.filter((w) => w.days.trim() && w.hours.trim()),
    };

    saveBusiness(next);
    showToast('تم حفظ بيانات الشركة وإعدادات التواصل بنجاح', 'success');
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-950">بيانات الشركة والتواصل</h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            تحكم في هوية المتجر، رقم واتساب الطلبات، العناوين، أوقات العمل، والإحصائيات المعروضة
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-crimson-700 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-crimson-800"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>حفظ جميع الإعدادات</span>
        </button>
      </div>

      {/* Identity */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="border-b border-slate-100 pb-3 text-base font-extrabold text-slate-950">
          الهوية والنصوص الرئيسية
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">اسم المتجر *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">الشعار النصي</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">سنة التأسيس</label>
            <input
              type="number"
              value={form.foundedYear}
              onChange={(e) =>
                setForm((f) => ({ ...f, foundedYear: Number(e.target.value) || 2010 }))
              }
              className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            عنوان الواجهة الرئيسية (Hero)
          </label>
          <input
            type="text"
            value={form.heroDescription}
            onChange={(e) => setForm((f) => ({ ...f, heroDescription: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            وصف المتجر (الفوتر ومحركات البحث SEO)
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            رابط الموقع الأساسي (Canonical Site URL)
          </label>
          <input
            type="url"
            dir="ltr"
            value={form.siteUrl}
            onChange={(e) => setForm((f) => ({ ...f, siteUrl: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {/* WhatsApp & Contact */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="border-b border-slate-100 pb-3 text-base font-extrabold text-slate-950">
          رقم واتساب الطلبات وبيانات الاتصال
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-emerald-800">
              رقم واتساب بالصيغة الدولية (بدون +) *
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.contact.whatsappNumber}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  contact: { ...f.contact, whatsappNumber: e.target.value },
                }))
              }
              placeholder="201013706142"
              className="tabular-nums w-full rounded-xl border border-emerald-300 bg-emerald-50/40 px-3.5 py-2.5 font-mono text-sm font-bold focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              رقم الهاتف للعرض المحلي
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.contact.phoneDisplay}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  contact: { ...f.contact, phoneDisplay: e.target.value },
                }))
              }
              placeholder="01013706142"
              className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              رقم الهاتف بالصيغة الدولية
            </label>
            <input
              type="text"
              dir="ltr"
              value={form.contact.phoneInternational}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  contact: { ...f.contact, phoneInternational: e.target.value },
                }))
              }
              placeholder="+201013706142"
              className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">البريد الرئيسي</label>
            <input
              type="email"
              dir="ltr"
              value={form.contact.email}
              onChange={(e) =>
                setForm((f) => ({ ...f, contact: { ...f.contact, email: e.target.value } }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">بريد الدعم الفني</label>
            <input
              type="email"
              dir="ltr"
              value={form.contact.supportEmail}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  contact: { ...f.contact, supportEmail: e.target.value },
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="border-b border-slate-100 pb-3 text-base font-extrabold text-slate-950">
          العنوان والموقع الجغرافي
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">العنوان المختصر</label>
            <input
              type="text"
              value={form.location.short}
              onChange={(e) =>
                setForm((f) => ({ ...f, location: { ...f.location, short: e.target.value } }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">المدينة</label>
            <input
              type="text"
              value={form.location.city}
              onChange={(e) =>
                setForm((f) => ({ ...f, location: { ...f.location, city: e.target.value } }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">العنوان الكامل</label>
          <input
            type="text"
            value={form.location.full}
            onChange={(e) =>
              setForm((f) => ({ ...f, location: { ...f.location, full: e.target.value } }))
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            رابط خرائط جوجل (Google Maps URL)
          </label>
          <input
            type="url"
            dir="ltr"
            value={form.location.mapUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, location: { ...f.location, mapUrl: e.target.value } }))
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              إرشادات الوصول بالسيارة
            </label>
            <textarea
              rows={2}
              value={form.location.directionsByCar}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  location: { ...f.location, directionsByCar: e.target.value },
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              إرشادات الوصول بالمواصلات
            </label>
            <textarea
              rows={2}
              value={form.location.directionsByTransit}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  location: { ...f.location, directionsByTransit: e.target.value },
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Working hours & Stats */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-extrabold text-slate-950">مواعيد العمل</h2>
            <button
              type="button"
              onClick={addHoursSlot}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white hover:bg-crimson-700"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إضافة فترة</span>
            </button>
          </div>
          {form.workingHours.map((slot, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={slot.days}
                onChange={(e) => updateHours(idx, { days: e.target.value })}
                placeholder="الأيام (مثال: الأحد - الخميس)"
                className="w-2/5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={slot.hours}
                onChange={(e) => updateHours(idx, { hours: e.target.value })}
                placeholder="الساعات (8 ص - 10 م)"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => removeHoursSlot(idx)}
                aria-label="حذف الفترة"
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="border-b border-slate-100 pb-3 text-base font-extrabold text-slate-950">
            أرقام وإحصائيات الواجهة
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">عدد القطع</label>
              <input
                type="text"
                value={form.stats.partsCount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stats: { ...f.stats, partsCount: e.target.value } }))
                }
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">عدد الماركات</label>
              <input
                type="text"
                value={form.stats.brandsCount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stats: { ...f.stats, brandsCount: e.target.value } }))
                }
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">عدد العملاء</label>
              <input
                type="text"
                value={form.stats.customersCount}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    stats: { ...f.stats, customersCount: e.target.value },
                  }))
                }
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">سنوات الخبرة</label>
              <input
                type="text"
                value={form.stats.experienceYears}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    stats: { ...f.stats, experienceYears: e.target.value },
                  }))
                }
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">عدد الباقات</label>
              <input
                type="text"
                value={form.stats.bundlesCount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stats: { ...f.stats, bundlesCount: e.target.value } }))
                }
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">أقصى نسبة توفير</label>
              <input
                type="text"
                value={form.stats.maxSavingsPercent}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    stats: { ...f.stats, maxSavingsPercent: e.target.value },
                  }))
                }
                className="tabular-nums w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}
