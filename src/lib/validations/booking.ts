import { z } from 'zod';

export const availabilityQuerySchema = z.object({
  clinicSlug: z.string().optional(),
  clinicId: z.string().optional(),
  serviceId: z.string().min(1, 'Layanan wajib dipilih'),
  therapistId: z.string().min(1, 'Terapis wajib dipilih'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD'),
}).refine(data => data.clinicSlug || data.clinicId, {
  message: 'clinicSlug atau clinicId wajib disertakan',
});

export const createBookingSchema = z.object({
  clinicSlug: z.string().optional(),
  clinicId: z.string().optional(),
  serviceId: z.string().min(1, 'Layanan wajib dipilih'),
  therapistId: z.string().min(1, 'Terapis wajib dipilih'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD'),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/, 'Format jam harus HH:mm'),
  patientName: z.string().min(2, 'Nama pasien minimal 2 karakter'),
  patientPhone: z.string().min(9, 'Nomor WhatsApp minimal 9 digit')
    .regex(/^[0-9+]+$/, 'Nomor WhatsApp hanya boleh angka'),
  notes: z.string().optional(),
}).refine(data => data.clinicSlug || data.clinicId, {
  message: 'clinicSlug atau clinicId wajib disertakan',
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']),
  treatmentRecord: z.object({
    skinCondition: z.string().min(2, 'Kondisi kulit wajib diisi'),
    productsUsed: z.string().min(2, 'Produk yang digunakan wajib diisi'),
    nextVisitDays: z.number().int().positive().default(30),
  }).optional(),
});
