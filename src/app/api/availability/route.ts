import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { availabilityQuerySchema } from '@/lib/validations/booking';

export const dynamic = 'force-dynamic';

// Indonesian day names mapping
const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = {
      clinicSlug: searchParams.get('clinicSlug') || undefined,
      clinicId: searchParams.get('clinicId') || undefined,
      serviceId: searchParams.get('serviceId') || '',
      therapistId: searchParams.get('therapistId') || '',
      date: searchParams.get('date') || '',
    };

    const parsed = availabilityQuerySchema.safeParse(query);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validasi gagal', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { clinicSlug, clinicId, serviceId, therapistId, date } = parsed.data;

    // 1. Dapatkan data klinik
    const clinic = await prisma.clinic.findFirst({
      where: clinicId ? { id: clinicId } : { slug: clinicSlug },
    });

    if (!clinic) {
      return NextResponse.json({ error: 'Klinik tidak ditemukan' }, { status: 404 });
    }

    // 2. Dapatkan layanan untuk mengetahui durasi
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service || !service.isActive) {
      return NextResponse.json({ error: 'Layanan tidak aktif atau tidak ditemukan' }, { status: 404 });
    }

    // 3. Dapatkan data terapis
    const therapist = await prisma.therapist.findUnique({
      where: { id: therapistId },
    });

    if (!therapist || !therapist.isActive) {
      return NextResponse.json({ error: 'Terapis tidak aktif atau tidak ditemukan' }, { status: 404 });
    }

    // Periksa apakah terapis bertugas pada hari yang dipilih
    const selectedDate = new Date(`${date}T00:00:00`);
    const dayName = DAYS_ID[selectedDate.getDay()];
    const workDays = Array.isArray(therapist.workDays) ? (therapist.workDays as string[]) : [];

    const isTherapistWorking = workDays.length === 0 || workDays.includes(dayName);
    if (!isTherapistWorking) {
      return NextResponse.json({
        date,
        dayName,
        isWorkingDay: false,
        message: `${therapist.name} tidak bertugas pada hari ${dayName}.`,
        slots: [],
      });
    }

    // 4. Ambil semua booking terapis yang statusnya BUKAN CANCELLED pada tanggal tersebut
    const startOfDay = new Date(`${date}T00:00:00.000Z`);
    const endOfDay = new Date(`${date}T23:59:59.999Z`);

    const existingBookings = await prisma.booking.findMany({
      where: {
        clinicId: clinic.id,
        therapistId: therapist.id,
        status: { not: 'CANCELLED' },
        startAt: { gte: startOfDay, lte: endOfDay },
      },
      select: {
        id: true,
        startAt: true,
        endAt: true,
      },
    });

    // 5. Generate kandidat slot jam berdasarkan jam buka klinik
    // Misalnya openTime "09:00", closeTime "20:00"
    const [openH, openM] = clinic.openTime.split(':').map(Number);
    const [closeH, closeM] = clinic.closeTime.split(':').map(Number);
    const serviceDuration = service.durationMinutes;

    const slots: Array<{ time: string; available: boolean; reason?: string }> = [];

    // Slot interval: 30 menit
    const intervalMinutes = 30;
    let currentTotalMinutes = openH * 60 + openM;
    const closeTotalMinutes = closeH * 60 + closeM;

    while (currentTotalMinutes + serviceDuration <= closeTotalMinutes) {
      const slotHour = Math.floor(currentTotalMinutes / 60);
      const slotMin = currentTotalMinutes % 60;
      const timeString = `${String(slotHour).padStart(2, '0')}:${String(slotMin).padStart(2, '0')}`;

      // Buat Date objek untuk start dan end slot ini
      const requestedStart = new Date(`${date}T${timeString}:00`);
      const requestedEnd = new Date(requestedStart.getTime() + serviceDuration * 60 * 1000);

      // Cek apakah slot sudah lewat jika tanggalnya adalah hari ini
      const now = new Date();
      const isPast = requestedStart.getTime() <= now.getTime();

      // Aturan Anti-Bentrok:
      // existing.startAt < requestedEndAt && existing.endAt > requestedStartAt
      const hasConflict = existingBookings.some((b) => {
        const bStart = new Date(b.startAt).getTime();
        const bEnd = new Date(b.endAt).getTime();
        return bStart < requestedEnd.getTime() && bEnd > requestedStart.getTime();
      });

      let available = true;
      let reason = undefined;

      if (isPast) {
        available = false;
        reason = 'Waktu telah berlalu';
      } else if (hasConflict) {
        available = false;
        reason = 'Terapis sudah memiliki jadwal treatment';
      }

      slots.push({
        time: timeString,
        available,
        reason,
      });

      currentTotalMinutes += intervalMinutes;
    }

    return NextResponse.json({
      date,
      dayName,
      isWorkingDay: true,
      openTime: clinic.openTime,
      closeTime: clinic.closeTime,
      durationMinutes: serviceDuration,
      slots,
    });
  } catch (error) {
    console.error('Error fetching availability:', error);
    return NextResponse.json({ error: 'Gagal memeriksa ketersediaan jadwal' }, { status: 500 });
  }
}
