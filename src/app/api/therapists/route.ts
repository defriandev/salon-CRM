import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { therapistSchema } from '@/lib/validations/therapist';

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
      if (!defaultClinic) return NextResponse.json({ therapists: [] });
      targetClinicId = defaultClinic.id;
    }

    const therapists = await prisma.therapist.findMany({
      where: { clinicId: targetClinicId },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ therapists });
  } catch (error) {
    console.error('Error fetching therapists:', error);
    return NextResponse.json({ error: 'Gagal mengambil data terapis' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = therapistSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validasi terapis gagal', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const newTherapist = await prisma.therapist.create({
      data: parsed.data,
    });

    return NextResponse.json({ therapist: newTherapist }, { status: 201 });
  } catch (error) {
    console.error('Error creating therapist:', error);
    return NextResponse.json({ error: 'Gagal menambahkan data terapis' }, { status: 500 });
  }
}
