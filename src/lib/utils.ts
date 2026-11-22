import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format number to Indonesian Rupiah (IDR)
 * e.g. 250000 -> "Rp 250.000"
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format phone to standard Indonesian WhatsApp format (starts with 62)
 * e.g. "08123456789" -> "628123456789"
 */
export function normalizeWaPhone(phone: string): string {
  let cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1);
  } else if (!cleaned.startsWith('62')) {
    cleaned = '62' + cleaned;
  }
  return cleaned;
}

/**
 * Check if last visit was more than N days ago
 */
export function isOverdueFollowUp(lastVisitAt: Date | string | null | undefined, daysThreshold: number = 30): boolean {
  if (!lastVisitAt) return true;
  const visit = new Date(lastVisitAt).getTime();
  const now = new Date().getTime();
  const diffDays = (now - visit) / (1000 * 60 * 60 * 24);
  return diffDays > daysThreshold;
}
