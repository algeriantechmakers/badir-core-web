import { BUCKET_MIME_TYPES, BUCKET_SIZE_LIMITS } from "@/types/Statics";

export function getAvatarUploadError(file: File): string | null {
  if (!BUCKET_MIME_TYPES.avatars.includes(file.type)) {
    return "نوع الصورة غير مدعوم. يرجى اختيار صورة بصيغة JPG أو PNG.";
  }

  if (file.size > BUCKET_SIZE_LIMITS.avatars) {
    const maxSizeMb = BUCKET_SIZE_LIMITS.avatars / (1024 * 1024);
    return `حجم الصورة يتجاوز الحد الأقصى (${maxSizeMb} ميغابايت).`;
  }

  return null;
}
