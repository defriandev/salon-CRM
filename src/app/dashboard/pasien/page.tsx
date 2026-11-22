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
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay">
            Database Pasien
          </span>
          <h1 className="text-xl sm:text-2xl font-serif text-salon-text mt-0.5">
            Mini-CRM & Riwayat Pasien
          </h1>
        </div>

        {/* Follow-up filter toggle button */}
        <button
          onClick={() => setFollowUpFilter(!followUpFilter)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
            followUpFilter
              ? 'bg-salon-clay text-white'
              : 'bg-salon-card border border-salon-border text-salon-muted hover:text-salon-text'
          }`}
        >
          {followUpFilter
            ? 'Menampilkan: Perlu Follow-Up (>30 Hari)'
            : 'Filter: Perlu Follow-Up (>30 Hari)'}
        </button>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-salon-muted/60 absolute left-3.5 top-3" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari pasien berdasarkan nama atau nomor WhatsApp..."
          className="w-full pl-10 pr-4 py-2.5 bg-salon-card border border-salon-border rounded-xl text-xs text-salon-text placeholder-salon-muted/60 focus:outline-none focus:border-salon-clay"
        />
      </div>

      {/* Patients Table */}
      <div className="bg-salon-card rounded-2xl border border-salon-border overflow-hidden">
        {loading ? (
          <div className="py-14 text-center text-salon-muted text-xs flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-salon-clay" />
            <span>Memuat data pasien...</span>
          </div>
        ) : patients.length === 0 ? (
          <div className="py-14 text-center text-salon-muted">
            <Users className="w-8 h-8 mx-auto text-salon-sand mb-2" />
            <p className="text-xs font-medium text-salon-text">Tidak ada data pasien yang cocok</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-salon-subtle/50 text-salon-muted uppercase tracking-wider font-semibold border-b border-salon-border text-[10px]">
                <tr>
                  <th className="py-3 px-4 sm:px-6">Pasien</th>
                  <th className="py-3 px-4">Profil Kulit</th>
                  <th className="py-3 px-4">Alergi</th>
                  <th className="py-3 px-4">Kunjungan Terakhir</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 sm:px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-salon-border/60 text-salon-text">
                {patients.map((patient) => {
                  const overdue = isOverdueFollowUp(patient.lastVisitAt);
                  const waNumber = normalizeWaPhone(patient.waPhone);
                  const followUpMessage = `Halo Kak ${patient.name}, salam dari GlowLab Aesthetic Clinic. Ingin menanyakan kabar kulit Kakak setelah perawatan sebelumnya, apakah saatnya reservasi kembali untuk perawatan berkala? Kami siap membantu ya Kak.`;
                  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(followUpMessage)}`;

                  return (
                    <tr key={patient.id} className="hover:bg-salon-subtle/30 transition">
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="font-serif font-bold text-salon-text text-sm">{patient.name}</div>
                        <div className="text-salon-muted flex items-center gap-1 mt-0.5 text-[11px]">
                          <Phone className="w-3 h-3 text-salon-muted/60" />
                          {patient.waPhone}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="text-salon-text font-medium text-xs">
                          {patient.skinType || '-'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`text-xs ${
                            patient.allergies && patient.allergies !== 'Tidak ada riwayat alergi'
                              ? 'text-salon-clay font-medium'
                              : 'text-salon-muted'
                          }`}
                        >
                          {patient.allergies || 'Tidak ada'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {patient.lastVisitAt ? (
                          <div>
                            <span className="font-medium text-salon-text">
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

                      <td className="py-3.5 px-4">
                        {overdue ? (
                          <span className="inline-block px-2 py-0.5 rounded-md bg-[#FAF3EA] text-[#8C6430] border border-[#ECD9BF] font-medium text-[10px] uppercase tracking-wide">
                            Perlu Follow-Up
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-md bg-salon-sageLight text-salon-sage border border-salon-sage/20 font-medium text-[10px] uppercase tracking-wide">
                            Aktif
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded-lg bg-salon-subtle hover:bg-salon-sand text-salon-text transition flex items-center gap-1 text-[11px] font-medium"
                          >
                            <MessageCircle className="w-3 h-3 text-salon-clay" />
                            <span className="hidden sm:inline">Follow-Up WA</span>
                          </a>

                          <button
                            onClick={() => setSelectedPatient(patient)}
                            className="px-2.5 py-1.5 rounded-lg border border-salon-border text-salon-muted hover:text-salon-text hover:bg-salon-subtle/50 transition text-[11px] font-medium"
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
        <div className="fixed inset-0 bg-salon-text/30 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-salon-card rounded-2xl max-w-lg w-full p-6 border border-salon-border shadow-md max-h-[85vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-salon-border">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-salon-clay">
                  Profil Rekam Medis
                </span>
                <h3 className="text-base font-serif font-bold text-salon-text mt-0.5">
                  {selectedPatient.name}
                </h3>
                <div className="text-xs text-salon-muted mt-0.5">{selectedPatient.waPhone}</div>
              </div>
              <button
                onClick={() => setSelectedPatient(null)}
                className="p-1 text-salon-muted hover:text-salon-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 p-3.5 rounded-xl bg-salon-subtle/50 border border-salon-border/60 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[11px] text-salon-muted block">Jenis Kulit:</span>
                <span className="font-semibold text-salon-text">
                  {selectedPatient.skinType || 'Belum diisi'}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-salon-muted block">Riwayat Alergi:</span>
                <span className="font-semibold text-salon-clay">
                  {selectedPatient.allergies || 'Tidak ada'}
                </span>
              </div>
            </div>

            <div className="mt-2 text-right">
              <button
                onClick={() => handleOpenEdit(selectedPatient)}
                className="text-xs text-salon-clay hover:underline inline-flex items-center gap-1"
              >
                <Edit2 className="w-3 h-3" />
                Edit Profil Kulit
              </button>
            </div>

            <div className="mt-5">
              <h4 className="text-xs font-serif font-bold text-salon-text mb-2.5">
                Riwayat Treatment Pasien
              </h4>

              {selectedPatient.treatmentRecords && selectedPatient.treatmentRecords.length > 0 ? (
                <div className="space-y-2.5">
                  {selectedPatient.treatmentRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3 rounded-xl bg-salon-subtle/30 border border-salon-border/60 text-xs space-y-1"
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

            <div className="mt-6 pt-3 border-t border-salon-border flex justify-end">
              <button
                onClick={() => setSelectedPatient(null)}
                className="px-4 py-1.5 rounded-xl border border-salon-border text-xs text-salon-muted hover:text-salon-text"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingPatient && (
        <div className="fixed inset-0 bg-salon-text/30 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-salon-card rounded-2xl max-w-sm w-full p-5 border border-salon-border shadow-md animate-in fade-in zoom-in-95">
            <h3 className="text-sm font-serif font-bold text-salon-text mb-3">
              Edit Data: {editingPatient.name}
            </h3>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-salon-muted mb-1">
                  Jenis Kulit
                </label>
                <input
                  type="text"
                  value={editSkinType}
                  onChange={(e) => setEditSkinType(e.target.value)}
                  placeholder="Kombinasi / Kering / Sensitif..."
                  className="w-full px-3 py-2 border border-salon-border rounded-xl text-xs text-salon-text bg-salon-card focus:outline-none focus:border-salon-clay"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-salon-muted mb-1">
                  Riwayat Alergi
                </label>
                <input
                  type="text"
                  value={editAllergies}
                  onChange={(e) => setEditAllergies(e.target.value)}
                  placeholder="Alergi fragrance / asam salisilat..."
                  className="w-full px-3 py-2 border border-salon-border rounded-xl text-xs text-salon-text bg-salon-card focus:outline-none focus:border-salon-clay"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPatient(null)}
                  className="px-3 py-1.5 text-xs text-salon-muted hover:text-salon-text"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-salon-clay hover:bg-salon-clayDark text-white rounded-xl transition flex items-center gap-1"
                >
                  {editLoading && <Loader2 className="w-3 h-3 animate-spin" />}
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
