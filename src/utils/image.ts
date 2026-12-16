const MAX_DIMENSION = 800;
const MAX_FILE_BYTES = 8 * 1024 * 1024;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('تعذر قراءة الصورة، جرّب ملفاً آخر'));
    };
    img.src = url;
  });
}

/**
 * Validates, downsizes (max 800px) and compresses an uploaded image so it can be
 * stored as a data URL without exhausting the browser's localStorage quota.
 */
export async function processImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('الملف المختار ليس صورة');
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('حجم الصورة أكبر من 8MB');
  }

  const img = await loadImage(file);
  if (!img.naturalWidth || !img.naturalHeight) {
    throw new Error('تعذر تحديد أبعاد الصورة');
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('المتصفح لا يدعم معالجة الصور');
  }
  ctx.drawImage(img, 0, 0, width, height);

  const webp = canvas.toDataURL('image/webp', 0.85);
  if (webp.startsWith('data:image/webp')) return webp;
  return file.type === 'image/jpeg'
    ? canvas.toDataURL('image/jpeg', 0.85)
    : canvas.toDataURL('image/png');
}
