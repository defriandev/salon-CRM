import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { normalizeWaPhone } from '@/lib/utils';
import ServiceShowcase from './service-showcase';
import {
  Clock,
  MapPin,
  Phone,
  ArrowRight,
  MessageCircle,
  Calendar,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  Home,
} from 'lucide-react';

interface Props {
  params: {
    slug: string;
  };
}

function formatWorkDays(workDays: string[]): string {
  if (!workDays || workDays.length === 0) return 'Setiap Hari';
  if (
    workDays.length === 6 &&
    workDays.includes('Senin') &&
    workDays.includes('Sabtu')
  ) {
    return 'Senin - Sabtu';
  }
  if (workDays.length === 7) {
    return 'Senin - Minggu (Setiap Hari)';
  }
  if (
    workDays.length === 6 &&
    workDays.includes('Selasa') &&
    workDays.includes('Minggu')
  ) {
    return 'Selasa - Minggu';
  }
  return workDays.join(', ');
}

export default async function ClinicShowcasePage({ params }: Props) {
  const { slug } = params;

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

  const waConsultUrl = `https://wa.me/${normalizeWaPhone(
    clinic.waNumber
  )}?text=${encodeURIComponent(
    `Halo ${clinic.name}, saya ingin konsultasi mengenai perawatan kulit yang cocok untuk kondisi wajah saya. Boleh dibantu rekomendasinya?`
  )}`;

  return (
    <div className="min-h-screen bg-salon-bg text-salon-text flex flex-col justify-between">
      {/* Top Bar Navigation */}
      <header className="border-b border-salon-border bg-salon-card/85 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href={`/${clinic.slug}`} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-salon-clay text-white flex items-center justify-center font-serif font-bold text-xs">
              {clinic.name.charAt(0)}
            </div>
            <div>
              <span className="font-serif font-bold text-base text-salon-text">
                {clinic.name}
              </span>
              <span className="block text-[9px] uppercase tracking-widest text-salon-clay font-medium">
                Aesthetic & Skincare
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="text-xs font-medium text-salon-muted hover:text-salon-text px-3 py-1.5 rounded-xl border border-salon-border hover:bg-salon-subtle/50 transition flex items-center gap-1.5 shadow-2xs"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Halaman Utama</span>
            </Link>
            <a
              href="#layanan"
              className="text-xs font-medium text-salon-muted hover:text-salon-text px-3 py-1.5 transition hidden sm:inline"
            >
              Lihat Menu
            </a>
            <a
              href="#terapis"
              className="text-xs font-medium text-salon-muted hover:text-salon-text px-3 py-1.5 transition hidden sm:inline"
            >
              Tim Terapis
            </a>
            <Link
              href={`/book/${clinic.slug}`}
              className="text-xs font-semibold bg-salon-clay hover:bg-salon-clayDark text-white px-4 py-2 rounded-xl transition shadow-xs"
            >
              Booking Jadwal
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-salon-border/60 bg-gradient-to-b from-salon-subtle/40 via-salon-bg to-salon-bg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-20 sm:pb-20 text-center">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-widest font-semibold text-salon-clay inline-block mb-3">
            Boutique Aesthetic Care
          </span>

          <h1 className="text-3xl sm:text-5xl font-serif text-salon-text tracking-tight max-w-3xl mx-auto leading-tight">
            {clinic.name}
          </h1>

          <p className="mt-3 text-sm sm:text-base text-salon-muted max-w-xl mx-auto leading-relaxed font-sans">
            {clinic.tagline ||
              'Perawatan Kulit Presisi & Estetika Holistik untuk Mengembalikan Kilau Sehat Alami Anda.'}
          </p>

          {/* Quick Clinic Info Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-salon-muted">
            <div className="flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-salon-clay" />
              <span>Buka: {clinic.openTime} - {clinic.closeTime} WIB</span>
            </div>
            {clinic.address && (
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-salon-clay" />
                <span>{clinic.address}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-salon-clay" />
              <span>+{clinic.waNumber}</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/book/${clinic.slug}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-salon-text hover:bg-black text-white text-xs font-semibold tracking-wide transition shadow-xs"
            >
              <span>Booking Treatment Sekarang</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <a
              href={waConsultUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-salon-border bg-salon-card hover:bg-salon-subtle/60 text-salon-text text-xs font-semibold transition"
            >
              <MessageCircle className="w-3.5 h-3.5 text-salon-clay" />
              <span>Konsultasi via WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
        {/* Section: Panduan Singkat 3 Langkah */}
        <section className="p-6 sm:p-8 rounded-3xl bg-salon-card border border-salon-border shadow-xs">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay">
              Kemudahan Reservasi
            </span>
            <h2 className="text-xl sm:text-2xl font-serif text-salon-text mt-1">
              Cara Reservasi Tanpa Ribet
            </h2>
            <p className="text-xs text-salon-muted mt-1">
              Dirancang ringkas agar Anda dapat menjadwalkan sesi perawatan tanpa repot membuat akun.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-salon-clayLight text-salon-clay font-serif font-bold text-xs flex items-center justify-center shrink-0">
                1
              </div>
              <div>
                <h3 className="font-serif font-semibold text-sm text-salon-text">
                  Pilih Treatment
                </h3>
                <p className="text-xs text-salon-muted mt-1 leading-relaxed">
                  Temukan perawatan yang sesuai dengan kondisi kulit Anda pada etalase katalog kami.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-salon-clayLight text-salon-clay font-serif font-bold text-xs flex items-center justify-center shrink-0">
                2
              </div>
              <div>
                <h3 className="font-serif font-semibold text-sm text-salon-text">
                  Pilih Terapis & Jam
                </h3>
                <p className="text-xs text-salon-muted mt-1 leading-relaxed">
                  Sistem otomatis menampilkan slot jam bebas bentrok yang akurat dan real-time.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-8 h-8 rounded-full bg-salon-clayLight text-salon-clay font-serif font-bold text-xs flex items-center justify-center shrink-0">
                3
              </div>
              <div>
                <h3 className="font-serif font-semibold text-sm text-salon-text">
                  Datang & Nikmati Perawatan
                </h3>
                <p className="text-xs text-salon-muted mt-1 leading-relaxed">
                  Hadir sesuai jam yang dipilih dan nikmati sesi relaksasi tanpa perlu antre berlama-lama.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Etalase Katalog Layanan */}
        <section id="layanan" className="space-y-6">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay block">
              Menu Perawatan
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-salon-text mt-0.5">
              Etalase Treatment & Layanan
            </h2>
            <p className="text-xs text-salon-muted mt-1 max-w-lg leading-relaxed">
              Semua treatment dikerjakan menggunakan bahan aktif teruji dan higienitas standar medis.
            </p>
          </div>

          <ServiceShowcase clinicSlug={clinic.slug} services={clinic.services} />
        </section>

        {/* Section: Tim Terapis & Spesialis */}
        <section id="terapis" className="space-y-4">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay">
              Profesional Tersertifikasi
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-salon-text mt-0.5">
              Tim Terapis & Spesialis Kulit
            </h2>
            <p className="text-xs text-salon-muted mt-1">
              Didampingi oleh tenaga terampil berpengalaman yang siap memberikan perawatan terbaik.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {clinic.therapists.map((therapist) => {
              const days = Array.isArray(therapist.workDays)
                ? (therapist.workDays as string[])
                : [];

              return (
                <div
                  key={therapist.id}
                  className="p-5 rounded-2xl bg-salon-card border border-salon-border shadow-xs flex items-start gap-4"
                >
                  <div className="w-12 h-12 rounded-full bg-salon-clay/10 border border-salon-border flex items-center justify-center font-serif text-sm font-bold text-salon-clay shrink-0">
                    {therapist.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif font-bold text-base text-salon-text truncate">
                      {therapist.name}
                    </h3>
                    <p className="text-xs text-salon-clay font-medium mt-0.5">
                      {therapist.specialty}
                    </p>
                    <div className="mt-2 text-[11px] text-salon-muted flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-salon-muted/60" />
                      <span>Jadwal Bertugas: {formatWorkDays(days)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section: Banner Penutup CTA */}
        <section className="p-8 sm:p-10 rounded-3xl bg-salon-text text-white text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-medium text-salon-clayLight block">
              Jadwalkan Perawatan Anda
            </span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white mt-1">
              Siap untuk Kulit Lebih Sehat & Berkilau?
            </h2>
            <p className="text-xs text-white/70 mt-1 max-w-md">
              Pilih waktu yang pas untuk Anda hari ini tanpa perlu registrasi akun.
            </p>
          </div>

          <Link
            href={`/book/${clinic.slug}`}
            className="px-6 py-3 rounded-xl bg-salon-clay hover:bg-salon-clayDark text-white text-xs font-semibold tracking-wide transition shadow-xs whitespace-nowrap"
          >
            Reservasi Sekarang
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-salon-border/60 py-8 text-center text-xs text-salon-muted/70 bg-salon-card">
        <p className="font-serif text-salon-text font-semibold">{clinic.name}</p>
        <p className="mt-1">
          {clinic.address ? `${clinic.address} &bull; ` : ''}WhatsApp: +{clinic.waNumber}
        </p>
        <p className="mt-2 text-[10px] text-salon-muted/50">
          Powered by AestheticCRM &bull; Boutique Clinic & Salon Management
        </p>
      </footer>
    </div>
  );
}
