import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import BookingForm from './booking-form';
import { Clock, Phone, ArrowLeft, Home, Sparkles, ShieldCheck } from 'lucide-react';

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
    <div className="min-h-screen bg-salon-bg text-salon-text flex flex-col justify-between selection:bg-salon-clay selection:text-white">
      {/* Top Clinic Minimal Header with Glowing Brand Accent */}
      <header className="border-b border-salon-border/80 bg-white/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href={`/${clinic.slug}`}
              title="Kembali ke Etalase Klinik"
              className="p-2.5 rounded-full border border-salon-border bg-white hover:bg-salon-subtle text-salon-muted hover:text-salon-text transition shadow-xs"
            >
              <ArrowLeft className="w-4 h-4 text-salon-clay" />
            </Link>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block">
                RESERVASI TREATMENT
              </span>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-salon-text">
                {clinic.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right text-xs text-salon-muted hidden sm:block">
              <div className="flex items-center justify-end gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-salon-clay" />
                <span>{clinic.openTime} - {clinic.closeTime} WIB</span>
              </div>
              <div className="flex items-center justify-end gap-1.5 text-[11px]">
                <Phone className="w-3 h-3 text-salon-clay" />
                <span>+{clinic.waNumber}</span>
              </div>
            </div>

            <Link
              href="/"
              className="px-3.5 py-1.5 rounded-full border border-salon-border bg-white text-xs text-salon-muted hover:text-salon-text hover:bg-salon-subtle transition flex items-center gap-1.5 font-medium shadow-xs"
            >
              <Home className="w-3.5 h-3.5 text-salon-clay" />
              <span className="hidden sm:inline">Halaman Utama</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Booking Container with Fresh Ambient Glow */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex-1 w-full">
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
          <span className="text-salon-text font-bold text-salon-clay">Form Reservasi</span>
        </div>

        {/* Page Hero Banner */}
        <div className="animate-fade-up mb-8 text-center max-w-xl mx-auto">
          <span className="text-[11px] font-bold uppercase tracking-widest text-salon-clay block mb-1">
            APPOINTMENT BOOKING
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-salon-text tracking-tight">
            Reservasi Jadwal{' '}
            <span className="font-script text-salon-clay font-bold text-3xl sm:text-5xl inline-block hover:scale-105 transition-transform">
              Perawatan
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-salon-muted mt-2 leading-relaxed">
            Sistem otomatis terhubung langsung dengan jadwal terapis bebas bentrok. Tanpa perlu registrasi akun.
          </p>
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

      <footer className="py-8 text-center text-xs text-salon-muted/70 border-t border-salon-border/70 bg-white">
        <p className="font-bold text-salon-text">{clinic.name} &bull; Aesthetic Care & Appointment</p>
        <p className="mt-1 text-[11px]">Sistem Reservasi Otomatis & Standar Higienitas Medis</p>
      </footer>
    </div>
  );
}
