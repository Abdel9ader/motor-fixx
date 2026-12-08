import { BadgePercent, Gem, Headphones, Truck } from 'lucide-react';

const ADVANTAGES = [
  {
    icon: Gem,
    title: 'جودة مضمونة',
    description: 'جميع القطع أصلية 100% ومعتمدة من كبرى الشركات العالمية',
  },
  {
    icon: Truck,
    title: 'توصيل سريع',
    description: 'شحن منظم داخل كفر الشيخ والقاهرة وجميع محافظات مصر',
  },
  {
    icon: Headphones,
    title: 'دعم فني متخصص',
    description: 'استشارات مجانية لمساعدتك في اختيار القطعة المناسبة لسيارتك',
  },
  {
    icon: BadgePercent,
    title: 'أفضل سعر في السوق',
    description: 'أسعار تنافسية وباقات صيانة توفر لك حتى 32%',
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="border-t border-slate-200 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
            لماذا تختار Motor Fix؟
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            التزام كامل بالجودة، السعر العادل، والخدمة السريعة في كل طلب
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition hover:border-crimson-200 hover:bg-white hover:shadow-sm"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
