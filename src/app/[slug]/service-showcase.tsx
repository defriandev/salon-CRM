'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatRupiah } from '@/lib/utils';
import { Clock, ArrowRight, Sparkles, Droplets, Zap, ShieldCheck } from 'lucide-react';

interface ServiceItem {
  id: string;
  name: string;
  description?: string | null;
  category: string;
  durationMinutes: number;
  price: number;
}

interface Props {
  clinicSlug: string;
  services: ServiceItem[];
}

export default function ServiceShowcase({ clinicSlug, services }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const categories = Array.from(new Set(services.map((s) => s.category)));

  const filteredServices =
    selectedCategory === 'ALL'
      ? services
      : services.filter((s) => s.category === selectedCategory);

  const getCategoryIcon = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes('facial')) return <Droplets className="w-3.5 h-3.5" />;
    if (cat.includes('laser')) return <Zap className="w-3.5 h-3.5" />;
    if (cat.includes('peel')) return <ShieldCheck className="w-3.5 h-3.5" />;
    return <Sparkles className="w-3.5 h-3.5" />;
  };

  return (
    <div className="space-y-8">
      {/* Category Filter Pills (Matches Reference Pill Layout) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 flex items-center gap-1.5 whitespace-nowrap shadow-xs active:scale-95 ${
              selectedCategory === 'ALL'
                ? 'bg-salon-clay text-white shadow-glow-teal font-semibold scale-[1.02]'
                : 'bg-white/90 border border-salon-border text-salon-muted hover:text-salon-text hover:border-salon-clay/40 hover:bg-salon-subtle/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Semua Treatment ({services.length})</span>
          </button>

          {categories.map((cat) => {
            const count = services.filter((s) => s.category === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 flex items-center gap-1.5 whitespace-nowrap shadow-xs active:scale-95 ${
                  isSelected
                    ? 'bg-salon-clay text-white shadow-glow-teal font-semibold scale-[1.02]'
                    : 'bg-white/90 border border-salon-border text-salon-muted hover:text-salon-text hover:border-salon-clay/40 hover:bg-salon-subtle/50'
                }`}
              >
                {getCategoryIcon(cat)}
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full transition-colors ${isSelected ? 'bg-white/20 text-white' : 'bg-salon-subtle text-salon-muted'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-xs text-salon-muted flex items-center gap-2 self-start sm:self-center shrink-0 font-medium">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-salon-clay opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-salon-clay"></span>
          </span>
          <span>{filteredServices.length} treatment pilihan tersedia</span>
        </div>
      </div>

      {/* Services Grid with staggered entrance on filter change */}
      <div key={selectedCategory} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredServices.map((service, idx) => (
          <div
            key={service.id}
            style={{ animationDelay: `${idx * 80}ms` }}
            className="animate-fade-up p-6 sm:p-7 rounded-3xl bg-white border border-salon-border/90 hover:border-salon-clay/60 hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
          >
            {/* Ambient Top Glow on Hover */}
            <div className="absolute -top-6 -right-6 w-36 h-36 bg-gradient-to-br from-salon-clayLight/70 to-transparent rounded-full blur-2xl pointer-events-none group-hover:scale-150 transition-transform duration-700" />

            <div>
              {/* Badge & Duration */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold tracking-wide text-salon-clay bg-salon-clayLight/70 px-3 py-1 rounded-full border border-salon-clay/20 flex items-center gap-1 group-hover:bg-salon-clay group-hover:text-white transition-colors duration-300">
                  {getCategoryIcon(service.category)}
                  {service.category}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-salon-muted font-medium bg-salon-subtle/70 px-3 py-1 rounded-full border border-salon-border/50">
                  <Clock className="w-3.5 h-3.5 text-salon-clay" />
                  {service.durationMinutes} menit
                </span>
              </div>

              {/* Title */}
              <h3 className="text-lg sm:text-xl font-bold text-salon-text group-hover:text-salon-clay transition-colors duration-300 leading-snug">
                {service.name}
              </h3>

              {/* Description */}
              <p className="text-xs sm:text-sm text-salon-muted mt-2.5 leading-relaxed font-sans">
                {service.description ||
                  'Perawatan teruji klinis untuk merevitalisasi tekstur kulit dan memberikan hasil glowing alami tahan lama.'}
              </p>
            </div>

            {/* Price & Action Button */}
            <div className="mt-6 pt-4 border-t border-salon-border/70 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-salon-muted font-medium block">
                  Investasi Perawatan
                </span>
                <span className="text-lg sm:text-xl font-bold text-salon-text">
                  {formatRupiah(service.price)}
                </span>
              </div>

              <Link
                href={`/book/${clinicSlug}?serviceId=${service.id}`}
                className="btn-shine group/btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-salon-clay hover:bg-salon-clayDark text-white text-xs font-semibold tracking-wide transition-all shadow-glow-teal hover:shadow-glow-teal-lg transform hover:-translate-y-0.5 active:scale-95"
              >
                <span>Pilih Treatment</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
