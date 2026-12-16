import type { Brand, BusinessInfo, FaqItem } from '@/types';

export const BUSINESS_INFO: BusinessInfo = {
  name: 'Motor Fix',
  tagline: 'قطع غيار السيارات الأصلية',
  heroDescription: 'أكبر متجر إلكتروني متخصص في بيع قطع غيار السيارات في مصر',
  description:
    'متجرك الموثوق لقطع غيار السيارات الأصلية بأسعار تنافسية وخدمة مميزة في مصر.',
  foundedYear: 2010,
  location: {
    short: 'كفرالشيخ - مصر',
    full: 'بلطيم – محافظة كفر الشيخ، جمهورية مصر العربية',
    city: 'بلطيم - كفرالشيخ',
    mapUrl: 'https://maps.app.goo.gl/9E6MWDozuwMopHP16',
    directionsByCar:
      'من مدينة كفر الشيخ، اتجه شمالًا على طريق كفر الشيخ – بلطيم، واستمر في السير حتى الوصول إلى مدينة بلطيم.',
    directionsByTransit:
      'يمكن استقلال ميكروباص أو أتوبيس من موقف كفر الشيخ العمومي في اتجاه بلطيم، والنزول في الموقف الرئيسي بالمدينة.',
  },
  contact: {
    phoneDisplay: '01013706142',
    phoneInternational: '+201013706142',
    whatsappNumber: '201013706142',
    email: 'info@motorfix.com',
    supportEmail: 'support@motorfix.com',
    secondaryEmail: 'abdelkader@gmail.com',
  },
  workingHours: [
    { days: 'الأحد - الخميس', hours: '8 صباحاً - 10 مساءً' },
    { days: 'الجمعة', hours: '4 مساءً - 10 مساءً' },
    { days: 'السبت', hours: '10 صباحاً - 10 مساءً' },
  ],
  stats: {
    partsCount: '5000+',
    brandsCount: '50+',
    customersCount: '10000+',
    ordersCount: '10000+',
    experienceYears: '16',
    bundlesCount: '20+',
    maxSavingsPercent: '40%',
  },
  developer: {
    name: 'Abdelkader Mohamed',
    whatsappUrl: 'https://api.whatsapp.com/send?phone=201013706142',
  },
  siteUrl: 'https://motorfix-eg.com',
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'ما هي مدة التوصيل؟',
    answer:
      'مدة التوصيل داخل محافظة كفر الشيخ تتراوح بين 24 إلى 48 ساعة، وباقي محافظات مصر من 2 إلى 4 أيام عمل حسب شركة الشحن.',
  },
  {
    question: 'هل المنتجات أصلية؟',
    answer:
      'نعم، جميع منتجاتنا أصلية ومعتمدة من الشركات المصنعة، ونقدم ضمان على جميع القطع لمدة سنة واحدة.',
  },
  {
    question: 'هل يمكنني إرجاع المنتج؟',
    answer:
      'نعم، يمكنك إرجاع المنتج خلال 7 أيام من الاستلام بشرط أن يكون بحالته الأصلية مع جميع ملحقاته.',
  },
  {
    question: 'هل يوجد دعم فني؟',
    answer:
      'نعم، يتوفر دعم فني متخصص على الرقم 01013706142 كما يمكنك التواصل عبر البريد الإلكتروني support@motorfix.com أو مباشرة عبر واتساب.',
  },
  {
    question: 'كيف أؤكد طلبي؟',
    answer:
      'أضف القطع أو الباقات إلى سلة التسوق، ثم انتقل لإتمام الطلب وأدخل اسمك ورقم هاتفك وعنوان التوصيل ليتم تجهيز رسالة طلبك وإرسالها مباشرة عبر واتساب لتأكيد الطلب مع فريق المبيعات.',
  },
];

export const BRANDS: Brand[] = [
  {
    id: 'syntec',
    name: 'سينتيك',
    description: 'زيوت محركات صناعية',
  },
  {
    id: 'acdelco',
    name: 'ACDelco',
    description: 'بطاريات وكهرباء',
  },
  {
    id: 'michelin',
    name: 'ميشلان',
    description: 'إطارات سيارات',
  },
  {
    id: 'bosch',
    name: 'Bosch',
    description: 'فلاتر وقطع كهربائية',
  },
  {
    id: 'denso',
    name: 'Denso',
    description: 'قطع محرك وإضاءة',
  },
  {
    id: 'ngk',
    name: 'NGK',
    description: 'شموع احتراق',
  },
];
