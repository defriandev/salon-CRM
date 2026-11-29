import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { normalizeWaPhone } from '@/lib/utils';
import ServiceShowcase from './service-showcase';
import Reveal from '@/components/reveal';
import {
  Clock,
  MapPin,
  Phone,
  ArrowRight,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  UserCheck,
  Home,
  Droplets,
  Star,
  Award,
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
    <div className="min-h-screen bg-salon-bg text-salon-text flex flex-col justify-between selection:bg-salon-clay selection:text-white">
      {/* 1. TOP BAR NAVIGATION */}
      <header className="border-b border-salon-border/80 bg-white/85 backdrop-blur-md sticky top-0 z-40 transition-all">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between py-3">
          <Link href={`/${clinic.slug}`} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-salon-clay to-salon-clayDark text-white flex items-center justify-center font-bold text-sm shadow-glow-teal group-hover:scale-105 group-hover:rotate-3 transition-all duration-300">
              {clinic.name.charAt(0)}
            </div>
            <div>
              <span className="font-bold text-base sm:text-lg text-salon-text tracking-tight group-hover:text-salon-clay transition-colors">
                {clinic.name}
              </span>
              <span className="block text-[9px] uppercase tracking-widest text-salon-clay font-semibold">
                Natural & Medical Aesthetic
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-medium text-salon-muted hover:text-salon-text px-3.5 py-2 rounded-full border border-salon-border hover:bg-salon-subtle transition flex items-center gap-1.5 shadow-xs active:scale-95"
            >
              <Home className="w-3.5 h-3.5 text-salon-clay" />
              <span className="hidden sm:inline">Halaman Utama</span>
            </Link>
            <a
              href="#kualitas"
              className="text-xs font-medium text-salon-muted hover:text-salon-clay px-3 py-2 transition hidden md:inline"
            >
              Standar Medis
            </a>
            <a
              href="#layanan"
              className="text-xs font-medium text-salon-muted hover:text-salon-clay px-3 py-2 transition hidden sm:inline"
            >
              Etalase Menu
            </a>
            <a
              href="#terapis"
              className="text-xs font-medium text-salon-muted hover:text-salon-clay px-3 py-2 transition hidden sm:inline"
            >
              Tim Terapis
            </a>
            <Link
              href={`/book/${clinic.slug}`}
              className="btn-shine text-xs font-semibold bg-salon-clay hover:bg-salon-clayDark text-white px-5 py-2.5 rounded-full transition-all shadow-glow-teal hover:shadow-glow-teal-lg transform hover:-translate-y-0.5 active:scale-95"
            >
              Booking Jadwal
            </Link>
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#E7F7F8] via-[#F2FAFA] to-salon-bg pt-14 sm:pt-20 pb-20 sm:pb-28">
        {/* Floating Ambient Background Orbs */}
        <div className="animate-float-slow absolute -top-24 -left-24 w-96 h-96 bg-salon-clayLight/60 rounded-full blur-3xl pointer-events-none" />
        <div className="animate-float-reverse absolute top-1/3 -right-24 w-96 h-96 bg-salon-sky/70 rounded-full blur-3xl pointer-events-none" />
        <div className="animate-float-slow delay-300 absolute bottom-10 left-1/4 w-64 h-64 bg-salon-lavender/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
          {/* Pill Badge */}
          <div className="animate-fade-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-salon-clay/30 text-salon-clay shadow-xs mb-6 hover:scale-105 transition-transform">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-widest">
              SKIN CARE & BOUTIQUE AESTHETIC
            </span>
          </div>

          {/* Headline matching Reference Image Style */}
          <h1 className="animate-fade-up delay-100 text-4xl sm:text-6xl md:text-7xl font-extrabold text-salon-text tracking-tight max-w-4xl mx-auto leading-[1.15]">
            BEAUTY INSPIRED BY{' '}
            <span className="font-script text-salon-clay font-bold lowercase text-5xl sm:text-7xl md:text-8xl inline-block -rotate-2 ml-1 hover:rotate-0 transition-transform duration-300">
              Natural Life
            </span>
          </h1>

          {/* Subtitle */}
          <p className="animate-fade-up delay-200 mt-5 text-sm sm:text-base md:text-lg text-salon-muted max-w-2xl mx-auto leading-relaxed">
            {clinic.tagline ||
              'Perawatan kulit presisi dengan perpaduan teknologi dermatologi modern dan esensi botani alami untuk mengembalikan kilau sehat alami Anda.'}
          </p>

          {/* Quick Clinic Info Pills */}
          <div className="animate-fade-up delay-300 mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs text-salon-muted font-medium">
            <div className="flex items-center gap-2 bg-white/85 backdrop-blur-xs px-4 py-2 rounded-full border border-salon-border shadow-xs hover:border-salon-clay/40 hover:-translate-y-0.5 transition-all">
              <Clock className="w-4 h-4 text-salon-clay" />
              <span>Jam Buka: {clinic.openTime} - {clinic.closeTime} WIB</span>
            </div>
            {clinic.address && (
              <div className="flex items-center gap-2 bg-white/85 backdrop-blur-xs px-4 py-2 rounded-full border border-salon-border shadow-xs hover:border-salon-clay/40 hover:-translate-y-0.5 transition-all">
                <MapPin className="w-4 h-4 text-salon-clay" />
                <span>{clinic.address}</span>
              </div>
            )}
            <div className="flex items-center gap-2 bg-white/85 backdrop-blur-xs px-4 py-2 rounded-full border border-salon-border shadow-xs hover:border-salon-clay/40 hover:-translate-y-0.5 transition-all">
              <Phone className="w-4 h-4 text-salon-clay" />
              <span>+{clinic.waNumber}</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="animate-fade-up delay-400 mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={`/book/${clinic.slug}`}
              className="btn-shine group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-salon-clay hover:bg-salon-clayDark text-white text-xs sm:text-sm font-semibold tracking-wide transition-all shadow-glow-teal hover:shadow-glow-teal-lg transform hover:-translate-y-1 active:scale-95"
            >
              <span>Booking Treatment Sekarang</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <a
              href={waConsultUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full border border-salon-border bg-white hover:bg-salon-subtle hover:border-salon-clay/40 text-salon-text text-xs sm:text-sm font-semibold transition-all shadow-xs hover:-translate-y-0.5 active:scale-95"
            >
              <MessageCircle className="w-4 h-4 text-salon-clay group-hover:scale-110 transition-transform" />
              <span>Konsultasi via WhatsApp</span>
            </a>
          </div>

          {/* 3 Floating Highlight Badges */}
          <div className="animate-fade-up delay-500 mt-14 pt-8 border-t border-salon-border/60 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-2.5 text-xs font-semibold text-salon-text group">
              <div className="w-8 h-8 rounded-full bg-salon-clayLight text-salon-clay flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-salon-clay group-hover:text-white transition-all duration-300">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span>100% Higienis & Standar Medis</span>
            </div>
            <div className="flex items-center justify-center gap-2.5 text-xs font-semibold text-salon-text group">
              <div className="w-8 h-8 rounded-full bg-salon-clayLight text-salon-clay flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-salon-clay group-hover:text-white transition-all duration-300">
                <Sparkles className="w-4 h-4" />
              </div>
              <span>Formula Teruji Dermatologi</span>
            </div>
            <div className="flex items-center justify-center gap-2.5 text-xs font-semibold text-salon-text group">
              <div className="w-8 h-8 rounded-full bg-salon-clayLight text-salon-clay flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-salon-clay group-hover:text-white transition-all duration-300">
                <UserCheck className="w-4 h-4" />
              </div>
              <span>Terapis Bersertifikasi Resmi</span>
            </div>
          </div>
        </div>

        {/* Organic Bottom Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none pointer-events-none">
          <svg
            className="relative block w-full h-12 sm:h-16 text-salon-bg"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path
              d="M0,0 C150,90 350,-40 500,45 C650,130 900,10 1200,60 L1200,120 L0,120 Z"
              fill="currentColor"
            ></path>
          </svg>
        </div>
      </section>

      {/* 3. SECTION: "BEAUTY IS FOR QUALITY LOVER" */}
      <section id="kualitas" className="py-16 sm:py-24 bg-salon-bg relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Reveal className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[11px] font-bold uppercase tracking-widest text-salon-clay block mb-2">
              ABOUT OUR STANDARDS
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-salon-text tracking-tight">
              Beauty Is for{' '}
              <span className="font-script text-salon-clay font-bold text-4xl sm:text-6xl inline-block">
                Quality
              </span>{' '}
              Lover
            </h2>
            <p className="mt-4 text-xs sm:text-sm text-salon-muted leading-relaxed">
              Kami percaya bahwa kulit sehat berkilau tidak diciptakan secara instan, melainkan dirawat dengan formula lembut yang aman bagi skin barrier jangka panjang.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Reveal delay={0}>
              <div className="h-full p-8 rounded-3xl bg-white border border-salon-border shadow-xs hover:border-salon-clay/50 hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 group">
                <div className="w-12 h-12 rounded-2xl bg-salon-clayLight text-salon-clay flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-salon-text group-hover:text-salon-clay transition-colors">
                  Analisis Kulit Presisi
                </h3>
                <p className="mt-2.5 text-xs text-salon-muted leading-relaxed">
                  Setiap kunjungan diawali dengan pemeriksaan kondisi hidrasi dan elastisitas kulit untuk menentukan bahan aktif yang paling tepat.
                </p>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="h-full p-8 rounded-3xl bg-white border border-salon-border shadow-xs hover:border-salon-clay/50 hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 group">
                <div className="w-12 h-12 rounded-2xl bg-salon-clayLight text-salon-clay flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                  <Droplets className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-salon-text group-hover:text-salon-clay transition-colors">
                  Bahan Aktif Grade Medis
                </h3>
                <p className="mt-2.5 text-xs text-salon-muted leading-relaxed">
                  Menggunakan serum peptide impor, asam hialuronat murni, dan bahan botani tersertifikasi tanpa pewangi berlebih yang memicu komedo.
                </p>
              </div>
            </Reveal>

            <Reveal delay={240}>
              <div className="h-full p-8 rounded-3xl bg-white border border-salon-border shadow-xs hover:border-salon-clay/50 hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 group">
                <div className="w-12 h-12 rounded-2xl bg-salon-clayLight text-salon-clay flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-salon-text group-hover:text-salon-clay transition-colors">
                  Perawatan Pasca Sesi Terpandu
                </h3>
                <p className="mt-2.5 text-xs text-salon-muted leading-relaxed">
                  Kami mencatat riwayat rekam medis kulit Anda dan memberikan panduan perawatan lanjutan otomatis melalui WhatsApp.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. SECTION: BROAD CATEGORIES & TREATMENT SHOWCASE */}
      <section id="layanan" className="py-16 sm:py-24 bg-gradient-to-b from-white via-salon-subtle/30 to-white relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-salon-clay block mb-2">
              OUR TREATMENT MENU
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-salon-text tracking-tight">
              Broad{' '}
              <span className="font-script text-salon-clay font-bold text-4xl sm:text-6xl inline-block">
                Categories
              </span>
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-salon-muted leading-relaxed">
              Jelajahi beragam pilihan perawatan wajah berteknologi tinggi yang dirancang khusus untuk kenyamanan kulit Anda.
            </p>
          </Reveal>

          <Reveal delay={100}>
            <ServiceShowcase clinicSlug={clinic.slug} services={clinic.services} />
          </Reveal>
        </div>
      </section>

      {/* 5. SECTION: 3 LANGKAH RESERVASI */}
      <section className="py-16 sm:py-20 bg-salon-bg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="p-8 sm:p-12 rounded-3xl bg-white border border-salon-border shadow-xs hover:shadow-card-soft transition-shadow duration-500">
              <div className="text-center max-w-xl mx-auto mb-12">
                <span className="text-[11px] font-bold uppercase tracking-widest text-salon-clay block mb-1">
                  SEAMLESS RESERVATION
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-salon-text">
                  Reservasi Mandiri{' '}
                  <span className="font-script text-salon-clay font-bold text-3xl sm:text-5xl inline-block">
                    Tanpa Ribet
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-salon-muted mt-2">
                  Tidak butuh registrasi akun berbelit. Jadwalkan sesi relaksasi Anda hanya dalam 1 menit.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="flex items-start gap-4 group">
                  <div className="w-11 h-11 rounded-2xl bg-salon-clay text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-glow-teal group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                    1
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-salon-text group-hover:text-salon-clay transition-colors">
                      Pilih Perawatan Impian
                    </h3>
                    <p className="text-xs text-salon-muted mt-1.5 leading-relaxed">
                      Tentukan treatment yang paling cocok dengan kebutuhan kulit Anda dari katalog etalase kami.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 group">
                  <div className="w-11 h-11 rounded-2xl bg-salon-clay text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-glow-teal group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                    2
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-salon-text group-hover:text-salon-clay transition-colors">
                      Tentukan Terapis & Jadwal
                    </h3>
                    <p className="text-xs text-salon-muted mt-1.5 leading-relaxed">
                      Sistem anti-bentrok kami menampilkan slot jam yang pasti tersedia secara langsung tanpa antre.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 group">
                  <div className="w-11 h-11 rounded-2xl bg-salon-clay text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-glow-teal group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                    3
                  </div>
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-salon-text group-hover:text-salon-clay transition-colors">
                      Datang & Rasakan Hasilnya
                    </h3>
                    <p className="text-xs text-salon-muted mt-1.5 leading-relaxed">
                      Hadir sesuai jam yang dipilih, nikmati suasana privat, dan dapatkan kulit glowing maksimal.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. SECTION: TIM TERAPIS & SPESIALIS */}
      <section id="terapis" className="py-16 sm:py-24 bg-white relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-salon-clay block mb-2">
              MEET OUR EXPERTS
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-salon-text tracking-tight">
              Our Certified{' '}
              <span className="font-script text-salon-clay font-bold text-4xl sm:text-6xl inline-block">
                Specialists
              </span>
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-salon-muted leading-relaxed">
              Percayakan kesehatan kulit Anda pada tenaga terapis terlatih dan bersertifikasi yang berdedikasi tinggi.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {clinic.therapists.map((therapist, idx) => {
              const days = Array.isArray(therapist.workDays)
                ? (therapist.workDays as string[])
                : [];

              return (
                <Reveal key={therapist.id} delay={idx * 100}>
                  <div className="h-full p-6 rounded-3xl bg-salon-bg border border-salon-border hover:border-salon-clay/50 hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 flex items-start gap-4 group">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-salon-clayLight to-salon-subtle border border-salon-clay/30 flex items-center justify-center text-lg font-bold text-salon-clay shrink-0 shadow-xs group-hover:scale-110 group-hover:bg-salon-clay group-hover:text-white transition-all duration-300">
                      {therapist.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-base text-salon-text group-hover:text-salon-clay transition-colors truncate">
                        {therapist.name}
                      </h3>
                      <p className="text-xs text-salon-clay font-semibold mt-0.5">
                        {therapist.specialty}
                      </p>
                      <div className="mt-3 text-[11px] text-salon-muted flex items-center gap-1.5 font-medium">
                        <Clock className="w-3.5 h-3.5 text-salon-clay" />
                        <span>{formatWorkDays(days)}</span>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. SECTION: REGIONAL HIGHLIGHTS & LOCATIONS */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-[#EBF8F9] to-salon-bg relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-widest text-salon-clay block mb-2">
              CONVENIENCE & COMFORT
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-salon-text tracking-tight">
              Our Clinic{' '}
              <span className="font-script text-salon-clay font-bold text-4xl sm:text-6xl inline-block">
                Presence
              </span>
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-salon-muted">
              Lingkungan salon yang tenang, steril, dan nyaman untuk momen relaksasi Anda seutuhnya.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Reveal delay={0}>
              <div className="h-full p-6 rounded-3xl bg-white border border-salon-border/90 shadow-xs hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 text-center group">
                <div className="w-11 h-11 rounded-2xl bg-salon-clayLight text-salon-clay flex items-center justify-center mx-auto mb-3 group-hover:scale-110 group-hover:rotate-6 transition-transform">
                  <Clock className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-salon-text">Jam Operasional</h4>
                <p className="text-xs text-salon-muted mt-1">
                  {clinic.openTime} - {clinic.closeTime} WIB
                </p>
                <span className="inline-flex items-center gap-1.5 mt-2 text-[10px] bg-emerald-50 text-emerald-600 px-2.5 py-0.5 rounded-full font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Buka Hari Ini
                </span>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <div className="h-full p-6 rounded-3xl bg-white border border-salon-border/90 shadow-xs hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 text-center group">
                <div className="w-11 h-11 rounded-2xl bg-salon-clayLight text-salon-clay flex items-center justify-center mx-auto mb-3 group-hover:scale-110 group-hover:rotate-6 transition-transform">
                  <MapPin className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-salon-text">Lokasi Strategis</h4>
                <p className="text-xs text-salon-muted mt-1 truncate">
                  {clinic.address || 'Pusat Kota & Akses Mudah'}
                </p>
                <span className="inline-block mt-2 text-[10px] bg-salon-clayLight text-salon-clay px-2.5 py-0.5 rounded-full font-semibold">
                  Parkir Luas & Aman
                </span>
              </div>
            </Reveal>

            <Reveal delay={180}>
              <div className="h-full p-6 rounded-3xl bg-white border border-salon-border/90 shadow-xs hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 text-center group">
                <div className="w-11 h-11 rounded-2xl bg-salon-clayLight text-salon-clay flex items-center justify-center mx-auto mb-3 group-hover:scale-110 group-hover:rotate-6 transition-transform">
                  <Star className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-salon-text">Kepuasan Pasien</h4>
                <p className="text-xs text-salon-muted mt-1">
                  Rating 4.9/5 dari 1,200+ review
                </p>
                <span className="inline-block mt-2 text-[10px] bg-amber-50 text-amber-600 px-2.5 py-0.5 rounded-full font-semibold">
                  Recommended Clinic
                </span>
              </div>
            </Reveal>

            <Reveal delay={270}>
              <div className="h-full p-6 rounded-3xl bg-white border border-salon-border/90 shadow-xs hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 text-center group">
                <div className="w-11 h-11 rounded-2xl bg-salon-clayLight text-salon-clay flex items-center justify-center mx-auto mb-3 group-hover:scale-110 group-hover:rotate-6 transition-transform">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-salon-text">Konsultasi Ramah</h4>
                <p className="text-xs text-salon-muted mt-1">
                  WhatsApp: +{clinic.waNumber}
                </p>
                <span className="inline-block mt-2 text-[10px] bg-sky-50 text-sky-600 px-2.5 py-0.5 rounded-full font-semibold">
                  Respon Cepat
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 8. SECTION: BANNER CTA BESAR */}
      <section className="py-14 sm:py-20 bg-salon-bg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <Reveal direction="scale">
            <div className="p-8 sm:p-14 rounded-3xl bg-gradient-to-r from-salon-text to-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden">
              <div className="animate-float-slow absolute top-0 right-0 w-80 h-80 bg-salon-clay/25 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 text-center md:text-left">
                <span className="text-[11px] uppercase tracking-widest font-bold text-salon-clayLight block mb-2">
                  RELAX, REJUVENATE, RADIATE
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
                  Siap Merasakan Transformasi Kulit Sehat?
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-lg">
                  Pilih waktu kunjungan yang sesuai dengan jadwal Anda. Reservasi mudah dalam hitungan detik.
                </p>
              </div>

              <div className="relative z-10 shrink-0">
                <Link
                  href={`/book/${clinic.slug}`}
                  className="btn-shine group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-salon-clay hover:bg-salon-clayDark text-white text-xs sm:text-sm font-bold tracking-wide transition-all shadow-glow-teal hover:shadow-glow-teal-lg transform hover:-translate-y-1 active:scale-95"
                >
                  <span>Reservasi Sekarang</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. FOOTER & CONTACT DETAILS */}
      <footer className="border-t border-salon-border/80 bg-white pt-14 pb-10 text-center text-xs text-salon-muted">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <Reveal>
            <span className="text-[11px] font-bold uppercase tracking-widest text-salon-clay block mb-1">
              GET IN TOUCH
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-salon-text">
              Contact{' '}
              <span className="font-script text-salon-clay font-bold text-3xl sm:text-4xl inline-block">
                Details
              </span>
            </h3>
          </Reveal>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-salon-text">
            <span>{clinic.name}</span>
            <span>&bull;</span>
            <span>{clinic.address || 'Klinik Estetika & Skincare'}</span>
            <span>&bull;</span>
            <span>WhatsApp: +{clinic.waNumber}</span>
          </div>

          <div className="pt-6 border-t border-salon-border/60 text-[11px] text-salon-muted/70 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>&copy; {new Date().getFullYear()} {clinic.name}. All rights reserved.</p>
            <p>Designed with Luminous Natural Aesthetics &bull; AestheticCRM Platform</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
