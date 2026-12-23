"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Mic, Phone, X } from "lucide-react";
import type {
  AssignmentWithDetails,
  DeskcallDisposition,
} from "@/types/collection";
import { DESKCALL_DISPOSITIONS } from "@/lib/mock-collection-data";
import {
  addDaysIsoDate,
  formatRupiah,
  formatTelHref,
  formatWhatsAppHref,
} from "@/lib/format";

export interface DeskcallSubmitPayload {
  assignmentId: string;
  disposition: DeskcallDisposition;
  isContacted: boolean;
  ptpDate: string | null;
  ptpAmount: number | null;
  paidAmount: number | null;
  notes: string;
}

interface DispositionModalProps {
  assignment: AssignmentWithDetails | null;
  onClose: () => void;
  onSave: (payload: DeskcallSubmitPayload) => void;
}

export function DispositionModal({
  assignment,
  onClose,
  onSave,
}: DispositionModalProps) {
  const [disposition, setDisposition] = useState("");
  const [ptpDate, setPtpDate] = useState(addDaysIsoDate(2));
  const [ptpAmount, setPtpAmount] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!assignment) return;
    const latest = assignment.latest_activity;
    setDisposition(latest?.disposition ?? "");
    setPtpDate(latest?.ptp_date ?? addDaysIsoDate(2));
    setPtpAmount(String(latest?.ptp_amount || assignment.loan.installment_amount || ""));
    setPaidAmount(String(latest?.paid_amount || assignment.loan.installment_amount || ""));
    setNotes(latest?.notes ?? "");
    setError("");
  }, [assignment]);

  if (!assignment) return null;

  const { loan } = assignment;
  const waMsg = `Halo ${loan.customer_name}, kami dari tim Collection mengingatkan angsuran kontrak ${loan.loan_number} sebesar ${formatRupiah(loan.installment_amount)}.`;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!assignment) return;
    if (!disposition) {
      setError("Pilih Hasil Panggilan terlebih dahulu.");
      return;
    }
    const meta = DESKCALL_DISPOSITIONS.find((d) => d.value === disposition);
    const isContacted = meta?.isContacted ?? disposition.startsWith("Connected");
    if (disposition === "Connected - PTP" && (!ptpDate || Number(ptpAmount) <= 0)) {
      setError("Isi tanggal janji bayar dan nominal PTP lebih dari 0.");
      return;
    }
    if (disposition === "Connected - Paid" && Number(paidAmount) <= 0) {
      setError("Isi nominal pembayaran lebih dari 0.");
      return;
    }
    onSave({
      assignmentId: assignment.id,
      disposition: disposition as DeskcallDisposition,
      isContacted,
      ptpDate: disposition === "Connected - PTP" ? ptpDate : null,
      ptpAmount: disposition === "Connected - PTP" ? Number(ptpAmount || 0) : null,
      paidAmount: disposition === "Connected - Paid" ? Number(paidAmount || 0) : null,
      notes: notes.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between bg-indigo-800 px-5 py-4 text-white">
          <div>
            <h3 className="text-base font-bold">{loan.customer_name}</h3>
            <p className="mt-0.5 text-xs text-indigo-200">{loan.loan_number} • DPD {loan.dpd} • {formatRupiah(loan.outstanding_amount)}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-indigo-200 hover:bg-white/10 hover:text-white" aria-label="Tutup modal">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-2.5">
            <a href={formatTelHref(loan.phone_number)} className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700">
              <Phone className="h-3.5 w-3.5" /> Dial Nomor (tel:)
            </a>
            <a href={formatWhatsAppHref(loan.phone_number, waMsg)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700">
              <MessageCircle className="h-3.5 w-3.5" /> Kirim Pengingat WA
            </a>
          </div>
          {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</div>}
          <div className="space-y-1.5">
            <label htmlFor="dc-disposition" className="text-xs font-semibold text-slate-700">Hasil Panggilan (Disposition) *</label>
            <select id="dc-disposition" value={disposition} onChange={(e) => { setDisposition(e.target.value); setError(""); }} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20">
              <option value="">-- Pilih Hasil Panggilan --</option>
              {DESKCALL_DISPOSITIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          {disposition === "Connected - PTP" && (
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="dc-ptp-date" className="text-[11px] font-semibold text-emerald-800">Tanggal Janji Bayar</label>
                <input id="dc-ptp-date" type="date" value={ptpDate} onChange={(e) => setPtpDate(e.target.value)} className="mt-1 w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label htmlFor="dc-ptp-amount" className="text-[11px] font-semibold text-emerald-800">Nominal PTP (Rp)</label>
                <input id="dc-ptp-amount" type="number" min={0} step={50000} value={ptpAmount} onChange={(e) => setPtpAmount(e.target.value)} className="mt-1 w-full rounded-lg border border-emerald-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-emerald-500" />
              </div>
            </div>
          )}
          {disposition === "Connected - Paid" && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5">
              <label htmlFor="dc-paid-amount" className="text-[11px] font-semibold text-blue-800">Nominal Terbayar (Rp)</label>
              <input id="dc-paid-amount" type="number" min={0} step={50000} value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} className="mt-1 w-full rounded-lg border border-blue-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-blue-500" />
            </div>
          )}
          <div className="space-y-1.5">
            <label htmlFor="dc-notes" className="text-xs font-semibold text-slate-700">Catatan Panggilan</label>
            <textarea id="dc-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tulis hasil pembicaraan dengan nasabah..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
          </div>
          <div className="flex items-start gap-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-[11px] text-slate-600">
            <Mic className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <p><strong className="text-slate-700">Recording URL (Fase 2):</strong> Kolom <code className="rounded bg-slate-200 px-1">recording_url</code> &amp; <code className="rounded bg-slate-200 px-1">vendor_call_id</code> otomatis terisi saat Webhook Cloud Telephony aktif.</p>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200">Batal</button>
            <button type="submit" className="rounded-lg bg-indigo-700 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-800">Simpan Log Panggilan</button>
          </div>
        </form>
      </div>
    </div>
  );
}
