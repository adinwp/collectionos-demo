"use client";

import { Headphones, MicOff, Radio } from "lucide-react";
import type { CollectionActivityWithDetails, SpvDailyFunnel } from "@/types/collection";
import { formatDuration, formatRupiah, formatTimeWib } from "@/lib/format";

interface SpvMonitoringPanelProps {
  kpis: {
    totalAssigned: number;
    totalActioned: number;
    contactedRate: number;
    ptpCount: number;
    ptpAmount: number;
  };
  funnelRows: SpvDailyFunnel[];
  activities: CollectionActivityWithDetails[];
}

export function SpvMonitoringPanel({ kpis, funnelRows, activities }: SpvMonitoringPanelProps) {
  return (
    <section className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">Team Assigned</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{kpis.totalAssigned}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">Total Actioned</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">{kpis.totalActioned}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">Contacted Rate</p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">{kpis.contactedRate}%</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs text-slate-500">Team PTP Count</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{kpis.ptpCount}</p>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 shadow-xs md:col-span-1">
          <p className="text-xs text-slate-500">Team PTP Amount</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">{formatRupiah(kpis.ptpAmount)}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 p-4">
          <h2 className="font-bold text-slate-900">Produktivitas Agent Hari Ini (Unified Funnel)</h2>
          <p className="text-xs text-slate-500">Selaras dengan view public.v_spv_daily_funnel</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Agent</th>
                <th className="px-4 py-3 text-center">Assigned</th>
                <th className="px-4 py-3 text-center">Actioned</th>
                <th className="px-4 py-3 text-center">Connected</th>
                <th className="px-4 py-3 text-center">PTP Count</th>
                <th className="px-4 py-3 text-right">PTP Amount</th>
                <th className="px-4 py-3 text-right">Paid Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {funnelRows.map((row) => (
                <tr key={`${row.channel}-${row.agent_id}`} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-800">{row.agent_name}</td>
                  <td className="px-4 py-3 text-center">{row.total_assigned}</td>
                  <td className="px-4 py-3 text-center font-semibold text-blue-600">{row.total_actioned}</td>
                  <td className="px-4 py-3 text-center font-semibold text-indigo-600">{row.total_contacted}</td>
                  <td className="px-4 py-3 text-center font-semibold text-emerald-600">{row.ptp_count}</td>
                  <td className="px-4 py-3 text-right font-medium text-emerald-700">{formatRupiah(row.ptp_amount)}</td>
                  <td className="px-4 py-3 text-right font-medium text-indigo-700">{formatRupiah(row.paid_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-4">
          <div>
            <h2 className="flex items-center gap-2 font-bold text-slate-900">
              <Radio className="h-4 w-4 text-rose-500" />
              Live Activity Log &amp; Recording Audit
            </h2>
            <p className="text-xs text-slate-500">Riwayat panggilan terbaru dari seluruh agent Deskcall</p>
          </div>
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
            Fase 2: Auto-Recording via Webhook
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {activities.map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-slate-800">
                  {log.agent.full_name} → {log.loan.customer_name}{" "}
                  <span className="ml-1 inline-flex rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                    {log.disposition}
                  </span>
                </p>
                <p className="mt-1 text-slate-500">
                  {formatTimeWib(log.activity_at)}
                  {log.call_duration_sec > 0 ? ` • ${formatDuration(log.call_duration_sec)}` : ""}
                  {log.vendor_call_id ? ` • ${log.vendor_call_id}` : ""} • {log.notes || "Tanpa catatan"}
                </p>
              </div>
              {log.recording_url ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700">
                  <Headphones className="h-3.5 w-3.5" /> Recording Ready (Fase 2)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-slate-500">
                  <MicOff className="h-3.5 w-3.5" /> No Recording
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
