"use client";

import { useEffect, useState } from "react";
import { Camera, CheckCircle2, MapPin, Upload, X } from "lucide-react";
import type {
  AssignmentWithDetails,
  FieldDisposition,
} from "@/types/collection";
import {
  FIELD_DISPOSITIONS,
  createDemoPhotoDataUrl,
} from "@/lib/mock-collection-data";
import { addDaysIsoDate, formatRupiah, formatTimeWib } from "@/lib/format";

export interface FieldSubmitPayload {
  assignmentId: string;
  disposition: FieldDisposition;
  isContacted: boolean;
  ptpDate: string | null;
  ptpAmount: number | null;
  paidAmount: number | null;
  notes: string;
  checkinAt: string | null;
  checkinLat: number | null;
  checkinLng: number | null;
  photoUrl: string | null;
}

interface VisitModalProps {
  assignment: AssignmentWithDetails | null;
  onClose: () => void;
  onSave: (payload: FieldSubmitPayload) => void;
}

export function VisitModal({ assignment, onClose, onSave }: VisitModalProps) {
  const [checkinAt, setCheckinAt] = useState<string | null>(null);
  const [checkinLat, setCheckinLat] = useState<number | null>(null);
  const [checkinLng, setCheckinLng] = useState<number | null>(null);
  const [gpsSource, setGpsSource] = useState<"real" | "simulated" | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [disposition, setDisposition] = useState("");
  const [ptpDate, setPtpDate] = useState(addDaysIsoDate(2));
  const [ptpAmount, setPtpAmount] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!assignment) return;
    const latest = assignment.latest_activity;
    setCheckinAt(latest?.checkin_at ?? null);
    setCheckinLat(latest?.checkin_lat ?? null);
    setCheckinLng(latest?.checkin_lng ?? null);
    setGpsSource(latest?.checkin_lat ? "simulated" : null);
    setGpsLoading(false);
    setPhotoUrl(latest?.photo_url ?? null);
    setDisposition(latest?.disposition ?? "");
    setPtpDate(latest?.ptp_date ?? addDaysIsoDate(2));
    setPtpAmount(String(latest?.ptp_amount || assignment.loan.installment_amount || ""));
    setPaidAmount(String(latest?.paid_amount || assignment.loan.installment_amount || ""));
    setNotes(latest?.notes ?? "");
    setError("");
  }, [assignment]);

  if (!assignment) return null;
  const { loan } = assignment;

  function handleCheckin() {
    setGpsLoading(true);
    setError("");
    const applyFallback = () => {
      const jitter = () => (Math.random() - 0.5) * 0.0004;
      setCheckinAt(new Date().toISOString());
      setCheckinLat(Number(((loan.latitude ?? -6.22) + jitter()).toFixed(6)));
      setCheckinLng(Number(((loan.longitude ?? 106.7) + jitter()).toFixed(6)));
      setGpsSource("simulated");
      setGpsLoading(false);
    };

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCheckinAt(new Date().toISOString());
          setCheckinLat(Number(pos.coords.latitude.toFixed(6)));
          setCheckinLng(Number(pos.coords.longitude.toFixed(6)));
          setGpsSource("real");
          setGpsLoading(false);
        },
        () => applyFallback(),
        { enableHighAccuracy: true, timeout: 4000, maximumAge: 0 }
      );
    } else {
      applyFallback();
    }
  }

  function handlePhotoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleSimulatePhoto() {
    setPhotoUrl(createDemoPhotoDataUrl(`Foto HV ${loan.customer_name}`));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!assignment) return;
    if (!disposition) {
      setError("Pilih Hasil Kunjungan (HV) terlebih dahulu.");
      return;
    }
    const meta = FIELD_DISPOSITIONS.find((d) => d.value === disposition);
    const isContacted = meta?.isContacted ?? disposition.startsWith("Bertemu");
    if (disposition === "Bertemu - PTP" && (!ptpDate || Number(ptpAmount) <= 0)) {
      setError("Isi tanggal janji bayar dan nominal PTP lebih dari 0.");
      return;
    }
    if (disposition === "Bertemu - Bayar" && Number(paidAmount) <= 0) {
      setError("Isi nominal pembayaran lebih dari 0.");
      return;
    }
    onSave({
      assignmentId: assignment.id,
      disposition: disposition as FieldDisposition,
      isContacted,
      ptpDate: disposition === "Bertemu - PTP" ? ptpDate : null,
      ptpAmount: disposition === "Bertemu - PTP" ? Number(ptpAmount || 0) : null,
      paidAmount: disposition === "Bertemu - Bayar" ? Number(paidAmount || 0) : null,
      notes: notes.trim(),
      checkinAt,
      checkinLat,
      checkinLng,
      photoUrl,
    });
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/65 sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <form onSubmit={handleSubmit} className="max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-2xl bg-white p-4 shadow-2xl sm:rounded-2xl sm:p-5">
        <div className="flex items-start justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">{loan.customer_name}</h2>
            <p className="text-xs text-slate-500">{loan.loan_number} • DPD {loan.dpd} • {formatRupiah(loan.outstanding_amount)} • {loan.area_cluster}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100" aria-label="Tutup modal">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tahap 1: Check-in GPS */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800">1. Check-in GPS Lokasi</p>
              {checkinLat !== null && checkinLng !== null ? (
                <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{checkinLat}, {checkinLng} ({formatTimeWib(checkinAt)}){gpsSource === "simulated" ? " • simulasi" : ""}</span>
                </p>
              ) : (
                <p className="mt-0.5 text-[11px] text-slate-500">Belum check-in lokasi</p>
              )}
            </div>
            <button type="button" onClick={handleCheckin} disabled={gpsLoading} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
              <MapPin className="h-3.5 w-3.5" />
              {gpsLoading ? "Mencari..." : checkinLat !== null ? "Update GPS" : "Check-in"}
            </button>
          </div>
        </div>

        {/* Tahap 2: Bukti Foto */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-semibold text-slate-800">2. Upload / Preview Foto Bukti</p>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
              <Camera className="h-3.5 w-3.5" /> Kamera / Foto
              <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhotoFile} />
            </label>
            <button type="button" onClick={handleSimulatePhoto} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-300">
              <Upload className="h-3.5 w-3.5" /> Simulasi Foto
            </button>
          </div>
          {photoUrl && (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl} alt={`Bukti kunjungan ${loan.customer_name}`} className="h-36 w-full object-cover" />
            </div>
          )}
        </div>

        {/* Tahap 3: Form Hasil HV */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-slate-800">3. Hasil Kunjungan (HV) *</p>
          {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</div>}
          <select value={disposition} onChange={(e) => { setDisposition(e.target.value); setError(""); }} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20">
            <option value="">-- Pilih Hasil HV --</option>
            {FIELD_DISPOSITIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          {disposition === "Bertemu - PTP" && (
            <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <div>
                <label className="text-[11px] font-semibold text-emerald-800">Tanggal PTP</label>
                <input type="date" value={ptpDate} onChange={(e) => setPtpDate(e.target.value)} className="mt-1 w-full rounded-lg border border-emerald-300 bg-white px-2 py-1.5 text-xs" />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-emerald-800">Nominal (Rp)</label>
                <input type="number" min={0} step={50000} value={ptpAmount} onChange={(e) => setPtpAmount(e.target.value)} className="mt-1 w-full rounded-lg border border-emerald-300 bg-white px-2 py-1.5 text-xs" />
              </div>
            </div>
          )}

          {disposition === "Bertemu - Bayar" && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
              <label className="text-[11px] font-semibold text-blue-800">Nominal Dibayar (Rp)</label>
              <input type="number" min={0} step={50000} value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} className="mt-1 w-full rounded-lg border border-blue-300 bg-white px-2 py-1.5 text-xs" />
            </div>
          )}

          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan lapangan (kondisi rumah, info keluarga, dll)..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
        </div>
        <button type="submit" className="w-full rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white hover:bg-indigo-800">
          Simpan Laporan Kunjungan
        </button>
      </form>
    </div>
  );
}
