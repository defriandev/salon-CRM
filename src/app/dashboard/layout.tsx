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
    <div className="min-h-screen bg-salon-bg flex flex-col md:flex-row text-salon-text">
      {/* Mobile Topbar */}
      <header className="md:hidden bg-salon-card border-b border-salon-border px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-salon-clay text-white flex items-center justify-center font-serif font-bold text-xs">
            GL
          </div>
          <span className="font-serif font-semibold text-sm tracking-tight text-salon-text">
            GlowLab CRM
          </span>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 rounded-lg text-salon-muted hover:text-salon-text hover:bg-salon-subtle"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar for Desktop & Mobile Overlay */}
      <aside
        className={`fixed md:sticky top-0 inset-y-0 left-0 z-50 w-60 bg-salon-card border-r border-salon-border flex flex-col justify-between transition-transform duration-200 md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5">
          {/* Logo & Brand */}
          <div className="pb-5 border-b border-salon-border">
            <Link href="/" className="block">
              <span className="text-[10px] uppercase tracking-widest font-semibold text-salon-clay block">
                Aesthetic & Salon CRM
              </span>
              <h2 className="font-serif text-lg font-semibold tracking-tight text-salon-text mt-0.5">
                GlowLab Clinic
              </h2>
            </Link>
          </div>

          {/* Quick link to Public Booking */}
          <div className="mt-4 p-3 rounded-xl bg-salon-subtle/50 border border-salon-border/60">
            <div className="text-[10px] text-salon-muted font-medium flex items-center gap-1">
              <Clock className="w-3 h-3 text-salon-clay" />
              <span>09:00 - 20:00 WIB</span>
            </div>
            <Link
              href="/book/glowlab"
              target="_blank"
              className="mt-2 text-xs font-medium text-salon-clay hover:text-salon-clayDark flex items-center gap-1 group"
            >
              <span>Buka Form Booking</span>
              <ArrowUpRight className="w-3 h-3 transition transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="mt-6 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                    isActive
                      ? 'bg-salon-clayLight/60 text-salon-clay font-semibold'
                      : 'text-salon-muted hover:text-salon-text hover:bg-salon-subtle/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="pt-3 mt-3 border-t border-salon-border/60">
              <Link
                href="/"
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-salon-muted hover:text-salon-text hover:bg-salon-subtle/60 transition"
              >
                <Home className="w-4 h-4 text-salon-clay" />
                <span>Halaman Utama</span>
              </Link>
            </div>
          </nav>
        </div>

        {/* User Profile in Sidebar footer */}
        <div className="p-4 border-t border-salon-border bg-salon-subtle/30">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-salon-clay/15 text-salon-clay font-serif font-bold flex items-center justify-center text-xs">
              A
            </div>
            <div className="truncate text-xs">
              <div className="font-medium text-salon-text truncate">dr. Alana Putri</div>
              <div className="text-[10px] text-salon-muted">Owner / Dokter</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Background Overlay for mobile menu */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-salon-text/20 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl">
        {children}
      </main>
    </div>
  );
}
