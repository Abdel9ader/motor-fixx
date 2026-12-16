import { useContentStore } from '@/store/useContentStore';
import type { CartItem, CheckoutFormData } from '@/types';
import { formatNumber } from './formatters';

const business = () => useContentStore.getState().business;

export function buildWhatsAppOrderMessage(
  customer: CheckoutFormData,
  items: CartItem[],
  totalAmount: number,
): string {
  const lines: string[] = [
    `طلب جديد – ${business().name} (قطع غيار السيارات)`,
    '',
    `العميل: ${customer.fullName.trim()}`,
    `رقم الهاتف: ${customer.phone.trim()}`,
    `عنوان التوصيل: ${customer.address.trim()}`,
    '',
    'تفاصيل الطلب:',
    '',
  ];

  items.forEach((item, index) => {
    const subtotal = item.price * item.quantity;
    lines.push(`${index + 1}. ${item.name} (${item.sku})`);
    lines.push(`   الكمية: ${item.quantity}`);
    lines.push(`   سعر الوحدة: ${formatNumber(item.price)} EGP`);
    lines.push(`   الإجمالي الفرعي: ${formatNumber(subtotal)} EGP`);
    lines.push('');
  });

  lines.push(`الإجمالي الكلي: ${formatNumber(totalAmount)} EGP`);

  const notes = customer.notes?.trim();
  if (notes) {
    lines.push('');
    lines.push(`ملاحظات إضافية: ${notes}`);
  }

  lines.push('');
  lines.push('يرجى تأكيد الطلب.');

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${business().contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppInquiryUrl(subject: string): string {
  return buildWhatsAppUrl(subject);
}
