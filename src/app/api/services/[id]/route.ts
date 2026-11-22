import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { serviceSchema } from '@/lib/validations/service';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const serviceId = params.id;
    const body = await request.json();

    const partialSchema = serviceSchema.partial();
    const parsed = partialSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validasi update layanan gagal', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await prisma.service.update({
      where: { id: serviceId },
      data: parsed.data,
    });

    return NextResponse.json({ service: updated });
  } catch (error) {
    console.error('Error updating service:', error);
    return NextResponse.json({ error: 'Gagal memperbarui layanan' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const serviceId = params.id;
    // Soft toggle isActive or delete
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) {
      return NextResponse.json({ error: 'Layanan tidak ditemukan' }, { status: 404 });
    }

    // Toggle active status
    const updated = await prisma.service.update({
      where: { id: serviceId },
      data: { isActive: !service.isActive },
    });

    return NextResponse.json({ service: updated, message: `Status layanan diubah menjadi ${updated.isActive ? 'Aktif' : 'Nonaktif'}` });
  } catch (error) {
    console.error('Error deleting service:', error);
    return NextResponse.json({ error: 'Gagal menonaktifkan layanan' }, { status: 500 });
  }
}
