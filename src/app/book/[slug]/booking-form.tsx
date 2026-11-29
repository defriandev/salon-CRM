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
  Info,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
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

  // SUCCESS / CONFIRMATION SCREEN (Fresh Luminous Receipt)
  if (bookingResult) {
    const waDirectUrl = `https://wa.me/${normalizeWaPhone(clinicWaNumber)}?text=${encodeURIComponent(
      `Halo ${clinicName}, saya sudah melakukan booking untuk "${selectedService?.name}" pada tanggal ${selectedDate} jam ${selectedTimeSlot} WIB atas nama ${patientName}. Mohon konfirmasinya ya kak. Terima kasih.`
    )}`;

    return (
      <div className="animate-scale-in bg-white rounded-3xl p-6 sm:p-10 border border-salon-border shadow-card-soft max-w-lg mx-auto text-center relative overflow-hidden">
        <div className="w-16 h-16 rounded-3xl bg-salon-clayLight text-salon-clay flex items-center justify-center mx-auto mb-4 shadow-glow-teal animate-bounce">
          <Check className="w-8 h-8 stroke-[2.5]" />
        </div>

        <span className="text-[11px] uppercase tracking-widest font-bold text-salon-clay">
          RESERVASI BERHASIL
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-salon-text mt-1">
          Terima Kasih, {patientName}
        </h2>
        <p className="text-xs sm:text-sm text-salon-muted mt-2 max-w-sm mx-auto leading-relaxed">
          Reservasi Anda telah kami terima dan saat ini berstatus{' '}
          <span className="font-bold text-salon-clay bg-salon-clayLight/60 px-2 py-0.5 rounded-full">
            PENDING
          </span>{' '}
          menunggu konfirmasi jadwal klinik.
        </p>

        {/* Minimalist Summary Receipt */}
        <div className="mt-6 p-5 rounded-2xl bg-salon-subtle/50 border border-salon-border text-left text-xs space-y-3">
          <div className="flex justify-between py-1 border-b border-salon-border/60">
            <span className="text-salon-muted">Perawatan</span>
            <span className="font-bold text-salon-text">{bookingResult.service?.name}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-salon-border/60">
            <span className="text-salon-muted">Terapis</span>
            <span className="font-semibold text-salon-text">{bookingResult.therapist?.name}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-salon-border/60">
            <span className="text-salon-muted">Jadwal</span>
            <span className="font-medium text-salon-text">
              {new Date(bookingResult.startAt).toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}{' '}
              &bull; {selectedTimeSlot} WIB
            </span>
          </div>
          <div className="flex justify-between items-center pt-1.5">
            <span className="text-salon-muted">Estimasi Biaya</span>
            <span className="text-base font-bold text-salon-clay">
              {formatRupiah(bookingResult.totalPrice)}
            </span>
          </div>
        </div>

        <p className="mt-4 text-[11px] text-salon-muted flex items-center justify-center gap-1.5">
          <MessageCircle className="w-3.5 h-3.5 text-salon-clay" />
          <span>Notifikasi terkirim ke WhatsApp <b>{bookingResult.patient?.waPhone}</b></span>
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <a
            href={waDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-salon-clay hover:bg-salon-clayDark text-white text-xs font-bold transition-all shadow-glow-teal"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Konfirmasi Cepat WhatsApp</span>
          </a>

          <button
            onClick={() => {
              setBookingResult(null);
              setSelectedTimeSlot('');
              setPatientName('');
              setPatientPhone('');
              setNotes('');
            }}
            className="py-3 px-5 rounded-full border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle text-xs font-semibold transition"
          >
            Selesai
          </button>
        </div>
      </div>
    );
  }

  // Calculate live booking progress (1-4 steps)
  const progressCount =
    (selectedServiceId ? 1 : 0) +
    (selectedTherapistId && selectedDate ? 1 : 0) +
    (selectedTimeSlot ? 1 : 0) +
    (patientName.trim() && patientPhone.trim().length >= 9 ? 1 : 0);
  const progressPercent = Math.round((progressCount / 4) * 100);

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Live Progress Bar */}
      <div className="animate-fade-up bg-white rounded-2xl p-4 border border-salon-border shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-salon-text">Kelengkapan Reservasi</span>
          <span className="text-salon-clay">{progressPercent}% selesai</span>
        </div>
        <div className="h-2 w-full bg-salon-subtle rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-salon-clay to-salon-mint rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* 1. PILIH LAYANAN */}
      <section className="animate-fade-up delay-100 bg-white rounded-3xl p-6 sm:p-8 border border-salon-border shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block mb-1">
              LANGKAH 1 DARI 4
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-salon-text">
              Pilih Layanan Perawatan
            </h2>
          </div>

          <span className="text-xs text-salon-muted hidden sm:inline font-medium">
            {filteredServices.length} pilihan treatment
          </span>
        </div>

        {/* Minimal Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all shadow-xs ${
              selectedCategory === 'ALL'
                ? 'bg-salon-clay text-white shadow-glow-teal font-semibold'
                : 'bg-salon-subtle/70 text-salon-muted hover:text-salon-text border border-salon-border/60'
            }`}
          >
            Semua ({services.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all shadow-xs ${
                selectedCategory === cat
                  ? 'bg-salon-clay text-white shadow-glow-teal font-semibold'
                  : 'bg-salon-subtle/70 text-salon-muted hover:text-salon-text border border-salon-border/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredServices.map((service) => {
            const isSelected = selectedServiceId === service.id;
            return (
              <div
                key={service.id}
                onClick={() => setSelectedServiceId(service.id)}
                className={`cursor-pointer p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between hover:-translate-y-0.5 active:scale-[0.99] ${
                  isSelected
                    ? 'border-salon-clay bg-salon-clayLight/40 ring-2 ring-salon-clay/30 shadow-xs'
                    : 'border-salon-border hover:border-salon-clay/40 hover:shadow-card-soft bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-salon-clay bg-salon-clayLight px-2.5 py-0.5 rounded-full">
                      {service.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-salon-muted font-medium">
                      <Clock className="w-3.5 h-3.5 text-salon-clay" />
                      {service.durationMinutes} menit
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-salon-text mt-1 leading-snug">
                    {service.name}
                  </h3>
                  {service.description && (
                    <p className="text-xs text-salon-muted mt-1.5 leading-relaxed line-clamp-2">
                      {service.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-salon-border/60 flex items-center justify-between text-xs">
                  <span className="text-salon-muted text-[11px]">Biaya Sesi</span>
                  <span className="font-bold text-sm text-salon-clay">
                    {formatRupiah(service.price)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. PILIH TERAPIS & TANGGAL */}
      <section className="animate-fade-up delay-200 bg-white rounded-3xl p-6 sm:p-8 border border-salon-border shadow-xs">
        <div className="mb-5">
          <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block mb-1">
            LANGKAH 2 DARI 4
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-salon-text">
            Pilih Terapis & Jadwal Kunjungan
          </h2>
        </div>

        {/* Therapist Selection */}
        <div className="mb-6">
          <label className="block text-xs font-bold text-salon-text mb-2.5">
            Pilih Tenaga Spesialis
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {therapists.map((therapist) => {
              const isSelected = selectedTherapistId === therapist.id;
              return (
                <div
                  key={therapist.id}
                  onClick={() => setSelectedTherapistId(therapist.id)}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all duration-300 flex items-center gap-3.5 hover:-translate-y-0.5 active:scale-[0.98] ${
                    isSelected
                      ? 'border-salon-clay bg-salon-clayLight/40 ring-2 ring-salon-clay/30 shadow-xs'
                      : 'border-salon-border hover:border-salon-clay/40 hover:shadow-card-soft bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-salon-clayLight to-salon-subtle border border-salon-clay/30 flex items-center justify-center font-bold text-xs text-salon-clay shrink-0">
                    {therapist.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-salon-text truncate">
                      {therapist.name}
                    </h4>
                    <p className="text-[11px] text-salon-clay font-medium truncate mt-0.5">
                      {therapist.specialty}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="animate-scale-in w-6 h-6 rounded-full bg-salon-clay text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Date Selector */}
        <div>
          <label className="block text-xs font-bold text-salon-text mb-2.5">
            Pilih Tanggal Reservasi
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                selectedDate === todayStr
                  ? 'bg-salon-clay text-white shadow-glow-teal font-semibold'
                  : 'bg-salon-subtle/80 text-salon-muted hover:text-salon-text border border-salon-border/60'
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
              className="px-4 py-2 rounded-full text-xs font-medium bg-salon-subtle/80 text-salon-muted hover:text-salon-text border border-salon-border/60 transition"
            >
              Besok
            </button>
            <input
              type="date"
              min={todayStr}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 border border-salon-border rounded-full text-xs font-medium text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
            />
          </div>
        </div>
      </section>

      {/* 3. PILIH JAM KUNJUNGAN */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-salon-border shadow-xs">
        <div className="mb-5">
          <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block mb-1">
            LANGKAH 3 DARI 4
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-salon-text">
            Pilih Jam Kunjungan Bebas Bentrok
          </h2>
          <p className="text-xs text-salon-muted mt-1">
            Slot dihitung otomatis berdasarkan durasi {selectedService?.durationMinutes || 60} menit.
          </p>
        </div>

        {loadingSlots ? (
          <div className="py-8 flex flex-col items-center justify-center text-salon-muted gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-salon-clay" />
            <span className="text-xs font-medium">Memeriksa ketersediaan jadwal terapis...</span>
          </div>
        ) : slotsError ? (
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{slotsError}</span>
          </div>
        ) : slots.length === 0 ? (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 text-xs text-center">
            Tidak ada slot waktu tersedia untuk tanggal dan terapis ini. Silakan pilih tanggal atau terapis lain.
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {slots.map((slot) => {
              const isSelected = selectedTimeSlot === slot.time;
              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={!slot.available}
                  onClick={() => setSelectedTimeSlot(slot.time)}
                  title={slot.reason}
                  className={`py-3 px-2 rounded-2xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                    isSelected
                      ? 'bg-salon-clay text-white shadow-glow-teal ring-2 ring-salon-clay/30 scale-105'
                      : slot.available
                      ? 'bg-salon-subtle/50 border border-salon-border text-salon-text hover:border-salon-clay hover:bg-salon-subtle'
                      : 'bg-slate-50 border border-slate-200/60 text-slate-400 cursor-not-allowed opacity-50'
                  }`}
                >
                  <span>{slot.time}</span>
                  <span className="text-[9px] font-normal">
                    {slot.available ? 'Tersedia' : 'Penuh'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. DATA PASIEN & KONFIRMASI */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-salon-border shadow-xs">
        <div className="mb-5">
          <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block mb-1">
            LANGKAH 4 DARI 4
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-salon-text">
            Data Pasien & Konfirmasi
          </h2>
          <p className="text-xs text-salon-muted mt-1">
            Konfirmasi jadwal dan link reminder akan dikirimkan otomatis ke WhatsApp Anda.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-salon-text mb-1.5">
              Nama Lengkap Pasien *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-salon-muted absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Contoh: Jessica Anggraini"
                className="w-full pl-11 pr-4 py-2.5 rounded-full border border-salon-border text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-salon-text mb-1.5">
              Nomor WhatsApp Aktif *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-salon-muted absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="Contoh: 08123456789 atau 628123456789"
                className="w-full pl-11 pr-4 py-2.5 rounded-full border border-salon-border text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-salon-text mb-1.5">
              Catatan Khusus / Keluhan Kulit (Opsional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Kulit sedang sensitif dan kemerahan, ada alergi alkohol"
              className="w-full px-4 py-2.5 rounded-2xl border border-salon-border text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
            />
          </div>
        </div>

        {/* Error Alert */}
        {submitError && (
          <div className="mt-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Order Summary & Submit Button */}
        <div className="mt-6 pt-5 border-t border-salon-border/70 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="text-[11px] text-salon-muted block font-medium">Total Estimasi</span>
            <span className="text-xl font-bold text-salon-clay">
              {selectedService ? formatRupiah(selectedService.price) : 'Rp 0'}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || !selectedTimeSlot}
            className={`group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-xs font-bold tracking-wide transition-all active:scale-95 ${
              submitting || !selectedTimeSlot
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'btn-shine bg-salon-clay hover:bg-salon-clayDark text-white shadow-glow-teal hover:shadow-glow-teal-lg transform hover:-translate-y-0.5'
            }`}
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memproses Reservasi...</span>
              </>
            ) : (
              <>
                <span>Kirim Reservasi Sekarang</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </>
            )}
          </button>
        </div>
      </section>
    </form>
  );
}
