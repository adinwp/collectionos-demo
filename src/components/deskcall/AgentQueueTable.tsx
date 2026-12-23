"use client";

import { MessageCircle, Phone } from "lucide-react";
import type { AssignmentWithDetails } from "@/types/collection";
import {
  formatDateId,
  formatPhoneDisplay,
  formatRupiah,
  formatTelHref,
  formatWhatsAppHref,
} from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

interface AgentQueueTableProps {
  rows: AssignmentWithDetails[];
  onSelect: (assignment: AssignmentWithDetails) => void;
}

export function AgentQueueTable({ rows, onSelect }: AgentQueueTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
          <tr>
            <th className="px-4 py-3">Nasabah</th>
            <th className="px-4 py-3">No. Telepon</th>
            <th className="px-4 py-3 text-center">DPD</th>
            <th className="px-4 py-3 text-right">Outstanding</th>
            <th className="px-4 py-3 text-right">Angsuran</th>
            <th className="px-4 py-3 text-center">Status</th>
            <th className="px-4 py-3">Disposition Terakhir</th>
            <th className="px-4 py-3 text-right">Aksi (Click-to-Dial)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={8}
                className="px-4 py-8 text-center text-xs text-slate-400"
              >
                Tidak ada tugas pada filter status ini.
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const waMsg = `Halo ${row.loan.customer_name}, kami dari tim Collection mengingatkan angsuran kontrak ${row.loan.loan_number} sebesar ${formatRupiah(row.loan.installment_amount)}.`;
              return (
                <tr key={row.id} className="transition hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">
                      {row.loan.customer_name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {row.loan.loan_number} • {row.loan.area_cluster}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {formatPhoneDisplay(row.loan.phone_number)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      {row.loan.dpd}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-medium">
                    {formatRupiah(row.loan.outstanding_amount)}
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-slate-600">
                    {formatRupiah(row.loan.installment_amount)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p className="font-medium">
                      {row.latest_activity?.disposition ?? "-"}
                    </p>
                    {row.latest_activity?.ptp_date && row.status === "ptp" && (
                      <p className="text-[11px] text-emerald-700">
                        PTP {formatDateId(row.latest_activity.ptp_date)} •{" "}
                        {formatRupiah(row.latest_activity.ptp_amount)}
                      </p>
                    )}
                    {row.latest_activity?.notes && (
                      <p className="max-w-[200px] truncate text-[11px] text-slate-400">
                        {row.latest_activity.notes}
                      </p>
                    )}
                  </td>
                  <td className="space-x-1 whitespace-nowrap px-4 py-3 text-right">
                    <a
                      href={formatTelHref(row.loan.phone_number)}
                      onClick={() => onSelect(row)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                    <a
                      href={formatWhatsAppHref(row.loan.phone_number, waMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> WA
                    </a>
                    <button
                      type="button"
                      onClick={() => onSelect(row)}
                      className="rounded-lg bg-indigo-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800"
                    >
                      Isi Hasil
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
