import { z } from 'zod';

export const therapistSchema = z.object({
  clinicId: z.string().min(1, 'Clinic ID wajib disertakan'),
  name: z.string().min(2, 'Nama terapis minimal 2 karakter'),
  specialty: z.string().min(2, 'Spesialisasi wajib diisi'),
  workDays: z.array(z.string()).min(1, 'Minimal pilih 1 hari kerja'),
  isActive: z.boolean().default(true),
});
