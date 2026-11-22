'use client';

import React, { useState, useEffect } from 'react';
import { formatRupiah, normalizeWaPhone } from '@/lib/utils';
import {
  Clock,
  User,
  Phone,
  Check,
  Loader2,
  Calendar,
  MessageCircle,
  AlertCircle,
  ArrowRight,
  Info
} from 'lucide-react';

interface ServiceItem {
  id: string;
  name: string;
  description?: string | null;
  category: string;
  durationMinutes: number;
  price: number;
}

interface TherapistItem {
  id: string;
  name: string;
  specialty: string;
  workDays: string[];
}

interface Props {
  clinicId: string;
  clinicSlug: string;
  clinicName: string;
  clinicWaNumber: string;
  initialServiceId?: string;
  services: ServiceItem[];
  therapists: TherapistItem[];
}

interface SlotItem {
  time: string;
  available: boolean;
  reason?: string;
}

export default function BookingForm({
  clinicId,
  clinicSlug,
  clinicName,
  clinicWaNumber,
  initialServiceId,
  services,
  therapists,
}: Props) {
  // Check if initialServiceId is provided and valid
  const preselectedService = initialServiceId
    ? services.find((s) => s.id === initialServiceId)
    : undefined;

  const [selectedCategory, setSelectedCategory] = useState<string>(
    preselectedService ? preselectedService.category : 'ALL'
  );
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    preselectedService ? preselectedService.id : services[0]?.id || ''
  );
  const [selectedTherapistId, setSelectedTherapistId] = useState<string>(therapists[0]?.id || '');

  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');

  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);

  const [patientName, setPatientName] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [bookingResult, setBookingResult] = useState<any | null>(null);

  const categories = Array.from(new Set(services.map((s) => s.category)));

  const filteredServices =
    selectedCategory === 'ALL'
      ? services
      : services.filter((s) => s.category === selectedCategory);

  const selectedService = services.find((s) => s.id === selectedServiceId);
  const selectedTherapist = therapists.find((t) => t.id === selectedTherapistId);

  // Fetch slots on change
  useEffect(() => {
    if (!selectedServiceId || !selectedTherapistId || !selectedDate) return;

    let isMounted = true;
    async function fetchAvailability() {
      setLoadingSlots(true);
      setSlotsError(null);
      setSelectedTimeSlot('');

      try {
        const query = new URLSearchParams({
          clinicSlug,
          serviceId: selectedServiceId,
          therapistId: selectedTherapistId,
          date: selectedDate,
        });

        const res = await fetch(`/api/availability?${query.toString()}`);
        const data = await res.json();

        if (!isMounted) return;

        if (!res.ok) {
          setSlotsError(data.error || 'Gagal memuat slot jam');
          setSlots([]);
        } else if (!data.isWorkingDay) {
          setSlotsError(data.message || 'Terapis tidak bertugas di hari ini.');
          setSlots([]);
        } else {
          setSlots(data.slots || []);
        }
      } catch (err) {
        if (isMounted) {
          setSlotsError('Koneksi terganggu saat memuat jadwal.');
          setSlots([]);
        }
      } finally {
        if (isMounted) setLoadingSlots(false);
      }
    }

    fetchAvailability();

    return () => {
      isMounted = false;
    };
  }, [selectedServiceId, selectedTherapistId, selectedDate, clinicSlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!patientName.trim()) {
      setSubmitError('Mohon isi nama lengkap Anda');
      return;
    }
    if (!patientPhone.trim() || patientPhone.trim().length < 9) {
      setSubmitError('Nomor WhatsApp tidak valid (minimal 9 digit)');
      return;
    }
    if (!selectedTimeSlot) {
      setSubmitError('Silakan pilih salah satu jam kunjungan yang tersedia');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clinicSlug,
          serviceId: selectedServiceId,
          therapistId: selectedTherapistId,
          date: selectedDate,
          timeSlot: selectedTimeSlot,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim(),
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setSubmitError(data.error || 'Gagal mengirim reservasi');
      } else {
        setBookingResult(data.booking);
      }
    } catch (err) {
      setSubmitError('Terjadi kesalahan jaringan. Silakan coba kembali.');
    } finally {
      setSubmitting(false);
    }
  };

  // SUCCESS / CONFIRMATION SCREEN (Minimalist Salon Receipt)
  if (bookingResult) {
    const waDirectUrl = `https://wa.me/${normalizeWaPhone(clinicWaNumber)}?text=${encodeURIComponent(
      `Halo ${clinicName}, saya sudah melakukan booking untuk "${selectedService?.name}" pada tanggal ${selectedDate} jam ${selectedTimeSlot} WIB atas nama ${patientName}. Mohon konfirmasinya ya kak. Terima kasih.`
    )}`;

    return (
      <div className="bg-salon-card rounded-2xl p-6 sm:p-10 border border-salon-border shadow-xs max-w-lg mx-auto text-center">
        <div className="w-12 h-12 rounded-full bg-salon-clayLight text-salon-clay flex items-center justify-center mx-auto mb-4">
          <Check className="w-6 h-6 stroke-[2.5]" />
        </div>

        <span className="text-[11px] uppercase tracking-wider font-semibold text-salon-clay">
          Reservasi Terkirim
        </span>
        <h2 className="text-2xl font-serif text-salon-text mt-1">Terima Kasih, {patientName}</h2>
        <p className="text-xs text-salon-muted mt-2 max-w-sm mx-auto">
          Reservasi Anda telah kami terima dan saat ini berstatus <span className="font-semibold text-salon-text">PENDING</span> menunggu konfirmasi klinik.
        </p>

        {/* Minimalist Summary Receipt */}
        <div className="mt-6 p-5 rounded-xl bg-salon-subtle/50 border border-salon-border/70 text-left text-xs space-y-2.5">
          <div className="flex justify-between py-1 border-b border-salon-border/60">
            <span className="text-salon-muted">Perawatan</span>
            <span className="font-semibold text-salon-text">{bookingResult.service?.name}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-salon-border/60">
            <span className="text-salon-muted">Terapis</span>
            <span className="font-medium text-salon-text">{bookingResult.therapist?.name}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-salon-border/60">
            <span className="text-salon-muted">Jadwal</span>
            <span className="font-medium text-salon-text">
              {new Date(bookingResult.startAt).toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })} &bull; {selectedTimeSlot} WIB
            </span>
          </div>
          <div className="flex justify-between items-center pt-1.5">
            <span className="text-salon-muted">Estimasi Biaya</span>
            <span className="text-sm font-semibold text-salon-clay">
              {formatRupiah(bookingResult.totalPrice)}
            </span>
          </div>
        </div>

        <p className="mt-4 text-[11px] text-salon-muted">
          Pemberitahuan telah dijadwalkan ke WhatsApp <span className="underline">{bookingResult.patient?.waPhone}</span>.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <a
            href={waDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-salon-text hover:bg-black text-white text-xs font-semibold transition"
          >
            <MessageCircle className="w-4 h-4" />
            Konfirmasi Cepat via WhatsApp
          </a>

          <button
            onClick={() => {
              setBookingResult(null);
              setSelectedTimeSlot('');
              setPatientName('');
              setPatientPhone('');
              setNotes('');
            }}
            className="py-3 px-4 rounded-xl border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle/50 text-xs font-semibold transition"
          >
            Selesai
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. PILIH LAYANAN */}
      <section className="bg-salon-card rounded-2xl p-5 sm:p-7 border border-salon-border shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay">
              Langkah 1
            </span>
            <h2 className="text-base sm:text-lg font-serif text-salon-text">
              Pilih Layanan Perawatan
            </h2>
          </div>

          <span className="text-xs text-salon-muted hidden sm:inline">
            {filteredServices.length} pilihan treatment
          </span>
        </div>

        {/* Minimal Category Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-2 mb-4 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              selectedCategory === 'ALL'
                ? 'bg-salon-text text-white'
                : 'bg-salon-subtle/80 text-salon-muted hover:text-salon-text'
            }`}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-salon-text text-white'
                  : 'bg-salon-subtle/80 text-salon-muted hover:text-salon-text'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredServices.map((service) => {
            const isSelected = selectedServiceId === service.id;
            return (
              <div
                key={service.id}
                onClick={() => setSelectedServiceId(service.id)}
                className={`cursor-pointer p-4 rounded-xl border transition flex flex-col justify-between ${
                  isSelected
                    ? 'border-salon-clay bg-salon-clayLight/40 ring-1 ring-salon-clay/30'
                    : 'border-salon-border hover:border-salon-sand bg-salon-card'
                }`}
              >
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-medium text-salon-clay">
                    {service.category}
                  </span>
                  <h3 className="font-serif text-sm font-semibold text-salon-text mt-1 leading-snug">
                    {service.name}
                  </h3>
                  {service.description && (
                    <p className="text-[11px] text-salon-muted mt-1 leading-relaxed line-clamp-2">
                      {service.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-2.5 border-t border-salon-border/60 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-salon-muted">
                    <Clock className="w-3.5 h-3.5 text-salon-muted/70" />
                    {service.durationMinutes} menit
                  </span>
                  <span className="font-semibold text-salon-clay">
                    {formatRupiah(service.price)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. PILIH TERAPIS & TANGGAL */}
      <section className="bg-salon-card rounded-2xl p-5 sm:p-7 border border-salon-border shadow-xs">
        <div className="mb-4">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay">
            Langkah 2
          </span>
          <h2 className="text-base sm:text-lg font-serif text-salon-text">
            Pilih Terapis & Jadwal
          </h2>
        </div>

        {/* Therapist Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          {therapists.map((therapist) => {
            const isSelected = selectedTherapistId === therapist.id;
            return (
              <div
                key={therapist.id}
                onClick={() => setSelectedTherapistId(therapist.id)}
                className={`cursor-pointer p-3.5 rounded-xl border transition flex items-center gap-3 ${
                  isSelected
                    ? 'border-salon-clay bg-salon-clayLight/40 ring-1 ring-salon-clay/30'
                    : 'border-salon-border hover:border-salon-sand bg-salon-card'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-salon-subtle border border-salon-border flex items-center justify-center font-serif text-xs font-semibold text-salon-clay shrink-0">
                  {therapist.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-serif text-xs font-semibold text-salon-text truncate">
                    {therapist.name}
                  </h4>
                  <p className="text-[11px] text-salon-muted truncate mt-0.5">
                    {therapist.specialty}
                  </p>
                </div>
                {isSelected && (
                  <Check className="w-4 h-4 text-salon-clay shrink-0 stroke-[2.5]" />
                )}
              </div>
            );
          })}
        </div>

        {/* Date Selector */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-salon-muted mb-2">
            Pilih Tanggal
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                selectedDate === todayStr
                  ? 'bg-salon-text text-white'
                  : 'bg-salon-subtle/80 text-salon-muted hover:text-salon-text'
              }`}
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={() => {
                const d = new Date();
                d.setDate(d.getDate() + 1);
                setSelectedDate(d.toISOString().split('T')[0]);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-salon-subtle/80 text-salon-muted hover:text-salon-text transition"
            >
              Besok
            </button>
            <input
              type="date"
              min={todayStr}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 border border-salon-border rounded-lg text-xs font-medium text-salon-text bg-salon-card focus:outline-none focus:border-salon-clay"
            />
          </div>
        </div>
      </section>

      {/* 3. PILIH JAM KUNJUNGAN (ANTI-BENTROK) */}
      <section className="bg-salon-card rounded-2xl p-5 sm:p-7 border border-salon-border shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay">
              Langkah 3
            </span>
            <h2 className="text-base sm:text-lg font-serif text-salon-text">
              Pilih Waktu Kunjungan
            </h2>
          </div>

          <div className="text-[11px] text-salon-muted flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-salon-card border border-salon-clay"></span>
              Tersedia
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-salon-subtle border border-salon-border"></span>
              Terisi
            </span>
          </div>
        </div>

        {loadingSlots && (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-salon-muted">
            <Loader2 className="w-4 h-4 animate-spin text-salon-clay" />
            <span>Memeriksa ketersediaan jam...</span>
          </div>
        )}

        {!loadingSlots && slotsError && (
          <div className="p-3.5 rounded-xl bg-salon-subtle text-salon-muted text-xs flex items-center gap-2 border border-salon-border">
            <Info className="w-4 h-4 shrink-0 text-salon-clay" />
            <span>{slotsError}</span>
          </div>
        )}

        {!loadingSlots && !slotsError && (
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {slots.map((slot) => {
              const isSelected = selectedTimeSlot === slot.time;
              if (!slot.available) {
                return (
                  <div
                    key={slot.time}
                    title={slot.reason || 'Tidak tersedia'}
                    className="p-2 rounded-lg bg-salon-subtle/60 text-salon-muted/40 text-center text-xs font-medium select-none cursor-not-allowed border border-transparent line-through"
                  >
                    {slot.time}
                  </div>
                );
              }

              return (
                <button
                  key={slot.time}
                  type="button"
                  onClick={() => setSelectedTimeSlot(slot.time)}
                  className={`p-2 rounded-lg text-xs font-medium transition border ${
                    isSelected
                      ? 'bg-salon-clay text-white border-salon-clay shadow-xs'
                      : 'bg-salon-card text-salon-text border-salon-border hover:border-salon-clay'
                  }`}
                >
                  {slot.time}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. DATA PASIEN */}
      <section className="bg-salon-card rounded-2xl p-5 sm:p-7 border border-salon-border shadow-xs">
        <div className="mb-4">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay">
            Langkah 4
          </span>
          <h2 className="text-base sm:text-lg font-serif text-salon-text">
            Data Kontak Pasien
          </h2>
          <p className="text-xs text-salon-muted mt-0.5">
            Cukup cantumkan nama & nomor WhatsApp tanpa perlu membuat akun
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-salon-muted mb-1">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              placeholder="Nama Anda"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-salon-border text-xs text-salon-text bg-salon-card focus:outline-none focus:border-salon-clay"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-salon-muted mb-1">
              Nomor WhatsApp *
            </label>
            <input
              type="tel"
              required
              placeholder="0812xxxxxxxx"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-salon-border text-xs text-salon-text bg-salon-card focus:outline-none focus:border-salon-clay"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-salon-muted mb-1">
              Catatan / Keluhan Khusus (Opsional)
            </label>
            <input
              type="text"
              placeholder="Misal: Kulit sensitif pada bahan tertentu..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-salon-border text-xs text-salon-text bg-salon-card focus:outline-none focus:border-salon-clay"
            />
          </div>
        </div>
      </section>

      {/* ERROR NOTICE */}
      {submitError && (
        <div className="p-3.5 rounded-xl bg-salon-clayLight text-salon-clayDark text-xs flex items-center gap-2 border border-salon-clay/30">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* SUMMARY BAR & SUBMIT BUTTON */}
      <div className="p-5 sm:p-6 rounded-2xl bg-salon-text text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-[10px] uppercase tracking-wider font-medium text-salon-clayLight">
            Total Perawatan
          </span>
          <div className="text-xl font-serif font-bold text-white mt-0.5">
            {selectedService ? formatRupiah(selectedService.price) : 'Rp 0'}
          </div>
          <p className="text-[11px] text-white/70 mt-0.5">
            {selectedService?.name || 'Pilih Treatment'} &bull; {selectedTimeSlot ? `${selectedTimeSlot} WIB` : 'Pilih Jam'}
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting || !selectedTimeSlot}
          className={`w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-semibold tracking-wide transition flex items-center justify-center gap-2 ${
            submitting || !selectedTimeSlot
              ? 'bg-white/10 text-white/40 cursor-not-allowed'
              : 'bg-salon-clay hover:bg-salon-clayDark text-white active:scale-98'
          }`}
        >
          {submitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Menyimpan Reservasi...
            </>
          ) : (
            <>
              Konfirmasi Reservasi
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
