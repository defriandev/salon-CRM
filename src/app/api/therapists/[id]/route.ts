import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { therapistSchema } from '@/lib/validations/therapist';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const therapistId = params.id;
    const body = await request.json();

    const partialSchema = therapistSchema.partial();
    const parsed = partialSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validasi update terapis gagal', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await prisma.therapist.update({
      where: { id: therapistId },
      data: parsed.data,
    });

    return NextResponse.json({ therapist: updated });
  } catch (error) {
    console.error('Error updating therapist:', error);
    return NextResponse.json({ error: 'Gagal memperbarui data terapis' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const therapistId = params.id;
    const therapist = await prisma.therapist.findUnique({ where: { id: therapistId } });
    if (!therapist) {
      return NextResponse.json({ error: 'Terapis tidak ditemukan' }, { status: 404 });
    }

    const updated = await prisma.therapist.update({
      where: { id: therapistId },
      data: { isActive: !therapist.isActive },
    });

    return NextResponse.json({
      therapist: updated,
      message: `Status terapis diubah menjadi ${updated.isActive ? 'Aktif' : 'Nonaktif'}`,
    });
  } catch (error) {
    console.error('Error toggling therapist:', error);
    return NextResponse.json({ error: 'Gagal mengubah status terapis' }, { status: 500 });
  }
}
