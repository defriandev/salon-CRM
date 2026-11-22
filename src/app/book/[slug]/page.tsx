import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import BookingForm from './booking-form';
import { Clock, Phone, ArrowLeft, Home } from 'lucide-react';

interface Props {
  params: {
    slug: string;
  };
  searchParams?: {
    serviceId?: string;
  };
}

export default async function PublicBookingPage({ params, searchParams }: Props) {
  const { slug } = params;
  const initialServiceId = searchParams?.serviceId;

  const clinic = await prisma.clinic.findUnique({
    where: { slug },
    include: {
      services: {
        where: { isActive: true },
        orderBy: [{ category: 'asc' }, { price: 'asc' }],
      },
      therapists: {
        where: { isActive: true },
        orderBy: { name: 'asc' },
      },
    },
  });

  if (!clinic) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-salon-bg text-salon-text">
      {/* Top Clinic Minimal Header */}
      <header className="border-b border-salon-border bg-salon-card/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href={`/${clinic.slug}`}
              title="Kembali ke Etalase Klinik"
              className="p-2 rounded-xl border border-salon-border bg-salon-card hover:bg-salon-subtle text-salon-muted hover:text-salon-text transition shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-semibold text-salon-clay block">
                Reservasi Treatment
              </span>
              <h1 className="text-xl sm:text-2xl font-serif tracking-tight text-salon-text">
                {clinic.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right text-xs text-salon-muted hidden sm:block space-y-0.5">
              <div className="flex items-center justify-end gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-salon-clay" />
                <span>{clinic.openTime} - {clinic.closeTime} WIB</span>
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <Phone className="w-3.5 h-3.5 text-salon-clay" />
                <span>+{clinic.waNumber}</span>
              </div>
            </div>

            <Link
              href="/"
              className="px-3 py-1.5 rounded-xl border border-salon-border bg-salon-card text-xs text-salon-muted hover:text-salon-text hover:bg-salon-subtle/60 transition flex items-center gap-1.5 font-medium shadow-2xs"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Halaman Utama</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Booking Container */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Navigation Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-xs text-salon-muted">
          <Link href="/" className="hover:text-salon-clay transition flex items-center gap-1">
            <Home className="w-3 h-3" />
            <span>Beranda</span>
          </Link>
          <span>/</span>
          <Link href={`/${clinic.slug}`} className="hover:text-salon-clay transition">
            Etalase {clinic.name}
          </Link>
          <span>/</span>
          <span className="text-salon-text font-semibold">Form Booking</span>
        </div>

        <BookingForm
          clinicId={clinic.id}
          clinicSlug={clinic.slug}
          clinicName={clinic.name}
          clinicWaNumber={clinic.waNumber}
          initialServiceId={initialServiceId}
          services={clinic.services}
          therapists={clinic.therapists.map(t => ({
            ...t,
            workDays: Array.isArray(t.workDays) ? (t.workDays as string[]) : [],
          }))}
        />
      </main>

      <footer className="py-8 text-center text-xs text-salon-muted/70 border-t border-salon-border/60">
        {clinic.name} &bull; Aesthetic Care & Appointment
      </footer>
    </div>
  );
}
