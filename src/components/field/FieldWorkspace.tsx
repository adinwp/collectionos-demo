"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  ClipboardList,
  Headphones,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from "lucide-react";
import type {
  Assignment,
  AssignmentStatus,
  AssignmentWithDetails,
  CollectionActivity,
} from "@/types/collection";
import {
  INITIAL_ACTIVITIES,
  INITIAL_ASSIGNMENTS,
  INITIAL_LOANS,
  INITIAL_PROFILES,
} from "@/lib/mock-collection-data";
import {
  joinActivitiesWithDetails,
  joinAssignmentsWithDetails,
} from "@/lib/collection-metrics";
import {
  formatGoogleMapsHref,
  formatRupiah,
  formatTelHref,
  formatWhatsAppHref,
} from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { FieldHistoryList } from "@/components/field/FieldHistoryList";
import { VisitModal, type FieldSubmitPayload } from "@/components/field/VisitModal";

type TabMode = "tasks" | "history";
type AreaFilter = "ALL" | "Ciledug" | "Cipondoh";

const AREA_FILTERS: { value: AreaFilter; label: string }[] = [
  { value: "ALL", label: "Semua" },
  { value: "Ciledug", label: "Ciledug" },
  { value: "Cipondoh", label: "Cipondoh" },
];

export function FieldWorkspace() {
  const [activeTab, setActiveTab] = useState<TabMode>("tasks");
  const [areaFilter, setAreaFilter] = useState<AreaFilter>("ALL");
  const [agentFilter, setAgentFilter] = useState<string>("ALL");
  const [assignments, setAssignments] = useState<Assignment[]>(INITIAL_ASSIGNMENTS);
  const [activities, setActivities] = useState<CollectionActivity[]>(INITIAL_ACTIVITIES);
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentWithDetails | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const fcAgents = useMemo(
    () => INITIAL_PROFILES.filter((p) => p.role === "field_collector"),
    []
  );
  const fcAssignments = useMemo(
    () =>
      joinAssignmentsWithDetails(assignments, INITIAL_LOANS, INITIAL_PROFILES, activities)
        .filter((a) => a.channel === "FC")
        .filter((a) => agentFilter === "ALL" || a.agent_id === agentFilter),
    [assignments, activities, agentFilter]
  );
  const visibleTasks = useMemo(
    () =>
      fcAssignments
        .filter((a) => areaFilter === "ALL" || a.loan.area_cluster === areaFilter)
        .sort((a, b) => b.loan.dpd - a.loan.dpd),
    [fcAssignments, areaFilter]
  );
  const fcHistory = useMemo(
    () =>
      joinActivitiesWithDetails(activities, INITIAL_LOANS, INITIAL_PROFILES)
        .filter((a) => a.channel === "FC")
        .filter((a) => agentFilter === "ALL" || a.agent_id === agentFilter)
        .filter((a) => areaFilter === "ALL" || a.loan.area_cluster === areaFilter),
    [activities, agentFilter, areaFilter]
  );

  const kpiTotal = fcAssignments.length;
  const kpiVisited = fcAssignments.filter((a) => a.latest_activity !== null).length;
  const kpiPtpPaid = fcAssignments.filter(
    (a) => a.status === "ptp" || a.status === "paid"
  ).length;

  function handleSaveVisit(payload: FieldSubmitPayload) {
    const target = assignments.find((a) => a.id === payload.assignmentId);
    if (!target) return;
    const nextStatus: AssignmentStatus =
      payload.disposition === "Bertemu - PTP"
        ? "ptp"
        : payload.disposition === "Bertemu - Bayar"
          ? "paid"
          : "in_progress";
    const nowIso = new Date().toISOString();
    const newActivity: CollectionActivity = {
      id: `act-fc-${Date.now()}`,
      assignment_id: target.id,
      loan_id: target.loan_id,
      agent_id: target.agent_id,
      channel: "FC",
      activity_at: nowIso,
      disposition: payload.disposition,
      is_contacted: payload.isContacted,
      ptp_date: payload.ptpDate,
      ptp_amount: payload.ptpAmount ?? 0,
      paid_amount: payload.paidAmount ?? 0,
      notes: payload.notes || null,
      phone_dialed: null,
      call_duration_sec: 0,
      recording_url: null,
      vendor_call_id: null,
      checkin_at: payload.checkinAt,
      checkin_lat: payload.checkinLat,
      checkin_lng: payload.checkinLng,
      photo_url: payload.photoUrl,
      created_at: nowIso,
    };
    setActivities((prev) => [newActivity, ...prev]);
    setAssignments((prev) =>
      prev.map((a) => (a.id === target.id ? { ...a, status: nextStatus, updated_at: nowIso } : a))
    );
    setSelectedAssignment(null);
    setToast(`Laporan HV "${payload.disposition}" tersimpan.`);
    setTimeout(() => setToast(null), 3500);
  }

  return (
    <div className="min-h-screen bg-slate-900 md:flex md:justify-center">
      <div className="relative flex min-h-screen w-full flex-col bg-slate-50 shadow-2xl md:max-w-md">
        <header className="sticky top-0 z-20 bg-indigo-700 p-4 text-white shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-indigo-200">CollectionOS • Field App</p>
              <h1 className="text-lg font-bold leading-tight">Tugas Lapangan (FC)</h1>
            </div>
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Pilih Field Collector"
                value={agentFilter}
                onChange={(e) => setAgentFilter(e.target.value)}
                className="rounded-full bg-indigo-800/80 px-2.5 py-1 text-[11px] font-medium text-white outline-none ring-1 ring-white/20"
              >
                <option value="ALL">Semua FC</option>
                {fcAgents.map((fc) => (
                  <option key={fc.id} value={fc.id}>{fc.full_name.split(" ")[0]} ({fc.area_cluster})</option>
                ))}
              </select>
              <Link href="/deskcall" title="Buka Deskcall" className="rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25">
                <Headphones className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-white/15 p-2">
              <p className="text-lg font-bold">{kpiTotal}</p>
              <p className="text-[11px] text-indigo-100">Tugas</p>
            </div>
            <div className="rounded-lg bg-white/15 p-2">
              <p className="text-lg font-bold">{kpiVisited}</p>
              <p className="text-[11px] text-indigo-100">Dikunjungi</p>
            </div>
            <div className="rounded-lg bg-white/15 p-2">
              <p className="text-lg font-bold">{kpiPtpPaid}</p>
              <p className="text-[11px] text-indigo-100">PTP / Bayar</p>
            </div>
          </div>
        </header>
        {/* Filter Area Cluster */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2.5 text-xs">
          {AREA_FILTERS.map((area) => (
            <button
              key={area.value}
              type="button"
              onClick={() => setAreaFilter(area.value)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 font-medium transition ${areaFilter === area.value ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              {area.label}
            </button>
          ))}
        </div>

        <main className="flex-1 space-y-3 p-3 pb-24">
          {toast && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              {toast}
            </div>
          )}

          {activeTab === "tasks" ? (
            visibleTasks.length === 0 ? (
              <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-400">
                Tidak ada tugas kunjungan di area ini.
              </div>
            ) : (
              visibleTasks.map((task) => {
                const { loan } = task;
                const waMsg = `Halo ${loan.customer_name}, saya ${task.agent.full_name} dari tim Collection terkait kunjungan angsuran ${loan.loan_number} sebesar ${formatRupiah(loan.installment_amount)}.`;
                return (
                  <article key={task.id} className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-bold text-slate-900">{loan.customer_name}</h2>
                        <p className="text-xs text-slate-500">
                          {loan.area_cluster} • {formatRupiah(loan.outstanding_amount)} • DPD {loan.dpd}
                        </p>
                        <p className="text-[11px] text-slate-400">{loan.loan_number} • FC: {task.agent.full_name}</p>
                      </div>
                      <StatusBadge status={task.status} />
                    </div>
                    <p className="flex items-start gap-1.5 text-xs text-slate-600">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{loan.address}</span>
                    </p>
                    {task.latest_activity && (
                      <p className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
                        Terakhir: <strong>{task.latest_activity.disposition}</strong>
                      </p>
                    )}
                    <div className="grid grid-cols-3 gap-1.5 text-xs">
                      <a href={formatGoogleMapsHref(loan.latitude, loan.longitude, loan.address)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1 rounded-lg border border-blue-200 bg-blue-50 py-2 font-semibold text-blue-700 hover:bg-blue-100">
                        <Navigation className="h-3.5 w-3.5" /> Rute Maps
                      </a>
                      <a href={formatTelHref(loan.phone_number)} className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-50 py-2 font-semibold text-slate-700 hover:bg-slate-100">
                        <Phone className="h-3.5 w-3.5" /> Call
                      </a>
                      <a href={formatWhatsAppHref(loan.phone_number, waMsg)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 py-2 font-semibold text-emerald-700 hover:bg-emerald-100">
                        <MessageCircle className="h-3.5 w-3.5" /> WA
                      </a>
                    </div>
                    <button type="button" onClick={() => setSelectedAssignment(task)} className="w-full rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700">
                      {task.latest_activity ? "Update Laporan HV" : "Check-in & Isi Hasil HV"}
                    </button>
                  </article>
                );
              })
            )
          ) : (
            <FieldHistoryList activities={fcHistory} />
          )}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-md -translate-x-1/2 justify-around border-t border-slate-200 bg-white py-2 text-xs shadow-lg">
          <button type="button" onClick={() => setActiveTab("tasks")} className={`flex flex-col items-center gap-0.5 px-6 py-1 ${activeTab === "tasks" ? "font-semibold text-indigo-700" : "text-slate-400 hover:text-slate-600"}`}>
            <ClipboardList className="h-5 w-5" />
            <span>Tugas</span>
          </button>
          <button type="button" onClick={() => setActiveTab("history")} className={`flex flex-col items-center gap-0.5 px-6 py-1 ${activeTab === "history" ? "font-semibold text-indigo-700" : "text-slate-400 hover:text-slate-600"}`}>
            <CheckSquare className="h-5 w-5" />
            <span>Riwayat</span>
          </button>
        </nav>
        <VisitModal
          assignment={selectedAssignment}
          onClose={() => setSelectedAssignment(null)}
          onSave={handleSaveVisit}
        />
      </div>
    </div>
  );
}
