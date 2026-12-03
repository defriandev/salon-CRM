'use client';

import React, { useState, useEffect } from 'react';
import { formatRupiah } from '@/lib/utils';
import {
  Plus,
  Loader2,
  Clock,
  Check,
  X,
} from 'lucide-react';

interface ServiceItem {
  id: string;
  clinicId: string;
  name: string;
  category: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
}

interface TherapistItem {
  id: string;
  clinicId: string;
  name: string;
  specialty: string;
  workDays: string[];
  isActive: boolean;
}

const ALL_DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export default function PengaturanPage() {
  const [activeTab, setActiveTab] = useState<'SERVICES' | 'THERAPISTS'>('SERVICES');
  const [clinicId, setClinicId] = useState<string>('');

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [servicesLoading, setServicesLoading] = useState<boolean>(true);
  const [serviceModalOpen, setServiceModalOpen] = useState<boolean>(false);
  const [serviceFormName, setServiceFormName] = useState<string>('');
  const [serviceFormCategory, setServiceFormCategory] = useState<string>('Facial');
  const [serviceFormDuration, setServiceFormDuration] = useState<number>(45);
  const [serviceFormPrice, setServiceFormPrice] = useState<number>(300000);
  const [serviceSaving, setServiceSaving] = useState<boolean>(false);

  const [therapists, setTherapists] = useState<TherapistItem[]>([]);
  const [therapistsLoading, setTherapistsLoading] = useState<boolean>(true);
  const [therapistModalOpen, setTherapistModalOpen] = useState<boolean>(false);
  const [therapistFormName, setTherapistFormName] = useState<string>('');
  const [therapistFormSpecialty, setTherapistFormSpecialty] = useState<string>('');
  const [therapistFormDays, setTherapistFormDays] = useState<string[]>([
    'Senin',
    'Selasa',
    'Rabu',
    'Kamis',
    'Jumat',
  ]);
  const [therapistSaving, setTherapistSaving] = useState<boolean>(false);

  const fetchServices = async () => {
    setServicesLoading(true);
    try {
      const res = await fetch('/api/services');
      const data = await res.json();
      if (res.ok) {
        setServices(data.services || []);
        if (data.services?.[0]?.clinicId) {
          setClinicId(data.services[0].clinicId);
        }
      }
    } catch (err) {
      console.error('Error fetching services:', err);
    } finally {
      setServicesLoading(false);
    }
  };

  const fetchTherapists = async () => {
    setTherapistsLoading(true);
    try {
      const res = await fetch('/api/therapists');
      const data = await res.json();
      if (res.ok) {
        setTherapists(
          (data.therapists || []).map((t: any) => ({
            ...t,
            workDays: Array.isArray(t.workDays) ? t.workDays : [],
          }))
        );
      }
    } catch (err) {
      console.error('Error fetching therapists:', err);
    } finally {
      setTherapistsLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
    fetchTherapists();
  }, []);

  const handleToggleService = async (serviceId: string) => {
    try {
      const res = await fetch(`/api/services/${serviceId}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchServices();
      }
    } catch (err) {
      console.error('Error toggling service:', err);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceFormName.trim()) return;
    setServiceSaving(true);

    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clinicId: clinicId || services[0]?.clinicId,
          name: serviceFormName.trim(),
          category: serviceFormCategory.trim(),
          durationMinutes: Number(serviceFormDuration),
          price: Number(serviceFormPrice),
          isActive: true,
        }),
      });

      if (res.ok) {
        setServiceModalOpen(false);
        setServiceFormName('');
        await fetchServices();
      }
    } catch (err) {
      console.error('Error creating service:', err);
    } finally {
      setServiceSaving(false);
    }
  };

  const handleToggleTherapist = async (therapistId: string) => {
    try {
      const res = await fetch(`/api/therapists/${therapistId}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchTherapists();
      }
    } catch (err) {
      console.error('Error toggling therapist:', err);
    }
  };

  const handleSaveTherapist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!therapistFormName.trim()) return;
    setTherapistSaving(true);

    try {
      const res = await fetch('/api/therapists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clinicId: clinicId || services[0]?.clinicId || therapists[0]?.clinicId,
          name: therapistFormName.trim(),
          specialty: therapistFormSpecialty.trim() || 'Terapis Estetika',
          workDays: therapistFormDays,
          isActive: true,
        }),
      });

      if (res.ok) {
        setTherapistModalOpen(false);
        setTherapistFormName('');
        setTherapistFormSpecialty('');
        await fetchTherapists();
      }
    } catch (err) {
      console.error('Error creating therapist:', err);
    } finally {
      setTherapistSaving(false);
    }
  };

  const toggleWorkDay = (day: string) => {
    if (therapistFormDays.includes(day)) {
      setTherapistFormDays(therapistFormDays.filter((d) => d !== day));
    } else {
      setTherapistFormDays([...therapistFormDays, day]);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block">
            KONFIGURASI KLINIK
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-salon-text tracking-tight mt-0.5">
            Layanan & Terapis
          </h1>
        </div>

        {activeTab === 'SERVICES' ? (
          <button
            onClick={() => setServiceModalOpen(true)}
            className="btn-shine px-5 py-2.5 bg-salon-clay hover:bg-salon-clayDark text-white rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shadow-glow-teal active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Tambah Layanan
          </button>
        ) : (
          <button
            onClick={() => setTherapistModalOpen(true)}
            className="btn-shine px-5 py-2.5 bg-salon-clay hover:bg-salon-clayDark text-white rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shadow-glow-teal active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Tambah Terapis
          </button>
        )}
      </div>

      {/* Pill Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('SERVICES')}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-all active:scale-95 ${
            activeTab === 'SERVICES'
              ? 'bg-salon-text text-white shadow-xs'
              : 'bg-white border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle/60'
          }`}
        >
          Menu Layanan ({services.length})
        </button>
        <button
          onClick={() => setActiveTab('THERAPISTS')}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-all active:scale-95 ${
            activeTab === 'THERAPISTS'
              ? 'bg-salon-text text-white shadow-xs'
              : 'bg-white border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle/60'
          }`}
        >
          Terapis Klinik ({therapists.length})
        </button>
      </div>

      {/* TAB 1: SERVICES */}
      {activeTab === 'SERVICES' && (
        <div className="bg-white rounded-3xl border border-salon-border shadow-xs overflow-hidden">
          {servicesLoading ? (
            <div className="py-16 text-center text-salon-muted text-xs flex flex-col items-center justify-center gap-2.5">
              <Loader2 className="w-6 h-6 animate-spin text-salon-clay" />
              <span className="font-medium">Memuat layanan...</span>
            </div>
          ) : services.length === 0 ? (
            <div className="py-16 text-center text-salon-muted text-xs font-medium">
              Belum ada layanan yang ditambahkan.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-salon-subtle/60 text-salon-muted uppercase tracking-wider font-bold border-b border-salon-border text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4 sm:px-6">Layanan</th>
                    <th className="py-3.5 px-4">Kategori</th>
                    <th className="py-3.5 px-4">Durasi</th>
                    <th className="py-3.5 px-4">Harga</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-salon-border/60 text-salon-text">
                  {services.map((item) => (
                    <tr key={item.id} className="hover:bg-salon-subtle/25 transition-colors">
                      <td className="py-4 px-4 sm:px-6 font-bold text-salon-text text-sm">
                        {item.name}
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-salon-clayLight text-[10px] text-salon-clay font-bold uppercase tracking-wide">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-salon-muted font-medium">{item.durationMinutes} menit</td>
                      <td className="py-4 px-4 font-bold text-salon-text">
                        {formatRupiah(item.price)}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                            item.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {item.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-right">
                        <button
                          onClick={() => handleToggleService(item.id)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition ${
                            item.isActive
                              ? 'text-salon-muted hover:text-rose-600 hover:bg-rose-50'
                              : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {item.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: THERAPISTS */}
      {activeTab === 'THERAPISTS' && (
        <div className="bg-white rounded-3xl border border-salon-border shadow-xs overflow-hidden">
          {therapistsLoading ? (
            <div className="py-16 text-center text-salon-muted text-xs flex flex-col items-center justify-center gap-2.5">
              <Loader2 className="w-6 h-6 animate-spin text-salon-clay" />
              <span className="font-medium">Memuat data terapis...</span>
            </div>
          ) : therapists.length === 0 ? (
            <div className="py-16 text-center text-salon-muted text-xs font-medium">
              Belum ada terapis yang ditambahkan.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-salon-subtle/60 text-salon-muted uppercase tracking-wider font-bold border-b border-salon-border text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4 sm:px-6">Nama Terapis</th>
                    <th className="py-3.5 px-4">Spesialisasi</th>
                    <th className="py-3.5 px-4">Hari Bertugas</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-salon-border/60 text-salon-text">
                  {therapists.map((item) => (
                    <tr key={item.id} className="hover:bg-salon-subtle/25 transition-colors">
                      <td className="py-4 px-4 sm:px-6 font-bold text-salon-text text-sm">
                        {item.name}
                      </td>
                      <td className="py-4 px-4 text-salon-clay font-semibold">{item.specialty}</td>
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                          {item.workDays.map((d) => (
                            <span
                              key={d}
                              className="px-2 py-0.5 rounded-full bg-salon-subtle text-[10px] font-medium text-salon-text"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                            item.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {item.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-right">
                        <button
                          onClick={() => handleToggleTherapist(item.id)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition ${
                            item.isActive
                              ? 'text-salon-muted hover:text-rose-600 hover:bg-rose-50'
                              : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {item.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MODAL: TAMBAH LAYANAN */}
      {serviceModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="animate-scale-in bg-white rounded-3xl max-w-sm w-full p-6 border border-salon-border shadow-xl">
            <h3 className="text-base font-bold text-salon-text mb-4">
              Tambah Layanan Perawatan
            </h3>

            <form onSubmit={handleSaveService} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-salon-text mb-1.5">
                  Nama Layanan *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Aqua Peel Rejuvenation"
                  value={serviceFormName}
                  onChange={(e) => setServiceFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-salon-border rounded-2xl text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-salon-text mb-1.5">
                  Kategori *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Facial / Laser / Peeling"
                  value={serviceFormCategory}
                  onChange={(e) => setServiceFormCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-salon-border rounded-2xl text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-salon-text mb-1.5">
                    Durasi (Menit)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={240}
                    step={15}
                    required
                    value={serviceFormDuration}
                    onChange={(e) => setServiceFormDuration(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 border border-salon-border rounded-2xl text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-salon-text mb-1.5">
                    Harga (IDR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    required
                    value={serviceFormPrice}
                    onChange={(e) => setServiceFormPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 border border-salon-border rounded-2xl text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-salon-border">
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-salon-muted hover:text-salon-text hover:bg-salon-subtle transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={serviceSaving}
                  className="btn-shine px-5 py-2 text-xs font-bold bg-salon-clay hover:bg-salon-clayDark text-white rounded-full transition flex items-center gap-1.5 shadow-glow-teal"
                >
                  {serviceSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Simpan Layanan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TAMBAH TERAPIS */}
      {therapistModalOpen && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="animate-scale-in bg-white rounded-3xl max-w-sm w-full p-6 border border-salon-border shadow-xl">
            <h3 className="text-base font-bold text-salon-text mb-4">
              Tambah Terapis Klinik
            </h3>

            <form onSubmit={handleSaveTherapist} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-salon-text mb-1.5">
                  Nama Terapis *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nama & Gelar Terapis"
                  value={therapistFormName}
                  onChange={(e) => setTherapistFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-salon-border rounded-2xl text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-salon-text mb-1.5">
                  Spesialisasi *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Laser & Facial"
                  value={therapistFormSpecialty}
                  onChange={(e) => setTherapistFormSpecialty(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-salon-border rounded-2xl text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-salon-text mb-1.5">
                  Hari Dinas
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_DAYS.map((day) => {
                    const isChecked = therapistFormDays.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => toggleWorkDay(day)}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition ${
                          isChecked
                            ? 'bg-salon-clay text-white shadow-xs'
                            : 'bg-salon-subtle text-salon-muted hover:text-salon-text'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-salon-border">
                <button
                  type="button"
                  onClick={() => setTherapistModalOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-salon-muted hover:text-salon-text hover:bg-salon-subtle transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={therapistSaving || therapistFormDays.length === 0}
                  className="btn-shine px-5 py-2 text-xs font-bold bg-salon-clay hover:bg-salon-clayDark text-white rounded-full transition flex items-center gap-1.5 shadow-glow-teal"
                >
                  {therapistSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Simpan Terapis
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
