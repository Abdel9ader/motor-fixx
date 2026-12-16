import { Award, Handshake, Lightbulb, Users } from 'lucide-react';
import heroBgImg from '@/assets/images/hero-bg.png';
import tamerImg from '@/assets/tamer.jpg';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { PageMeta } from '@/components/shared/PageMeta';
import { useBusiness } from '@/hooks/useContent';

const VALUES = [
  {
    icon: Award,
    title: 'الجودة',
    description: 'نلتزم بتقديم منتجات أصلية ومعتمدة من الشركات المصنعة العالمية.',
  },
  {
    icon: Handshake,
    title: 'الثقة',
    description: 'نبني علاقات طويلة الأمد مع عملائنا من خلال الشفافية والموثوقية.',
  },
  {
    icon: Lightbulb,
    title: 'الابتكار',
    description: 'نستمر في تطوير خدماتنا وتسهيل تجربة الطلب والمتابعة لعملائنا.',
  },
  {
    icon: Users,
    title: 'العملاء أولاً',
    description: 'نضع احتياجات عملائنا في قلب كل ما نقوم به.',
  },
];

export function AboutPage() {
  const business = useBusiness();

  return (
    <>
      <PageMeta
        title="عن الشركة"
        description="تعرف على قصة Motor Fix، رسالتنا ورؤيتنا وقيمنا في توفير قطع غيار السيارات الأصلية في مصر منذ عام 2010."
        path="/about"
      />
      <Breadcrumb items={[{ label: 'الرئيسية', to: '/' }, { label: 'عن الشركة' }]} />

      <section className="bg-slate-950 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-black sm:text-4xl">من نحن</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
            متجرك الموثوق لقطع غيار السيارات الأصلية في مصر منذ عام {business.foundedYear}.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-950">قصتنا</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                تأسست {business.name} في عام {business.foundedYear} بهدف تقديم أفضل قطع غيار
                السيارات الأصلية لعملائنا في مصر انطلاقاً من محافظة كفر الشيخ. بدأنا برؤية واضحة:
                توفير منتجات عالية الجودة بأسعار عادلة مع خدمة عملاء واستشارات فنية موثوقة.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                على مر السنوات، توسعت خدماتنا لتشمل مختلف العلامات التجارية العالمية وباقات الصيانة
                الدورية، مع إتاحة الطلب المباشر عبر واتساب لسرعة التواصل وتأكيد التوافر.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-base font-extrabold text-crimson-700">رسالتنا</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  تقديم أفضل حلول قطع غيار السيارات للعملاء، مع التركيز على الجودة، الموثوقية،
                  والخدمة المتميزة التي تتجاوز توقعاتهم.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-base font-extrabold text-crimson-700">رؤيتنا</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  أن نكون المتجر الإلكتروني الرائد في توفير قطع غيار السيارات في مصر والشرق الأوسط،
                  والشريك الموثوق لكل مالكي السيارات.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 shadow-lg">
              <img
                src={heroBgImg}
                alt="معرض Motor Fix لقطع غيار السيارات"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-slate-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-extrabold text-slate-950">قيمنا</h2>
            <p className="mt-1 text-sm text-slate-600">المبادئ التي توجه أعمالنا</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-center"
                >
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-crimson-50 text-crimson-700">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{val.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {val.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-slate-950 py-12 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <div className="tabular-nums text-3xl font-black">{business.stats.partsCount}</div>
            <div className="mt-1 text-xs text-slate-300">قطعة غيار</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <div className="tabular-nums text-3xl font-black">{business.stats.ordersCount}</div>
            <div className="mt-1 text-xs text-slate-300">عميل وطلب ناجح</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <div className="tabular-nums text-3xl font-black">{business.stats.brandsCount}</div>
            <div className="mt-1 text-xs text-slate-300">علامة تجارية</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <div className="tabular-nums text-3xl font-black">
              {business.stats.experienceYears}
            </div>
            <div className="mt-1 text-xs text-slate-300">سنة من الخبرة</div>
          </div>
        </div>
      </section>

      {/* Management */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-extrabold text-slate-950">إدارة الشركة</h2>
            <p className="mt-1 text-sm text-slate-600">القيادة والخبرة الفنية خلف Motor Fix</p>
          </div>

          <div className="mx-auto max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white text-center shadow-xs">
            <img
              src={tamerImg}
              alt="تامر الجيار - المدير العام لـ Motor Fix"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="p-5">
              <h3 className="text-lg font-extrabold text-slate-900">تامر الجيار</h3>
              <p className="mt-1 text-sm font-medium text-crimson-700">
                المدير العام والمشرف الفني
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
