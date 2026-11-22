import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const clinicId = searchParams.get('clinicId');
    const query = searchParams.get('q') || '';
    const followUpOnly = searchParams.get('followUp') === 'true';

    let targetClinicId = clinicId;
    if (!targetClinicId) {
      const defaultClinic = await prisma.clinic.findFirst();
      if (!defaultClinic) return NextResponse.json({ patients: [] });
      targetClinicId = defaultClinic.id;
    }

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const whereClause: any = {
      clinicId: targetClinicId,
    };

    if (query.trim()) {
      whereClause.OR = [
        { name: { contains: query.trim(), mode: 'insensitive' } },
        { waPhone: { contains: query.trim(), mode: 'insensitive' } },
      ];
    }

    if (followUpOnly) {
      // Pasien yang kunjungan terakhirnya >30 hari yang lalu ATAU belum pernah berkunjung
      whereClause.OR = [
        { lastVisitAt: { lt: thirtyDaysAgo } },
        { lastVisitAt: null },
      ];
    }

    const patients = await prisma.patient.findMany({
      where: whereClause,
      include: {
        treatmentRecords: {
          orderBy: { createdAt: 'desc' },
          take: 3,
          include: {
            therapist: true,
          },
        },
        bookings: {
          orderBy: { startAt: 'desc' },
          take: 3,
          include: {
            service: true,
            therapist: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ patients });
  } catch (error) {
    console.error('Error fetching patients:', error);
    return NextResponse.json({ error: 'Gagal mengambil data pasien' }, { status: 500 });
  }
}
