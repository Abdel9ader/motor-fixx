import accessoriesFuelCategoryImg from '@/assets/images/categories/accessories-fuel-category.avif';
import batteriesElectricalCategoryImg from '@/assets/images/categories/batteries-electrical-category.png';
import brakesCategoryImg from '@/assets/images/categories/brakes-category.png';
import coolingSystemCategoryImg from '@/assets/images/categories/cooling-system-category.jpg';
import enginePartsCategoryImg from '@/assets/images/categories/engine-parts-category.jpg';
import filtersCategoryImg from '@/assets/images/categories/filters-category.jpg';
import oilsCategoryImg from '@/assets/images/categories/oils-category.webp';
import tiresWheelsCategoryImg from '@/assets/images/categories/tires-wheels-category.jpg';
import type { Category } from '@/types';

export const CATEGORIES: Category[] = [
  {
    id: 'oils',
    slug: 'oils',
    name: 'زيوت المحركات',
    description: 'زيوت محركات صناعية وطبيعية بجميع درجات اللزوجة وسوائل نقل الحركة',
    image: oilsCategoryImg,
    legacyNames: ['زيوت', 'زيوت المحركات'],
  },
  {
    id: 'batteries',
    slug: 'batteries',
    name: 'البطاريات والكهرباء',
    description: 'بطاريات سيارات جافة عالية الأداء وأنظمة كهربائية ودينامو وبواجي',
    image: batteriesElectricalCategoryImg,
    legacyNames: ['بطاريات', 'كهرباء', 'البطاريات والكهرباء'],
  },
  {
    id: 'tires',
    slug: 'tires',
    name: 'الإطارات والعجل',
    description: 'إطارات سيارات أصلية ورمان بلي ومستلزمات العجل',
    image: tiresWheelsCategoryImg,
    legacyNames: ['إطارات', 'عجل', 'الإطارات والفرامل'],
  },
  {
    id: 'engine',
    slug: 'engine',
    name: 'قطع المحرك',
    description: 'أجزاء المحرك الرئيسية، السيور، المساعدات، وشموع الاحتراق',
    image: enginePartsCategoryImg,
    legacyNames: ['محرك', 'ميكانيكا', 'قطع المحرك'],
  },
  {
    id: 'filters',
    slug: 'filters',
    name: 'الفلاتر',
    description: 'فلاتر هواء وزيت ووقود أصلية وعالية الأداء',
    image: filtersCategoryImg,
    legacyNames: ['فلاتر', 'الفلاتر والزيوت'],
  },
  {
    id: 'brakes',
    slug: 'brakes',
    name: 'الفرامل',
    description: 'وسادات وتيل فرامل أمامية وخلفية ومستلزمات الأمان',
    image: brakesCategoryImg,
    legacyNames: ['فرامل'],
  },
  {
    id: 'cooling',
    slug: 'cooling',
    name: 'نظام التبريد',
    description: 'راديترات ومراوح تبريد ومضخات مياه أصلية',
    image: coolingSystemCategoryImg,
    legacyNames: ['تبريد', 'نظام التبريد'],
  },
  {
    id: 'accessories',
    slug: 'accessories',
    name: 'إكسسوارات ووقود',
    description: 'ماسحات زجاج، مسامير عجل، وطرمبات بنزين كهربائية',
    image: accessoriesFuelCategoryImg,
    legacyNames: ['إكسسوارات', 'اكسسوارات', 'وقود'],
  },
];

export const CATEGORY_FILTER_OPTIONS = [
  { value: '', label: 'جميع التصنيفات' },
  ...CATEGORIES.map((c) => ({ value: c.id, label: c.name })),
];

export function resolveCategoryId(input?: string | null): string {
  if (!input) return '';
  const normalized = input.trim().toLowerCase();
  const found = CATEGORIES.find(
    (cat) =>
      cat.id.toLowerCase() === normalized ||
      cat.slug.toLowerCase() === normalized ||
      cat.name.toLowerCase() === normalized ||
      cat.legacyNames.some((legacy) => legacy.toLowerCase() === normalized),
  );
  return found ? found.id : '';
}
