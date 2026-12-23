"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Smartphone } from "lucide-react";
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
  PROFILE_IDS,
} from "@/lib/mock-collection-data";
import {
  computeQueueKpis,
  computeSpvDailyFunnel,
  joinActivitiesWithDetails,
  joinAssignmentsWithDetails,
} from "@/lib/collection-metrics";
import { formatRupiah } from "@/lib/format";
import {
  DispositionModal,
  type DeskcallSubmitPayload,
} from "@/components/deskcall/DispositionModal";
import { AgentQueueTable } from "@/components/deskcall/AgentQueueTable";
import { SpvMonitoringPanel } from "@/components/deskcall/SpvMonitoringPanel";

type ViewMode = "agent" | "spv";
type StatusFilter = "ALL" | "pending" | "in_progress" | "ptp" | "paid";

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "Semua" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "Follow Up" },
  { value: "ptp", label: "PTP" },
  { value: "paid", label: "Paid" },
];

export function DeskcallWorkspace() {
  const [view, setView] = useState<ViewMode>("agent");
  const [activeAgentId, setActiveAgentId] = useState<string>(PROFILE_IDS.dcSari);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [assignments, setAssignments] = useState<Assignment[]>(INITIAL_ASSIGNMENTS);
  const [activities, setActivities] = useState<CollectionActivity[]>(INITIAL_ACTIVITIES);
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentWithDetails | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const deskcallAgents = useMemo(
    () => INITIAL_PROFILES.filter((p) => p.role === "deskcall"),
    []
  );
  const dcAssignments = useMemo(
    () =>
      joinAssignmentsWithDetails(assignments, INITIAL_LOANS, INITIAL_PROFILES, activities)
        .filter((a) => a.channel === "DC"),
    [assignments, activities]
  );
  const dcActivities = useMemo(
    () =>
      joinActivitiesWithDetails(activities, INITIAL_LOANS, INITIAL_PROFILES)
        .filter((a) => a.channel === "DC"),
    [activities]
  );

  const myTasks = useMemo(
    () => dcAssignments.filter((a) => a.agent_id === activeAgentId),
    [dcAssignments, activeAgentId]
  );
  const filteredTasks = useMemo(
    () =>
      myTasks
        .filter((a) => statusFilter === "ALL" || a.status === statusFilter)
        .sort((a, b) => b.loan.dpd - a.loan.dpd || b.priority_score - a.priority_score),
    [myTasks, statusFilter]
  );

  const agentKpis = useMemo(() => computeQueueKpis(myTasks, activities), [myTasks, activities]);
  const teamKpis = useMemo(() => computeQueueKpis(dcAssignments, activities), [dcAssignments, activities]);
  const funnelRows = useMemo(
    () => computeSpvDailyFunnel(assignments, INITIAL_PROFILES, activities, "DC"),
    [assignments, activities]
  );
  const activeAgent = deskcallAgents.find((a) => a.id === activeAgentId);

  function handleSaveDisposition(payload: DeskcallSubmitPayload) {
    const target = assignments.find((a) => a.id === payload.assignmentId);
    if (!target) return;
    const nextStatus: AssignmentStatus =
      payload.disposition === "Connected - PTP"
        ? "ptp"
        : payload.disposition === "Connected - Paid"
          ? "paid"
          : "in_progress";
    const nowIso = new Date().toISOString();
    const newActivity: CollectionActivity = {
      id: `act-dc-${Date.now()}`,
      assignment_id: target.id,
      loan_id: target.loan_id,
      agent_id: target.agent_id,
      channel: "DC",
      activity_at: nowIso,
      disposition: payload.disposition,
      is_contacted: payload.isContacted,
      ptp_date: payload.ptpDate,
      ptp_amount: payload.ptpAmount ?? 0,
      paid_amount: payload.paidAmount ?? 0,
      notes: payload.notes || null,
      phone_dialed: INITIAL_LOANS.find((l) => l.id === target.loan_id)?.phone_number ?? null,
      call_duration_sec: payload.isContacted ? 95 : 22,
      recording_url: null,
      vendor_call_id: `CALL-SIM-${String(activities.length + 1).padStart(3, "0")}`,
      checkin_at: null,
      checkin_lat: null,
      checkin_lng: null,
      photo_url: null,
      created_at: nowIso,
    };
    setActivities((prev) => [newActivity, ...prev]);
    setAssignments((prev) =>
      prev.map((a) => (a.id === target.id ? { ...a, status: nextStatus, updated_at: nowIso } : a))
    );
    setSelectedAssignment(null);
    setToast(`Hasil panggilan "${payload.disposition}" tersimpan & KPI diperbarui.`);
    setTimeout(() => setToast(null), 3500);
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="sticky top-0 z-20 bg-indigo-800 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-base font-extrabold hover:bg-white/25">
              CO
            </Link>
            <div>
              <h1 className="text-base font-bold leading-tight">CollectionOS — Deskcall Workspace</h1>
              <p className="text-[11px] text-indigo-200">Fase 1: Hybrid Click-to-Dial • Ready for Fase 2 Cloud Telephony</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/field" className="hidden items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-indigo-100 hover:bg-white/20 sm:inline-flex">
              <Smartphone className="h-3.5 w-3.5" /> Field App
            </Link>
            <div className="flex rounded-xl bg-indigo-950/60 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setView("agent")}
                className={`rounded-lg px-4 py-1.5 transition ${view === "agent" ? "bg-white text-indigo-900 shadow" : "text-indigo-200 hover:text-white"}`}
              >
                Agent View ({activeAgent?.full_name.split(" ")[0] ?? "Agent"})
              </button>
              <button
                type="button"
                onClick={() => setView("spv")}
                className={`rounded-lg px-4 py-1.5 transition ${view === "spv" ? "bg-white text-indigo-900 shadow" : "text-indigo-200 hover:text-white"}`}
              >
                SPV Monitoring
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
        {toast && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            {toast}
          </div>
        )}
        {view === "agent" ? (
          <section className="space-y-5">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs text-slate-500">Total Assigned</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{agentKpis.totalAssigned}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs text-slate-500">Called / Actioned</p>
                <p className="mt-1 text-2xl font-bold text-blue-600">{agentKpis.totalActioned}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs text-slate-500">Connected</p>
                <p className="mt-1 text-2xl font-bold text-indigo-600">{agentKpis.totalConnected}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <p className="text-xs text-slate-500">PTP Count</p>
                <p className="mt-1 text-2xl font-bold text-emerald-600">{agentKpis.ptpCount}</p>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 shadow-xs md:col-span-1">
                <p className="text-xs text-slate-500">Total PTP Amount</p>
                <p className="mt-1 text-xl font-bold text-emerald-700">{formatRupiah(agentKpis.ptpAmount)}</p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
                <div>
                  <h2 className="font-bold text-slate-900">Antrian Alokasi Tugas Harian</h2>
                  <p className="text-xs text-slate-500">Diurutkan otomatis berdasarkan prioritas DPD descending</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Pilih Agent Deskcall"
                    value={activeAgentId}
                    onChange={(e) => setActiveAgentId(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                  >
                    {deskcallAgents.map((agent) => (
                      <option key={agent.id} value={agent.id}>Agent: {agent.full_name}</option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {STATUS_FILTERS.map((f) => (
                      <button
                        key={f.value}
                        type="button"
                        onClick={() => setStatusFilter(f.value)}
                        className={`rounded-full px-3 py-1.5 font-medium transition ${statusFilter === f.value ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <AgentQueueTable rows={filteredTasks} onSelect={setSelectedAssignment} />
            </div>
          </section>
        ) : (
          <SpvMonitoringPanel kpis={teamKpis} funnelRows={funnelRows} activities={dcActivities} />
        )}
      </main>
      <DispositionModal
        assignment={selectedAssignment}
        onClose={() => setSelectedAssignment(null)}
        onSave={handleSaveDisposition}
      />
    </div>
  );
}
