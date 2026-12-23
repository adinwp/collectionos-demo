-- ============================================================================
-- collectionOS: Unified Schema (Users, Loans, Assignments, DC & FC Activities)
-- Target: PostgreSQL / Supabase
-- ============================================================================

-- 1. ENUM Types (biar konsisten & validasi di level DB)
CREATE TYPE user_role AS ENUM ('admin', 'spv', 'deskcall', 'field_collector');
CREATE TYPE assignment_channel AS ENUM ('DC', 'FC');
CREATE TYPE assignment_status AS ENUM ('pending', 'in_progress', 'ptp', 'paid', 'closed');

-- 2. Profiles / Users (terhubung ke auth.users Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'deskcall',
  branch_name TEXT,
  area_cluster TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Loans (Data Nasabah / Master Akun)
CREATE TABLE IF NOT EXISTS public.loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_number TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  address TEXT,
  area_cluster TEXT, -- misal: Ciledug, Cipondoh (untuk routing FC)
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  dpd INT NOT NULL DEFAULT 0,
  outstanding_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
  installment_amount NUMERIC(15, 2) DEFAULT 0,
  branch_name TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Assignments (Tabel Alokasi Tugas Terpadu DC & FC)
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_id UUID NOT NULL REFERENCES public.loans(id) ON DELETE CASCADE,
  agent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  channel assignment_channel NOT NULL, -- 'DC' atau 'FC'
  assigned_date DATE NOT NULL DEFAULT CURRENT_DATE,
  priority_score INT NOT NULL DEFAULT 1, -- makin tinggi makin atas (misal DPD 1-30 / PTP hari ini)
  status assignment_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Cegah duplikasi alokasi akun yang sama ke channel yang sama di hari yang sama
  UNIQUE (loan_id, channel, assigned_date)
);

-- 5. Unified Collection Activities (Menyatukan Deskcall Logs & FC Visit Logs)
CREATE TABLE IF NOT EXISTS public.collection_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  loan_id UUID NOT NULL REFERENCES public.loans(id) ON DELETE CASCADE,
  agent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  channel assignment_channel NOT NULL, -- 'DC' atau 'FC'

  -- Outcome & PTP (dipakai bareng DC & FC)
  activity_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  disposition TEXT NOT NULL,
  -- Contoh DC: 'Connected - PTP', 'Connected - Refused', 'No Answer', 'Wrong Number', 'Busy'
  -- Contoh FC: 'Bertemu - Bayar', 'Bertemu - PTP', 'Bertemu - Menolak', 'Tidak Ditemui', 'Pindah Alamat'
  is_contacted BOOLEAN NOT NULL DEFAULT FALSE,
  ptp_date DATE,
  ptp_amount NUMERIC(15, 2),
  paid_amount NUMERIC(15, 2),
  notes TEXT,

  -- Kolom Khusus Deskcall (DC)
  phone_dialed TEXT,
  call_duration_sec INT DEFAULT 0,
  recording_url TEXT, -- Siap untuk Webhook Cloud Telephony Fase 2
  vendor_call_id TEXT, -- ID unik dari vendor telephony untuk idempotency

  -- Kolom Khusus Field Collector (FC)
  checkin_at TIMESTAMPTZ,
  checkin_lat NUMERIC(10, 7),
  checkin_lng NUMERIC(10, 7),
  photo_url TEXT, -- URL file di Supabase Storage / Cloudinary

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES (Biar query queue agent & SPV tetap ngebut walau data ribuan)
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_assignments_agent_date
  ON public.assignments (agent_id, assigned_date, status);

CREATE INDEX IF NOT EXISTS idx_assignments_channel_date
  ON public.assignments (channel, assigned_date);

CREATE INDEX IF NOT EXISTS idx_loans_area_dpd
  ON public.loans (area_cluster, dpd);

CREATE INDEX IF NOT EXISTS idx_activities_assignment
  ON public.collection_activities (assignment_id);

CREATE INDEX IF NOT EXISTS idx_activities_agent_date
  ON public.collection_activities (agent_id, activity_at DESC);

CREATE INDEX IF NOT EXISTS idx_activities_ptp_date
  ON public.collection_activities (ptp_date)
  WHERE ptp_date IS NOT NULL;

-- ============================================================================
-- VIEW: SPV Unified Daily Funnel (Langsung dipakai di Dashboard SPV)
-- ============================================================================
CREATE OR REPLACE VIEW public.v_spv_daily_funnel AS
SELECT
  a.assigned_date,
  a.channel,
  p.id AS agent_id,
  p.full_name AS agent_name,
  COUNT(DISTINCT a.id) AS total_assigned,
  COUNT(DISTINCT act.assignment_id) AS total_actioned,
  COUNT(DISTINCT CASE WHEN act.is_contacted THEN act.assignment_id END) AS total_contacted,
  COUNT(DISTINCT CASE WHEN act.disposition ILIKE '%PTP%' THEN act.assignment_id END) AS ptp_count,
  COALESCE(SUM(CASE WHEN act.disposition ILIKE '%PTP%' THEN act.ptp_amount ELSE 0 END), 0) AS ptp_amount,
  COALESCE(SUM(act.paid_amount), 0) AS paid_amount
FROM public.assignments a
JOIN public.profiles p ON p.id = a.agent_id
LEFT JOIN public.collection_activities act
  ON act.assignment_id = a.id
GROUP BY a.assigned_date, a.channel, p.id, p.full_name;