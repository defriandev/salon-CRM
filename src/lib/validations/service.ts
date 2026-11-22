
import { z } from 'zod';

export const serviceSchema = z.object({
  clinicId: z.string().min(1, 'Clinic ID wajib disertakan'),
  name: z.string().min(2, 'Nama layanan minimal 2 karakter'),
  description: z.string().optional(),
  category: z.string().min(2, 'Kategori layanan wajib diisi'),
  durationMinutes: z.number().int().min(10, 'Durasi minimal 10 menit').max(360, 'Durasi maksimal 360 menit'),
  price: z.number().min(0, 'Harga tidak boleh negatif'),
  isActive: z.boolean().default(true),
});
