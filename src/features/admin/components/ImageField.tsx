import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus, Link as LinkIcon, RotateCcw } from 'lucide-react';
import { useToastStore } from '@/store/useToastStore';
import { processImageFile } from '@/utils/image';
import { PLACEHOLDER_IMAGE } from '@/utils/placeholder';

interface ImageFieldProps {
  label?: string;
  value: string;
  onChange: (nextUrl: string) => void;
}

export function ImageField({ label = 'الصورة', value, onChange }: ImageFieldProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [urlInput, setUrlInput] = useState(
    value && /^https?:\/\//.test(value) ? value : '',
  );
  const showToast = useToastStore((s) => s.showToast);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    try {
      const dataUrl = await processImageFile(file);
      onChange(dataUrl);
      setUrlInput('');
      showToast('تم تجهيز الصورة وضغطها بنجاح', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر معالجة الصورة';
      showToast(msg, 'error');
    } finally {
      setProcessing(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const applyExternalUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      showToast('يرجى إدخال رابط صورة صالح يبدأ بـ http أو https', 'error');
      return;
    }
    onChange(trimmed);
  };

  return (
    <div className="space-y-3">
      <span className="block text-sm font-bold text-slate-800">{label}</span>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2">
          <img
            src={value || PLACEHOLDER_IMAGE}
            alt="معاينة الصورة"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE;
            }}
            className="h-full w-full object-contain"
          />
        </div>

        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={processing}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-crimson-700 disabled:opacity-50"
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              <span>{processing ? 'جاري المعالجة...' : 'رفع صورة من الجهاز'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onChange(PLACEHOLDER_IMAGE);
                setUrlInput('');
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>افتراضي</span>
            </button>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <LinkIcon
                className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="url"
                dir="ltr"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/part.png"
                aria-label="رابط صورة خارجي"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pe-3 ps-8 text-xs text-slate-900 focus:border-crimson-600 focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={applyExternalUrl}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              تطبيق الرابط
            </button>
          </div>

          <p className="text-[11px] text-slate-500">
            تُضغط الصور المرفوعة تلقائياً (بحد أقصى 800 بكسل) للحفاظ على مساحة التخزين في المتصفح.
          </p>
        </div>
      </div>
    </div>
  );
}
