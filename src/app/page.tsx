import Link from 'next/link';
import { ArrowRight, Sparkles, Calendar, Users, Store } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-salon-bg text-salon-text flex flex-col justify-between selection:bg-salon-clay selection:text-white overflow-x-hidden">
      {/* Top Bar */}
      <header className="border-b border-salon-border/80 bg-white/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-salon-clay to-salon-clayDark text-white flex items-center justify-center font-bold text-sm shadow-glow-teal group-hover:scale-105 group-hover:rotate-3 transition-all duration-300">
              GL
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg text-salon-text tracking-tight">
                GlowLab Aesthetic
              </span>
              <span className="block text-[9px] uppercase tracking-widest text-salon-clay font-bold">
                Boutique Clinic & Salon Platform
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/glowlab"
              className="text-xs font-semibold text-salon-muted hover:text-salon-text px-4 py-2 rounded-full border border-salon-border hover:bg-salon-subtle transition shadow-xs active:scale-95"
            >
              Lihat Etalase Publik
            </Link>
            <Link
              href="/dashboard/jadwal"
              className="btn-shine text-xs font-bold bg-salon-clay hover:bg-salon-clayDark text-white px-5 py-2.5 rounded-full transition-all shadow-glow-teal hover:shadow-glow-teal-lg transform hover:-translate-y-0.5 active:scale-95"
            >
              Dashboard Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 text-center relative z-10 flex-1 flex flex-col justify-center">
        {/* Ambient Floating Orbs */}
        <div className="animate-float-slow absolute top-6 left-1/4 w-80 h-80 bg-salon-clayLight/70 rounded-full blur-3xl pointer-events-none" />
        <div className="animate-float-reverse absolute bottom-10 right-1/4 w-72 h-72 bg-salon-sky/80 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="animate-fade-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-salon-clay/30 text-salon-clay shadow-xs mb-5 hover:scale-105 transition-transform">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-widest">
              NEXT-GEN AESTHETIC SALON & CLINIC CRM
            </span>
          </div>

          <h1 className="animate-fade-up delay-100 text-4xl sm:text-6xl md:text-7xl font-extrabold text-salon-text tracking-tight max-w-4xl mx-auto leading-[1.15]">
            Beauty Care Inspired by{' '}
            <span className="font-script text-salon-clay font-bold lowercase text-5xl sm:text-7xl md:text-8xl inline-block -rotate-2 ml-1 hover:rotate-0 transition-transform duration-300">
              Natural Life
            </span>
          </h1>

          <p className="animate-fade-up delay-200 mt-5 text-sm sm:text-base text-salon-muted max-w-2xl mx-auto leading-relaxed">
            Sistem terpadu etalase treatment salon estetika, formulir reservasi mandiri anti-bentrok, serta CRM rekam medis pasien terintegrasi WhatsApp.
          </p>

          {/* 3 Main Action Cards */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-5xl mx-auto">
            {/* Card 1: Etalase Showcase */}
            <Link
              href="/glowlab"
              className="animate-fade-up delay-200 p-8 rounded-3xl bg-white border border-salon-border hover:border-salon-clay/60 hover:shadow-card-hover hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden active:scale-[0.99]"
            >
              <div className="absolute -top-6 -right-6 w-36 h-36 bg-salon-clayLight/50 rounded-full blur-2xl pointer-events-none group-hover:scale-150 transition-transform duration-700" />

              <div>
                <div className="w-12 h-12 rounded-2xl bg-salon-clayLight text-salon-clay flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                  <Store className="w-6 h-6" />
                </div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block mb-1">
                  KATALOG & SHOWCASE
                </span>
                <h3 className="font-extrabold text-xl text-salon-text group-hover:text-salon-clay transition-colors">
                  Halaman Etalase Publik
                </h3>
                <p className="text-xs text-salon-muted mt-2.5 leading-relaxed">
                  Tampilan etalase modern dengan filter kategori, manfaat untuk awam, durasi, harga Rupiah, dan profil tim spesialis kulit.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-salon-border/60 flex items-center gap-1.5 text-xs font-bold text-salon-clay">
                <span>Jelajahi Etalase GlowLab</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </div>
            </Link>

            {/* Card 2: Form Booking Pasien */}
            <Link
              href="/book/glowlab"
              className="animate-fade-up delay-300 p-8 rounded-3xl bg-white border border-salon-border hover:border-salon-clay/60 hover:shadow-card-hover hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden active:scale-[0.99]"
            >
              <div className="absolute -top-6 -right-6 w-36 h-36 bg-salon-clayLight/50 rounded-full blur-2xl pointer-events-none group-hover:scale-150 transition-transform duration-700" />

              <div>
                <div className="w-12 h-12 rounded-2xl bg-salon-subtle text-salon-text flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                  <Calendar className="w-6 h-6 text-salon-clay" />
                </div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-salon-muted block mb-1">
                  ALUR RESERVASI INSTAN
                </span>
                <h3 className="font-extrabold text-xl text-salon-text group-hover:text-salon-clay transition-colors">
                  Booking Mandiri Pasien
                </h3>
                <p className="text-xs text-salon-muted mt-2.5 leading-relaxed">
                  Pilih layanan, terapis, dan slot jam real-time tanpa resiko double-booking. Tanpa password, terhubung notifikasi WhatsApp.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-salon-border/60 flex items-center gap-1.5 text-xs font-bold text-salon-clay">
                <span>Buka Formulir Booking</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </div>
            </Link>

            {/* Card 3: Dashboard Jadwal & CRM */}
            <Link
              href="/dashboard/jadwal"
              className="animate-fade-up delay-400 p-8 rounded-3xl bg-white border border-salon-border hover:border-salon-clay/60 hover:shadow-card-hover hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden active:scale-[0.99]"
            >
              <div className="absolute -top-6 -right-6 w-36 h-36 bg-salon-clayLight/50 rounded-full blur-2xl pointer-events-none group-hover:scale-150 transition-transform duration-700" />

              <div>
                <div className="w-12 h-12 rounded-2xl bg-salon-text text-white flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                  <Users className="w-6 h-6 text-salon-clayLight" />
                </div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block mb-1">
                  INTERNAL KLINIK
                </span>
                <h3 className="font-extrabold text-xl text-salon-text group-hover:text-salon-clay transition-colors">
                  Dashboard & Mini-CRM
                </h3>
                <p className="text-xs text-salon-muted mt-2.5 leading-relaxed">
                  Kelola jadwal antrean hari ini, catat rekam medis kulit saat selesai, dan follow-up pasien lapsi &gt;30 hari via WhatsApp.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-salon-border/60 flex items-center gap-1.5 text-xs font-bold text-salon-clay">
                <span>Masuk ke Dashboard</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </div>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-salon-border/80 bg-white py-8 text-center text-xs text-salon-muted">
        <p className="font-bold text-salon-text">AestheticCRM &bull; Luminous Beauty & Salon Management Platform</p>
        <p className="mt-1 text-[11px]">Designed with Fresh Natural Turquoise Theme</p>
      </footer>
    </div>
  );
}
