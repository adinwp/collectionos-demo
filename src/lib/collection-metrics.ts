import type {
  Assignment,
  AssignmentChannel,
  AssignmentWithDetails,
  CollectionActivity,
  CollectionActivityWithDetails,
  Loan,
  Profile,
  SpvDailyFunnel,
} from "@/types/collection";

export function joinAssignmentsWithDetails(
  assignments: Assignment[],
  loans: Loan[],
  profiles: Profile[],
  activities: CollectionActivity[]
): AssignmentWithDetails[] {
  const loanMap = new Map(loans.map((l) => [l.id, l]));
  const profileMap = new Map(profiles.map((p) => [p.id, p]));

  const latestActivityByAssignment = new Map<string, CollectionActivity>();
  for (const act of activities) {
    const existing = latestActivityByAssignment.get(act.assignment_id);
    if (
      !existing ||
      new Date(act.activity_at).getTime() >=
        new Date(existing.activity_at).getTime()
    ) {
      latestActivityByAssignment.set(act.assignment_id, act);
    }
  }

  return assignments
    .map((assignment) => {
      const loan = loanMap.get(assignment.loan_id);
      const agent = profileMap.get(assignment.agent_id);
      if (!loan || !agent) return null;
      return {
        ...assignment,
        loan,
        agent,
        latest_activity: latestActivityByAssignment.get(assignment.id) ?? null,
      };
    })
    .filter((item): item is AssignmentWithDetails => item !== null);
}

export function joinActivitiesWithDetails(
  activities: CollectionActivity[],
  loans: Loan[],
  profiles: Profile[]
): CollectionActivityWithDetails[] {
  const loanMap = new Map(loans.map((l) => [l.id, l]));
  const profileMap = new Map(profiles.map((p) => [p.id, p]));

  return activities
    .map((act) => {
      const loan = loanMap.get(act.loan_id);
      const agent = profileMap.get(act.agent_id);
      if (!loan || !agent) return null;
      return { ...act, loan, agent };
    })
    .filter((item): item is CollectionActivityWithDetails => item !== null)
    .sort(
      (a, b) =>
        new Date(b.activity_at).getTime() - new Date(a.activity_at).getTime()
    );
}

/**
 * Menghitung metrik funnel yang identik dengan SQL View public.v_spv_daily_funnel
 */
export function computeSpvDailyFunnel(
  assignments: Assignment[],
  profiles: Profile[],
  activities: CollectionActivity[],
  channelFilter?: AssignmentChannel
): SpvDailyFunnel[] {
  const profileMap = new Map(profiles.map((p) => [p.id, p]));
  const filteredAssignments = channelFilter
    ? assignments.filter((a) => a.channel === channelFilter)
    : assignments;

  const grouped = new Map<
    string,
    {
      assigned_date: string;
      channel: AssignmentChannel;
      agent_id: string;
      agent_name: string;
      assignmentIds: Set<string>;
      actionedIds: Set<string>;
      contactedIds: Set<string>;
      ptpIds: Set<string>;
      ptp_amount: number;
      paid_amount: number;
    }
  >();

  for (const a of filteredAssignments) {
    const profile = profileMap.get(a.agent_id);
    if (!profile) continue;
    const key = `${a.assigned_date}__${a.channel}__${a.agent_id}`;
    if (!grouped.has(key)) {
      grouped.set(key, {
        assigned_date: a.assigned_date,
        channel: a.channel,
        agent_id: a.agent_id,
        agent_name: profile.full_name,
        assignmentIds: new Set(),
        actionedIds: new Set(),
        contactedIds: new Set(),
        ptpIds: new Set(),
        ptp_amount: 0,
        paid_amount: 0,
      });
    }
    const bucket = grouped.get(key)!;
    bucket.assignmentIds.add(a.id);

    const acts = activities.filter((act) => act.assignment_id === a.id);
    if (acts.length > 0) {
      bucket.actionedIds.add(a.id);
    }
    for (const act of acts) {
      if (act.is_contacted) bucket.contactedIds.add(a.id);
      if (act.disposition.toUpperCase().includes("PTP")) {
        bucket.ptpIds.add(a.id);
        bucket.ptp_amount += Number(act.ptp_amount ?? 0);
      }
      bucket.paid_amount += Number(act.paid_amount ?? 0);
    }
  }

  return Array.from(grouped.values())
    .map((b) => ({
      assigned_date: b.assigned_date,
      channel: b.channel,
      agent_id: b.agent_id,
      agent_name: b.agent_name,
      total_assigned: b.assignmentIds.size,
      total_actioned: b.actionedIds.size,
      total_contacted: b.contactedIds.size,
      ptp_count: b.ptpIds.size,
      ptp_amount: b.ptp_amount,
      paid_amount: b.paid_amount,
    }))
    .sort((a, b) => a.agent_name.localeCompare(b.agent_name));
}

export function computeQueueKpis(
  rows: AssignmentWithDetails[],
  activities: CollectionActivity[]
) {
  const assignmentIds = new Set(rows.map((r) => r.id));
  const relatedActivities = activities.filter((act) =>
    assignmentIds.has(act.assignment_id)
  );

  const actionedIds = new Set(relatedActivities.map((a) => a.assignment_id));
  const contactedIds = new Set(
    relatedActivities.filter((a) => a.is_contacted).map((a) => a.assignment_id)
  );

  // Gunakan status terbaru & nominal PTP/Paid dari aktivitas terkait
  const ptpCount = rows.filter((r) => r.status === "ptp").length;
  const ptpAmount = rows.reduce((sum, r) => {
    if (r.status !== "ptp") return sum;
    const latestPtp = relatedActivities
      .filter(
        (act) =>
          act.assignment_id === r.id &&
          act.disposition.toUpperCase().includes("PTP")
      )
      .sort(
        (a, b) =>
          new Date(b.activity_at).getTime() - new Date(a.activity_at).getTime()
      )[0];
    return sum + Number(latestPtp?.ptp_amount ?? 0);
  }, 0);

  const paidAmount = relatedActivities.reduce(
    (sum, act) => sum + Number(act.paid_amount ?? 0),
    0
  );

  const contactedRate =
    actionedIds.size > 0
      ? Math.round((contactedIds.size / actionedIds.size) * 100)
      : 0;

  return {
    totalAssigned: rows.length,
    totalActioned: actionedIds.size,
    totalConnected: contactedIds.size,
    ptpCount,
    ptpAmount,
    paidAmount,
    contactedRate,
  };
}
