import Link from 'next/link';
import { ArrowRight, Sparkles, Calendar, Users, SlidersHorizontal, Store } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-salon-bg text-salon-text flex flex-col justify-between">
      {/* Top Bar */}
      <header className="border-b border-salon-border bg-salon-card/85 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-salon-clay text-white flex items-center justify-center font-serif font-bold text-xs">
              GL
            </div>
            <div>
              <span className="font-serif font-bold text-base text-salon-text">GlowLab Aesthetic</span>
              <span className="block text-[9px] uppercase tracking-widest text-salon-clay font-medium">Boutique Clinic CRM</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/glowlab"
              className="text-xs font-medium text-salon-muted hover:text-salon-text px-3 py-1.5 rounded-lg transition"
            >
              Lihat Etalase
            </Link>
            <Link
              href="/dashboard/jadwal"
              className="text-xs font-semibold bg-salon-text hover:bg-black text-white px-3.5 py-2 rounded-xl transition"
            >
              Dashboard Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center my-auto">
        <span className="text-[10px] sm:text-[11px] uppercase tracking-widest font-semibold text-salon-clay inline-block mb-2">
          Vertical CRM & Booking Platform
        </span>

        <h1 className="text-3xl sm:text-5xl font-serif text-salon-text tracking-tight max-w-2xl mx-auto leading-tight">
          Sistem Etalase & Reservasi Salon Estetika
        </h1>

        <p className="mt-4 text-xs sm:text-sm text-salon-muted max-w-xl mx-auto leading-relaxed">
          Kombinasi etalase showcase treatment yang memikat, reservasi mandiri anti-bentrok, serta rekam medis pasca-perawatan dan follow-up WhatsApp berkala.
        </p>

        {/* 3 Main Action Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
          {/* Card 1: Etalase Showcase */}
          <Link
            href="/glowlab"
            className="p-6 rounded-2xl bg-salon-card border border-salon-border hover:border-salon-clay/60 hover:shadow-sm transition flex flex-col justify-between group"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-salon-clayLight/60 text-salon-clay flex items-center justify-center mb-3">
                <Store className="w-4 h-4" />
              </div>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay block mb-1">
                Katalog Publik
              </span>
              <h3 className="font-serif font-bold text-base text-salon-text group-hover:text-salon-clay transition-colors">
                Halaman Etalase Salon
              </h3>
              <p className="text-xs text-salon-muted mt-2 leading-relaxed">
                Showcase katalog treatment lengkap dengan deskripsi manfaat untuk awam, durasi, harga, dan profil tim terapis.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-salon-border/60 flex items-center gap-1 text-xs font-semibold text-salon-clay">
              <span>Jelajahi Etalase</span>
              <ArrowRight className="w-3.5 h-3.5 transition transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Card 2: Form Booking Pasien */}
          <Link
            href="/book/glowlab"
            className="p-6 rounded-2xl bg-salon-card border border-salon-border hover:border-salon-clay/60 hover:shadow-sm transition flex flex-col justify-between group"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-salon-subtle text-salon-text flex items-center justify-center mb-3">
                <Calendar className="w-4 h-4" />
              </div>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-muted block mb-1">
                Alur Reservasi
              </span>
              <h3 className="font-serif font-bold text-base text-salon-text group-hover:text-salon-clay transition-colors">
                Booking Mandiri Pasien
              </h3>
              <p className="text-xs text-salon-muted mt-2 leading-relaxed">
                Pilih layanan, terapis, dan slot jam kunjungan real-time tanpa risiko double-booking. Cukup input nama & WhatsApp.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-salon-border/60 flex items-center gap-1 text-xs font-semibold text-salon-text">
              <span>Buka Form Booking</span>
              <ArrowRight className="w-3.5 h-3.5 transition transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Card 3: Dashboard Jadwal & CRM */}
          <Link
            href="/dashboard/jadwal"
            className="p-6 rounded-2xl bg-salon-card border border-salon-border hover:border-salon-clay/60 hover:shadow-sm transition flex flex-col justify-between group"
          >
            <div>
              <div className="w-9 h-9 rounded-xl bg-salon-text text-white flex items-center justify-center mb-3">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay block mb-1">
                Akses Internal
              </span>
              <h3 className="font-serif font-bold text-base text-salon-text group-hover:text-salon-clay transition-colors">
                Dashboard & Mini-CRM
              </h3>
              <p className="text-xs text-salon-muted mt-2 leading-relaxed">
                Kelola antrean reservasi hari ini, catat rekam medis kulit saat selesai, dan follow-up pasien lapsi &gt;30 hari via WhatsApp.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-salon-border/60 flex items-center gap-1 text-xs font-semibold text-salon-clay">
              <span>Masuk Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5 transition transform group-hover:translate-x-1" />
            </div>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-salon-border/60 py-6 text-center text-xs text-salon-muted/70">
        AestheticCRM &bull; Boutique Clinic Showcase & Appointment Platform
      </footer>
    </div>
  );
}
