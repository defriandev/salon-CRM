import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { updateBookingStatusSchema } from '@/lib/validations/booking';
import { sendWhatsAppMessage } from '@/lib/whatsapp';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const bookingId = params.id;
    const body = await request.json();

    const parsed = updateBookingStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validasi update booking gagal', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { status, treatmentRecord } = parsed.data;

    // Ambil data booking saat ini
    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        patient: true,
        service: true,
        therapist: true,
        clinic: true,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Reservasi tidak ditemukan' }, { status: 404 });
    }

    // Jika diubah menjadi COMPLETED
    if (status === 'COMPLETED') {
      const nextVisitDays = treatmentRecord?.nextVisitDays ?? 30;
      const skinCondition = treatmentRecord?.skinCondition ?? 'Kondisi kulit baik pasca perawatan';
      const productsUsed = treatmentRecord?.productsUsed ?? 'Serum standar & moisturizer';

      // Jalankan transaksi database
      const [updatedBooking, newTreatmentRecord, updatedPatient, newReminder] =
        await prisma.$transaction([
          // 1. Update Booking Status
          prisma.booking.update({
            where: { id: bookingId },
            data: { status: 'COMPLETED' },
          }),

          // 2. Buat atau update TreatmentRecord
          prisma.treatmentRecord.upsert({
            where: { bookingId },
            create: {
              bookingId,
              patientId: existing.patientId,
              therapistId: existing.therapistId,
              skinCondition,
              productsUsed,
              nextVisitDays,
            },
            update: {
              skinCondition,
              productsUsed,
              nextVisitDays,
            },
          }),

          // 3. Update Patient.lastVisitAt
          prisma.patient.update({
            where: { id: existing.patientId },
            data: { lastVisitAt: new Date() },
          }),

          // 4. Jadwalkan WaReminder RE_TREATMENT pada now + nextVisitDays
          prisma.waReminder.create({
            data: {
              clinicId: existing.clinicId,
              bookingId: existing.id,
              reminderType: 'RE_TREATMENT',
              scheduledAt: new Date(Date.now() + nextVisitDays * 24 * 60 * 60 * 1000),
              status: 'QUEUED',
            },
          }),
        ]);

      console.log(`✅ Treatment completed for ${existing.patient.name}. Follow-up reminder queued in ${nextVisitDays} days.`);

      return NextResponse.json({
        message: 'Treatment berhasil diselesaikan & rekam medis tersimpan',
        booking: updatedBooking,
        treatmentRecord: newTreatmentRecord,
      });
    }

    // Jika diubah ke CONFIRMED atau CANCELLED
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status },
      include: {
        patient: true,
        service: true,
        therapist: true,
      },
    });

    return NextResponse.json({
      message: `Status reservasi berhasil diubah ke ${status}`,
      booking: updated,
    });
  } catch (error) {
    console.error('Error updating booking status:', error);
    return NextResponse.json({ error: 'Gagal memperbarui status reservasi' }, { status: 500 });
  }
}
