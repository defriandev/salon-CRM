'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Calendar,
  Users,
  SlidersHorizontal,
  ArrowUpRight,
  Menu,
  X,
  Clock,
  Home,
  Sparkles,
} from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    {
      label: 'Jadwal Reservasi',
      href: '/dashboard/jadwal',
      icon: Calendar,
    },
    {
      label: 'CRM & Pasien',
      href: '/dashboard/pasien',
      icon: Users,
    },
    {
      label: 'Layanan & Terapis',
      href: '/dashboard/pengaturan',
      icon: SlidersHorizontal,
    },
  ];

  return (
    <div className="min-h-screen bg-salon-bg flex flex-col md:flex-row text-salon-text selection:bg-salon-clay selection:text-white">
      {/* Mobile Topbar */}
      <header className="md:hidden bg-white border-b border-salon-border px-4 py-3.5 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-salon-clay to-salon-clayDark text-white flex items-center justify-center font-bold text-xs shadow-glow-teal">
            GL
          </div>
          <span className="font-bold text-sm tracking-tight text-salon-text">
            GlowLab CRM
          </span>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-salon-muted hover:text-salon-text hover:bg-salon-subtle"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar for Desktop & Mobile Overlay */}
      <aside
        className={`fixed md:sticky top-0 inset-y-0 left-0 z-50 w-64 md:h-screen shrink-0 bg-white border-r border-salon-border flex flex-col justify-between transition-transform duration-200 md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6">
          {/* Logo & Brand */}
          <div className="pb-5 border-b border-salon-border/80">
            <Link href="/" className="block group">
              <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block">
                AESTHETIC CLINIC CRM
              </span>
              <h2 className="font-extrabold text-xl tracking-tight text-salon-text mt-0.5 group-hover:text-salon-clay transition-colors">
                GlowLab Clinic
              </h2>
            </Link>
          </div>

          {/* Quick link to Public Booking */}
          <div className="mt-5 p-3.5 rounded-2xl bg-salon-subtle/60 border border-salon-border">
            <div className="text-[11px] text-salon-muted font-medium flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-salon-clay" />
              <span>09:00 - 20:00 WIB</span>
            </div>
            <Link
              href="/glowlab"
              target="_blank"
              className="mt-2 text-xs font-semibold text-salon-clay hover:text-salon-clayDark flex items-center gap-1 group"
            >
              <span>Buka Etalase Publik</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="mt-6 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-salon-clay text-white shadow-glow-teal'
                      : 'text-salon-muted hover:text-salon-text hover:bg-salon-subtle/80'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="pt-4 mt-4 border-t border-salon-border/80">
              <Link
                href="/"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-medium text-salon-muted hover:text-salon-text hover:bg-salon-subtle transition"
              >
                <Home className="w-4 h-4 text-salon-clay" />
                <span>Halaman Utama Portal</span>
              </Link>
            </div>
          </nav>
        </div>

        {/* User Profile in Sidebar footer */}
        <div className="p-5 border-t border-salon-border/80 bg-salon-subtle/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-salon-clayLight text-salon-clay font-bold flex items-center justify-center text-xs shadow-xs">
              A
            </div>
            <div className="truncate text-xs">
              <div className="font-bold text-salon-text truncate">dr. Alana Putri</div>
              <div className="text-[10px] text-salon-muted font-medium">Head Dermatologist / Owner</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Background Overlay for mobile menu */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-10">
        {children}
      </main>
    </div>
  );
}
