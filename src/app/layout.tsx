import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'GlowLab Aesthetic - Luminous Skincare & Aesthetic Clinic',
  description: 'Perawatan Kulit Presisi & Estetika Holistik untuk Mengembalikan Kilau Sehat Alami Anda.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className="antialiased min-h-screen bg-salon-bg text-salon-text">
        {children}
      </body>
    </html>
  );
}
