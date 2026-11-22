import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createBookingSchema } from '@/lib/validations/booking';
import { normalizeWaPhone } from '@/lib/utils';
import { sendWhatsAppMessage } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const clinicId = searchParams.get('clinicId');
    const date = searchParams.get('date'); // YYYY-MM-DD
    const status = searchParams.get('status'); // PENDING | CONFIRMED | COMPLETED | CANCELLED | ALL

    // Ambil klinik pertama jika clinicId tidak disediakan (default demo)
    let targetClinicId = clinicId;
    if (!targetClinicId) {
      const defaultClinic = await prisma.clinic.findFirst();
      if (!defaultClinic) {
        return NextResponse.json({ bookings: [] });
      }
      targetClinicId = defaultClinic.id;
    }

    const whereClause: any = {
      clinicId: targetClinicId,
    };

    if (date) {
      const startOfDay = new Date(`${date}T00:00:00.000Z`);
      const endOfDay = new Date(`${date}T23:59:59.999Z`);
      whereClause.startAt = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    if (status && status !== 'ALL') {
      whereClause.status = status;
    }

    const bookings = await prisma.booking.findMany({
      where: whereClause,
      include: {
        patient: true,
        service: true,
        therapist: true,
        treatmentRecord: true,
        waReminders: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: {
        startAt: 'asc',
      },
    });

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error('Error listing bookings:', error);
    return NextResponse.json({ error: 'Gagal mengambil data reservasi' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validasi form booking gagal', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      clinicSlug,
      clinicId,
      serviceId,
      therapistId,
      date,
      timeSlot,
      patientName,
      patientPhone,
      notes,
    } = parsed.data;

    // 1. Cari Klinik
    const clinic = await prisma.clinic.findFirst({
      where: clinicId ? { id: clinicId } : { slug: clinicSlug },
    });

    if (!clinic) {
      return NextResponse.json({ error: 'Klinik tidak ditemukan' }, { status: 404 });
    }

    // 2. Cari Layanan & Terapis
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service || !service.isActive) {
      return NextResponse.json({ error: 'Layanan tidak aktif atau tidak ditemukan' }, { status: 404 });
    }

    const therapist = await prisma.therapist.findUnique({
      where: { id: therapistId },
    });

    if (!therapist || !therapist.isActive) {
      return NextResponse.json({ error: 'Terapis tidak aktif atau tidak ditemukan' }, { status: 404 });
    }

    // 3. Hitung Waktu Mulai & Selesai
    const requestedStart = new Date(`${date}T${timeSlot}:00`);
    const requestedEnd = new Date(requestedStart.getTime() + service.durationMinutes * 60 * 1000);

    // 4. ATURAN ANTI-BENTROK (Collision Prevention)
    // Cek apakah ada booking lain yang overlap untuk terapis tersebut
    const conflictingBooking = await prisma.booking.findFirst({
      where: {
        clinicId: clinic.id,
        therapistId: therapist.id,
        status: { not: 'CANCELLED' },
        AND: [
          { startAt: { lt: requestedEnd } },
          { endAt: { gt: requestedStart } },
        ],
      },
    });

    if (conflictingBooking) {
      return NextResponse.json(
        {
          error: 'Slot jam ini sudah terisi untuk terapis yang dipilih. Silakan pilih jam lain.',
        },
        { status: 409 }
      );
    }

    // 5. Pasien: Cari pasien berdasarkan (clinicId, waPhone) atau buat baru
    const normalizedPhone = normalizeWaPhone(patientPhone);
    let patient = await prisma.patient.findUnique({
      where: {
        clinicId_waPhone: {
          clinicId: clinic.id,
          waPhone: normalizedPhone,
        },
      },
    });

    if (!patient) {
      patient = await prisma.patient.create({
        data: {
          clinicId: clinic.id,
          name: patientName,
          waPhone: normalizedPhone,
          skinType: 'Belum teridentifikasi',
          allergies: 'Belum terdata',
        },
      });
      console.log(`👤 Pasien baru terdaftar: ${patient.name} (${patient.waPhone})`);
    } else {
      console.log(`👤 Pasien lama terhubung: ${patient.name} (${patient.waPhone})`);
    }

    // 6. Buat Booking dengan status PENDING
    const booking = await prisma.booking.create({
      data: {
        clinicId: clinic.id,
        patientId: patient.id,
        serviceId: service.id,
        therapistId: therapist.id,
        startAt: requestedStart,
        endAt: requestedEnd,
        status: 'PENDING',
        totalPrice: service.price,
        notes: notes || null,
      },
      include: {
        service: true,
        therapist: true,
        patient: true,
      },
    });

    // 7. Buat Antrean WaReminder bertipe CONFIRM
    const waReminder = await prisma.waReminder.create({
      data: {
        clinicId: clinic.id,
        bookingId: booking.id,
        reminderType: 'CONFIRM',
        scheduledAt: new Date(),
        status: 'SENT', // Simulasikan langsung terkirim
        sentAt: new Date(),
      },
    });

    // 8. Kirim Simulasi WhatsApp
    await sendWhatsAppMessage({
      to: normalizedPhone,
      clinicName: clinic.name,
      patientName: patient.name,
      type: 'CONFIRM',
      bookingDetails: {
        serviceName: service.name,
        therapistName: therapist.name,
        datetime: `${date} pukul ${timeSlot} WIB`,
        totalPrice: service.price,
      },
    });

    return NextResponse.json(
      {
        message: 'Reservasi berhasil dibuat',
        booking,
        waReminder,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ error: 'Gagal membuat reservasi' }, { status: 500 });
  }
}
