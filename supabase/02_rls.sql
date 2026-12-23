-- ============================================================================
-- collectionOS: Row Level Security (RLS) Policies
-- File: supabase/02_rls.sql
-- Jalankan SETELAH 01_schema.sql dan SEBELUM 03_seed.sql (atau kapan saja di dev)
-- ============================================================================

-- 1. Helper Function: Cek apakah user yang login adalah SPV atau Admin
-- SECURITY DEFINER dipakai agar tidak kena infinite recursion saat baca tabel profiles
CREATE OR REPLACE FUNCTION public.is_spv_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin', 'spv')
      AND is_active = TRUE
  );
$$;

-- 2. Aktifkan RLS di semua tabel inti
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_activities ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- POLICIES: public.profiles
-- ============================================================================
DROP POLICY IF EXISTS "Profiles: self or spv/admin select" ON public.profiles;
CREATE POLICY "Profiles: self or spv/admin select"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_spv_or_admin());

DROP POLICY IF EXISTS "Profiles: self update" ON public.profiles;
CREATE POLICY "Profiles: self update"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_spv_or_admin())
  WITH CHECK (id = auth.uid() OR public.is_spv_or_admin());

-- ============================================================================
-- POLICIES: public.loans
-- Agent DC/FC hanya bisa baca data nasabah yang sedang di-assign ke mereka
-- ============================================================================
DROP POLICY IF EXISTS "Loans: assigned agent or spv/admin select" ON public.loans;
CREATE POLICY "Loans: assigned agent or spv/admin select"
  ON public.loans FOR SELECT
  USING (
    public.is_spv_or_admin()
    OR EXISTS (
      SELECT 1
      FROM public.assignments a
      WHERE a.loan_id = loans.id
        AND a.agent_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Loans: spv/admin manage" ON public.loans;
CREATE POLICY "Loans: spv/admin manage"
  ON public.loans FOR ALL
  USING (public.is_spv_or_admin())
  WITH CHECK (public.is_spv_or_admin());

-- ============================================================================
-- POLICIES: public.assignments
-- ============================================================================
DROP POLICY IF EXISTS "Assignments: own or spv/admin select" ON public.assignments;
CREATE POLICY "Assignments: own or spv/admin select"
  ON public.assignments FOR SELECT
  USING (agent_id = auth.uid() OR public.is_spv_or_admin());

DROP POLICY IF EXISTS "Assignments: own update status" ON public.assignments;
CREATE POLICY "Assignments: own update status"
  ON public.assignments FOR UPDATE
  USING (agent_id = auth.uid() OR public.is_spv_or_admin())
  WITH CHECK (agent_id = auth.uid() OR public.is_spv_or_admin());

DROP POLICY IF EXISTS "Assignments: spv/admin insert" ON public.assignments;
CREATE POLICY "Assignments: spv/admin insert"
  ON public.assignments FOR INSERT
  WITH CHECK (public.is_spv_or_admin());

DROP POLICY IF EXISTS "Assignments: spv/admin delete" ON public.assignments;
CREATE POLICY "Assignments: spv/admin delete"
  ON public.assignments FOR DELETE
  USING (public.is_spv_or_admin());

-- ============================================================================
-- POLICIES: public.collection_activities
-- ============================================================================
DROP POLICY IF EXISTS "Activities: own or spv/admin select" ON public.collection_activities;
CREATE POLICY "Activities: own or spv/admin select"
  ON public.collection_activities FOR SELECT
  USING (agent_id = auth.uid() OR public.is_spv_or_admin());

DROP POLICY IF EXISTS "Activities: own insert" ON public.collection_activities;
CREATE POLICY "Activities: own insert"
  ON public.collection_activities FOR INSERT
  WITH CHECK (agent_id = auth.uid() OR public.is_spv_or_admin());

DROP POLICY IF EXISTS "Activities: spv/admin update" ON public.collection_activities;
CREATE POLICY "Activities: spv/admin update"
  ON public.collection_activities FOR UPDATE
  USING (public.is_spv_or_admin())
  WITH CHECK (public.is_spv_or_admin());

-- ============================================================================
-- NOTE FOR VIEW: public.v_spv_daily_funnel
-- Di PostgreSQL 15+ (Supabase default), set security_invoker = true
-- agar View tetap menghormati RLS tabel dasarnya saat diakses via API.
-- ============================================================================
ALTER VIEW public.v_spv_daily_funnel SET (security_invoker = true);
