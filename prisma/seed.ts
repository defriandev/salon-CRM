import { PrismaClient, UserRole, BookingStatus, ReminderType, ReminderStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting AestheticCRM Database Seeding...');

  // 1. Clean existing records (in reverse order of foreign keys)
  await prisma.waReminder.deleteMany();
  await prisma.treatmentRecord.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.therapist.deleteMany();
  await prisma.service.deleteMany();
  await prisma.user.deleteMany();
  await prisma.clinic.deleteMany();

  console.log('🧹 Cleaned existing records.');

  // 2. Create Demo Clinic: GlowLab Aesthetic
  const clinic = await prisma.clinic.create({
    data: {
      name: 'GlowLab Aesthetic Clinic',
      slug: 'glowlab',
      tagline: 'Perawatan Kulit Presisi & Estetika Holistik untuk Kilau Alami',
      address: 'Jl. Senopati No. 45, Kebayoran Baru, Jakarta Selatan',
      waNumber: '6281234567890',
      openTime: '09:00',
      closeTime: '20:00',
    },
  });

  console.log(`✅ Clinic created: ${clinic.name} (${clinic.slug})`);

  // 3. Create Admin / Owner User
  const adminUser = await prisma.user.create({
    data: {
      clinicId: clinic.id,
      name: 'dr. Alana Putri, Sp.DV',
      email: 'admin@glowlab.com',
      // In production, use argon2/bcrypt:
      passwordHash: '$2b$10$ep5e0g6f8ZzX7rGq9M9Q2uG9H8sL3u8aPq1Y6aBcDeFgHiJkLmNoP',
      role: UserRole.OWNER,
    },
  });

  console.log(`✅ Admin user created: ${adminUser.name} (${adminUser.email})`);

  // 4. Create Services
  const servicesData = [
    {
      name: 'Deep Cleansing Facial with Aqua Peel',
      description: 'Pembersihan mendalam dengan teknologi suction cairan untuk mengangkat komedo membandel dan sebum berlebih tanpa rasa sakit. Sangat cocok untuk kulit kusam, pori tersumbat, dan komedo menumpuk.',
      category: 'Facial',
      durationMinutes: 60,
      price: 250000,
      isActive: true,
    },
    {
      name: 'Korean Glass Skin Laser Rejuvenation',
      description: 'Perawatan laser berenergi rendah untuk merangsang produksi kolagen, memudarkan noda hitam bekas jerawat, serta memberikan efek kulit berkilau sehat seketika (glass skin). Cocok untuk warna kulit tidak merata.',
      category: 'Laser',
      durationMinutes: 45,
      price: 650000,
      isActive: true,
    },
    {
      name: 'Acne Clarifying Chemical Peel',
      description: 'Eksfoliasi kimiawi lembut berbasis Salicylic & Mandelic Acid untuk meredakan jerawat aktif, membunuh bakteri penyebab jerawat, dan mengontrol minyak. Aman dan efektif untuk kulit berjerawat dan bruntusan.',
      category: 'Peeling',
      durationMinutes: 30,
      price: 350000,
      isActive: true,
    },
    {
      name: 'Anti-Aging Collagen Rejuvenation Treatment',
      description: 'Kombinasi stimulasi mikrosirkulasi dan infus serum peptide collagen dosis tinggi untuk mengencangkan elastisitas kulit dan menyamarkan garis halus. Ideal untuk kulit mulai kendur, lelah, atau dehidrasi.',
      category: 'Anti-Aging',
      durationMinutes: 75,
      price: 850000,
      isActive: true,
    },
  ];

  const services = [];
  for (const item of servicesData) {
    const s = await prisma.service.create({
      data: {
        clinicId: clinic.id,
        ...item,
      },
    });
    services.push(s);
  }
  console.log(`✅ ${services.length} services created.`);

  // 5. Create Therapists
  const therapistSiti = await prisma.therapist.create({
    data: {
      clinicId: clinic.id,
      name: 'Siti Rahma, A.Md.Keb',
      specialty: 'Spesialis Facial & Akupresur Estetika',
      workDays: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
      isActive: true,
    },
  });

  const therapistDewi = await prisma.therapist.create({
    data: {
      clinicId: clinic.id,
      name: 'Dewi Lestari, S.Tr.Kes',
      specialty: 'Spesialis Laser & Advanced Chemical Peeling',
      workDays: ['Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'],
      isActive: true,
    },
  });

  console.log(`✅ 2 Therapists created: ${therapistSiti.name}, ${therapistDewi.name}`);

  // 6. Create Patients
  const now = new Date();
  const thirtyFiveDaysAgo = new Date(now.getTime() - 35 * 24 * 60 * 60 * 1000);
  const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
  const twelveDaysAgo = new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000);

  const patientClarissa = await prisma.patient.create({
    data: {
      clinicId: clinic.id,
      name: 'Clarissa Aurelia',
      waPhone: '081298765432',
      skinType: 'Kombinasi / Oily T-Zone',
      allergies: 'Tidak ada riwayat alergi',
      lastVisitAt: thirtyFiveDaysAgo, // > 30 hari! Perfect for CRM follow-up testing
    },
  });

  const patientBunga = await prisma.patient.create({
    data: {
      clinicId: clinic.id,
      name: 'Bunga Citra',
      waPhone: '081387654321',
      skinType: 'Kering & Sensitif',
      allergies: 'Alergi Fragrance Sintetis & Paraben',
      lastVisitAt: fiveDaysAgo,
    },
  });

  const patientDimas = await prisma.patient.create({
    data: {
      clinicId: clinic.id,
      name: 'Dimas Pratama',
      waPhone: '085612349876',
      skinType: 'Acne-Prone & Hiperpigmentasi',
      allergies: 'Sensitif Asam Salisilat dosis tinggi (>2%)',
      lastVisitAt: twelveDaysAgo,
    },
  });

  console.log('✅ 3 Patients created (Clarissa, Bunga, Dimas).');

  // 7. Create Past Completed Booking for Clarissa + TreatmentRecord + WaReminder
  const pastStart = new Date(thirtyFiveDaysAgo);
  pastStart.setHours(10, 0, 0, 0);
  const pastEnd = new Date(pastStart.getTime() + 60 * 60 * 1000);

  const pastBooking = await prisma.booking.create({
    data: {
      clinicId: clinic.id,
      patientId: patientClarissa.id,
      serviceId: services[0].id, // Deep Cleansing Facial
      therapistId: therapistSiti.id,
      startAt: pastStart,
      endAt: pastEnd,
      status: BookingStatus.COMPLETED,
      totalPrice: services[0].price,
      notes: 'Keluhan komedo di hidung dan pori-pori tersumbat.',
      createdAt: pastStart,
    },
  });

  await prisma.treatmentRecord.create({
    data: {
      bookingId: pastBooking.id,
      patientId: patientClarissa.id,
      therapistId: therapistSiti.id,
      skinCondition: 'Komedo terangkat bersih, pori mengecil, sedikit kemerahan ringan pasca ekstraksi.',
      productsUsed: 'Serum Niacinamide 5%, Centella Asiatica Soothing Gel Mask, Sunscreen SPF 50',
      nextVisitDays: 30,
      createdAt: pastEnd,
    },
  });

  await prisma.waReminder.create({
    data: {
      clinicId: clinic.id,
      bookingId: pastBooking.id,
      reminderType: ReminderType.RE_TREATMENT,
      scheduledAt: new Date(pastEnd.getTime() + 30 * 24 * 60 * 60 * 1000),
      status: ReminderStatus.QUEUED,
    },
  });

  // 8. Create Today's Bookings
  // Booking 1: Bunga Citra (CONFIRMED) at 10:00 today
  const today10 = new Date(now);
  today10.setHours(10, 0, 0, 0);
  const today10End = new Date(today10.getTime() + 45 * 60 * 1000);

  const bookingToday1 = await prisma.booking.create({
    data: {
      clinicId: clinic.id,
      patientId: patientBunga.id,
      serviceId: services[1].id, // Korean Glass Skin Laser
      therapistId: therapistDewi.id,
      startAt: today10,
      endAt: today10End,
      status: BookingStatus.CONFIRMED,
      totalPrice: services[1].price,
      notes: 'Fokus pencerahan wajah dan hidrasi.',
    },
  });

  await prisma.waReminder.create({
    data: {
      clinicId: clinic.id,
      bookingId: bookingToday1.id,
      reminderType: ReminderType.CONFIRM,
      scheduledAt: today10,
      sentAt: today10,
      status: ReminderStatus.SENT,
    },
  });

  // Booking 2: Dimas Pratama (PENDING) at 14:00 today
  const today14 = new Date(now);
  today14.setHours(14, 0, 0, 0);
  const today14End = new Date(today14.getTime() + 30 * 60 * 1000);

  const bookingToday2 = await prisma.booking.create({
    data: {
      clinicId: clinic.id,
      patientId: patientDimas.id,
      serviceId: services[2].id, // Acne Chemical Peel
      therapistId: therapistDewi.id,
      startAt: today14,
      endAt: today14End,
      status: BookingStatus.PENDING,
      totalPrice: services[2].price,
      notes: 'Treatment jerawat aktif pada pipi kanan.',
    },
  });

  await prisma.waReminder.create({
    data: {
      clinicId: clinic.id,
      bookingId: bookingToday2.id,
      reminderType: ReminderType.CONFIRM,
      scheduledAt: today14,
      status: ReminderStatus.QUEUED,
    },
  });

  console.log('✅ Today sample bookings created (Bunga Citra - CONFIRMED, Dimas Pratama - PENDING).');
  console.log('🎉 Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
