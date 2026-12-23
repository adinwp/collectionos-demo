"use client";

import { MapPin } from "lucide-react";
import type { CollectionActivityWithDetails } from "@/types/collection";
import { formatDateId, formatRupiah, formatTimeWib } from "@/lib/format";

export function FieldHistoryList({
  activities,
}: {
  activities: CollectionActivityWithDetails[];
}) {
  if (activities.length === 0) {
    return (
      <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-400">
        Belum ada kunjungan selesai untuk filter ini.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((log) => (
        <article
          key={log.id}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
        >
          {log.photo_url && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={log.photo_url}
              alt={`Bukti HV ${log.loan.customer_name}`}
              className="h-32 w-full border-b border-slate-100 object-cover"
            />
          )}
          <div className="space-y-1.5 p-3 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-slate-900">
                  {log.loan.customer_name}
                </p>
                <p className="text-[11px] text-slate-400">
                  {log.agent.full_name} • {log.loan.area_cluster} •{" "}
                  {formatTimeWib(log.activity_at)}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  log.disposition.includes("Bayar") ||
                  log.disposition.includes("PTP")
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {log.disposition}
              </span>
            </div>

            {log.disposition === "Bertemu - PTP" && (log.ptp_amount ?? 0) > 0 && (
              <p className="font-medium text-emerald-700">
                PTP {formatRupiah(log.ptp_amount)} • Jatuh tempo{" "}
                {formatDateId(log.ptp_date)}
              </p>
            )}
            {log.disposition === "Bertemu - Bayar" &&
              (log.paid_amount ?? 0) > 0 && (
                <p className="font-medium text-indigo-700">
                  Pembayaran diterima: {formatRupiah(log.paid_amount)}
                </p>
              )}

            <p className="flex items-center gap-1 text-[11px] text-slate-500">
              <MapPin className="h-3 w-3 shrink-0" />
              {log.checkin_lat !== null && log.checkin_lng !== null
                ? `GPS: ${log.checkin_lat}, ${log.checkin_lng}`
                : "Belum ada koordinat GPS"}
            </p>
            <p className="text-slate-600">
              {log.notes || "Tidak ada catatan lapangan."}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
