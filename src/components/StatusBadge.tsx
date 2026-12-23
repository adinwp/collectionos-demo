import type { AssignmentStatus } from "@/types/collection";

const STATUS_STYLES: Record<AssignmentStatus, string> = {
  pending: "bg-slate-100 text-slate-600 ring-slate-200",
  in_progress: "bg-blue-50 text-blue-700 ring-blue-200",
  ptp: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  paid: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  closed: "bg-zinc-100 text-zinc-600 ring-zinc-200",
};

const STATUS_LABELS: Record<AssignmentStatus, string> = {
  pending: "Pending",
  in_progress: "Follow Up",
  ptp: "PTP",
  paid: "Paid",
  closed: "Closed",
};

export function StatusBadge({ status }: { status: AssignmentStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
        STATUS_STYLES[status] ?? STATUS_STYLES.pending
      }`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
