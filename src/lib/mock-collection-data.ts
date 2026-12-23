import type {
  Assignment,
  CollectionActivity,
  DeskcallDisposition,
  FieldDisposition,
  Loan,
  Profile,
} from "@/types/collection";
import { addDaysIsoDate, getTodayIsoDate } from "@/lib/format";

export const DESKCALL_DISPOSITIONS: {
  value: DeskcallDisposition;
  label: string;
  isContacted: boolean;
}[] = [
  { value: "Connected - PTP", label: "Connected - PTP (Janji Bayar)", isContacted: true },
  { value: "Connected - Paid", label: "Connected - Sudah Bayar", isContacted: true },
  { value: "Connected - Refused", label: "Connected - Menolak / Keberatan", isContacted: true },
  { value: "No Answer", label: "No Answer / Tidak Diangkat", isContacted: false },
  { value: "Busy", label: "Busy / Sibuk", isContacted: false },
  { value: "Wrong Number", label: "Wrong Number / Salah Sambung", isContacted: false },
];

export const FIELD_DISPOSITIONS: {
  value: FieldDisposition;
  label: string;
  isContacted: boolean;
}[] = [
  { value: "Bertemu - Bayar", label: "Bertemu - Bayar", isContacted: true },
  { value: "Bertemu - PTP", label: "Bertemu - PTP (Janji Bayar)", isContacted: true },
  { value: "Bertemu - Menolak", label: "Bertemu - Menolak", isContacted: true },
  { value: "Tidak Ditemui", label: "Tidak Ditemui / Rumah Kosong", isContacted: false },
  { value: "Pindah Alamat", label: "Pindah Alamat", isContacted: false },
];

export function createDemoPhotoDataUrl(title: string): string {
  const safe = title.replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0e7ff"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient></defs>
    <rect width="600" height="360" fill="url(#bg)"/>
    <rect x="28" y="28" width="544" height="304" rx="16" fill="#ffffff" fill-opacity="0.82" stroke="#94a3b8" stroke-dasharray="6 6"/>
    <circle cx="300" cy="148" r="36" fill="#4f46e5" fill-opacity="0.14"/>
    <path d="M284 156l10-12 8 9 7-8 9 11z" fill="#4f46e5"/>
    <circle cx="292" cy="138" r="4" fill="#4f46e5"/>
    <text x="300" y="216" text-anchor="middle" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="#1e293b">${safe}</text>
    <text x="300" y="246" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" fill="#475569">Simulasi Bukti Foto Kunjungan HV (CollectionOS)</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Timestamp relatif menggunakan Date.now() agar selaras dengan supabase/03_seed.sql
const NOW_ISO = new Date().toISOString();
export const TODAY = getTodayIsoDate();
const PTP_PLUS_2 = addDaysIsoDate(2);
const hoursAgo = (h: number) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
const minsAgo = (m: number) => new Date(Date.now() - m * 60 * 1000).toISOString();

// UUID statis 100% selaras dengan supabase/03_seed.sql
export const PROFILE_IDS = {
  spv: "11111111-1111-1111-1111-111111111111",
  dcSari: "22222222-2222-2222-2222-222222222222",
  dcRina: "33333333-3333-3333-3333-333333333333",
  fcBudi: "44444444-4444-4444-4444-444444444444",
  fcAndi: "55555555-5555-5555-5555-555555555555",
} as const;

export const INITIAL_PROFILES: Profile[] = [
  { id: PROFILE_IDS.spv, full_name: "Darmawan (SPV)", email: "spv@collectionos.demo", role: "spv", branch_name: "Tangerang Kota", area_cluster: "ALL", is_active: true, created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: PROFILE_IDS.dcSari, full_name: "Sari Puspita", email: "dc.sari@collectionos.demo", role: "deskcall", branch_name: "Tangerang Kota", area_cluster: "Desk-1", is_active: true, created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: PROFILE_IDS.dcRina, full_name: "Rina Marlina", email: "dc.rina@collectionos.demo", role: "deskcall", branch_name: "Tangerang Kota", area_cluster: "Desk-2", is_active: true, created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: PROFILE_IDS.fcBudi, full_name: "Budi Santoso", email: "fc.budi@collectionos.demo", role: "field_collector", branch_name: "Tangerang Kota", area_cluster: "Ciledug", is_active: true, created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: PROFILE_IDS.fcAndi, full_name: "Andi Saputra", email: "fc.andi@collectionos.demo", role: "field_collector", branch_name: "Tangerang Kota", area_cluster: "Cipondoh", is_active: true, created_at: NOW_ISO, updated_at: NOW_ISO },
];

export const INITIAL_LOANS: Loan[] = [
  { id: "aaaaaaaa-0001-0001-0001-000000000001", loan_number: "LN-2026-0001", customer_name: "Hendra Wijaya", phone_number: "6281234567801", address: "Jl. Hos Cokroaminoto No. 12, Ciledug", area_cluster: "Ciledug", latitude: -6.2383, longitude: 106.7119, dpd: 24, outstanding_amount: 2450000, installment_amount: 650000, branch_name: "Tangerang Kota", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "aaaaaaaa-0001-0001-0001-000000000002", loan_number: "LN-2026-0002", customer_name: "Siti Rahmawati", phone_number: "6281234567802", address: "Perum Poris Indah Blok B3/10, Cipondoh", area_cluster: "Cipondoh", latitude: -6.1783, longitude: 106.6789, dpd: 15, outstanding_amount: 1150000, installment_amount: 400000, branch_name: "Tangerang Kota", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "aaaaaaaa-0001-0001-0001-000000000003", loan_number: "LN-2026-0003", customer_name: "Agus Pratama", phone_number: "6281234567803", address: "Jl. Raden Fatah No. 45, Sudimara", area_cluster: "Ciledug", latitude: -6.2451, longitude: 106.7052, dpd: 38, outstanding_amount: 4200000, installment_amount: 950000, branch_name: "Tangerang Kota", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "aaaaaaaa-0001-0001-0001-000000000004", loan_number: "LN-2026-0004", customer_name: "Dewi Lestari", phone_number: "6281234567804", address: "Jl. KH Hasyim Ashari No. 88, Cipondoh", area_cluster: "Cipondoh", latitude: -6.1852, longitude: 106.6821, dpd: 7, outstanding_amount: 850000, installment_amount: 300000, branch_name: "Tangerang Kota", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "aaaaaaaa-0001-0001-0001-000000000005", loan_number: "LN-2026-0005", customer_name: "Rudi Hartono", phone_number: "6281234567805", address: "Komp. Pinang Griya Permai C2/5", area_cluster: "Cipondoh", latitude: -6.212, longitude: 106.6915, dpd: 52, outstanding_amount: 5600000, installment_amount: 1200000, branch_name: "Tangerang Kota", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "aaaaaaaa-0001-0001-0001-000000000006", loan_number: "LN-2026-0006", customer_name: "Nadia Kusuma", phone_number: "6281234567806", address: "Jl. Mencong Raya No. 19, Ciledug", area_cluster: "Ciledug", latitude: -6.2314, longitude: 106.721, dpd: 12, outstanding_amount: 1800000, installment_amount: 500000, branch_name: "Tangerang Kota", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "aaaaaaaa-0001-0001-0001-000000000007", loan_number: "LN-2026-0007", customer_name: "Fajar Nugroho", phone_number: "6281234567807", address: "Jl. dr. Cipto Mangunkusumo No. 7, Paninggilan", area_cluster: "Ciledug", latitude: -6.229, longitude: 106.7098, dpd: 67, outstanding_amount: 7300000, installment_amount: 1500000, branch_name: "Tangerang Kota", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "aaaaaaaa-0001-0001-0001-000000000008", loan_number: "LN-2026-0008", customer_name: "Lina Marlina", phone_number: "6281234567808", address: "Jl. Maulana Hasanuddin No. 31, Cipondoh", area_cluster: "Cipondoh", latitude: -6.1715, longitude: 106.6704, dpd: 19, outstanding_amount: 1450000, installment_amount: 450000, branch_name: "Tangerang Kota", created_at: NOW_ISO, updated_at: NOW_ISO },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  { id: "bbbbbbbb-0001-0001-0001-000000000001", loan_id: "aaaaaaaa-0001-0001-0001-000000000001", agent_id: PROFILE_IDS.dcSari, channel: "DC", assigned_date: TODAY, priority_score: 9, status: "ptp", notes: "PTP jatuh tempo minggu ini", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "bbbbbbbb-0001-0001-0001-000000000002", loan_id: "aaaaaaaa-0001-0001-0001-000000000002", agent_id: PROFILE_IDS.dcSari, channel: "DC", assigned_date: TODAY, priority_score: 8, status: "in_progress", notes: "Coba call ulang sore", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "bbbbbbbb-0001-0001-0001-000000000003", loan_id: "aaaaaaaa-0001-0001-0001-000000000004", agent_id: PROFILE_IDS.dcSari, channel: "DC", assigned_date: TODAY, priority_score: 7, status: "paid", notes: "Sudah transfer angsuran", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "bbbbbbbb-0001-0001-0001-000000000004", loan_id: "aaaaaaaa-0001-0001-0001-000000000006", agent_id: PROFILE_IDS.dcRina, channel: "DC", assigned_date: TODAY, priority_score: 8, status: "in_progress", notes: "Refused sementara", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "bbbbbbbb-0001-0001-0001-000000000005", loan_id: "aaaaaaaa-0001-0001-0001-000000000008", agent_id: PROFILE_IDS.dcRina, channel: "DC", assigned_date: TODAY, priority_score: 6, status: "pending", notes: "Belum dihubungi hari ini", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "bbbbbbbb-0001-0001-0001-000000000006", loan_id: "aaaaaaaa-0001-0001-0001-000000000001", agent_id: PROFILE_IDS.fcBudi, channel: "FC", assigned_date: TODAY, priority_score: 9, status: "ptp", notes: "Follow up HV + konfirmasi PTP", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "bbbbbbbb-0001-0001-0001-000000000007", loan_id: "aaaaaaaa-0001-0001-0001-000000000003", agent_id: PROFILE_IDS.fcBudi, channel: "FC", assigned_date: TODAY, priority_score: 10, status: "in_progress", notes: "Prioritas DPD 38", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "bbbbbbbb-0001-0001-0001-000000000008", loan_id: "aaaaaaaa-0001-0001-0001-000000000007", agent_id: PROFILE_IDS.fcBudi, channel: "FC", assigned_date: TODAY, priority_score: 10, status: "pending", notes: "HV DPD 60+", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "bbbbbbbb-0001-0001-0001-000000000009", loan_id: "aaaaaaaa-0001-0001-0001-000000000002", agent_id: PROFILE_IDS.fcAndi, channel: "FC", assigned_date: TODAY, priority_score: 8, status: "paid", notes: "Bayar tunai di lokasi", created_at: NOW_ISO, updated_at: NOW_ISO },
  { id: "bbbbbbbb-0001-0001-0001-000000000010", loan_id: "aaaaaaaa-0001-0001-0001-000000000005", agent_id: PROFILE_IDS.fcAndi, channel: "FC", assigned_date: TODAY, priority_score: 9, status: "pending", notes: "Kunjungan sore setelah jam kerja", created_at: NOW_ISO, updated_at: NOW_ISO },
];

export const INITIAL_ACTIVITIES: CollectionActivity[] = [
  { id: "cccccccc-0001-0001-0001-000000000001", assignment_id: "bbbbbbbb-0001-0001-0001-000000000001", loan_id: "aaaaaaaa-0001-0001-0001-000000000001", agent_id: PROFILE_IDS.dcSari, channel: "DC", activity_at: hoursAgo(3), disposition: "Connected - PTP", is_contacted: true, ptp_date: PTP_PLUS_2, ptp_amount: 650000, paid_amount: 0, notes: "Nasabah janji bayar 1 angsuran saat gajian tgl 25.", phone_dialed: "6281234567801", call_duration_sec: 145, recording_url: "https://example.com/recordings/demo-call-001.mp3", vendor_call_id: "CALL-DEMO-001", checkin_at: null, checkin_lat: null, checkin_lng: null, photo_url: null, created_at: hoursAgo(3) },
  { id: "cccccccc-0001-0001-0001-000000000002", assignment_id: "bbbbbbbb-0001-0001-0001-000000000002", loan_id: "aaaaaaaa-0001-0001-0001-000000000002", agent_id: PROFILE_IDS.dcSari, channel: "DC", activity_at: hoursAgo(2), disposition: "No Answer", is_contacted: false, ptp_date: null, ptp_amount: 0, paid_amount: 0, notes: "Nada sambung aktif tapi tidak diangkat, sudah kirim template WA.", phone_dialed: "6281234567802", call_duration_sec: 28, recording_url: null, vendor_call_id: "CALL-DEMO-002", checkin_at: null, checkin_lat: null, checkin_lng: null, photo_url: null, created_at: hoursAgo(2) },
  { id: "cccccccc-0001-0001-0001-000000000003", assignment_id: "bbbbbbbb-0001-0001-0001-000000000003", loan_id: "aaaaaaaa-0001-0001-0001-000000000004", agent_id: PROFILE_IDS.dcSari, channel: "DC", activity_at: hoursAgo(1), disposition: "Connected - Paid", is_contacted: true, ptp_date: null, ptp_amount: 0, paid_amount: 300000, notes: "Sudah bayar via VA, mutasi terkonfirmasi.", phone_dialed: "6281234567804", call_duration_sec: 92, recording_url: "https://example.com/recordings/demo-call-003.mp3", vendor_call_id: "CALL-DEMO-003", checkin_at: null, checkin_lat: null, checkin_lng: null, photo_url: null, created_at: hoursAgo(1) },
  { id: "cccccccc-0001-0001-0001-000000000004", assignment_id: "bbbbbbbb-0001-0001-0001-000000000004", loan_id: "aaaaaaaa-0001-0001-0001-000000000006", agent_id: PROFILE_IDS.dcRina, channel: "DC", activity_at: minsAgo(90), disposition: "Connected - Refused", is_contacted: true, ptp_date: null, ptp_amount: 0, paid_amount: 0, notes: "Nasabah minta keringanan denda, eskalasi ke SPV.", phone_dialed: "6281234567806", call_duration_sec: 210, recording_url: "https://example.com/recordings/demo-call-004.mp3", vendor_call_id: "CALL-DEMO-004", checkin_at: null, checkin_lat: null, checkin_lng: null, photo_url: null, created_at: minsAgo(90) },
  { id: "cccccccc-0001-0001-0001-000000000005", assignment_id: "bbbbbbbb-0001-0001-0001-000000000006", loan_id: "aaaaaaaa-0001-0001-0001-000000000001", agent_id: PROFILE_IDS.fcBudi, channel: "FC", activity_at: hoursAgo(2), disposition: "Bertemu - PTP", is_contacted: true, ptp_date: PTP_PLUS_2, ptp_amount: 650000, paid_amount: 0, notes: "Bertemu langsung dengan istri nasabah, rumah terawat dan kooperatif.", phone_dialed: null, call_duration_sec: 0, recording_url: null, vendor_call_id: null, checkin_at: minsAgo(130), checkin_lat: -6.238312, checkin_lng: 106.711905, photo_url: createDemoPhotoDataUrl("Foto HV Hendra"), created_at: hoursAgo(2) },
  { id: "cccccccc-0001-0001-0001-000000000006", assignment_id: "bbbbbbbb-0001-0001-0001-000000000007", loan_id: "aaaaaaaa-0001-0001-0001-000000000003", agent_id: PROFILE_IDS.fcBudi, channel: "FC", activity_at: minsAgo(45), disposition: "Tidak Ditemui", is_contacted: false, ptp_date: null, ptp_amount: 0, paid_amount: 0, notes: "Rumah terkunci, info tetangga nasabah baru pulang kerja jam 19.00.", phone_dialed: null, call_duration_sec: 0, recording_url: null, vendor_call_id: null, checkin_at: minsAgo(50), checkin_lat: -6.245102, checkin_lng: 106.705211, photo_url: createDemoPhotoDataUrl("Foto HV Agus"), created_at: minsAgo(45) },
  { id: "cccccccc-0001-0001-0001-000000000007", assignment_id: "bbbbbbbb-0001-0001-0001-000000000009", loan_id: "aaaaaaaa-0001-0001-0001-000000000002", agent_id: PROFILE_IDS.fcAndi, channel: "FC", activity_at: hoursAgo(1), disposition: "Bertemu - Bayar", is_contacted: true, ptp_date: null, ptp_amount: 0, paid_amount: 400000, notes: "Pembayaran tunai diterima langsung, kwitansi sudah diberikan.", phone_dialed: null, call_duration_sec: 0, recording_url: null, vendor_call_id: null, checkin_at: minsAgo(75), checkin_lat: -6.178304, checkin_lng: 106.678908, photo_url: createDemoPhotoDataUrl("Kwitansi Siti"), created_at: hoursAgo(1) },
];
