'use client';

import React, { useState, useEffect } from 'react';
import { formatRupiah } from '@/lib/utils';
import {
  Clock,
  Phone,
  Check,
  FileText,
  X,
  Loader2,
  Calendar as CalendarIcon,
  Sparkles,
  User,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface BookingItem {
  id: string;
  startAt: string;
  endAt: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  totalPrice: number;
  notes?: string | null;
  patient: {
    id: string;
    name: string;
    waPhone: string;
    skinType?: string | null;
    allergies?: string | null;
  };
  service: {
    id: string;
    name: string;
    category: string;
    durationMinutes: number;
    price: number;
  };
  therapist: {
    id: string;
    name: string;
  };
  treatmentRecord?: {
    id: string;
    skinCondition: string;
    productsUsed: string;
    nextVisitDays: number;
  } | null;
}

export default function JadwalPage() {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Modal Treatment Record state
  const [activeModalBooking, setActiveModalBooking] = useState<BookingItem | null>(null);
  const [skinCondition, setSkinCondition] = useState<string>('');
  const [productsUsed, setProductsUsed] = useState<string>('');
  const [nextVisitDays, setNextVisitDays] = useState<number>(30);
  const [modalSubmitting, setModalSubmitting] = useState<boolean>(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedDate) params.append('date', selectedDate);
      if (selectedStatus && selectedStatus !== 'ALL') params.append('status', selectedStatus);

      const res = await fetch(`/api/bookings?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setBookings(data.bookings || []);
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [selectedDate, selectedStatus]);

  const handleQuickStatusChange = async (bookingId: string, newStatus: 'CONFIRMED' | 'CANCELLED') => {
    setActionLoading(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        await fetchBookings();
      }
    } catch (err) {
      console.error('Error changing status:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleOpenCompleteModal = (booking: BookingItem) => {
    setActiveModalBooking(booking);
    setSkinCondition(
      booking.treatmentRecord?.skinCondition ||
      'Pori bersih, kemerahan mereda, hidrasi kulit meningkat optimal.'
    );
    setProductsUsed(
      booking.treatmentRecord?.productsUsed ||
      'Serum Hyaluronic Acid 2%, Calming Centella Gel Mask, Sunscreen Physical SPF 50'
    );
    setNextVisitDays(booking.treatmentRecord?.nextVisitDays || 30);
  };

  const handleSubmitCompleteTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalBooking) return;

    setModalSubmitting(true);
    try {
      const res = await fetch(`/api/bookings/${activeModalBooking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'COMPLETED',
          treatmentRecord: {
            skinCondition,
            productsUsed,
            nextVisitDays: Number(nextVisitDays),
          },
        }),
      });

      if (res.ok) {
        setActiveModalBooking(null);
        await fetchBookings();
      }
    } catch (err) {
      console.error('Error completing treatment:', err);
    } finally {
      setModalSubmitting(false);
    }
  };

  const totalCount = bookings.length;
  const pendingCount = bookings.filter((b) => b.status === 'PENDING').length;
  const confirmedCount = bookings.filter((b) => b.status === 'CONFIRMED').length;
  const completedCount = bookings.filter((b) => b.status === 'COMPLETED').length;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block">
            MANAJEMEN JADWAL
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-salon-text tracking-tight mt-0.5">
            Jadwal Reservasi Pasien
          </h1>
        </div>

        {/* Date Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedDate(todayStr)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all active:scale-95 ${
              selectedDate === todayStr
                ? 'bg-salon-clay text-white shadow-glow-teal'
                : 'bg-white border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle/60'
            }`}
          >
            Hari Ini
          </button>
          <button
            onClick={() => {
              const d = new Date();
              d.setDate(d.getDate() + 1);
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-white border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle/60 transition-all active:scale-95"
          >
            Besok
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 border border-salon-border rounded-full text-xs font-semibold text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
          />
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-salon-border shadow-xs hover:shadow-card-soft transition-all flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-salon-muted">Total Treatment</span>
            <div className="text-2xl font-extrabold text-salon-text mt-1">{totalCount}</div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-salon-subtle text-salon-text flex items-center justify-center shrink-0">
            <CalendarIcon className="w-5 h-5 text-salon-clay" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-salon-border shadow-xs hover:shadow-card-soft transition-all flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-amber-700">Perlu Konfirmasi</span>
            <div className="text-2xl font-extrabold text-amber-600 mt-1">{pendingCount}</div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-salon-border shadow-xs hover:shadow-card-soft transition-all flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-emerald-700">Terkonfirmasi</span>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">{confirmedCount}</div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-salon-border shadow-xs hover:shadow-card-soft transition-all flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-salon-clay">Selesai Dirawat</span>
            <div className="text-2xl font-extrabold text-salon-clay mt-1">{completedCount}</div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-salon-clayLight text-salon-clay flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Pill Status Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { label: 'Semua Status', value: 'ALL' },
          { label: 'Pending', value: 'PENDING' },
          { label: 'Confirmed', value: 'CONFIRMED' },
          { label: 'Completed', value: 'COMPLETED' },
          { label: 'Cancelled', value: 'CANCELLED' },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setSelectedStatus(tab.value)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap active:scale-95 ${
              selectedStatus === tab.value
                ? 'bg-salon-text text-white shadow-xs'
                : 'bg-white border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="bg-white rounded-3xl border border-salon-border shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-salon-muted text-xs flex flex-col items-center justify-center gap-2.5">
            <Loader2 className="w-6 h-6 animate-spin text-salon-clay" />
            <span className="font-medium">Memuat jadwal antrean...</span>
          </div>
        ) : bookings.length === 0 ? (
          <div className="py-16 text-center text-salon-muted">
            <div className="w-12 h-12 rounded-2xl bg-salon-subtle text-salon-clay flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-salon-text">Tidak ada jadwal pada tanggal ini</p>
            <p className="text-xs text-salon-muted mt-1">
              Silakan pilih tanggal lain atau buka formulir booking online.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-salon-border/70">
            {bookings.map((booking) => {
              const start = new Date(booking.startAt);
              const end = new Date(booking.endAt);
              const timeString = `${String(start.getHours()).padStart(2, '0')}:${String(
                start.getMinutes()
              ).padStart(2, '0')} - ${String(end.getHours()).padStart(2, '0')}:${String(
                end.getMinutes()
              ).padStart(2, '0')}`;

              return (
                <div
                  key={booking.id}
                  className="p-5 sm:p-6 hover:bg-salon-subtle/25 transition-colors flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
                >
                  {/* Left: Time & Info */}
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="px-3.5 py-2.5 bg-salon-subtle border border-salon-border rounded-2xl text-center shrink-0 min-w-[100px]">
                      <span className="block text-[9px] uppercase tracking-widest font-bold text-salon-clay">
                        JAM SESI
                      </span>
                      <span className="text-xs font-extrabold text-salon-text mt-0.5 block">
                        {timeString}
                      </span>
                    </div>

                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-bold text-salon-text text-base">
                          {booking.patient.name}
                        </h3>

                        {/* Status Pill */}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                            booking.status === 'PENDING'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : booking.status === 'CONFIRMED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : booking.status === 'COMPLETED'
                              ? 'bg-salon-clayLight text-salon-clay border border-salon-clay/30'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      {/* Structured Metadata Chips */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-salon-muted">
                        <span className="inline-flex items-center gap-1.5 font-medium text-salon-text">
                          <Phone className="w-3.5 h-3.5 text-salon-clay" />
                          {booking.patient.waPhone}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-salon-clay bg-salon-clayLight/60 px-2.5 py-0.5 rounded-full">
                          {booking.service.name} ({booking.service.durationMinutes} mnt)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-salon-muted" />
                          {booking.therapist.name}
                        </span>
                        <span className="font-bold text-salon-text">
                          {formatRupiah(booking.totalPrice)}
                        </span>
                      </div>

                      {booking.notes && (
                        <p className="text-xs text-salon-muted bg-salon-subtle/50 px-3 py-1.5 rounded-xl border border-salon-border/50 inline-block">
                          <span className="font-semibold text-salon-text">Catatan:</span> &ldquo;{booking.notes}&rdquo;
                        </p>
                      )}

                      {/* Snippet Rekam Medis */}
                      {booking.status === 'COMPLETED' && booking.treatmentRecord && (
                        <div className="mt-2 text-xs bg-salon-subtle/60 p-3.5 rounded-2xl border border-salon-border/70 text-salon-muted space-y-1">
                          <div>
                            <strong className="text-salon-text">Hasil:</strong> {booking.treatmentRecord.skinCondition}
                          </div>
                          <div>
                            <strong className="text-salon-text">Produk:</strong> {booking.treatmentRecord.productsUsed}
                          </div>
                          <div className="text-[11px] text-salon-clay font-semibold pt-0.5">
                            Follow-Up WA Dijadwalkan: +{booking.treatmentRecord.nextVisitDays} hari
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 self-end lg:self-center shrink-0">
                    {booking.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleQuickStatusChange(booking.id, 'CONFIRMED')}
                          disabled={actionLoading === booking.id}
                          className="btn-shine px-4 py-2 bg-salon-text hover:bg-slate-800 text-white rounded-full text-xs font-semibold transition flex items-center gap-1.5 shadow-xs active:scale-95"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Konfirmasi
                        </button>
                        <button
                          onClick={() => handleQuickStatusChange(booking.id, 'CANCELLED')}
                          disabled={actionLoading === booking.id}
                          className="px-3.5 py-2 rounded-full text-xs font-medium text-salon-muted hover:text-rose-600 hover:bg-rose-50 transition"
                        >
                          Batalkan
                        </button>
                      </>
                    )}

                    {booking.status === 'CONFIRMED' && (
                      <>
                        <button
                          onClick={() => handleOpenCompleteModal(booking)}
                          className="btn-shine px-4 py-2 bg-salon-clay hover:bg-salon-clayDark text-white rounded-full text-xs font-semibold transition flex items-center gap-1.5 shadow-glow-teal active:scale-95"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Selesai & Catat Rekam Medis
                        </button>
                        <button
                          onClick={() => handleQuickStatusChange(booking.id, 'CANCELLED')}
                          disabled={actionLoading === booking.id}
                          className="px-3.5 py-2 rounded-full text-xs font-medium text-salon-muted hover:text-rose-600 hover:bg-rose-50 transition"
                        >
                          Batalkan
                        </button>
                      </>
                    )}

                    {booking.status === 'COMPLETED' && (
                      <button
                        onClick={() => handleOpenCompleteModal(booking)}
                        className="px-4 py-2 rounded-full border border-salon-border text-xs font-semibold text-salon-text hover:bg-salon-subtle transition flex items-center gap-1.5 active:scale-95"
                      >
                        <FileText className="w-3.5 h-3.5 text-salon-clay" />
                        Edit Rekam Medis
                      </button>
                    )}

                    {booking.status === 'CANCELLED' && (
                      <span className="text-xs font-medium text-salon-muted/60 px-3 py-1.5 bg-slate-50 rounded-full">
                        Dibatalkan
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* TREATMENT RECORD MODAL */}
      {activeModalBooking && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="animate-scale-in bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-salon-border shadow-xl">
            <div className="flex items-start justify-between pb-4 border-b border-salon-border">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay">
                  REKAM MEDIS PASCA PERAWATAN
                </span>
                <h3 className="text-lg font-bold text-salon-text mt-0.5">
                  {activeModalBooking.patient.name} &bull; {activeModalBooking.service.name}
                </h3>
              </div>
              <button
                onClick={() => setActiveModalBooking(null)}
                className="p-1.5 rounded-full text-salon-muted hover:text-salon-text hover:bg-salon-subtle transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitCompleteTreatment} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-salon-text mb-1.5">
                  Kondisi Kulit Pasca Treatment *
                </label>
                <textarea
                  required
                  rows={2}
                  value={skinCondition}
                  onChange={(e) => setSkinCondition(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-salon-border rounded-2xl text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-salon-text mb-1.5">
                  Produk / Serum yang Digunakan *
                </label>
                <textarea
                  required
                  rows={2}
                  value={productsUsed}
                  onChange={(e) => setProductsUsed(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-salon-border rounded-2xl text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-salon-text mb-1.5">
                  Saran Re-treatment / Follow-Up (Hari)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={7}
                    max={180}
                    required
                    value={nextVisitDays}
                    onChange={(e) => setNextVisitDays(Number(e.target.value))}
                    className="w-20 px-3 py-2 border border-salon-border rounded-2xl text-xs font-bold text-salon-text bg-white text-center focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                  />
                  <span className="text-xs text-salon-muted">
                    WhatsApp follow-up otomatis dijadwalkan pada <strong className="text-salon-clay">+{nextVisitDays} hari</strong>.
                  </span>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-salon-border">
                <button
                  type="button"
                  onClick={() => setActiveModalBooking(null)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-salon-muted hover:text-salon-text hover:bg-salon-subtle transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="btn-shine px-5 py-2.5 rounded-full text-xs font-bold bg-salon-clay hover:bg-salon-clayDark text-white transition flex items-center gap-1.5 shadow-glow-teal active:scale-95"
                >
                  {modalSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Selesaikan & Jadwalkan Follow-Up
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
