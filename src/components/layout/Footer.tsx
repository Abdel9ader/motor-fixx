import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import logoImg from '@/assets/images/logo.png';
import { useBusiness } from '@/hooks/useContent';
import { buildWhatsAppInquiryUrl } from '@/utils/whatsapp';

export function Footer() {
  const business = useBusiness();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src={logoImg}
                alt={business.name}
                className="h-11 w-auto rounded-md bg-white p-1 object-contain"
              />
              <span className="text-xl font-extrabold text-white">
                {business.name}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              {business.description}
            </p>
            <a
              href={buildWhatsAppInquiryUrl(`مرحباً ${business.name}، لدي استفسار عن قطع الغيار.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              تواصل عبر واتساب
            </a>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">
              روابط سريعة
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition hover:text-white">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link to="/categories" className="transition hover:text-white">
                  التصنيفات
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition hover:text-white">
                  المنتجات
                </Link>
              </li>
              <li>
                <Link to="/offers" className="transition hover:text-white">
                  العروض والباقات
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-white">
                  عن الشركة
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-white">
                  اتصل بنا
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer service / Policies */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">
              خدمة العملاء
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/cart" className="transition hover:text-white">
                  سلة التسوق
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="transition hover:text-white">
                  المفضلة
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="transition hover:text-white">
                  إتمام الطلب عبر واتساب
                </Link>
              </li>
              <li>
                <Link to="/contact#faq" className="transition hover:text-white">
                  الأسئلة الشائعة وسياسة الإرجاع
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-slate-400 transition hover:text-white"
                >
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>لوحة التحكم</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact info */}
          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">
              اتصل بنا
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-crimson-500" aria-hidden="true" />
                <span>{business.location.short}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-crimson-500" aria-hidden="true" />
                <a
                  href={`tel:${business.contact.phoneDisplay}`}
                  className="tabular-nums transition hover:text-white"
                  dir="ltr"
                >
                  {business.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-crimson-500" aria-hidden="true" />
                <a
                  href={`mailto:${business.contact.email}`}
                  className="transition hover:text-white"
                >
                  {business.contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            جميع الحقوق محفوظة &copy; <span className="tabular-nums">{currentYear}</span>{' '}
            {business.name}
          </p>
          <p>
            تطوير{' '}
            <a
              href={business.developer.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-200 transition hover:text-white"
            >
              {business.developer.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
