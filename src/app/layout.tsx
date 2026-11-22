import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AestheticCRM - Sistem Booking & CRM Klinik Estetika',
  description: 'Vertical CRM & Online Booking System untuk Klinik Kecantikan & Skincare Indonesia',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="antialiased min-h-screen bg-slate-50 text-slate-800">
        {children}
      </body>
    </html>
  );
}
