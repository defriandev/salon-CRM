'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { formatRupiah } from '@/lib/utils';
import { Clock, ArrowRight, Sparkles } from 'lucide-react';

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

  return (
    <div className="space-y-6">
      {/* Category Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-salon-border">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              selectedCategory === 'ALL'
                ? 'bg-salon-text text-white shadow-2xs'
                : 'bg-salon-card border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle/50'
            }`}
          >
            Semua ({services.length})
          </button>
          {categories.map((cat) => {
            const count = services.filter((s) => s.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-salon-text text-white shadow-2xs'
                    : 'bg-salon-card border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle/50'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        <div className="text-xs text-salon-muted flex items-center gap-1.5 self-start sm:self-center shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-salon-clay"></span>
          <span>{filteredServices.length} treatment tersedia</span>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredServices.map((service) => (
          <div
            key={service.id}
            className="p-5 rounded-2xl bg-salon-card border border-salon-border hover:border-salon-clay/50 transition flex flex-col justify-between shadow-xs group"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay bg-salon-clayLight/60 px-2 py-0.5 rounded-md">
                  {service.category}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-salon-muted font-medium">
                  <Clock className="w-3.5 h-3.5 text-salon-muted/70" />
                  {service.durationMinutes} menit
                </span>
              </div>

              <h3 className="font-serif font-bold text-base sm:text-lg text-salon-text group-hover:text-salon-clay transition-colors">
                {service.name}
              </h3>

              <p className="text-xs text-salon-muted mt-2 leading-relaxed">
                {service.description ||
                  'Perawatan eksklusif terstandarisasi untuk mengembalikan kilau alami dan kesehatan kulit Anda.'}
              </p>
            </div>

            <div className="mt-5 pt-3.5 border-t border-salon-border/60 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] text-salon-muted uppercase tracking-wider block">
                  Biaya Sesi
                </span>
                <span className="text-base font-serif font-bold text-salon-text">
                  {formatRupiah(service.price)}
                </span>
              </div>

              <Link
                href={`/book/${clinicSlug}?serviceId=${service.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-salon-clay hover:bg-salon-clayDark text-white text-xs font-semibold tracking-wide transition shadow-xs"
              >
                <span>Pilih Treatment</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
