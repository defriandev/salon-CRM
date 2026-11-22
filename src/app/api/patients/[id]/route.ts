import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const patientId = params.id;
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: {
        clinic: true,
        treatmentRecords: {
          orderBy: { createdAt: 'desc' },
          include: {
            therapist: true,
            booking: {
              include: {
                service: true,
              },
            },
          },
        },
        bookings: {
          orderBy: { startAt: 'desc' },
          include: {
            service: true,
            therapist: true,
          },
        },
      },
    });

    if (!patient) {
      return NextResponse.json({ error: 'Pasien tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ patient });
  } catch (error) {
    console.error('Error fetching patient detail:', error);
    return NextResponse.json({ error: 'Gagal mengambil detail pasien' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const patientId = params.id;
    const body = await request.json();

    const updated = await prisma.patient.update({
      where: { id: patientId },
      data: {
        name: body.name,
        skinType: body.skinType,
        allergies: body.allergies,
      },
    });

    return NextResponse.json({ patient: updated });
  } catch (error) {
    console.error('Error updating patient:', error);
    return NextResponse.json({ error: 'Gagal memperbarui profil pasien' }, { status: 500 });
  }
}
