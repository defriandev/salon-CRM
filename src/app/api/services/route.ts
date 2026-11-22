import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { serviceSchema } from '@/lib/validations/service';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const clinicId = searchParams.get('clinicId');
    const clinicSlug = searchParams.get('clinicSlug');

    let targetClinicId = clinicId;
    if (!targetClinicId && clinicSlug) {
      const clinic = await prisma.clinic.findUnique({ where: { slug: clinicSlug } });
      if (clinic) targetClinicId = clinic.id;
    }

    if (!targetClinicId) {
      const defaultClinic = await prisma.clinic.findFirst();
      if (!defaultClinic) return NextResponse.json({ services: [] });
      targetClinicId = defaultClinic.id;
    }

    const services = await prisma.service.findMany({
      where: { clinicId: targetClinicId },
      orderBy: [{ category: 'asc' }, { price: 'asc' }],
    });

    return NextResponse.json({ services });
  } catch (error) {
    console.error('Error fetching services:', error);
    return NextResponse.json({ error: 'Gagal mengambil data layanan' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = serviceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validasi layanan gagal', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const newService = await prisma.service.create({
      data: parsed.data,
    });

    return NextResponse.json({ service: newService }, { status: 201 });
  } catch (error) {
    console.error('Error creating service:', error);
    return NextResponse.json({ error: 'Gagal menambahkan layanan' }, { status: 500 });
  }
}
