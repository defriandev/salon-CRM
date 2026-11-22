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
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay">
            Manajemen Jadwal
          </span>
          <h1 className="text-xl sm:text-2xl font-serif text-salon-text mt-0.5">
            Jadwal Reservasi Pasien
          </h1>
        </div>

        {/* Date Filter Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSelectedDate(todayStr)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              selectedDate === todayStr
                ? 'bg-salon-text text-white'
                : 'bg-salon-card border border-salon-border text-salon-muted hover:text-salon-text'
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
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-salon-card border border-salon-border text-salon-muted hover:text-salon-text transition"
          >
            Besok
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-2.5 py-1.5 border border-salon-border rounded-lg text-xs font-medium text-salon-text bg-salon-card focus:outline-none focus:border-salon-clay"
          />
        </div>
      </div>

      {/* Minimal Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 bg-salon-card rounded-xl border border-salon-border">
          <span className="text-[11px] text-salon-muted">Total Treatment</span>
          <div className="text-xl font-serif font-bold text-salon-text mt-0.5">{totalCount}</div>
        </div>
        <div className="p-4 bg-salon-card rounded-xl border border-salon-border">
          <span className="text-[11px] text-[#916B36]">Perlu Konfirmasi</span>
          <div className="text-xl font-serif font-bold text-[#916B36] mt-0.5">{pendingCount}</div>
        </div>
        <div className="p-4 bg-salon-card rounded-xl border border-salon-border">
          <span className="text-[11px] text-salon-sage">Terkonfirmasi</span>
          <div className="text-xl font-serif font-bold text-salon-sage mt-0.5">{confirmedCount}</div>
        </div>
        <div className="p-4 bg-salon-card rounded-xl border border-salon-border">
          <span className="text-[11px] text-salon-clay">Selesai Dirawat</span>
          <div className="text-xl font-serif font-bold text-salon-clay mt-0.5">{completedCount}</div>
        </div>
      </div>

      {/* Minimal Status Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-salon-border">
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
            className={`px-3 py-2 text-xs font-medium transition border-b-2 -mb-[1px] whitespace-nowrap ${
              selectedStatus === tab.value
                ? 'border-salon-clay text-salon-clay font-semibold'
                : 'border-transparent text-salon-muted hover:text-salon-text'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="bg-salon-card rounded-2xl border border-salon-border overflow-hidden">
        {loading ? (
          <div className="py-14 text-center text-salon-muted text-xs flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-salon-clay" />
            <span>Memuat jadwal antrean...</span>
          </div>
        ) : bookings.length === 0 ? (
          <div className="py-14 text-center text-salon-muted">
            <Clock className="w-8 h-8 mx-auto text-salon-sand mb-2" />
            <p className="text-xs font-medium text-salon-text">Tidak ada jadwal pada tanggal ini</p>
            <p className="text-[11px] text-salon-muted mt-0.5">
              Silakan pilih tanggal lain atau buka formulir booking online.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-salon-border/60">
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
                  className="p-4 sm:p-5 hover:bg-salon-subtle/30 transition flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
                >
                  {/* Left: Time & Info */}
                  <div className="flex items-start gap-4 flex-1">
                    <div className="px-3 py-2 bg-salon-subtle/80 border border-salon-border rounded-xl text-center shrink-0 min-w-[85px]">
                      <span className="block text-[9px] uppercase tracking-wider font-semibold text-salon-muted">
                        JAM
                      </span>
                      <span className="text-xs font-semibold text-salon-text">{timeString}</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-serif font-bold text-salon-text text-sm sm:text-base">
                          {booking.patient.name}
                        </h3>

                        {/* Status Pill */}
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide uppercase ${
                            booking.status === 'PENDING'
                              ? 'bg-[#FAF3EA] text-[#8C6430] border border-[#ECD9BF]'
                              : booking.status === 'CONFIRMED'
                              ? 'bg-salon-sageLight text-salon-sage border border-salon-sage/20'
                              : booking.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-stone-100 text-stone-500'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-salon-muted flex-wrap">
                        <span className="flex items-center gap-1 font-medium text-salon-text">
                          <Phone className="w-3 h-3 text-salon-muted" />
                          {booking.patient.waPhone}
                        </span>
                        <span>&bull;</span>
                        <span className="font-medium text-salon-clay">
                          {booking.service.name} ({booking.service.durationMinutes} mnt)
                        </span>
                        <span>&bull;</span>
                        <span>Terapis: {booking.therapist.name}</span>
                        <span>&bull;</span>
                        <span className="font-semibold text-salon-text">
                          {formatRupiah(booking.totalPrice)}
                        </span>
                      </div>

                      {booking.notes && (
                        <p className="text-[11px] text-salon-muted italic">
                          Catatan: &ldquo;{booking.notes}&rdquo;
                        </p>
                      )}

                      {/* Snippet Rekam Medis */}
                      {booking.status === 'COMPLETED' && booking.treatmentRecord && (
                        <div className="mt-2 text-xs bg-salon-subtle/50 p-2.5 rounded-lg border border-salon-border/60 text-salon-muted space-y-0.5">
                          <div>
                            <strong className="text-salon-text">Hasil:</strong> {booking.treatmentRecord.skinCondition}
                          </div>
                          <div>
                            <strong className="text-salon-text">Produk:</strong> {booking.treatmentRecord.productsUsed}
                          </div>
                          <div className="text-[10px] text-salon-clay font-medium">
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
                          className="px-3 py-1.5 bg-salon-text hover:bg-black text-white rounded-lg text-xs font-medium transition flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" />
                          Konfirmasi
                        </button>
                        <button
                          onClick={() => handleQuickStatusChange(booking.id, 'CANCELLED')}
                          disabled={actionLoading === booking.id}
                          className="px-2.5 py-1.5 text-xs text-salon-muted hover:text-rose-600 transition"
                        >
                          Batalkan
                        </button>
                      </>
                    )}

                    {booking.status === 'CONFIRMED' && (
                      <>
                        <button
                          onClick={() => handleOpenCompleteModal(booking)}
                          className="px-3 py-1.5 bg-salon-clay hover:bg-salon-clayDark text-white rounded-lg text-xs font-medium transition flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" />
                          Selesai & Catat Rekam Medis
                        </button>
                        <button
                          onClick={() => handleQuickStatusChange(booking.id, 'CANCELLED')}
                          disabled={actionLoading === booking.id}
                          className="px-2.5 py-1.5 text-xs text-salon-muted hover:text-rose-600 transition"
                        >
                          Batalkan
                        </button>
                      </>
                    )}

                    {booking.status === 'COMPLETED' && (
                      <button
                        onClick={() => handleOpenCompleteModal(booking)}
                        className="px-3 py-1.5 rounded-lg border border-salon-border text-xs text-salon-muted hover:text-salon-text hover:bg-salon-subtle/50 transition flex items-center gap-1"
                      >
                        <FileText className="w-3 h-3 text-salon-clay" />
                        Edit Rekam Medis
                      </button>
                    )}

                    {booking.status === 'CANCELLED' && (
                      <span className="text-xs text-salon-muted/60">Dibatalkan</span>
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
        <div className="fixed inset-0 bg-salon-text/30 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-salon-card rounded-2xl max-w-lg w-full p-6 border border-salon-border shadow-md animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-salon-border">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay">
                  Rekam Medis Pasca Perawatan
                </span>
                <h3 className="text-base font-serif font-bold text-salon-text mt-0.5">
                  {activeModalBooking.patient.name} &bull; {activeModalBooking.service.name}
                </h3>
              </div>
              <button
                onClick={() => setActiveModalBooking(null)}
                className="p-1 text-salon-muted hover:text-salon-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitCompleteTreatment} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-salon-muted mb-1">
                  Kondisi Kulit Pasca Treatment *
                </label>
                <textarea
                  required
                  rows={2}
                  value={skinCondition}
                  onChange={(e) => setSkinCondition(e.target.value)}
                  className="w-full px-3 py-2 border border-salon-border rounded-xl text-xs text-salon-text bg-salon-card focus:outline-none focus:border-salon-clay"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-salon-muted mb-1">
                  Produk / Serum yang Digunakan *
                </label>
                <textarea
                  required
                  rows={2}
                  value={productsUsed}
                  onChange={(e) => setProductsUsed(e.target.value)}
                  className="w-full px-3 py-2 border border-salon-border rounded-xl text-xs text-salon-text bg-salon-card focus:outline-none focus:border-salon-clay"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-salon-muted mb-1">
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
                    className="w-20 px-3 py-2 border border-salon-border rounded-xl text-xs font-semibold text-salon-text bg-salon-card text-center focus:outline-none focus:border-salon-clay"
                  />
                  <span className="text-xs text-salon-muted">
                    WhatsApp follow-up otomatis dijadwalkan pada <strong>+{nextVisitDays} hari</strong>.
                  </span>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-salon-border">
                <button
                  type="button"
                  onClick={() => setActiveModalBooking(null)}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-salon-muted hover:text-salon-text transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-salon-clay hover:bg-salon-clayDark text-white transition flex items-center gap-1.5"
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
