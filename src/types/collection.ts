export type UserRole = "admin" | "spv" | "deskcall" | "field_collector";

export type AssignmentChannel = "DC" | "FC";

export type AssignmentStatus =
  | "pending"
  | "in_progress"
  | "ptp"
  | "paid"
  | "closed";

export type DeskcallDisposition =
  | "Connected - PTP"
  | "Connected - Paid"
  | "Connected - Refused"
  | "No Answer"
  | "Busy"
  | "Wrong Number";

export type FieldDisposition =
  | "Bertemu - Bayar"
  | "Bertemu - PTP"
  | "Bertemu - Menolak"
  | "Tidak Ditemui"
  | "Pindah Alamat";

export type CollectionDisposition = DeskcallDisposition | FieldDisposition;

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  branch_name: string | null;
  area_cluster: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Loan {
  id: string;
  loan_number: string;
  customer_name: string;
  phone_number: string;
  address: string | null;
  area_cluster: string | null;
  latitude: number | null;
  longitude: number | null;
  dpd: number;
  outstanding_amount: number;
  installment_amount: number;
  branch_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Assignment {
  id: string;
  loan_id: string;
  agent_id: string;
  channel: AssignmentChannel;
  assigned_date: string; // YYYY-MM-DD
  priority_score: number;
  status: AssignmentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CollectionActivity {
  id: string;
  assignment_id: string;
  loan_id: string;
  agent_id: string;
  channel: AssignmentChannel;
  activity_at: string; // ISO timestamp
  disposition: CollectionDisposition | string;
  is_contacted: boolean;
  ptp_date: string | null; // YYYY-MM-DD
  ptp_amount: number | null;
  paid_amount: number | null;
  notes: string | null;
  // Deskcall (DC) fields
  phone_dialed: string | null;
  call_duration_sec: number;
  recording_url: string | null;
  vendor_call_id: string | null;
  // Field Collector (FC) fields
  checkin_at: string | null;
  checkin_lat: number | null;
  checkin_lng: number | null;
  photo_url: string | null;
  created_at: string;
}

export interface SpvDailyFunnel {
  assigned_date: string;
  channel: AssignmentChannel;
  agent_id: string;
  agent_name: string;
  total_assigned: number;
  total_actioned: number;
  total_contacted: number;
  ptp_count: number;
  ptp_amount: number;
  paid_amount: number;
}

export interface AssignmentWithDetails extends Assignment {
  loan: Loan;
  agent: Profile;
  latest_activity: CollectionActivity | null;
}

export interface CollectionActivityWithDetails extends CollectionActivity {
  loan: Loan;
  agent: Profile;
}
