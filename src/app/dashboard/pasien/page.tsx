'use client';

import React, { useState, useEffect } from 'react';
import { normalizeWaPhone, isOverdueFollowUp } from '@/lib/utils';
import {
  Users,
  Search,
  Phone,
  FileText,
  MessageCircle,
  Edit2,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface PatientItem {
  id: string;
  name: string;
  waPhone: string;
  skinType?: string | null;
  allergies?: string | null;
  lastVisitAt?: string | null;
  createdAt: string;
  treatmentRecords: Array<{
    id: string;
    skinCondition: string;
    productsUsed: string;
    nextVisitDays: number;
    createdAt: string;
    therapist?: {
      name: string;
    };
  }>;
}

export default function PasienCRMPage() {
  const [patients, setPatients] = useState<PatientItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [followUpFilter, setFollowUpFilter] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const [selectedPatient, setSelectedPatient] = useState<PatientItem | null>(null);

  const [editingPatient, setEditingPatient] = useState<PatientItem | null>(null);
  const [editSkinType, setEditSkinType] = useState<string>('');
  const [editAllergies, setEditAllergies] = useState<string>('');
  const [editLoading, setEditLoading] = useState<boolean>(false);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('q', searchQuery.trim());
      if (followUpFilter) params.append('followUp', 'true');

      const res = await fetch(`/api/patients?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setPatients(data.patients || []);
      }
    } catch (err) {
      console.error('Error fetching patients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [searchQuery, followUpFilter]);

  const handleOpenEdit = (p: PatientItem) => {
    setEditingPatient(p);
    setEditSkinType(p.skinType || '');
    setEditAllergies(p.allergies || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPatient) return;
    setEditLoading(true);

    try {
      const res = await fetch(`/api/patients/${editingPatient.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skinType: editSkinType,
          allergies: editAllergies,
        }),
      });

      if (res.ok) {
        setEditingPatient(null);
        await fetchPatients();
        if (selectedPatient && selectedPatient.id === editingPatient.id) {
          setSelectedPatient({
            ...selectedPatient,
            skinType: editSkinType,
            allergies: editAllergies,
          });
        }
      }
    } catch (err) {
      console.error('Error saving patient edit:', err);
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay block">
            DATABASE PASIEN
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-salon-text tracking-tight mt-0.5">
            Mini-CRM & Riwayat Pasien
          </h1>
        </div>

        {/* Follow-up filter toggle button */}
        <button
          onClick={() => setFollowUpFilter(!followUpFilter)}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 active:scale-95 ${
            followUpFilter
              ? 'bg-salon-clay text-white shadow-glow-teal'
              : 'bg-white border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle/60'
          }`}
        >
          {followUpFilter
            ? 'Menampilkan: Perlu Follow-Up (>30 Hari)'
            : 'Filter: Perlu Follow-Up (>30 Hari)'}
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-salon-muted/70 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari pasien berdasarkan nama atau nomor WhatsApp..."
          className="w-full pl-11 pr-4 py-3 bg-white border border-salon-border rounded-full text-xs text-salon-text placeholder-salon-muted/60 focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20 shadow-xs"
        />
      </div>

      {/* Patients Table */}
      <div className="bg-white rounded-3xl border border-salon-border shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-salon-muted text-xs flex flex-col items-center justify-center gap-2.5">
            <Loader2 className="w-6 h-6 animate-spin text-salon-clay" />
            <span className="font-medium">Memuat data pasien...</span>
          </div>
        ) : patients.length === 0 ? (
          <div className="py-16 text-center text-salon-muted">
            <div className="w-12 h-12 rounded-2xl bg-salon-subtle text-salon-clay flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-salon-text">Tidak ada data pasien yang cocok</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-salon-subtle/60 text-salon-muted uppercase tracking-wider font-bold border-b border-salon-border text-[10px]">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">Pasien</th>
                  <th className="py-3.5 px-4">Profil Kulit</th>
                  <th className="py-3.5 px-4">Alergi</th>
                  <th className="py-3.5 px-4">Kunjungan Terakhir</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-salon-border/60 text-salon-text">
                {patients.map((patient) => {
                  const overdue = isOverdueFollowUp(patient.lastVisitAt);
                  const waNumber = normalizeWaPhone(patient.waPhone);
                  const followUpMessage = `Halo Kak ${patient.name}, salam dari GlowLab Aesthetic Clinic. Ingin menanyakan kabar kulit Kakak setelah perawatan sebelumnya, apakah saatnya reservasi kembali untuk perawatan berkala? Kami siap membantu ya Kak.`;
                  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(followUpMessage)}`;

                  return (
                    <tr key={patient.id} className="hover:bg-salon-subtle/25 transition-colors">
                      <td className="py-4 px-4 sm:px-6">
                        <div className="font-bold text-salon-text text-sm">{patient.name}</div>
                        <div className="text-salon-muted flex items-center gap-1.5 mt-0.5 text-[11px]">
                          <Phone className="w-3 h-3 text-salon-clay" />
                          {patient.waPhone}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span className="text-salon-text font-medium text-xs">
                          {patient.skinType || '-'}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`text-xs ${
                            patient.allergies && patient.allergies !== 'Tidak ada riwayat alergi'
                              ? 'text-salon-clay font-semibold'
                              : 'text-salon-muted'
                          }`}
                        >
                          {patient.allergies || 'Tidak ada'}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        {patient.lastVisitAt ? (
                          <div>
                            <span className="font-semibold text-salon-text">
                              {new Date(patient.lastVisitAt).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                            <span className="block text-[10px] text-salon-muted">
                              {Math.floor(
                                (Date.now() - new Date(patient.lastVisitAt).getTime()) /
                                  (1000 * 60 * 60 * 24)
                              )}{' '}
                              hari lalu
                            </span>
                          </div>
                        ) : (
                          <span className="text-salon-muted/60 italic text-[11px]">Belum kunjungan</span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {overdue ? (
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold text-[10px] uppercase tracking-wide">
                            Perlu Follow-Up
                          </span>
                        ) : (
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px] uppercase tracking-wide">
                            Aktif
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-full bg-salon-clayLight/70 hover:bg-salon-clay text-salon-clay hover:text-white transition flex items-center gap-1.5 text-[11px] font-semibold"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Follow-Up WA</span>
                          </a>

                          <button
                            onClick={() => setSelectedPatient(patient)}
                            className="px-3 py-1.5 rounded-full border border-salon-border text-salon-text hover:bg-salon-subtle transition text-[11px] font-semibold"
                          >
                            Detail
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DETAIL MODAL */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="animate-scale-in bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-salon-border shadow-xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-salon-border">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-salon-clay">
                  PROFIL REKAM MEDIS
                </span>
                <h3 className="text-lg font-bold text-salon-text mt-0.5">
                  {selectedPatient.name}
                </h3>
                <div className="text-xs text-salon-muted mt-0.5">{selectedPatient.waPhone}</div>
              </div>
              <button
                onClick={() => setSelectedPatient(null)}
                className="p-1.5 rounded-full text-salon-muted hover:text-salon-text hover:bg-salon-subtle transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 p-4 rounded-2xl bg-salon-subtle/50 border border-salon-border/70 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[11px] text-salon-muted block">Jenis Kulit:</span>
                <span className="font-bold text-salon-text">
                  {selectedPatient.skinType || 'Belum diisi'}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-salon-muted block">Riwayat Alergi:</span>
                <span className="font-bold text-salon-clay">
                  {selectedPatient.allergies || 'Tidak ada'}
                </span>
              </div>
            </div>

            <div className="mt-2.5 text-right">
              <button
                onClick={() => handleOpenEdit(selectedPatient)}
                className="text-xs font-semibold text-salon-clay hover:underline inline-flex items-center gap-1"
              >
                <Edit2 className="w-3 h-3" />
                Edit Profil Kulit
              </button>
            </div>

            <div className="mt-5">
              <h4 className="text-xs font-bold text-salon-text mb-2.5">
                Riwayat Treatment Pasien
              </h4>

              {selectedPatient.treatmentRecords && selectedPatient.treatmentRecords.length > 0 ? (
                <div className="space-y-2.5">
                  {selectedPatient.treatmentRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3.5 rounded-2xl bg-salon-subtle/40 border border-salon-border/70 text-xs space-y-1"
                    >
                      <div className="flex justify-between text-salon-muted text-[11px]">
                        <span>
                          {new Date(rec.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                        <span>Terapis: {rec.therapist?.name || '-'}</span>
                      </div>
                      <div>
                        <strong className="text-salon-text">Kondisi:</strong> {rec.skinCondition}
                      </div>
                      <div>
                        <strong className="text-salon-text">Produk:</strong> {rec.productsUsed}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-salon-muted/60 italic">Belum ada riwayat treatment.</p>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-salon-border flex justify-end">
              <button
                onClick={() => setSelectedPatient(null)}
                className="px-5 py-2 rounded-full border border-salon-border text-xs font-semibold text-salon-muted hover:text-salon-text hover:bg-salon-subtle transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingPatient && (
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="animate-scale-in bg-white rounded-3xl max-w-sm w-full p-6 border border-salon-border shadow-xl">
            <h3 className="text-base font-bold text-salon-text mb-4">
              Edit Data: {editingPatient.name}
            </h3>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-salon-text mb-1.5">
                  Jenis Kulit
                </label>
                <input
                  type="text"
                  value={editSkinType}
                  onChange={(e) => setEditSkinType(e.target.value)}
                  placeholder="Kombinasi / Kering / Sensitif..."
                  className="w-full px-3.5 py-2.5 border border-salon-border rounded-2xl text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-salon-text mb-1.5">
                  Riwayat Alergi
                </label>
                <input
                  type="text"
                  value={editAllergies}
                  onChange={(e) => setEditAllergies(e.target.value)}
                  placeholder="Alergi fragrance / asam salisilat..."
                  className="w-full px-3.5 py-2.5 border border-salon-border rounded-2xl text-xs text-salon-text bg-white focus:outline-none focus:border-salon-clay focus:ring-2 focus:ring-salon-clay/20"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-salon-border">
                <button
                  type="button"
                  onClick={() => setEditingPatient(null)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-salon-muted hover:text-salon-text hover:bg-salon-subtle transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="btn-shine px-5 py-2 text-xs font-bold bg-salon-clay hover:bg-salon-clayDark text-white rounded-full transition flex items-center gap-1.5 shadow-glow-teal"
                >
                  {editLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
